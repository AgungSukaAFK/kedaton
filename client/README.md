# AIDA — Frontend (React + Vite)

Sistem Layanan Serah Terima Kunci & Pengaduan Konsumen  
Perumahan Kedaton Grande — PT. Inti Sarana Putra Perkasa

---

## Stack

- React 18 (JavaScript, bukan TypeScript)
- Vite 6
- React Router v6
- Axios (HTTP client)
- Tailwind CSS (styling)

---

## Struktur Folder Target

```
client/
├── public/
├── src/
│   ├── api/               # semua fungsi axios ke backend
│   │   ├── auth.js
│   │   ├── unit.js
│   │   ├── pemesanan.js
│   │   ├── pembayaran.js
│   │   ├── survei.js
│   │   ├── serahTerima.js
│   │   ├── pengaduan.js
│   │   ├── tugasPerbaikan.js
│   │   ├── laporan.js
│   │   └── user.js
│   ├── components/        # komponen reusable
│   │   ├── Navbar.jsx
│   │   ├── Sidebar.jsx
│   │   ├── Table.jsx
│   │   ├── Modal.jsx
│   │   ├── Badge.jsx      # status badge (pending/selesai/dll)
│   │   └── ProtectedRoute.jsx
│   ├── context/
│   │   └── AuthContext.jsx  # simpan user + token, expose login/logout
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── NotFound.jsx
│   │   ├── customer/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── KatalogUnit.jsx
│   │   │   ├── PemesananForm.jsx
│   │   │   ├── RiwayatPemesanan.jsx
│   │   │   ├── PengaduanForm.jsx
│   │   │   └── RiwayatPengaduan.jsx
│   │   ├── admin/           # Manajer Proyek
│   │   │   ├── Dashboard.jsx
│   │   │   ├── SerahTerima.jsx
│   │   │   ├── SerahTerimaDetail.jsx
│   │   │   ├── Pengaduan.jsx
│   │   │   ├── PengaduanDetail.jsx
│   │   │   └── Laporan.jsx
│   │   ├── marketing/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Pemesanan.jsx
│   │   │   ├── PemesananDetail.jsx
│   │   │   ├── Pembayaran.jsx
│   │   │   └── JadwalSurvei.jsx
│   │   ├── lapangan/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── DaftarTugas.jsx
│   │   │   └── DetailTugas.jsx
│   │   └── pimpinan/
│   │       ├── Dashboard.jsx  # grafik statistik
│   │       └── Laporan.jsx
│   ├── utils/
│   │   ├── axios.js         # instance axios dengan baseURL + interceptor token
│   │   └── roleGuard.js     # helper cek role
│   ├── App.jsx              # router utama
│   └── main.jsx
```

---

## Urutan Pengerjaan (Frontend)

### Fase 1 — Fondasi

**Task 1.1 — Install dependencies**
```bash
cd client
npm install axios react-router-dom tailwindcss @tailwindcss/vite
```
Tambahkan Tailwind ke `vite.config.js` dan buat `src/index.css` dengan `@import "tailwindcss"`.

**Task 1.2 — Axios instance (`src/utils/axios.js`)**
```js
import axios from 'axios'
const api = axios.create({ baseURL: 'http://localhost:5000/api' })
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})
export default api
```

**Task 1.3 — AuthContext (`src/context/AuthContext.jsx`)**
- State: `user` (objek dari JWT decode), `token`
- Fungsi: `login(token)` → simpan ke localStorage + set state, `logout()` → clear
- Expose via `useAuth()` hook
- Wrap seluruh app di `main.jsx`

**Task 1.4 — ProtectedRoute (`src/components/ProtectedRoute.jsx`)**
- Props: `allowedRoles` (array string)
- Jika belum login → redirect ke `/login`
- Jika role tidak cocok → redirect ke `/unauthorized` atau halaman 403

**Task 1.5 — Router utama (`src/App.jsx`)**
- Route publik: `/login`, `/register`
- Route per role, semua dibungkus `<ProtectedRoute allowedRoles={[...]}>`:
  - `/customer/*` → role: customer
  - `/admin/*` → role: admin
  - `/marketing/*` → role: marketing
  - `/lapangan/*` → role: lapangan
  - `/pimpinan/*` → role: pimpinan

---

### Fase 2 — Auth Pages

**Task 2.1 — Login (`src/pages/Login.jsx`)**
- Form: email, password, dropdown pilih role
- Submit → POST `/api/auth/login`
- Simpan token via `AuthContext.login(token)`
- Redirect ke dashboard sesuai role: `/admin`, `/customer`, dll.

**Task 2.2 — Register (`src/pages/Register.jsx`)**
- Hanya untuk customer
- Form: nama, email, password, konfirmasi password, nomor HP
- Submit → POST `/api/auth/register`
- Redirect ke `/login` setelah berhasil

---

### Fase 3 — Modul Customer

**Task 3.1 — Katalog Unit**
- Fetch GET `/api/unit` → tampilkan kartu unit (blok, tipe, harga, status)
- Status tersedia/tidak tersedia ditampilkan sebagai badge warna
- Tombol "Pesan" hanya muncul jika status = tersedia

**Task 3.2 — Pemesanan Unit**
- Form: pilih unit (dari katalog), nama KTP, nomor telepon, alamat KTP
- Submit → POST `/api/pemesanan`
- Setelah submit → tampilkan pesan "Pesanan menunggu konfirmasi marketing"

**Task 3.3 — Riwayat Pemesanan**
- Tabel: no. pesanan, unit, tanggal, status (badge)
- Status: menunggu / dikonfirmasi / ditolak

**Task 3.4 — Pengaduan Form**
- Fetch daftar serah terima yang sudah selesai milik customer
- Validasi: tanggal hari ini − tanggal_serah_terima ≥ 14 hari. Jika kurang, tampilkan pesan error di UI.
- Form: pilih serah terima, keluhan (textarea), upload foto (input file, max 3 foto)
- Submit → POST `/api/pengaduan` (multipart/form-data)

**Task 3.5 — Riwayat Pengaduan**
- Tabel: tanggal, keluhan, status (pending/dikerjakan/selesai) badge

---

### Fase 4 — Modul Marketing

**Task 4.1 — Kelola Pemesanan**
- Tabel semua pesanan masuk
- Tombol "Konfirmasi" / "Tolak" → PATCH `/api/pemesanan/:id/status`

**Task 4.2 — Kelola Pembayaran**
- Per pesanan yang sudah dikonfirmasi
- Form tambah pembayaran: jenis (dp/pelunasan), jumlah, tanggal, upload bukti
- Submit → POST `/api/pembayaran`

**Task 4.3 — Jadwal Survei**
- Form: pilih pemesanan, tanggal survei
- Submit → POST `/api/survei`
- Tabel daftar jadwal survei + status

---

### Fase 5 — Modul Admin (Manajer Proyek)

**Task 5.1 — Kelola Serah Terima**
- Tabel serah terima + status (draft/terkonfirmasi/selesai)
- Form tambah: pilih pemesanan yang sudah lunas, tanggal rencana
- Tombol update status: draft → terkonfirmasi → selesai
- Upload foto dokumentasi saat status = selesai

**Task 5.2 — Kelola Pengaduan**
- Tabel semua pengaduan masuk + detail keluhan + foto
- Tombol "Disposisi" → assign ke bagian lapangan → POST `/api/tugas-perbaikan`

**Task 5.3 — Laporan PDF**
- Filter: tanggal_mulai, tanggal_selesai, jenis (serah_terima / pengaduan)
- Tombol "Cetak" → GET `/api/laporan?...` → response PDF blob → buka di tab baru / download

---

### Fase 6 — Modul Bagian Lapangan

**Task 6.1 — Daftar Tugas**
- Tabel tugas yang di-assign ke user lapangan yang login
- Badge status: pending / sedang dikerjakan / selesai

**Task 6.2 — Detail & Update Tugas**
- Lihat detail pengaduan terkait
- Tombol update status: pending → sedang dikerjakan → selesai
- Form upload bukti foto (wajib saat selesai)

---

### Fase 7 — Modul Pimpinan

**Task 7.1 — Dashboard Statistik**
- Cards: total unit terjual, total pengaduan, total selesai
- Grafik batang: pengaduan per bulan (gunakan `recharts` atau `chart.js`)
- Fetch GET `/api/statistik`

**Task 7.2 — Laporan (view only)**
- Sama seperti laporan admin tapi tanpa aksi tambah/edit

---

### Fase 8 — Manajemen User (Pimpinan)

**Task 8.1 — CRUD User**
- Tabel semua user + role
- Form tambah user (nama, email, password, role)
- Tombol edit role, hapus user

---

## Catatan Penting

- **Token auth**: simpan di `localStorage` dengan key `token`. Decode payload untuk ambil `id`, `name`, `role`.
- **Upload file**: gunakan `FormData`, set header `Content-Type: multipart/form-data` di axios.
- **Role redirect**: setelah login, cek `user.role` lalu redirect ke path yang sesuai.
- **Pengaduan 14 hari**: validasi di frontend (UI feedback) DAN backend (reject jika belum cukup hari).
- **Status badge warna**: pending=kuning, dikerjakan=biru, selesai=hijau, ditolak=merah.
- **Laporan PDF**: backend kirim `Content-Type: application/pdf`, frontend buka dengan `URL.createObjectURL`.
