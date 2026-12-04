
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "./models/user.js";

dotenv.config();

const buatAdmin = async () => {
  try {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    const nama = process.env.ADMIN_NAMA?.trim() || "Administrator";

    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI belum diisi di file .env");
    }

    if (!email || !password) {
      throw new Error(
        "ADMIN_EMAIL dan ADMIN_PASSWORD harus diisi di file .env"
      );
    }

    if (password.length < 8) {
      throw new Error("Password admin minimal 8 karakter.");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    const adminSudahAda = await User.findOne({ email });

    if (adminSudahAda) {
      console.log(
        "Email tersebut sudah terdaftar. Tidak ada perubahan akun."
      );
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await User.create({
      nama,
      email,
      password: hashedPassword,
      role: "admin"
    });

    console.log("Akun admin berhasil dibuat!");
  } catch (error) {
    console.error("Gagal membuat admin:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

buatAdmin();
