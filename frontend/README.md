
# Frontend - Sistem Informasi Pelayanan Desa

Frontend aplikasi Sistem Informasi Pelayanan Desa dibangun menggunakan React dan Vite.

## Teknologi

- React
- Vite
- React Router DOM
- Axios
- CSS

## Fitur

- Login admin dan masyarakat.
- Registrasi akun masyarakat.
- Dashboard admin.
- Dashboard masyarakat.
- Pengelolaan jenis surat.
- Pengajuan surat administrasi desa.
- Riwayat dan pemantauan status pengajuan.
- Tampilan responsif.

## Instalasi

Pastikan Node.js dan npm sudah terpasang.

Masuk ke direktori frontend:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Jalankan aplikasi:

```bash
npm run dev
```

Frontend akan berjalan melalui alamat yang ditampilkan oleh Vite, biasanya:

```text
http://localhost:5173
```

## Build Production

Untuk membuat hasil build:

```bash
npm run build
```

Hasil build akan tersimpan di folder `dist`.

## Integrasi Backend

Frontend berkomunikasi dengan backend Express melalui Axios.

Konfigurasi alamat API berada di:

```text
src/services/api.js
```

## Dokumentasi Utama

Untuk informasi lengkap mengenai instalasi, konfigurasi database, backend, dan keseluruhan proyek, silakan lihat README.md di direktori utama proyek.
