
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nama: "",
    nik: "",
    email: "",
    password: "",
    no_hp: "",
    alamat: "",
  });

  const [pesan, setPesan] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    // NIK hanya menerima angka dan maksimal 16 digit
    if (name === "nik") {
      const hanyaAngka = value.replace(/[^0-9]/g, "").slice(0, 16);

      setForm((prev) => ({
        ...prev,
        nik: hanyaAngka,
      }));

      if (pesan) setPesan("");
      return;
    }

    // Nomor HP hanya menerima angka dan maksimal 15 digit
    if (name === "no_hp") {
      const hanyaAngka = value.replace(/[^0-9]/g, "").slice(0, 15);

      setForm((prev) => ({
        ...prev,
        no_hp: hanyaAngka,
      }));

      if (pesan) setPesan("");
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (pesan) setPesan("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setPesan("");

    const nama = form.nama.trim();
    const nik = form.nik.trim();
    const email = form.email.trim().toLowerCase();
    const password = form.password;
    const noHp = form.no_hp.trim();
    const alamat = form.alamat.trim();

    if (nama.length < 3 || nama.length > 100) {
      setPesan("Nama lengkap harus terdiri dari 3–100 karakter.");
      return;
    }

    if (!/^[0-9]{16}$/.test(nik)) {
      setPesan("NIK harus terdiri dari tepat 16 digit angka.");
      return;
    }

    if (email.length > 100) {
      setPesan("Email maksimal 100 karakter.");
      return;
    }

    if (
      password.length < 8 ||
      !/[A-Za-z]/.test(password) ||
      !/\d/.test(password)
    ) {
      setPesan(
        "Password minimal 8 karakter dan harus mengandung huruf serta angka."
      );
      return;
    }

    if (noHp && !/^[0-9]{10,15}$/.test(noHp)) {
      setPesan("Nomor HP harus terdiri dari 10–15 digit angka.");
      return;
    }

    if (alamat.length < 5 || alamat.length > 500) {
      setPesan("Alamat harus terdiri dari 5–500 karakter.");
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/register", {
        nama,
        nik,
        email,
        password,
        no_hp: noHp,
        alamat,
      });

      navigate("/", {
        replace: true,
        state: {
          pesan: "Pendaftaran berhasil! Silakan login.",
        },
      });
    } catch (error) {
      setPesan(
        error.response?.data?.message ||
          "Pendaftaran gagal. Periksa kembali data Anda."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card register-card">
        <div className="auth-icon">🏡</div>

        <h1>Pelayanan Desa</h1>

        <p className="auth-subtitle">
          Buat akun masyarakat untuk menggunakan layanan desa
        </p>

        <h2>Registrasi Akun</h2>

        {pesan && (
          <div className="alert" role="alert">
            {pesan}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label htmlFor="nama">Nama Lengkap</label>

          <input
            id="nama"
            type="text"
            name="nama"
            placeholder="Nama lengkap"
            value={form.nama}
            onChange={handleChange}
            minLength={3}
            maxLength={100}
            autoComplete="name"
            required
            disabled={loading}
          />

          <label htmlFor="nik">NIK</label>

          <input
            id="nik"
            type="text"
            name="nik"
            placeholder="16 digit NIK"
            value={form.nik}
            onChange={handleChange}
            inputMode="numeric"
            pattern="[0-9]{16}"
            maxLength={16}
            required
            disabled={loading}
          />

          <label htmlFor="email">Email</label>

          <input
            id="email"
            type="email"
            name="email"
            placeholder="Alamat email"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            maxLength={100}
            required
            disabled={loading}
          />

          <label htmlFor="password">Password</label>

          <input
            id="password"
            type="password"
            name="password"
            placeholder="Minimal 8 karakter, huruf dan angka"
            value={form.password}
            onChange={handleChange}
            minLength={8}
            autoComplete="new-password"
            required
            disabled={loading}
          />

          <label htmlFor="no_hp">Nomor HP</label>

          <input
            id="no_hp"
            type="text"
            name="no_hp"
            placeholder="Nomor HP (10–15 digit)"
            value={form.no_hp}
            onChange={handleChange}
            inputMode="numeric"
            autoComplete="tel"
            maxLength={15}
            pattern="[0-9]{10,15}"
            disabled={loading}
          />

          <label htmlFor="alamat">Alamat</label>

          <textarea
            id="alamat"
            name="alamat"
            placeholder="Alamat lengkap"
            value={form.alamat}
            onChange={handleChange}
            minLength={5}
            maxLength={500}
            autoComplete="street-address"
            required
            disabled={loading}
          />

          <button type="submit" disabled={loading}>
            {loading ? "Mendaftar..." : "Daftar Akun"}
          </button>
        </form>

        <p className="auth-footer">
          Sudah punya akun? <Link to="/">Login di sini</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
