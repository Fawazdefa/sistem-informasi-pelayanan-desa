
import mongoose from "mongoose";

const pengajuanSuratSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "ID pengguna wajib diisi."],
    },

    namaPemohon: {
      type: String,
      required: [true, "Nama pemohon wajib diisi."],
      trim: true,
      minlength: [3, "Nama pemohon minimal 3 karakter."],
      maxlength: [100, "Nama pemohon maksimal 100 karakter."],
    },

    nik: {
      type: String,
      required: [true, "NIK wajib diisi."],
      trim: true,
      match: [/^[0-9]{16}$/, "NIK harus terdiri dari 16 angka."],
    },

    jenisSurat: {
      type: String,
      required: [true, "Jenis surat wajib diisi."],
      trim: true,
      maxlength: [100, "Jenis surat maksimal 100 karakter."],
    },

    keperluan: {
      type: String,
      required: [true, "Keperluan wajib diisi."],
      trim: true,
      minlength: [3, "Keperluan minimal 3 karakter."],
      maxlength: [1000, "Keperluan maksimal 1000 karakter."],
    },

    alamat: {
      type: String,
      required: [true, "Alamat wajib diisi."],
      trim: true,
      minlength: [5, "Alamat minimal 5 karakter."],
      maxlength: [500, "Alamat maksimal 500 karakter."],
    },

    noHp: {
      type: String,
      trim: true,
      default: "",
      maxlength: [20, "Nomor HP maksimal 20 karakter."],
    },

    status: {
      type: String,
      enum: {
        values: ["menunggu", "diproses", "disetujui", "ditolak"],
        message: "Status pengajuan tidak valid.",
      },
      default: "menunggu",
    },

    catatanAdmin: {
      type: String,
      trim: true,
      default: "",
      maxlength: [500, "Catatan admin maksimal 500 karakter."],
    },
  },
  {
    timestamps: true,
  }
);

const PengajuanSurat = mongoose.model(
  "PengajuanSurat",
  pengajuanSuratSchema
);

export default PengajuanSurat;
