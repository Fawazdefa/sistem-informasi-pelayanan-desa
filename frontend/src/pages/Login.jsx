
import { useState } from "react";
import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";
import api from "../services/api";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [pesan, setPesan] = useState(
    location.state?.pesan || ""
  );

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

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
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email: form.email.trim(),
        password: form.password,
      });

      const { token, user } = response.data;

      if (!token || !user || !user.role) {
        throw new Error(
          "Respons login dari server tidak valid."
        );
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      if (user.role === "admin") {
        navigate("/dashboard", { replace: true });
      } else {
        navigate("/pengajuan", { replace: true });
      }
    } catch (error) {
      setPesan(
        error.response?.data?.message ||
          error.message ||
          "Login gagal. Periksa koneksi server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-icon">🏡</div>

        <h1>Pelayanan Desa</h1>

        <p className="auth-subtitle">
          Sistem Informasi Pelayanan Administrasi Desa
        </p>

        <h2>Selamat Datang</h2>

        <p>Silakan login ke akun Anda</p>

        {pesan && (
          <div className="alert" role="alert">
            {pesan}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label htmlFor="email">Email</label>

          <input
            id="email"
            type="email"
            name="email"
            placeholder="Masukkan email"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            required
            disabled={loading}
          />

          <label htmlFor="password">Password</label>

          <input
            id="password"
            type="password"
            name="password"
            placeholder="Masukkan password"
            value={form.password}
            onChange={handleChange}
            autoComplete="current-password"
            required
            disabled={loading}
          />

          <button type="submit" disabled={loading}>
            {loading ? "Memproses..." : "Login"}
          </button>
        </form>

        <p className="auth-footer">
          Belum punya akun?{" "}
          <Link to="/register">Daftar sekarang</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
