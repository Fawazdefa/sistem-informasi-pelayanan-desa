
import express from "express";
import {
  register,
  login,
} from "../controllers/authController.js";

const router = express.Router();

// Registrasi akun masyarakat
router.post("/register", register);

// Login admin dan masyarakat
router.post("/login", login);

export default router;
