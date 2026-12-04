
import express from "express";

import {
  getJenisSurat,
  tambahJenisSurat,
  ubahJenisSurat,
  hapusJenisSurat,
} from "../controllers/jenisSuratController.js";

import {
  verifyToken,
  verifyAdmin,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Semua pengguna yang sudah login dapat melihat jenis surat
router.get("/", verifyToken, getJenisSurat);

// Hanya admin yang dapat mengelola jenis surat
router.post("/", verifyToken, verifyAdmin, tambahJenisSurat);
router.put("/:id", verifyToken, verifyAdmin, ubahJenisSurat);
router.delete("/:id", verifyToken, verifyAdmin, hapusJenisSurat);

export default router;
