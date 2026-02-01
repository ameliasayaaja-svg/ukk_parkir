-- ========================================
-- APLIKASI PARKIR - DATABASE STRUCTURE
-- ========================================
-- Database: ukk_parkir
-- Created: 2026-01-23
-- Version: 1.0

-- Create Database
CREATE DATABASE IF NOT EXISTS ukk_parkir;
USE ukk_parkir;

-- ========================================
-- TABLE: users (User System)
-- ========================================
CREATE TABLE IF NOT EXISTS users (
  id_user INT PRIMARY KEY AUTO_INCREMENT,
  nama_user VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'petugas', 'owner') DEFAULT 'petugas',
  status ENUM('aktif', 'nonaktif') DEFAULT 'aktif',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ========================================
-- TABLE: area_parkir (Parking Area)
-- ========================================
CREATE TABLE IF NOT EXISTS area_parkir (
  id_area INT PRIMARY KEY AUTO_INCREMENT,
  nama_area VARCHAR(100) NOT NULL,
  lokasi VARCHAR(255) NOT NULL,
  kapasitas INT NOT NULL,
  terpakai INT DEFAULT 0,
  id_user INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (id_user) REFERENCES users(id_user)
);

-- ========================================
-- TABLE: tarif_parkir (Parking Rates)
-- ========================================
CREATE TABLE IF NOT EXISTS tarif_parkir (
  id_tarif INT PRIMARY KEY AUTO_INCREMENT,
  jenis_kendaraan VARCHAR(50) NOT NULL,
  tarif_per_jam INT NOT NULL,
  tarif_per_hari INT NOT NULL,
  deskripsi TEXT,
  id_user INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (id_user) REFERENCES users(id_user)
);

-- ========================================
-- TABLE: kendaraan (Vehicles)
-- ========================================
CREATE TABLE IF NOT EXISTS kendaraan (
  id_kendaraan INT PRIMARY KEY AUTO_INCREMENT,
  plat_nomor VARCHAR(20) UNIQUE NOT NULL,
  jenis_kendaraan VARCHAR(50) NOT NULL,
  warna VARCHAR(50),
  pemilik VARCHAR(100),
  jam_masuk DATETIME NOT NULL,
  jam_keluar DATETIME,
  tarif INT,
  id_user INT,
  id_area INT,
  status ENUM('masuk', 'keluar') DEFAULT 'masuk',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (id_user) REFERENCES users(id_user),
  FOREIGN KEY (id_area) REFERENCES area_parkir(id_area),
  INDEX idx_plat (plat_nomor),
  INDEX idx_jam_masuk (jam_masuk),
  INDEX idx_status (status)
);

-- ========================================
-- TABLE: transaksi (Transactions)
-- ========================================
CREATE TABLE IF NOT EXISTS transaksi (
  id_transaksi INT PRIMARY KEY AUTO_INCREMENT,
  id_kendaraan INT NOT NULL,
  jam_masuk DATETIME NOT NULL,
  jam_keluar DATETIME,
  durasi_jam INT,
  tarif_per_jam INT,
  total_tarif INT,
  metode_bayar VARCHAR(50),
  status_bayar ENUM('belum', 'lunas') DEFAULT 'belum',
  id_petugas INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (id_kendaraan) REFERENCES kendaraan(id_kendaraan),
  FOREIGN KEY (id_petugas) REFERENCES users(id_user),
  INDEX idx_status_bayar (status_bayar),
  INDEX idx_tanggal (created_at)
);

-- ========================================
-- TABLE: log_aktifitas (Activity Log)
-- ========================================
CREATE TABLE IF NOT EXISTS log_aktifitas (
  id_log INT PRIMARY KEY AUTO_INCREMENT,
  id_user INT NOT NULL,
  aktivitas VARCHAR(255) NOT NULL,
  deskripsi TEXT,
  ip_address VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_user) REFERENCES users(id_user),
  INDEX idx_user (id_user),
  INDEX idx_tanggal (created_at)
);

-- ========================================
-- TABLE: struk_parkir (Parking Receipt)
-- ========================================
CREATE TABLE IF NOT EXISTS struk_parkir (
  id_struk INT PRIMARY KEY AUTO_INCREMENT,
  id_transaksi INT NOT NULL,
  nomor_struk VARCHAR(50) UNIQUE,
  plat_nomor VARCHAR(20),
  jenis_kendaraan VARCHAR(50),
  jam_masuk DATETIME,
  jam_keluar DATETIME,
  total_bayar INT,
  cetak_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_transaksi) REFERENCES transaksi(id_transaksi),
  INDEX idx_nomor_struk (nomor_struk)
);

-- ========================================
-- INSERT DATA SAMPEL
-- ========================================

-- Insert Users
INSERT INTO users (nama_user, email, password, role, status) VALUES
('Admin Parkir', 'admin@parkir.com', 'admin123', 'admin', 'aktif'),
('Petugas 1', 'petugas1@parkir.com', 'petugas123', 'petugas', 'aktif'),
('Petugas 2', 'petugas2@parkir.com', 'petugas123', 'petugas', 'aktif'),
('Owner Parkir', 'owner@parkir.com', 'owner123', 'owner', 'aktif');

-- Insert Area Parkir
INSERT INTO area_parkir (nama_area, lokasi, kapasitas, terpakai, id_user) VALUES
('Area A', 'Lantai 1', 50, 0, 1),
('Area B', 'Lantai 2', 50, 0, 1),
('Area C', 'Lantai 3', 30, 0, 1);

-- Insert Tarif Parkir
INSERT INTO tarif_parkir (jenis_kendaraan, tarif_per_jam, tarif_per_hari, deskripsi, id_user) VALUES
('mobil', 5000, 40000, 'Tarif mobil per jam', 1),
('motor', 2000, 15000, 'Tarif motor per jam', 1),
('truk', 10000, 80000, 'Tarif truk per jam', 1),
('bus', 15000, 100000, 'Tarif bus per jam', 1);

-- ========================================
-- CREATE VIEWS
-- ========================================

-- View: Ringkasan Kendaraan Hari Ini
CREATE VIEW v_ringkasan_hari_ini AS
SELECT
  DATE(jam_masuk) as tanggal,
  COUNT(*) as total_kendaraan,
  SUM(CASE WHEN jam_keluar IS NOT NULL THEN 1 ELSE 0 END) as sudah_keluar,
  SUM(CASE WHEN jam_keluar IS NULL THEN 1 ELSE 0 END) as masih_parkir,
  SUM(CASE WHEN jenis_kendaraan = 'mobil' THEN 1 ELSE 0 END) as jumlah_mobil,
  SUM(CASE WHEN jenis_kendaraan = 'motor' THEN 1 ELSE 0 END) as jumlah_motor
FROM kendaraan
WHERE DATE(jam_masuk) = CURDATE()
GROUP BY DATE(jam_masuk);

-- View: Pendapatan Harian
CREATE VIEW v_pendapatan_harian AS
SELECT
  DATE(created_at) as tanggal,
  COUNT(*) as transaksi,
  SUM(total_tarif) as total_pendapatan,
  AVG(total_tarif) as rata_rata_tarif
FROM transaksi
WHERE status_bayar = 'lunas'
GROUP BY DATE(created_at)
ORDER BY tanggal DESC;

-- ========================================
-- CREATE INDEXES
-- ========================================

-- Index untuk performa query
CREATE INDEX idx_kendaraan_status ON kendaraan(status);
CREATE INDEX idx_kendaraan_jam_masuk ON kendaraan(jam_masuk);
CREATE INDEX idx_transaksi_tanggal ON transaksi(created_at);
CREATE INDEX idx_transaksi_status ON transaksi(status_bayar);

-- ========================================
-- END OF DATABASE SCRIPT
-- ========================================
