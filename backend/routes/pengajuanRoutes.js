
import express from "express";

import {
  buatPengajuan,
  getPengajuan,
  updatePengajuan,
  hapusPengajuan,
} from "../controllers/pengajuanController.js";

import {
  verifyToken,
  verifyAdmin,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Masyarakat dan admin yang sudah login
router.post("/", verifyToken, buatPengajuan);
router.get("/", verifyToken, getPengajuan);

// Khusus admin
router.put("/:id", verifyToken, verifyAdmin, updatePengajuan);
router.delete("/:id", verifyToken, verifyAdmin, hapusPengajuan);

export default router;
