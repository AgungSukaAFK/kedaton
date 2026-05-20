# AIDA — Backend (Express.js + MySQL)

Sistem Layanan Serah Terima Kunci & Pengaduan Konsumen  
Perumahan Kedaton Grande — PT. Inti Sarana Putra Perkasa

---

## Stack

- Node.js + Express.js 5
- mysql2 (pool.promise)
- jsonwebtoken (JWT auth)
- bcrypt (hash password)
- multer (upload file/foto)
- dotenv

---

## Struktur Folder Target

```
server/
├── index.js              # entry point, mount semua router
├── db.js                 # mysql2 pool (sudah ada)
├── .env                  # PORT, DB_HOST, DB_USER, DB_PASS, DB_NAME, JWT_SECRET
├── middleware/
│   ├── auth.js           # verifyToken → attach req.user
│   └── role.js           # requireRole(...roles) middleware
├── routes/
│   ├── auth.js
│   ├── unit.js
│   ├── pemesanan.js
│   ├── pembayaran.js
│   ├── survei.js
│   ├── serahTerima.js
│   ├── pengaduan.js
│   ├── tugasPerbaikan.js
│   ├── laporan.js
│   ├── statistik.js
│   └── user.js
├── uploads/              # folder disimpan file yang diupload (gitignore)
└── sql/
    └── schema.sql        # DDL semua tabel
```

---

## Database Schema (`sql/schema.sql`)

Jalankan file ini di phpMyAdmin atau MySQL CLI untuk inisialisasi database.

```sql
CREATE DATABASE IF NOT EXISTS aida;
USE aida;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  no_hp VARCHAR(20),
  role ENUM('customer','admin','marketing','lapangan','pimpinan') NOT NULL DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE unit (
  id INT AUTO_INCREMENT PRIMARY KEY,
  blok_rumah VARCHAR(20) NOT NULL,
  tipe VARCHAR(50),
  luas_tanah DECIMAL(8,2),
  luas_bangunan DECIMAL(8,2),
  harga DECIMAL(15,2) NOT NULL,
  status ENUM('tersedia','dipesan','terjual') DEFAULT 'tersedia',
  foto VARCHAR(255),
  deskripsi TEXT
);

CREATE TABLE pemesanan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  unit_id INT NOT NULL,
  tanggal_pesan DATE NOT NULL,
  nama_ktp VARCHAR(100),
  no_ktp VARCHAR(20),
  alamat_ktp TEXT,
  status ENUM('menunggu','dikonfirmasi','ditolak') DEFAULT 'menunggu',
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (unit_id) REFERENCES unit(id)
);

CREATE TABLE pembayaran (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pemesanan_id INT NOT NULL,
  jenis ENUM('dp','pelunasan') NOT NULL,
  jumlah DECIMAL(15,2) NOT NULL,
  tanggal DATE NOT NULL,
  bukti_foto VARCHAR(255),
  catatan TEXT,
  FOREIGN KEY (pemesanan_id) REFERENCES pemesanan(id)
);

CREATE TABLE jadwal_survei (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pemesanan_id INT NOT NULL,
  tanggal DATE NOT NULL,
  status ENUM('dijadwalkan','selesai','batal') DEFAULT 'dijadwalkan',
  catatan TEXT,
  FOREIGN KEY (pemesanan_id) REFERENCES pemesanan(id)
);

CREATE TABLE serah_terima (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pemesanan_id INT NOT NULL,
  tanggal_rencana DATE NOT NULL,
  tanggal_realisasi DATE,
  status ENUM('draft','terkonfirmasi','selesai') DEFAULT 'draft',
  foto_dokumentasi VARCHAR(255),
  catatan TEXT,
  FOREIGN KEY (pemesanan_id) REFERENCES pemesanan(id)
);

CREATE TABLE pengaduan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  serah_terima_id INT NOT NULL,
  keluhan TEXT NOT NULL,
  foto1 VARCHAR(255),
  foto2 VARCHAR(255),
  foto3 VARCHAR(255),
  status ENUM('pending','sedang_dikerjakan','selesai') DEFAULT 'pending',
  tanggal DATE NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (serah_terima_id) REFERENCES serah_terima(id)
);

CREATE TABLE tugas_perbaikan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pengaduan_id INT NOT NULL,
  lapangan_id INT NOT NULL,
  status ENUM('pending','sedang_dikerjakan','selesai') DEFAULT 'pending',
  bukti_foto VARCHAR(255),
  catatan TEXT,
  tanggal_assign DATE NOT NULL,
  tanggal_selesai DATE,
  FOREIGN KEY (pengaduan_id) REFERENCES pengaduan(id),
  FOREIGN KEY (lapangan_id) REFERENCES users(id)
);
```

---

## Urutan Pengerjaan (Backend)

### Fase 1 — Fondasi

**Task 1.1 — Install dependencies**
```bash
cd server
npm install jsonwebtoken bcrypt multer
```

**Task 1.2 — Update `.env`**
Tambahkan:
```
JWT_SECRET=rahasia_jwt_ganti_ini
UPLOAD_DIR=uploads
```

**Task 1.3 — Middleware auth (`middleware/auth.js`)**
```js
const jwt = require('jsonwebtoken')
module.exports = (req, res, next) => {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer '))
    return res.status(401).json({ message: 'Token diperlukan' })
  try {
    req.user = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ message: 'Token tidak valid' })
  }
}
```

**Task 1.4 — Middleware role (`middleware/role.js`)**
```js
module.exports = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role))
    return res.status(403).json({ message: 'Akses ditolak' })
  next()
}
```

**Task 1.5 — Multer config di tiap route yang butuh upload**
```js
const multer = require('multer')
const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
})
const upload = multer({ storage })
```

**Task 1.6 — Serve static uploads di `index.js`**
```js
app.use('/uploads', express.static('uploads'))
```

**Task 1.7 — Mount semua route di `index.js`**
```js
app.use('/api/auth', require('./routes/auth'))
app.use('/api/unit', require('./routes/unit'))
app.use('/api/pemesanan', require('./routes/pemesanan'))
app.use('/api/pembayaran', require('./routes/pembayaran'))
app.use('/api/survei', require('./routes/survei'))
app.use('/api/serah-terima', require('./routes/serahTerima'))
app.use('/api/pengaduan', require('./routes/pengaduan'))
app.use('/api/tugas-perbaikan', require('./routes/tugasPerbaikan'))
app.use('/api/laporan', require('./routes/laporan'))
app.use('/api/statistik', require('./routes/statistik'))
app.use('/api/user', require('./routes/user'))
```

---

### Fase 2 — Auth Routes (`routes/auth.js`)

**POST `/api/auth/register`**
- Body: `{ nama, email, password, no_hp }`
- Validasi: email belum terdaftar
- Hash password dengan `bcrypt.hash(password, 10)`
- INSERT ke `users` dengan `role = 'customer'`
- Response: `{ message: 'Registrasi berhasil' }`

**POST `/api/auth/login`**
- Body: `{ email, password, role }`
- Cari user by email + role
- `bcrypt.compare(password, user.password)`
- Jika cocok → `jwt.sign({ id, nama, email, role }, JWT_SECRET, { expiresIn: '8h' })`
- Response: `{ token, user: { id, nama, email, role } }`

---

### Fase 3 — Unit Routes (`routes/unit.js`)

**GET `/api/unit`** — publik / semua role
- SELECT semua unit, return array

**POST `/api/unit`** — role: admin, marketing
- Body: `{ blok_rumah, tipe, luas_tanah, luas_bangunan, harga, deskripsi }`
- Upload foto opsional (multer single)
- INSERT ke `unit`

**PATCH `/api/unit/:id`** — role: admin, marketing
- Update field yang dikirim (partial update)

**DELETE `/api/unit/:id`** — role: admin

---

### Fase 4 — Pemesanan Routes (`routes/pemesanan.js`)

**POST `/api/pemesanan`** — role: customer
- Body: `{ unit_id, nama_ktp, no_ktp, alamat_ktp }`
- Cek unit masih `tersedia`
- INSERT pemesanan dengan `tanggal_pesan = NOW()`, `status = 'menunggu'`
- UPDATE unit status → `'dipesan'`

**GET `/api/pemesanan`** — role: marketing, admin
- SELECT semua pemesanan JOIN users JOIN unit

**GET `/api/pemesanan/milik-saya`** — role: customer
- SELECT WHERE user_id = req.user.id

**PATCH `/api/pemesanan/:id/status`** — role: marketing
- Body: `{ status }` — nilai: `'dikonfirmasi'` atau `'ditolak'`
- Jika ditolak → UPDATE unit kembali ke `'tersedia'`
- Jika dikonfirmasi → biarkan unit tetap `'dipesan'`

---

### Fase 5 — Pembayaran Routes (`routes/pembayaran.js`)

**POST `/api/pembayaran`** — role: marketing
- Body: `{ pemesanan_id, jenis, jumlah, tanggal, catatan }`
- Upload bukti foto (multer single)
- INSERT ke `pembayaran`
- Jika `jenis = 'pelunasan'` → UPDATE unit status → `'terjual'`

**GET `/api/pembayaran/:pemesanan_id`** — role: marketing, admin, customer (cek kepemilikan untuk customer)
- SELECT WHERE pemesanan_id = :pemesanan_id

---

### Fase 6 — Jadwal Survei Routes (`routes/survei.js`)

**POST `/api/survei`** — role: marketing
- Body: `{ pemesanan_id, tanggal, catatan }`
- INSERT ke `jadwal_survei`

**GET `/api/survei`** — role: marketing, lapangan, admin
- SELECT semua jadwal survei JOIN pemesanan JOIN users JOIN unit

**PATCH `/api/survei/:id/status`** — role: marketing, lapangan
- Body: `{ status }` — nilai: `'selesai'` atau `'batal'`

---

### Fase 7 — Serah Terima Routes (`routes/serahTerima.js`)

**POST `/api/serah-terima`** — role: admin, marketing
- Body: `{ pemesanan_id, tanggal_rencana, catatan }`
- Validasi: pemesanan status = `'dikonfirmasi'`
- INSERT dengan `status = 'draft'`

**GET `/api/serah-terima`** — role: admin, marketing, pimpinan
- SELECT semua serah terima JOIN pemesanan JOIN users JOIN unit

**GET `/api/serah-terima/milik-saya`** — role: customer
- SELECT WHERE pemesanan.user_id = req.user.id

**PATCH `/api/serah-terima/:id/status`** — role: admin
- Body: `{ status }` — nilai: `'terkonfirmasi'` atau `'selesai'`
- Upload foto dokumentasi saat `status = 'selesai'` (multer single, opsional)
- Jika `selesai` → set `tanggal_realisasi = NOW()`

---

### Fase 8 — Pengaduan Routes (`routes/pengaduan.js`)

**POST `/api/pengaduan`** — role: customer
- Body: `{ serah_terima_id, keluhan }` + upload foto (multer array, max 3)
- **Validasi 14 hari**: SELECT `tanggal_realisasi` dari `serah_terima` WHERE id = serah_terima_id
  - Hitung selisih: `DATEDIFF(CURDATE(), tanggal_realisasi)`
  - Jika < 14 → return 400 `{ message: 'Pengaduan hanya bisa diajukan 14 hari setelah serah terima' }`
- **Validasi kepemilikan**: cek serah_terima.pemesanan.user_id = req.user.id
- INSERT ke `pengaduan` dengan `tanggal = NOW()`, `status = 'pending'`

**GET `/api/pengaduan`** — role: admin, pimpinan
- SELECT semua pengaduan JOIN users JOIN serah_terima

**GET `/api/pengaduan/milik-saya`** — role: customer
- SELECT WHERE user_id = req.user.id

---

### Fase 9 — Tugas Perbaikan Routes (`routes/tugasPerbaikan.js`)

**POST `/api/tugas-perbaikan`** — role: admin
- Body: `{ pengaduan_id, lapangan_id, catatan }`
- Validasi: lapangan_id adalah user dengan role `'lapangan'`
- INSERT dengan `tanggal_assign = NOW()`, `status = 'pending'`
- UPDATE pengaduan.status → `'sedang_dikerjakan'`

**GET `/api/tugas-perbaikan`** — role: admin, pimpinan
- SELECT semua tugas JOIN pengaduan JOIN users (lapangan)

**GET `/api/tugas-perbaikan/milik-saya`** — role: lapangan
- SELECT WHERE lapangan_id = req.user.id

**PATCH `/api/tugas-perbaikan/:id/status`** — role: lapangan
- Body: `{ status }` — nilai: `'sedang_dikerjakan'` atau `'selesai'`
- Upload bukti foto saat `selesai` (multer single, wajib)
- Jika `selesai`:
  - set `tanggal_selesai = NOW()`
  - UPDATE pengaduan.status → `'selesai'`

---

### Fase 10 — Laporan Routes (`routes/laporan.js`)

**GET `/api/laporan`** — role: admin, pimpinan
- Query params: `?jenis=serah_terima&dari=YYYY-MM-DD&sampai=YYYY-MM-DD`
- Install `pdfkit`: `npm install pdfkit`
- Generate PDF menggunakan PDFKit:
  - Header: nama perusahaan, judul laporan, periode
  - Tabel data sesuai jenis (serah terima atau pengaduan)
  - Footer: tanggal cetak
- Response: `Content-Type: application/pdf`, `Content-Disposition: attachment; filename=laporan.pdf`

---

### Fase 11 — Statistik Routes (`routes/statistik.js`)

**GET `/api/statistik`** — role: admin, pimpinan
- Response:
```json
{
  "total_unit": 50,
  "unit_terjual": 20,
  "unit_tersedia": 30,
  "total_pengaduan": 15,
  "pengaduan_selesai": 10,
  "pengaduan_pending": 5,
  "pengaduan_per_bulan": [
    { "bulan": "2025-01", "total": 3 },
    ...
  ]
}
```
- Query untuk `pengaduan_per_bulan`:
```sql
SELECT DATE_FORMAT(tanggal, '%Y-%m') AS bulan, COUNT(*) AS total
FROM pengaduan
GROUP BY bulan
ORDER BY bulan DESC
LIMIT 12
```

---

### Fase 12 — User Management Routes (`routes/user.js`)

**GET `/api/user`** — role: pimpinan
- SELECT semua user (tanpa password)

**POST `/api/user`** — role: pimpinan
- Body: `{ nama, email, password, no_hp, role }`
- Hash password, INSERT ke users

**PATCH `/api/user/:id`** — role: pimpinan
- Body: field yang diupdate (bisa role, nama, dll)
- Jika ada password → hash ulang

**DELETE `/api/user/:id`** — role: pimpinan
- Validasi: tidak bisa hapus diri sendiri (id != req.user.id)

---

## Aturan Bisnis yang Harus Dijaga di Backend

| Aturan | Lokasi Validasi |
|--------|----------------|
| Pengaduan min. 14 hari setelah serah terima | POST /api/pengaduan |
| Customer hanya bisa pengaduan milik sendiri | POST /api/pengaduan |
| Unit hanya bisa dipesan jika status = tersedia | POST /api/pemesanan |
| Bukti foto wajib saat tugas selesai | PATCH /api/tugas-perbaikan/:id/status |
| Register hanya bisa role customer | POST /api/auth/register |

---

## Catatan Penting

- Semua endpoint yang butuh auth → gunakan middleware `auth` + `role`
- Format error response konsisten: `{ message: '...' }`
- Format success response konsisten: `{ message: '...', data: {...} }`
- Folder `uploads/` harus ada sebelum server jalan (`fs.mkdirSync('uploads', { recursive: true })` di index.js)
- Upload file: simpan nama file di DB, serve via `/uploads/:filename`
