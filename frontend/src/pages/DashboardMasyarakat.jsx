
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function DashboardMasyarakat() {
  const [namaPengguna] = useState(() => {
    try {
      const user = JSON.parse(
        localStorage.getItem("user") || "null"
      );

      return typeof user?.nama === "string"
        ? user.nama.trim()
        : "";
    } catch {
      return "";
    }
  });

  const [pengajuan, setPengajuan] = useState([]);
  const [daftarJenisSurat, setDaftarJenisSurat] = useState([]);

  const [loading, setLoading] = useState(true);
  const [gagalMemuatPengajuan, setGagalMemuatPengajuan] = useState(false);
  const [gagalMemuatJenisSurat, setGagalMemuatJenisSurat] = useState(false);
  const [mengirim, setMengirim] = useState(false);

  const [pesan, setPesan] = useState({
    teks: "",
    tipe: "",
  });

  const [form, setForm] = useState({
    namaPemohon: "",
    nik: "",
    jenisSurat: "",
    keperluan: "",
    alamat: "",
    noHp: "",
  });

  const navigate = useNavigate();

  // Format tanggal dan waktu pengajuan
  const formatTanggal = (tanggal) => {
    if (!tanggal) return "-";

    const date = new Date(tanggal);

    if (Number.isNaN(date.getTime())) return "-";

    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  // Menampilkan notifikasi
  const tampilkanPesan = (teks, tipe) => {
    setPesan({ teks, tipe });
  };

  // Mengambil daftar jenis surat
  const ambilDaftarJenisSurat = async () => {
    try {
      const response = await api.get("/jenis-surat");

      setDaftarJenisSurat(response.data.data || []);
      setGagalMemuatJenisSurat(false);
    } catch (error) {
      setGagalMemuatJenisSurat(true);

      tampilkanPesan(
        error.response?.data?.message ||
          "Gagal mengambil pilihan jenis surat.",
        "error"
      );
    }
  };

  // Mengambil riwayat pengajuan
  const ambilPengajuan = async () => {
    setLoading(true);

    try {
      const response = await api.get("/pengajuan");

      setPengajuan(response.data.data || []);
      setGagalMemuatPengajuan(false);
    } catch (error) {
      setGagalMemuatPengajuan(true);

      tampilkanPesan(
        error.response?.data?.message ||
          "Gagal mengambil riwayat pengajuan.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  // Mengambil data ketika halaman pertama kali dibuka
  useEffect(() => {
    let masihAktif = true;

    const muatData = async () => {
      try {
        const [hasilPengajuan, hasilJenisSurat] = await Promise.allSettled([
          api.get("/pengajuan"),
          api.get("/jenis-surat"),
        ]);

        if (!masihAktif) return;

        if (hasilPengajuan.status === "fulfilled") {
          setPengajuan(hasilPengajuan.value.data.data || []);
          setGagalMemuatPengajuan(false);
        } else {
          setGagalMemuatPengajuan(true);

          tampilkanPesan(
            hasilPengajuan.reason.response?.data?.message ||
              "Gagal mengambil riwayat pengajuan.",
            "error"
          );
        }

        if (hasilJenisSurat.status === "fulfilled") {
          setDaftarJenisSurat(hasilJenisSurat.value.data.data || []);
          setGagalMemuatJenisSurat(false);
        } else {
          setGagalMemuatJenisSurat(true);

          tampilkanPesan(
            hasilJenisSurat.reason.response?.data?.message ||
              "Gagal mengambil pilihan jenis surat.",
            "error"
          );
        }
      } finally {
        if (masihAktif) {
          setLoading(false);
        }
      }
    };

    muatData();

    return () => {
      masihAktif = false;
    };
  }, []);

  // Mengubah isi form
  const handleChange = (e) => {
    const { name, value } = e.target;

    // NIK hanya menerima angka dan maksimal 16 digit
    if (name === "nik") {
      const hanyaAngka = value.replace(/[^0-9]/g, "").slice(0, 16);

      setForm((sebelumnya) => ({
        ...sebelumnya,
        nik: hanyaAngka,
      }));

      return;
    }

    // No. HP hanya menerima angka dan maksimal 15 digit
    if (name === "noHp") {
      const hanyaAngka = value.replace(/[^0-9]/g, "").slice(0, 15);

      setForm((sebelumnya) => ({
        ...sebelumnya,
        noHp: hanyaAngka,
      }));

      return;
    }

    setForm((sebelumnya) => ({
      ...sebelumnya,
      [name]: value,
    }));
  };

  // Validasi form sebelum dikirim
  const validasiForm = () => {
    if (form.namaPemohon.trim().length < 3) {
      return "Nama lengkap minimal 3 karakter.";
    }

    if (form.namaPemohon.trim().length > 100) {
      return "Nama lengkap maksimal 100 karakter.";
    }

    if (!/^[0-9]{16}$/.test(form.nik)) {
      return "NIK harus terdiri dari tepat 16 digit angka.";
    }

    if (!form.jenisSurat) {
      return "Silakan pilih jenis surat.";
    }

    if (form.jenisSurat.length > 100) {
      return "Nama jenis surat terlalu panjang.";
    }

    if (form.keperluan.trim().length < 3) {
      return "Keperluan minimal 3 karakter.";
    }

    if (form.keperluan.trim().length > 1000) {
      return "Keperluan maksimal 1.000 karakter.";
    }

    if (form.alamat.trim().length < 5) {
      return "Alamat minimal 5 karakter.";
    }

    if (form.alamat.trim().length > 500) {
      return "Alamat maksimal 500 karakter.";
    }

    if (!/^[0-9]{10,15}$/.test(form.noHp)) {
      return "Nomor HP harus terdiri dari 10 sampai 15 digit angka.";
    }

    return "";
  };

  // Mengirim pengajuan surat
  const kirimPengajuan = async (e) => {
    e.preventDefault();

    if (mengirim) return;

    const kesalahan = validasiForm();

    if (kesalahan) {
      tampilkanPesan(kesalahan, "error");
      return;
    }

    setMengirim(true);
    setPesan({ teks: "", tipe: "" });

    try {
      await api.post("/pengajuan", {
        ...form,
        namaPemohon: form.namaPemohon.trim(),
        keperluan: form.keperluan.trim(),
        alamat: form.alamat.trim(),
        noHp: form.noHp,
      });

      tampilkanPesan(
        "Pengajuan surat berhasil dikirim!",
        "success"
      );

      setForm({
        namaPemohon: "",
        nik: "",
        jenisSurat: "",
        keperluan: "",
        alamat: "",
        noHp: "",
      });

      await ambilPengajuan();
    } catch (error) {
      tampilkanPesan(
        error.response?.data?.message ||
          "Pengajuan gagal dikirim.",
        "error"
      );
    } finally {
      setMengirim(false);
    }
  };

  // Keluar dari akun
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Dashboard Masyarakat</h1>

          <p>Sistem Informasi Pelayanan Desa</p>

          <p>
            Selamat datang,{" "}
            <strong>
              {namaPengguna || "Masyarakat"}!
            </strong>{" "}
            👋
          </p>
        </div>

        <button onClick={logout}>Keluar</button>
      </header>

      <main className="dashboard-content">
        {/* Notifikasi */}
        {pesan.teks && (
          <div
            className={`notifikasi notifikasi-${pesan.tipe}`}
            role="alert"
          >
            <span>{pesan.teks}</span>

            <button
              type="button"
              onClick={() => setPesan({ teks: "", tipe: "" })}
              aria-label="Tutup notifikasi"
            >
              ×
            </button>
          </div>
        )}

        {/* Form Pengajuan Surat */}
        <section className="dashboard-card">
          <h2>Form Pengajuan Surat</h2>
          <p>
            Silakan lengkapi data untuk mengajukan surat.
          </p>

          {gagalMemuatJenisSurat ? (
            <div>
              <p>
                Pilihan jenis surat gagal dimuat. Silakan coba
                mengambil data kembali.
              </p>

              <button
                type="button"
                onClick={ambilDaftarJenisSurat}
              >
                Coba Lagi
              </button>
            </div>
          ) : (
            <form
              onSubmit={kirimPengajuan}
              className="form-dashboard"
            >
              <input
                type="text"
                name="namaPemohon"
                placeholder="Nama lengkap"
                value={form.namaPemohon}
                onChange={handleChange}
                minLength={3}
                maxLength={100}
                required
              />

              <input
                type="text"
                name="nik"
                placeholder="NIK (16 digit)"
                value={form.nik}
                onChange={handleChange}
                inputMode="numeric"
                maxLength={16}
                required
                pattern="[0-9]{16}"
              />

              <select
                name="jenisSurat"
                value={form.jenisSurat}
                onChange={handleChange}
                required
                disabled={daftarJenisSurat.length === 0}
              >
                <option value="">
                  {daftarJenisSurat.length === 0
                    ? "Belum ada jenis surat tersedia"
                    : "Pilih jenis surat"}
                </option>

                {daftarJenisSurat.map((item) => (
                  <option
                    key={item._id}
                    value={item.namaSurat}
                  >
                    {item.namaSurat}
                  </option>
                ))}
              </select>

              <textarea
                name="keperluan"
                placeholder="Keperluan pengajuan surat"
                value={form.keperluan}
                onChange={handleChange}
                minLength={3}
                maxLength={1000}
                required
              />

              <textarea
                name="alamat"
                placeholder="Alamat lengkap"
                value={form.alamat}
                onChange={handleChange}
                minLength={5}
                maxLength={500}
                required
              />

              <input
                type="text"
                name="noHp"
                placeholder="Nomor HP (10–15 digit)"
                value={form.noHp}
                onChange={handleChange}
                inputMode="numeric"
                maxLength={15}
                required
                pattern="[0-9]{10,15}"
              />

              <button
                type="submit"
                disabled={mengirim || daftarJenisSurat.length === 0}
              >
                {mengirim
                  ? "Mengirim..."
                  : "Kirim Pengajuan"}
              </button>
            </form>
          )}
        </section>

        {/* Riwayat Pengajuan Surat */}
        <section className="dashboard-card">
          <h2>Riwayat Pengajuan Saya</h2>

          {loading ? (
            <p>Memuat riwayat pengajuan...</p>
          ) : gagalMemuatPengajuan ? (
            <div>
              <p>Riwayat pengajuan gagal dimuat.</p>

              <button
                type="button"
                onClick={ambilPengajuan}
              >
                Coba Lagi
              </button>
            </div>
          ) : pengajuan.length === 0 ? (
            <p>Belum ada riwayat pengajuan.</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Tanggal Pengajuan</th>
                    <th>Jenis Surat</th>
                    <th>Keperluan</th>
                    <th>Status</th>
                    <th>Catatan Admin</th>
                  </tr>
                </thead>

                <tbody>
                  {pengajuan.map((item) => (
                    <tr key={item._id}>
                      <td>{formatTanggal(item.createdAt)}</td>
                      <td>{item.jenisSurat}</td>
                      <td>{item.keperluan}</td>

                      <td>
                        <span
                          className={`status status-${item.status}`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td>
                        {item.catatanAdmin || "Belum ada catatan"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default DashboardMasyarakat;
