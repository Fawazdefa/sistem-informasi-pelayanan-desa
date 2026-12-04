
import mongoose from "mongoose";
import PengajuanSurat from "../models/PengajuanSurat.js";
import JenisSurat from "../models/JenisSurat.js";

const STATUS_VALID = [
  "menunggu",
  "diproses",
  "disetujui",
  "ditolak",
];

// Memeriksa apakah pengguna adalah admin
const pastikanAdmin = (req, res) => {
  if (req.user?.role !== "admin") {
    res.status(403).json({
      message: "Akses ditolak. Fitur ini hanya untuk admin.",
    });

    return false;
  }

  return true;
};

// Memeriksa ID MongoDB
const idValid = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

// CREATE: masyarakat membuat pengajuan surat
export const buatPengajuan = async (req, res) => {
  try {
    const {
      namaPemohon,
      nik,
      jenisSurat,
      keperluan,
      alamat,
      noHp,
    } = req.body;

    // Membersihkan data input
    const nama =
      typeof namaPemohon === "string"
        ? namaPemohon.trim()
        : "";

    const nomorNik =
      typeof nik === "string"
        ? nik.trim()
        : "";

    const jenis =
      typeof jenisSurat === "string"
        ? jenisSurat.trim()
        : "";

    const tujuan =
      typeof keperluan === "string"
        ? keperluan.trim()
        : "";

    const alamatPemohon =
      typeof alamat === "string"
        ? alamat.trim()
        : "";

    const nomorHp =
      typeof noHp === "string"
        ? noHp.trim()
        : "";

    // Validasi data wajib
    if (
      !nama ||
      !nomorNik ||
      !jenis ||
      !tujuan ||
      !alamatPemohon
    ) {
      return res.status(400).json({
        message:
          "Nama, NIK, jenis surat, keperluan, dan alamat wajib dilengkapi.",
      });
    }

    // Validasi panjang data
    if (nama.length < 3 || nama.length > 100) {
      return res.status(400).json({
        message:
          "Nama pemohon harus terdiri dari 3 sampai 100 karakter.",
      });
    }

    if (!/^\d{16}$/.test(nomorNik)) {
      return res.status(400).json({
        message:
          "NIK harus terdiri dari tepat 16 angka.",
      });
    }

    if (jenis.length > 100) {
      return res.status(400).json({
        message: "Nama jenis surat terlalu panjang.",
      });
    }

    if (tujuan.length < 3 || tujuan.length > 1000) {
      return res.status(400).json({
        message:
          "Keperluan harus terdiri dari 3 sampai 1000 karakter.",
      });
    }

    if (alamatPemohon.length < 5 || alamatPemohon.length > 500) {
      return res.status(400).json({
        message:
          "Alamat harus terdiri dari 5 sampai 500 karakter.",
      });
    }

    if (
      nomorHp &&
      !/^[0-9+\-\s]{8,20}$/.test(nomorHp)
    ) {
      return res.status(400).json({
        message: "Nomor HP tidak valid.",
      });
    }

    // Memastikan jenis surat tersedia dan aktif
    const jenisSuratTersedia =
      await JenisSurat.findOne({
        namaSurat: jenis,
        aktif: true,
      }).lean();

    if (!jenisSuratTersedia) {
      return res.status(400).json({
        message:
          "Jenis surat tidak tersedia atau sudah dinonaktifkan.",
      });
    }

    // Membuat pengajuan
    const pengajuan = await PengajuanSurat.create({
      userId: req.user.id,
      namaPemohon: nama,
      nik: nomorNik,
      jenisSurat: jenisSuratTersedia.namaSurat,
      keperluan: tujuan,
      alamat: alamatPemohon,
      noHp: nomorHp,
    });

    return res.status(201).json({
      message: "Pengajuan surat berhasil dibuat.",
      data: pengajuan,
    });
  } catch (error) {
    console.error("Error buat pengajuan:", error);

    return res.status(500).json({
      message:
        "Terjadi kesalahan saat membuat pengajuan.",
    });
  }
};

// READ: masyarakat melihat pengajuan sendiri,
// admin melihat semua pengajuan
export const getPengajuan = async (req, res) => {
  try {
    const filter =
      req.user.role === "admin"
        ? {}
        : { userId: req.user.id };

    const pengajuan = await PengajuanSurat.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      message: "Data pengajuan berhasil diambil.",
      data: pengajuan,
    });
  } catch (error) {
    console.error("Error mengambil pengajuan:", error);

    return res.status(500).json({
      message: "Gagal mengambil data pengajuan.",
    });
  }
};

// UPDATE: hanya admin yang boleh mengubah status
// dan catatan admin
export const updatePengajuan = async (req, res) => {
  try {
    if (!pastikanAdmin(req, res)) return;

    const { id } = req.params;

    if (!idValid(id)) {
      return res.status(400).json({
        message: "ID pengajuan tidak valid.",
      });
    }

    const { status, catatanAdmin } = req.body;
    const dataUpdate = {};

    // Validasi status
    if (status !== undefined) {
      if (
        typeof status !== "string" ||
        !STATUS_VALID.includes(status)
      ) {
        return res.status(400).json({
          message: "Status pengajuan tidak valid.",
        });
      }

      dataUpdate.status = status;
    }

    // Validasi catatan admin
    if (catatanAdmin !== undefined) {
      if (typeof catatanAdmin !== "string") {
        return res.status(400).json({
          message: "Catatan admin harus berupa teks.",
        });
      }

      const catatan = catatanAdmin.trim();

      if (catatan.length > 500) {
        return res.status(400).json({
          message: "Catatan admin maksimal 500 karakter.",
        });
      }

      dataUpdate.catatanAdmin = catatan;
    }

    if (Object.keys(dataUpdate).length === 0) {
      return res.status(400).json({
        message: "Tidak ada data yang diperbarui.",
      });
    }

    const pengajuan =
      await PengajuanSurat.findByIdAndUpdate(
        id,
        { $set: dataUpdate },
        {
          new: true,
          runValidators: true,
        }
      );

    if (!pengajuan) {
      return res.status(404).json({
        message: "Pengajuan tidak ditemukan.",
      });
    }

    return res.status(200).json({
      message: "Pengajuan berhasil diperbarui.",
      data: pengajuan,
    });
  } catch (error) {
    console.error("Error update pengajuan:", error);

    return res.status(500).json({
      message: "Gagal memperbarui pengajuan.",
    });
  }
};

// DELETE: hanya admin yang boleh menghapus pengajuan
export const hapusPengajuan = async (req, res) => {
  try {
    if (!pastikanAdmin(req, res)) return;

    const { id } = req.params;

    if (!idValid(id)) {
      return res.status(400).json({
        message: "ID pengajuan tidak valid.",
      });
    }

    const pengajuan =
      await PengajuanSurat.findByIdAndDelete(id);

    if (!pengajuan) {
      return res.status(404).json({
        message: "Pengajuan tidak ditemukan.",
      });
    }

    return res.status(200).json({
      message: "Pengajuan berhasil dihapus.",
    });
  } catch (error) {
    console.error("Error hapus pengajuan:", error);

    return res.status(500).json({
      message: "Gagal menghapus pengajuan.",
    });
  }
};
