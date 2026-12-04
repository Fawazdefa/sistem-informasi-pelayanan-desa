
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/authRoutes.js";
import pengajuanRoutes from "./routes/pengajuanRoutes.js";
import jenisSuratRoutes from "./routes/jenisSuratRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Validasi konfigurasi MongoDB
if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI belum dikonfigurasi di file .env");
  process.exit(1);
}

// Middleware CORS
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
    ],
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Middleware JSON
app.use(express.json({ limit: "1mb" }));

// Route utama
app.get("/", (req, res) => {
  res.status(200).json({
    message: "API Sistem Informasi Pelayanan Desa berjalan!",
  });
});

// Route autentikasi
app.use("/api/auth", authRoutes);

// Route pengajuan surat
app.use("/api/pengajuan", pengajuanRoutes);

// Route jenis surat
app.use("/api/jenis-surat", jenisSuratRoutes);

// Penanganan route yang tidak ditemukan
app.use((req, res) => {
  res.status(404).json({
    message: "Endpoint API tidak ditemukan.",
  });
});

// Penanganan error JSON dan error server
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({
      message: "Format JSON yang dikirim tidak valid.",
    });
  }

  console.error("Error server:", error);

  return res.status(500).json({
    message: "Terjadi kesalahan pada server.",
  });
});

// Koneksi MongoDB dan menjalankan server
const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB berhasil terhubung!");

    app.listen(PORT, () => {
      console.log(`Server berjalan di http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Koneksi MongoDB gagal:", error.message);
    process.exit(1);
  }
};

startServer();
