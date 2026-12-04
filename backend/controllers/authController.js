
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.js";

// Validasi format email
const emailValid = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// REGISTRASI MASYARAKAT
export const register = async (req, res) => {
  try {
    const {
      nama,
      nik,
      email,
      password,
      no_hp,
      alamat,
    } = req.body;

    // Validasi tipe data
    if (
      typeof nama !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        message: "Data registrasi tidak valid.",
      });
    }

    const namaBersih = nama.trim();
    const emailBersih = email.trim().toLowerCase();
    const nikBersih =
      typeof nik === "string" ? nik.trim() : "";

    const alamatBersih =
      typeof alamat === "string" ? alamat.trim() : "";

    const hpBersih =
      typeof no_hp === "string" ? no_hp.trim() : "";

    // Validasi data wajib
    if (!namaBersih || !emailBersih || !password) {
      return res.status(400).json({
        message: "Nama, email, dan password wajib diisi.",
      });
    }

    // Validasi nama
    if (namaBersih.length < 3 || namaBersih.length > 100) {
      return res.status(400).json({
        message: "Nama harus terdiri dari 3 sampai 100 karakter.",
      });
    }

    // Validasi email
    if (
      emailBersih.length > 254 ||
      !emailValid(emailBersih)
    ) {
      return res.status(400).json({
        message: "Format email tidak valid.",
      });
    }

    // Validasi NIK jika diisi
    if (nikBersih && !/^\d{16}$/.test(nikBersih)) {
      return res.status(400).json({
        message: "NIK harus terdiri dari tepat 16 angka.",
      });
    }

    // Validasi password
    if (
      password.length < 8 ||
      password.length > 72 ||
      !/[A-Za-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      return res.status(400).json({
        message:
          "Password minimal 8 karakter dan harus mengandung huruf serta angka.",
      });
    }

    // Validasi nomor HP jika diisi
    if (
      hpBersih &&
      !/^[0-9+\-\s]{8,20}$/.test(hpBersih)
    ) {
      return res.status(400).json({
        message: "Nomor HP tidak valid.",
      });
    }

    // Validasi alamat jika diisi
    if (alamatBersih.length > 500) {
      return res.status(400).json({
        message: "Alamat maksimal 500 karakter.",
      });
    }

    // Cek email yang sudah terdaftar
    const emailAda = await User.findOne({
      email: emailBersih,
    });

    if (emailAda) {
      return res.status(409).json({
        message: "Email sudah terdaftar.",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Membuat akun masyarakat
    const user = await User.create({
      nama: namaBersih,
      nik: nikBersih || null,
      email: emailBersih,
      password: hashedPassword,
      no_hp: hpBersih || null,
      alamat: alamatBersih || null,
      role: "masyarakat",
    });

    return res.status(201).json({
      message: "Registrasi berhasil.",
      user: {
        id: user._id,
        nama: user.nama,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Error registrasi:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email atau data akun sudah terdaftar.",
      });
    }

    return res.status(500).json({
      message: "Terjadi kesalahan saat registrasi.",
    });
  }
};

// LOGIN ADMIN DAN MASYARAKAT
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validasi tipe data
    if (
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        message: "Email dan password wajib diisi.",
      });
    }

    const emailBersih = email.trim().toLowerCase();

    if (!emailBersih || !password) {
      return res.status(400).json({
        message: "Email dan password wajib diisi.",
      });
    }

    // Validasi email
    if (
      emailBersih.length > 254 ||
      !emailValid(emailBersih)
    ) {
      return res.status(400).json({
        message: "Format email tidak valid.",
      });
    }

    // Pastikan JWT_SECRET tersedia
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET belum dikonfigurasi.");

      return res.status(500).json({
        message: "Konfigurasi autentikasi server bermasalah.",
      });
    }

    // Cari akun dan ambil password secara eksplisit
    // karena field password menggunakan select: false
    const user = await User.findOne({
      email: emailBersih,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Email atau password salah.",
      });
    }

    // Periksa password
    const passwordCocok = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordCocok) {
      return res.status(401).json({
        message: "Email atau password salah.",
      });
    }

    // Pastikan role valid
    if (!["admin", "masyarakat"].includes(user.role)) {
      return res.status(403).json({
        message: "Role akun tidak valid.",
      });
    }

    // Membuat token JWT
    const token = jwt.sign(
      {
        id: user._id.toString(),
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    return res.status(200).json({
      message: "Login berhasil.",
      token,
      user: {
        id: user._id,
        nama: user.nama,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Error login:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan saat login.",
    });
  }
};
