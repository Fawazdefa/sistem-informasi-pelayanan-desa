
import { useEffect, useState } from "react";
import api from "../services/api";

function KelolaJenisSurat() {
  const [jenisSurat, setJenisSurat] = useState([]);

  const [form, setForm] = useState({
    namaSurat: "",
    deskripsi: "",
  });

  const [editId, setEditId] = useState(null);
  const [pesan, setPesan] = useState("");
  const [loading, setLoading] = useState(false);
  const [memuatData, setMemuatData] = useState(true);
  const [gagalMemuat, setGagalMemuat] = useState(false);

  // Mengambil data jenis surat
  const ambilJenisSurat = async () => {
    setMemuatData(true);

    try {
      const response = await api.get("/jenis-surat");

      setJenisSurat(response.data.data || []);
      setGagalMemuat(false);

      return true;
    } catch (error) {
      setGagalMemuat(true);

      setPesan(
        error.response?.data?.message ||
          "Gagal mengambil data jenis surat."
      );

      return false;
    } finally {
      setMemuatData(false);
    }
  };

  // Mengambil data ketika halaman pertama kali dibuka
  useEffect(() => {
    ambilJenisSurat();
  }, []);

  // Mencoba mengambil data kembali
  const muatUlangJenisSurat = async () => {
    setPesan("");
    await ambilJenisSurat();
  };

  // Mengubah input form
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (pesan) setPesan("");
  };

  // Mengosongkan form
  const resetForm = () => {
    setForm({
      namaSurat: "",
      deskripsi: "",
    });

    setEditId(null);
  };

  // Menambah atau memperbarui jenis surat
  const simpanJenisSurat = async (e) => {
    e.preventDefault();

    if (loading) return;

    const namaSurat = form.namaSurat.trim();
    const deskripsi = form.deskripsi.trim();

    if (namaSurat.length < 2 || namaSurat.length > 100) {
      setPesan(
        "Nama surat harus terdiri dari 2 sampai 100 karakter."
      );
      return;
    }

    if (deskripsi.length > 500) {
      setPesan("Deskripsi maksimal 500 karakter.");
      return;
    }

    setLoading(true);
    setPesan("");

    try {
      const data = {
        namaSurat,
        deskripsi,
      };

      if (editId) {
        await api.put(`/jenis-surat/${editId}`, data);
        setPesan("Jenis surat berhasil diperbarui.");
      } else {
        await api.post("/jenis-surat", data);
        setPesan("Jenis surat berhasil ditambahkan.");
      }

      resetForm();
      await ambilJenisSurat();
    } catch (error) {
      setPesan(
        error.response?.data?.message ||
          "Gagal menyimpan jenis surat."
      );
    } finally {
      setLoading(false);
    }
  };

  // Mengisi form untuk diedit
  const mulaiEdit = (item) => {
    setEditId(item._id);

    setForm({
      namaSurat: item.namaSurat,
      deskripsi: item.deskripsi || "",
    });

    setPesan("");
  };

  // Mengaktifkan atau menonaktifkan jenis surat
  const ubahAktif = async (item) => {
    if (loading) return;

    setLoading(true);
    setPesan("");

    try {
      await api.put(`/jenis-surat/${item._id}`, {
        aktif: !item.aktif,
      });

      setPesan("Status jenis surat berhasil diubah.");
      await ambilJenisSurat();
    } catch (error) {
      setPesan(
        error.response?.data?.message ||
          "Gagal mengubah status jenis surat."
      );
    } finally {
      setLoading(false);
    }
  };

  // Menghapus jenis surat
  const hapusJenisSurat = async (id) => {
    if (loading) return;

    const yakin = window.confirm(
      "Yakin ingin menghapus jenis surat ini?"
    );

    if (!yakin) return;

    setLoading(true);
    setPesan("");

    try {
      await api.delete(`/jenis-surat/${id}`);

      setPesan("Jenis surat berhasil dihapus.");

      if (editId === id) {
        resetForm();
      }

      await ambilJenisSurat();
    } catch (error) {
      setPesan(
        error.response?.data?.message ||
          "Gagal menghapus jenis surat."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      className="dashboard-card"
      aria-busy={loading || memuatData}
    >
      <h2>Kelola Jenis Surat</h2>

      <p>
        Tambahkan dan atur jenis surat yang dapat diajukan
        oleh masyarakat.
      </p>

      <form
        onSubmit={simpanJenisSurat}
        className="form-dashboard"
      >
        <label htmlFor="namaSurat">Nama Jenis Surat</label>

        <input
          id="namaSurat"
          type="text"
          name="namaSurat"
          placeholder="Contoh: Surat Keterangan Domisili"
          value={form.namaSurat}
          onChange={handleChange}
          minLength={2}
          maxLength={100}
          required
          disabled={loading}
        />

        <label htmlFor="deskripsi">Deskripsi</label>

        <textarea
          id="deskripsi"
          name="deskripsi"
          placeholder="Masukkan deskripsi jenis surat"
          value={form.deskripsi}
          onChange={handleChange}
          maxLength={500}
          disabled={loading}
        />

        <div className="aksi-form">
          <button type="submit" disabled={loading}>
            {loading
              ? "Memproses..."
              : editId
                ? "Simpan Perubahan"
                : "Tambah Jenis Surat"}
          </button>

          {editId && (
            <button
              type="button"
              className="button-secondary"
              onClick={resetForm}
              disabled={loading}
            >
              Batal Edit
            </button>
          )}
        </div>
      </form>

      {pesan && (
        <p
          className="pesan-jenis"
          role="status"
          aria-live="polite"
        >
          {pesan}
        </p>
      )}

      <div className="bagian-daftar-jenis">
        <h3>Daftar Jenis Surat</h3>

        {memuatData ? (
          <p role="status">Memuat data jenis surat...</p>
        ) : gagalMemuat ? (
          <div>
            <p role="alert">
              Data jenis surat gagal dimuat. Periksa koneksi
              backend, kemudian coba kembali.
            </p>

            <button
              type="button"
              onClick={muatUlangJenisSurat}
              disabled={memuatData}
            >
              Coba Lagi
            </button>
          </div>
        ) : jenisSurat.length === 0 ? (
          <p>Belum ada jenis surat.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Nama Surat</th>
                  <th>Deskripsi</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {jenisSurat.map((item) => (
                  <tr key={item._id}>
                    <td>{item.namaSurat}</td>

                    <td>{item.deskripsi || "-"}</td>

                    <td>
                      <span
                        className={`status ${
                          item.aktif
                            ? "status-disetujui"
                            : "status-ditolak"
                        }`}
                      >
                        {item.aktif ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>

                    <td>
                      <div className="aksi-tabel">
                        <button
                          type="button"
                          onClick={() => mulaiEdit(item)}
                          disabled={loading}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="button-secondary"
                          onClick={() => ubahAktif(item)}
                          disabled={loading}
                        >
                          {item.aktif
                            ? "Nonaktifkan"
                            : "Aktifkan"}
                        </button>

                        <button
                          type="button"
                          className="button-danger"
                          onClick={() =>
                            hapusJenisSurat(item._id)
                          }
                          disabled={loading}
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

export default KelolaJenisSurat;
