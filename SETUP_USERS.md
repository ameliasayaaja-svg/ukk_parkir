# 🅿️ Setup Admin & Owner Users

## User Credentials

Berikut adalah user credentials yang sudah dibuat:

### 1. 👨‍💼 ADMIN
- **Username:** `admin`
- **Password:** `admin123`
- **Role:** Admin
- **Akses:** Dashboard admin, kelola pengguna, kelola tarif, lihat laporan

### 2. 👑 OWNER  
- **Username:** `owner`
- **Password:** `owner123`
- **Role:** Owner
- **Akses:** Dashboard owner, lihat statistik, kelola pengguna dan tarif

### 3. 👷 PETUGAS
- **Username:** `petugas`
- **Password:** `petugas123`
- **Role:** Petugas/Staff
- **Akses:** Dashboard petugas, tambah kendaraan masuk, catat kendaraan keluar

---

## Status Setup

✅ Users sudah ditambahkan ke database `ukk_parkir`
- admin: ✓ sudah ada
- owner: ✓ baru ditambahkan
- petugas: ✓ baru ditambahkan

---

## Testing Login

### Admin Dashboard
1. Buka http://localhost:3000/login
2. Masukkan username: `admin` dan password: `admin123`
3. Akan redirect ke `/admin` dengan akses penuh

### Owner Dashboard
1. Buka http://localhost:3000/login
2. Masukkan username: `owner` dan password: `owner123`
3. Akan redirect ke `/owner` dengan akses owner

### Petugas Dashboard
1. Buka http://localhost:3000/login
2. Masukkan username: `petugas` dan password: `petugas123`
3. Akan redirect ke `/petugas`

---

## Fitur Setiap Role

### Admin Dashboard (`/admin`)
✓ Statistik lengkap (Total Kendaraan, Aktif, Keluar, Pendapatan)
✓ Kelola Pengguna (CRUD)
✓ Kelola Tarif Parkir
✓ Lihat Laporan Komprehensif
✓ Menu navigasi lengkap

### Owner Dashboard (`/owner`)
✓ Statistik bisnis (Total, Aktif, Pendapatan, Total Petugas)
✓ Chart pendapatan bulanan
✓ Quick links ke kelola pengguna, tarif, dan laporan
✓ View laporan lengkap

### Petugas Dashboard (`/petugas`)
✓ Statistik harian
✓ Tombol cepat: Tambah Kendaraan Masuk
✓ Tabel kendaraan aktif (top 5)
✓ Fungsi pencatatan kendaraan keluar

---

## Database Schema

```sql
CREATE TABLE users (
  id_user INT PRIMARY KEY AUTO_INCREMENT,
  nama_lengkap VARCHAR(100) NOT NULL,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin','petugas','owner') DEFAULT 'petugas',
  status_aktif ENUM('aktif','tidak aktif') DEFAULT 'aktif',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

---

## Menambahkan User Baru

Jalankan seed script untuk menambahkan user baru atau reset existing:

```bash
cd backend
node seed-users.js
```

---

## Notes
- ⚠️ Credentials ini hanya untuk testing/development
- 📌 Untuk production, gunakan password hashing (bcrypt recommended)
- 🔒 Jangan commit `.env` file dengan password real ke repository
- 🛡️ Implementasikan proper authentication middleware di backend
