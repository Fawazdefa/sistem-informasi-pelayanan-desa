# SISTEM INFORMASI PELAYANAN DESA

Aplikasi web full-stack untuk membantu masyarakat mengajukan surat secara online dan memudahkan administrator dalam mengelola pelayanan desa.

## 1. Deskripsi Proyek

Sistem Informasi Pelayanan Desa merupakan aplikasi berbasis web yang dikembangkan menggunakan React sebagai frontend, Node.js dan Express.js sebagai backend, serta MongoDB sebagai database.

Aplikasi ini menyediakan layanan pengajuan surat secara online, pemantauan status pengajuan, dan pengelolaan data pelayanan oleh administrator.

## 2. Fitur Aplikasi

### Admin
- Login administrator.
- Melihat seluruh pengajuan surat masyarakat.
- Mengubah status pengajuan.
- Memberikan catatan kepada pemohon.
- Menghapus data pengajuan.
- Menambah, mengubah, dan menghapus jenis surat.
- Mengaktifkan dan menonaktifkan jenis surat.

### Masyarakat
- Registrasi akun.
- Login masyarakat.
- Melihat jenis surat yang tersedia.
- Mengajukan surat secara online.
- Melihat riwayat pengajuan.
- Memantau status pengajuan.
- Melihat catatan dari admin.

## 3. Teknologi yang Digunakan

**Frontend**
- React.js
- Vite
- Axios
- React Router DOM
- CSS

**Backend**
- Node.js
- Express.js
- Mongoose
- JSON Web Token (JWT)
- bcryptjs

**Database**
- MongoDB Community Server

**Tools**
- Visual Studio Code
- MongoDB Compass
- Git dan GitHub

## 4. Struktur Folder

```text
## 4. Struktur Folder

```text
## 4. Struktur Folder

```text
pelayanan-desa-uts/
│
├── backend/
│   ├── config/
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── jenisSuratController.js
│   │   └── pengajuanController.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── models/
│   │   ├── JenisSurat.js
│   │   ├── PengajuanSurat.js
│   │   └── user.js
│   │
│   ├── node_modules/
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── jenisSuratRoutes.js
│   │   └── pengajuanRoutes.js
│   │
│   ├── .env
│   ├── buatAdmin.js
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── dist/
│   │   ├── assets/
│   │   ├── favicon.svg
│   │   ├── icons.svg
│   │   └── index.html
│   │
│   ├── node_modules/
│   │
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   │
│   ├── src/
│   │   ├── assets/
│   │   │   ├── hero.png
│   │   │   ├── react.svg
│   │   │   └── vite.svg
│   │   │
│   │   ├── components/
│   │   │   └── KelolaJenisSurat.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── DashboardAdmin.jsx
│   │   │   ├── DashboardMasyarakat.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── .gitignore
│   ├── .oxlintrc.json
│   ├── index.html
│   ├── package.json
│   ├── README.md
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

**Keterangan:**
- `backend/` berisi kode server, controller, middleware, model, dan route API.
- `frontend/` berisi antarmuka aplikasi React.
- `dist/` merupakan hasil build frontend untuk produksi.
- `node_modules/` berisi dependencies yang dipasang melalui npm.
- `.env` menyimpan konfigurasi lingkungan backend dan tidak boleh diunggah ke GitHub.
```

**Catatan:** Folder `node_modules` dan `dist` merupakan hasil instalasi dan build lokal. File `backend/.env` berisi konfigurasi rahasia sehingga tidak boleh diunggah ke GitHub.
```

**Catatan:** Folder `node_modules`, `dist`, dan file `.env` tidak perlu diunggah ke repositori GitHub.

## 5. Persyaratan Instalasi

Pastikan perangkat sudah memiliki:
- Node.js dan npm.
- MongoDB Community Server.
- MongoDB Compass (opsional).
- Visual Studio Code.
- Git.

## 6. Cara Menjalankan Aplikasi

### A. Menjalankan Database

Pastikan layanan MongoDB Community Server sudah berjalan di perangkat.

Database lokal yang digunakan:

```text
pelayanan_desa_uts
```

### B. Menjalankan Backend

Buka terminal pada folder utama proyek, kemudian masuk ke folder backend:

```bash
cd backend
```

Instal dependencies:

```bash
npm install
```

Pastikan file `.env` sudah dikonfigurasi sesuai kebutuhan backend, termasuk koneksi MongoDB dan konfigurasi JWT.

Jalankan backend:

```bash
npm run dev
```

### C. Menjalankan Frontend

Buka terminal baru pada folder utama proyek, kemudian masuk ke folder frontend:

```bash
cd frontend
```

Instal dependencies:

```bash
npm install
```

Jalankan aplikasi:

```bash
npm run dev
```

Buka alamat lokal yang ditampilkan Vite pada terminal.

## 7. Pembuatan Akun Admin

Akun administrator dibuat menggunakan script `buatAdmin.js`.

Pastikan variabel environment untuk akun administrator sudah dikonfigurasi pada backend. Setelah itu, jalankan perintah berikut dari folder `backend`:

```bash
node buatAdmin.js
```

Script akan membuat akun administrator pada database MongoDB apabila akun tersebut belum tersedia.

## 8. Database

Aplikasi menggunakan MongoDB Community Server sebagai database lokal.

Nama database:

```text
pelayanan_desa_uts
```

Pengelolaan database dilakukan menggunakan Mongoose, sedangkan MongoDB Compass dapat digunakan untuk melihat dan mengelola data secara visual.

## 9. Catatan Keamanan

- File `.env` tidak boleh diunggah ke GitHub.
- Jangan membagikan password, JWT secret, atau kredensial database.
- Gunakan `.env.example` untuk mendokumentasikan konfigurasi tanpa memasukkan nilai rahasia.
- Password pengguna disimpan dalam bentuk hash menggunakan bcryptjs.
- Endpoint tertentu dilindungi menggunakan autentikasi JWT dan pemeriksaan hak akses berdasarkan role.

## 10. Pengujian dan Build

Untuk memeriksa kualitas kode frontend, jalankan:

```bash
npm run lint
```

Untuk membuat build frontend:

```bash
npm run build
```

Hasil build akan tersimpan pada folder `frontend/dist`.

## 11. Pengembang

**Kelompok:** 2

**Nama Proyek:** Sistem Informasi Pelayanan Desa

**Jenis Proyek:** Full-Stack Web Application

**Anggota Kelompok:**

1. **Arhan Maulana Hidayat** — NIM 240511012
2. **Ian Dwi Maulana** — NIM 240511146
3. **Satria Nur Ikhsan** — NIM 240511199
4. **Muhammad Fathul Fawaz** — NIM 240511201