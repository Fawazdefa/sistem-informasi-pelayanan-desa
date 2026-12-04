
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    nama: {
      type: String,
      required: [true, "Nama wajib diisi."],
      trim: true,
      minlength: [3, "Nama minimal 3 karakter."],
      maxlength: [100, "Nama maksimal 100 karakter."],
    },

    nik: {
      type: String,
      default: null,
      trim: true,
      validate: {
        validator: (value) =>
          value === null ||
          value === "" ||
          /^\d{16}$/.test(value),
        message: "NIK harus terdiri dari tepat 16 angka.",
      },
    },

    email: {
      type: String,
      required: [true, "Email wajib diisi."],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [254, "Email terlalu panjang."],
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Format email tidak valid.",
      ],
    },

    password: {
      type: String,
      required: [true, "Password wajib diisi."],
      select: false,
    },

    no_hp: {
      type: String,
      default: null,
      trim: true,
      validate: {
        validator: (value) =>
          value === null ||
          value === "" ||
          /^[0-9+\-\s]{8,20}$/.test(value),
        message: "Nomor HP tidak valid.",
      },
    },

    alamat: {
      type: String,
      default: null,
      trim: true,
      maxlength: [500, "Alamat maksimal 500 karakter."],
    },

    role: {
      type: String,
      enum: ["admin", "masyarakat"],
      default: "masyarakat",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

export default User;
