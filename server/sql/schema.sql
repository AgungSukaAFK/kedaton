CREATE DATABASE IF NOT EXISTS aida;
USE aida;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  no_hp VARCHAR(20),
  role ENUM('customer','admin','marketing','lapangan','pimpinan') NOT NULL DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS unit (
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

CREATE TABLE IF NOT EXISTS pemesanan (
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

CREATE TABLE IF NOT EXISTS pembayaran (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pemesanan_id INT NOT NULL,
  jenis ENUM('dp','pelunasan') NOT NULL,
  jumlah DECIMAL(15,2) NOT NULL,
  tanggal DATE NOT NULL,
  bukti_foto VARCHAR(255),
  catatan TEXT,
  FOREIGN KEY (pemesanan_id) REFERENCES pemesanan(id)
);

CREATE TABLE IF NOT EXISTS jadwal_survei (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pemesanan_id INT NOT NULL,
  tanggal DATE NOT NULL,
  status ENUM('dijadwalkan','selesai','batal') DEFAULT 'dijadwalkan',
  catatan TEXT,
  FOREIGN KEY (pemesanan_id) REFERENCES pemesanan(id)
);

CREATE TABLE IF NOT EXISTS serah_terima (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pemesanan_id INT NOT NULL,
  tanggal_rencana DATE NOT NULL,
  tanggal_realisasi DATE,
  status ENUM('draft','terkonfirmasi','selesai') DEFAULT 'draft',
  foto_dokumentasi VARCHAR(255),
  catatan TEXT,
  FOREIGN KEY (pemesanan_id) REFERENCES pemesanan(id)
);

CREATE TABLE IF NOT EXISTS pengaduan (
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

CREATE TABLE IF NOT EXISTS tugas_perbaikan (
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

-- Seed admin user (password: admin123)
INSERT IGNORE INTO users (nama, email, password, role) VALUES
('Admin AIDA', 'admin@aida.com', '$2b$10$YkqIy5B7mCVzCvJpDHwHIedLpjJXsUmFgS3dCuEE3yXQ5TxGRzMkC', 'admin'),
('Marketing AIDA', 'marketing@aida.com', '$2b$10$YkqIy5B7mCVzCvJpDHwHIedLpjJXsUmFgS3dCuEE3yXQ5TxGRzMkC', 'marketing'),
('Pimpinan AIDA', 'pimpinan@aida.com', '$2b$10$YkqIy5B7mCVzCvJpDHwHIedLpjJXsUmFgS3dCuEE3yXQ5TxGRzMkC', 'pimpinan'),
('Lapangan AIDA', 'lapangan@aida.com', '$2b$10$YkqIy5B7mCVzCvJpDHwHIedLpjJXsUmFgS3dCuEE3yXQ5TxGRzMkC', 'lapangan');

-- Seed sample units
INSERT IGNORE INTO unit (blok_rumah, tipe, luas_tanah, luas_bangunan, harga, status, deskripsi) VALUES
('A1', 'Tipe 36', 72.00, 36.00, 250000000, 'tersedia', 'Rumah tipe 36 blok A1'),
('A2', 'Tipe 45', 90.00, 45.00, 320000000, 'tersedia', 'Rumah tipe 45 blok A2'),
('B1', 'Tipe 36', 72.00, 36.00, 255000000, 'tersedia', 'Rumah tipe 36 blok B1'),
('B2', 'Tipe 54', 108.00, 54.00, 420000000, 'tersedia', 'Rumah tipe 54 blok B2'),
('C1', 'Tipe 36', 72.00, 36.00, 250000000, 'dipesan', 'Rumah tipe 36 blok C1');
