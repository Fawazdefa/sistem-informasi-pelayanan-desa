
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import KelolaJenisSurat from "../components/KelolaJenisSurat";

function DashboardAdmin() {
  const [pengajuan, setPengajuan] = useState([]);
  const [catatan, setCatatan] = useState({});
  const [loading, setLoading] = useState(true);
  const [gagalMemuat, setGagalMemuat] = useState(false);

  const [menyimpan, setMenyimpan] = useState({});
  const [memperbaruiStatus, setMemperbaruiStatus] = useState({});
  const [menghapus, setMenghapus] = useState({});

  const [kataKunci, setKataKunci] = useState("");
  const [filterStatus, setFilterStatus] = useState("semua");

  const [pesan, setPesan] = useState({
    teks: "",
    tipe: "",
  });

  // Pengunci agar operasi pada pengajuan yang sama
  // tidak berjalan secara bersamaan.
  const operasiAktif = useRef({});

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

  // Notifikasi
  const tampilkanPesan = (teks, tipe) => {
    setPesan({ teks, tipe });
  };

  // Statistik pengajuan
  const totalPengajuan = pengajuan.length;

  const jumlahMenunggu = pengajuan.filter(
    (item) => item.status === "menunggu"
  ).length;

  const jumlahDiproses = pengajuan.filter(
    (item) => item.status === "diproses"
  ).length;

  const jumlahDisetujui = pengajuan.filter(
    (item) => item.status === "disetujui"
  ).length;

  const jumlahDitolak = pengajuan.filter(
    (item) => item.status === "ditolak"
  ).length;

  // Pencarian dan filter
  const pengajuanDifilter = pengajuan.filter((item) => {
    const keyword = kataKunci.toLowerCase().trim();

    const nama = String(item.namaPemohon || "").toLowerCase();
    const nik = String(item.nik || "").toLowerCase();
    const jenis = String(item.jenisSurat || "").toLowerCase();

    const cocokPencarian =
      nama.includes(keyword) ||
      nik.includes(keyword) ||
      jenis.includes(keyword);

    const cocokStatus =
      filterStatus === "semua" ||
      item.status === filterStatus;

    return cocokPencarian && cocokStatus;
  });

  // Mengambil data pengajuan
  const ambilPengajuan = async () => {
    try {
      const response = await api.get("/pengajuan");
      const data = response.data.data || [];

      setPengajuan(data);
      setGagalMemuat(false);

      setCatatan((sebelumnya) => {
        const catatanBaru = { ...sebelumnya };

        data.forEach((item) => {
          if (catatanBaru[item._id] === undefined) {
            catatanBaru[item._id] =
              item.catatanAdmin || "";
          }
        });

        return catatanBaru;
      });

      return true;
    } catch (error) {
      setGagalMemuat(true);

      tampilkanPesan(
        error.response?.data?.message ||
          "Gagal mengambil data pengajuan.",
        "error"
      );

      return false;
    } finally {
      setLoading(false);
    }
  };

  // Memuat ulang data pengajuan
  const muatUlangPengajuan = async () => {
    setLoading(true);
    await ambilPengajuan();
  };

  useEffect(() => {
  let masihAktif = true;

  api
    .get("/pengajuan")
    .then((response) => {
      if (!masihAktif) return;

      const data = response.data.data || [];

      setPengajuan(data);
      setGagalMemuat(false);

      setCatatan((sebelumnya) => {
        const catatanBaru = { ...sebelumnya };

        data.forEach((item) => {
          if (catatanBaru[item._id] === undefined) {
            catatanBaru[item._id] =
              item.catatanAdmin || "";
          }
        });

        return catatanBaru;
      });
    })
    .catch((error) => {
      if (!masihAktif) return;

      setGagalMemuat(true);

      tampilkanPesan(
        error.response?.data?.message ||
          "Gagal mengambil data pengajuan.",
        "error"
      );
    })
    .finally(() => {
      if (masihAktif) {
        setLoading(false);
      }
    });

  return () => {
    masihAktif = false;
  };
}, []);

  // Mengubah status
  const ubahStatus = async (id, status) => {
    if (operasiAktif.current[id]) return;

    operasiAktif.current[id] = "status";

    setMemperbaruiStatus((sebelumnya) => ({
      ...sebelumnya,
      [id]: true,
    }));

    try {
      const response = await api.put(`/pengajuan/${id}`, {
        status,
      });

      setPengajuan((sebelumnya) =>
        sebelumnya.map((item) =>
          item._id === id ? response.data.data : item
        )
      );

      tampilkanPesan(
        "Status pengajuan berhasil diperbarui!",
        "success"
      );
    } catch (error) {
      tampilkanPesan(
        error.response?.data?.message ||
          "Gagal memperbarui status pengajuan.",
        "error"
      );

      await ambilPengajuan();
    } finally {
      delete operasiAktif.current[id];

      setMemperbaruiStatus((sebelumnya) => ({
        ...sebelumnya,
        [id]: false,
      }));
    }
  };

  // Menyimpan catatan admin
  const simpanCatatan = async (id) => {
    if (operasiAktif.current[id]) return;

    const isiCatatan = (catatan[id] ?? "").trim();

    if (isiCatatan.length > 500) {
      tampilkanPesan(
        "Catatan admin maksimal 500 karakter.",
        "error"
      );
      return;
    }

    operasiAktif.current[id] = "catatan";

    setMenyimpan((sebelumnya) => ({
      ...sebelumnya,
      [id]: true,
    }));

    try {
      const response = await api.put(`/pengajuan/${id}`, {
        catatanAdmin: isiCatatan,
      });

      setPengajuan((sebelumnya) =>
        sebelumnya.map((item) =>
          item._id === id ? response.data.data : item
        )
      );

      setCatatan((sebelumnya) => ({
        ...sebelumnya,
        [id]: response.data.data.catatanAdmin || "",
      }));

      tampilkanPesan(
        "Catatan admin berhasil disimpan!",
        "success"
      );
    } catch (error) {
      tampilkanPesan(
        error.response?.data?.message ||
          "Gagal menyimpan catatan admin.",
        "error"
      );
    } finally {
      delete operasiAktif.current[id];

      setMenyimpan((sebelumnya) => ({
        ...sebelumnya,
        [id]: false,
      }));
    }
  };

  // Menghapus pengajuan
  const hapusPengajuan = async (id) => {
    if (operasiAktif.current[id]) return;

    const yakin = window.confirm(
      "Yakin ingin menghapus pengajuan ini?"
    );

    if (!yakin) return;

    operasiAktif.current[id] = "hapus";

    setMenghapus((sebelumnya) => ({
      ...sebelumnya,
      [id]: true,
    }));

    try {
      await api.delete(`/pengajuan/${id}`);

      setPengajuan((sebelumnya) =>
        sebelumnya.filter((item) => item._id !== id)
      );

      setCatatan((sebelumnya) => {
        const dataBaru = { ...sebelumnya };
        delete dataBaru[id];
        return dataBaru;
      });

      tampilkanPesan(
        "Pengajuan berhasil dihapus!",
        "success"
      );
    } catch (error) {
      tampilkanPesan(
        error.response?.data?.message ||
          "Gagal menghapus pengajuan.",
        "error"
      );
    } finally {
      delete operasiAktif.current[id];

      setMenghapus((sebelumnya) => ({
        ...sebelumnya,
        [id]: false,
      }));
    }
  };

  // Reset pencarian
  const resetFilter = () => {
    setKataKunci("");
    setFilterStatus("semua");
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Dashboard Admin</h1>
          <p>Sistem Informasi Pelayanan Desa</p>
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
              onClick={() =>
                setPesan({ teks: "", tipe: "" })
              }
              aria-label="Tutup notifikasi"
            >
              ×
            </button>
          </div>
        )}

        {/* Statistik */}
        <section className="statistik-grid">
          <div className="statistik-card">
            <p>Total Pengajuan</p>
            <h2>{totalPengajuan}</h2>
          </div>

          <div className="statistik-card statistik-menunggu">
            <p>Menunggu</p>
            <h2>{jumlahMenunggu}</h2>
          </div>

          <div className="statistik-card statistik-diproses">
            <p>Sedang Diproses</p>
            <h2>{jumlahDiproses}</h2>
          </div>

          <div className="statistik-card statistik-disetujui">
            <p>Disetujui</p>
            <h2>{jumlahDisetujui}</h2>
          </div>

          <div className="statistik-card statistik-ditolak">
            <p>Ditolak</p>
            <h2>{jumlahDitolak}</h2>
          </div>
        </section>

        {/* Kelola Jenis Surat */}
        <KelolaJenisSurat />

        {/* Kelola Pengajuan */}
        <section className="dashboard-card">
          <h2>Kelola Pengajuan Surat</h2>

          {/* Pencarian dan Filter */}
          <div className="filter-pengajuan">
            <input
              type="text"
              placeholder="Cari nama, NIK, atau jenis surat..."
              value={kataKunci}
              onChange={(e) =>
                setKataKunci(e.target.value)
              }
            />

            <select
              value={filterStatus}
              onChange={(e) =>
                setFilterStatus(e.target.value)
              }
            >
              <option value="semua">Semua Status</option>
              <option value="menunggu">Menunggu</option>
              <option value="diproses">Diproses</option>
              <option value="disetujui">Disetujui</option>
              <option value="ditolak">Ditolak</option>
            </select>

            <button
              type="button"
              onClick={resetFilter}
            >
              Reset Filter
            </button>
          </div>

          <p>
            Menampilkan{" "}
            <strong>{pengajuanDifilter.length}</strong>
            {" "}dari <strong>{totalPengajuan}</strong> pengajuan.
          </p>

          {loading ? (
            <p>Memuat data pengajuan...</p>
          ) : gagalMemuat ? (
            <div>
              <p>
                Data pengajuan gagal dimuat. Periksa koneksi
                backend, kemudian coba kembali.
              </p>

              <button
                type="button"
                onClick={muatUlangPengajuan}
              >
                Coba Lagi
              </button>
            </div>
          ) : pengajuan.length === 0 ? (
            <p>Belum ada pengajuan surat.</p>
          ) : pengajuanDifilter.length === 0 ? (
            <p>
              Tidak ada pengajuan yang sesuai dengan pencarian.
            </p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Tanggal Pengajuan</th>
                    <th>Nama Pemohon</th>
                    <th>NIK</th>
                    <th>Jenis Surat</th>
                    <th>Keperluan</th>
                    <th>Status</th>
                    <th>Catatan Admin</th>
                    <th>Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {pengajuanDifilter.map((item) => {
                    const sedangDiproses =
                      Boolean(memperbaruiStatus[item._id]) ||
                      Boolean(menyimpan[item._id]) ||
                      Boolean(menghapus[item._id]);

                    return (
                      <tr key={item._id}>
                        <td>
                          {formatTanggal(item.createdAt)}
                        </td>

                        <td>{item.namaPemohon}</td>

                        <td>{item.nik}</td>

                        <td>{item.jenisSurat}</td>

                        <td>{item.keperluan}</td>

                        <td>
                          <select
                            value={item.status}
                            disabled={sedangDiproses}
                            onChange={(e) =>
                              ubahStatus(
                                item._id,
                                e.target.value
                              )
                            }
                          >
                            <option value="menunggu">
                              Menunggu
                            </option>

                            <option value="diproses">
                              Diproses
                            </option>

                            <option value="disetujui">
                              Disetujui
                            </option>

                            <option value="ditolak">
                              Ditolak
                            </option>
                          </select>

                          {memperbaruiStatus[item._id] && (
                            <small>
                              Memperbarui status...
                            </small>
                          )}
                        </td>

                        <td>
                          <input
                            type="text"
                            placeholder="Tulis catatan..."
                            value={
                              catatan[item._id] ??
                              item.catatanAdmin ??
                              ""
                            }
                            maxLength={500}
                            disabled={sedangDiproses}
                            onChange={(e) =>
                              setCatatan((sebelumnya) => ({
                                ...sebelumnya,
                                [item._id]: e.target.value,
                              }))
                            }
                          />

                          <button
                            type="button"
                            disabled={sedangDiproses}
                            onClick={() =>
                              simpanCatatan(item._id)
                            }
                          >
                            {menyimpan[item._id]
                              ? "Menyimpan..."
                              : "Simpan Catatan"}
                          </button>
                        </td>

                        <td>
                          <button
                            type="button"
                            className="button-danger"
                            disabled={sedangDiproses}
                            onClick={() =>
                              hapusPengajuan(item._id)
                            }
                          >
                            {menghapus[item._id]
                              ? "Menghapus..."
                              : "Hapus"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default DashboardAdmin;
