
import jwt from "jsonwebtoken";

// VERIFIKASI TOKEN JWT
export const verifyToken = (req, res, next) => {
  try {
    // Pastikan JWT_SECRET tersedia
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET belum dikonfigurasi.");

      return res.status(500).json({
        message: "Konfigurasi autentikasi server bermasalah.",
      });
    }

    const authHeader = req.headers.authorization;

    // Periksa header Authorization
    if (
      !authHeader ||
      !authHeader.startsWith("Bearer ")
    ) {
      return res.status(401).json({
        message: "Token tidak ditemukan. Silakan login.",
      });
    }

    const token = authHeader.slice(7).trim();

    if (!token) {
      return res.status(401).json({
        message: "Token tidak ditemukan. Silakan login.",
      });
    }

    // Verifikasi token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Pastikan payload token memiliki data yang diperlukan
    if (
      !decoded ||
      typeof decoded !== "object" ||
      !decoded.id ||
      !["admin", "masyarakat"].includes(decoded.role)
    ) {
      return res.status(401).json({
        message: "Data token tidak valid. Silakan login kembali.",
      });
    }

    // Simpan identitas pengguna ke request
    req.user = {
      id: decoded.id,
      role: decoded.role,
    };

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        message: "Sesi login sudah berakhir. Silakan login kembali.",
      });
    }

    return res.status(401).json({
      message: "Token tidak valid. Silakan login kembali.",
    });
  }
};

// VERIFIKASI KHUSUS ADMIN
export const verifyAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      message: "Silakan login terlebih dahulu.",
    });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Akses hanya diperbolehkan untuk admin.",
    });
  }

  next();
};
