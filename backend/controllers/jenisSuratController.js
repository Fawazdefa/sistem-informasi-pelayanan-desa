
import mongoose from "mongoose";
import JenisSurat from "../models/JenisSurat.js";
import PengajuanSurat from "../models/PengajuanSurat.js";

// Validasi ID MongoDB
const idValid = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

// MENGAMBIL SEMUA JENIS SURAT
export const getJenisSurat = async (req, res) => {
  try {
    const filter =
      req.user?.role === "admin" ? {} : { aktif: true };

    const data = await JenisSurat.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      message: "Data jenis surat berhasil diambil.",
      data,
    });
  } catch (error) {
    console.error("Error mengambil jenis surat:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan saat mengambil data jenis surat.",
    });
  }
};

// MENAMBAHKAN JENIS SURAT
export const tambahJenisSurat = async (req, res) => {
  try {
    const { namaSurat, deskripsi } = req.body;

    if (
      typeof namaSurat !== "string" ||
      !namaSurat.trim()
    ) {
      return res.status(400).json({
        message: "Nama surat wajib diisi.",
      });
    }

    const namaBersih = namaSurat.trim();

    if (namaBersih.length < 2 || namaBersih.length > 100) {
      return res.status(400).json({
        message: "Nama surat harus terdiri dari 2 sampai 100 karakter.",
      });
    }

    if (
      deskripsi !== undefined &&
      typeof deskripsi !== "string"
    ) {
      return res.status(400).json({
        message: "Deskripsi harus berupa teks.",
      });
    }

    const deskripsiBersih =
      typeof deskripsi === "string" ? deskripsi.trim() : "";

    if (deskripsiBersih.length > 500) {
      return res.status(400).json({
        message: "Deskripsi maksimal 500 karakter.",
      });
    }

    const data = await JenisSurat.create({
      namaSurat: namaBersih,
      deskripsi: deskripsiBersih,
    });

    return res.status(201).json({
      message: "Jenis surat berhasil ditambahkan.",
      data,
    });
  } catch (error) {
    console.error("Error menambahkan jenis surat:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Nama jenis surat sudah tersedia.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Data jenis surat tidak valid.",
      });
    }

    return res.status(500).json({
      message: "Terjadi kesalahan saat menambahkan jenis surat.",
    });
  }
};

// MENGUBAH JENIS SURAT
export const ubahJenisSurat = async (req, res) => {
  try {
    const { id } = req.params;
    const { namaSurat, deskripsi, aktif } = req.body;

    if (!idValid(id)) {
      return res.status(400).json({
        message: "ID jenis surat tidak valid.",
      });
    }

    const updateData = {};

    if (namaSurat !== undefined) {
      if (
        typeof namaSurat !== "string" ||
        !namaSurat.trim()
      ) {
        return res.status(400).json({
          message: "Nama surat tidak boleh kosong.",
        });
      }

      const namaBersih = namaSurat.trim();

      if (namaBersih.length < 2 || namaBersih.length > 100) {
        return res.status(400).json({
          message: "Nama surat harus terdiri dari 2 sampai 100 karakter.",
        });
      }

      updateData.namaSurat = namaBersih;
    }

    if (deskripsi !== undefined) {
      if (typeof deskripsi !== "string") {
        return res.status(400).json({
          message: "Deskripsi harus berupa teks.",
        });
      }

      const deskripsiBersih = deskripsi.trim();

      if (deskripsiBersih.length > 500) {
        return res.status(400).json({
          message: "Deskripsi maksimal 500 karakter.",
        });
      }

      updateData.deskripsi = deskripsiBersih;
    }

    if (aktif !== undefined) {
      if (typeof aktif !== "boolean") {
        return res.status(400).json({
          message: "Status aktif harus berupa true atau false.",
        });
      }

      updateData.aktif = aktif;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        message: "Tidak ada data yang dikirim untuk diperbarui.",
      });
    }

    const data = await JenisSurat.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!data) {
      return res.status(404).json({
        message: "Jenis surat tidak ditemukan.",
      });
    }

    return res.status(200).json({
      message: "Jenis surat berhasil diperbarui.",
      data,
    });
  } catch (error) {
    console.error("Error mengubah jenis surat:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Nama jenis surat sudah digunakan.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Data jenis surat tidak valid.",
      });
    }

    return res.status(500).json({
      message: "Terjadi kesalahan saat mengubah jenis surat.",
    });
  }
};

// MENGHAPUS JENIS SURAT
export const hapusJenisSurat = async (req, res) => {
  try {
    const { id } = req.params;

    if (!idValid(id)) {
      return res.status(400).json({
        message: "ID jenis surat tidak valid.",
      });
    }

    const jenisSurat = await JenisSurat.findById(id);

    if (!jenisSurat) {
      return res.status(404).json({
        message: "Jenis surat tidak ditemukan.",
      });
    }

    // Periksa apakah jenis surat pernah digunakan
    const sudahDigunakan = await PengajuanSurat.exists({
      jenisSurat: jenisSurat.namaSurat,
    });

    if (sudahDigunakan) {
      return res.status(409).json({
        message:
          "Jenis surat tidak dapat dihapus karena sudah digunakan dalam pengajuan. Silakan nonaktifkan jenis surat tersebut.",
      });
    }

    await JenisSurat.findByIdAndDelete(id);

    return res.status(200).json({
      message: "Jenis surat berhasil dihapus.",
    });
  } catch (error) {
    console.error("Error menghapus jenis surat:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan saat menghapus jenis surat.",
    });
  }
};
