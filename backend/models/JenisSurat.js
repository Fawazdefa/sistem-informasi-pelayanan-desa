
import mongoose from "mongoose";

const jenisSuratSchema = new mongoose.Schema(
  {
    namaSurat: {
      type: String,
      required: [true, "Nama surat wajib diisi."],
      unique: true,
      trim: true,
      minlength: [2, "Nama surat minimal 2 karakter."],
      maxlength: [100, "Nama surat maksimal 100 karakter."],
    },

    deskripsi: {
      type: String,
      default: "",
      trim: true,
      maxlength: [500, "Deskripsi maksimal 500 karakter."],
    },

    aktif: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const JenisSurat = mongoose.model(
  "JenisSurat",
  jenisSuratSchema
);

export default JenisSurat;
