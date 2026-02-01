# 🎯 Panduan Testing 3 Role Dashboard

## Status Aplikasi ✅

Frontend: **http://localhost:3000**
Backend: **http://localhost:5000**

---

## 👤 Akun Test untuk Setiap Role

### 1️⃣ ADMIN
```
Email: admin@parkir.com
Password: admin123
Role: admin
```
**Redirect ke:** `/admin`
**Akses:** Dashboard Admin penuh

---

### 2️⃣ PETUGAS
```
Email: petugas1@parkir.com
Password: petugas123
Role: petugas
```
**Redirect ke:** `/petugas`
**Akses:** Dashboard Petugas (Input kendaraan)

---

### 3️⃣ OWNER
```
Email: owner@parkir.com
Password: owner123
Role: owner
```
**Redirect ke:** `/owner`
**Akses:** Dashboard Owner (Analytics)

---

## 🧪 Cara Test

### Step 1: Buka Login Page
```
http://localhost:3000/login
```

### Step 2: Test Admin
1. Masuk dengan: `admin@parkir.com` / `admin123`
2. Seharusnya redirect ke `/admin`
3. Lihat dashboard admin dengan sidebar dan statistik lengkap

### Step 3: Test Petugas
1. Logout atau buka incognito window
2. Masuk dengan: `petugas1@parkir.com` / `petugas123`
3. Seharusnya redirect ke `/petugas`
4. Lihat dashboard petugas dengan statistik harian

### Step 4: Test Owner
1. Logout atau buka incognito window
2. Masuk dengan: `owner@parkir.com` / `owner123`
3. Seharusnya redirect ke `/owner`
4. Lihat dashboard owner dengan chart pendapatan

---

## 🔐 Fitur Keamanan

✅ **Role-Based Access Control (RBAC)**
- Setiap role hanya bisa akses halaman mereka sendiri
- Jika role salah, akan di-redirect otomatis

✅ **Protected Routes**
- `/admin` → hanya admin
- `/petugas` → hanya petugas
- `/owner` → hanya owner
- `/` → redirect ke dashboard sesuai role

✅ **Token Validation**
- Setiap page cek localStorage untuk authToken
- Jika tidak ada token, redirect ke login

---

## 📊 Dashboard Overview

### Admin Dashboard (`/admin`)
- Sidebar navigation
- Statistik: Total Kendaraan, Aktif, Keluar, Pendapatan
- Menu: Dashboard, Users, Tarif, Laporan
- Full access

### Petugas Dashboard (`/petugas`)
- Header modern
- Statistik: Kendaraan Aktif, Hari Ini, Pendapatan Hari Ini
- Tombol cepat: Tambah Kendaraan, Refresh
- Tabel kendaraan aktif (5 terbaru)

### Owner Dashboard (`/owner`)
- Header dengan warna khusus
- Statistik: Total, Aktif, Pendapatan, Total Petugas
- Quick Links: Kelola Users, Tarif, Laporan
- Chart: Pendapatan 6 bulan terakhir
- Analytics focus

---

## 🐛 Troubleshooting

### Backend Error: "Database query error"
**Solusi:**
- Pastikan tabel `users` sudah dibuat dengan kolom `role`
- Jalankan query di DATABASE.sql
- Atau gunakan Demo Mode (sudah enabled)

### Frontend tidak reload
**Solusi:**
- Tekan Ctrl+Shift+R (hard refresh)
- Clear localStorage: `localStorage.clear()`
- Buka DevTools Console

### Redirect loop
**Solusi:**
- Check localStorage: role sudah tersimpan?
- Cek console: ada error?
- Restart server backend

---

## 💾 Logout

Klik tombol "🚪 Logout" di setiap dashboard untuk:
1. Hapus authToken dari localStorage
2. Hapus userId, userName, userRole
3. Redirect ke /login

---

## 📝 Data Di Database

### Users (Sudah Ada)
- admin@parkir.com (admin)
- petugas1@parkir.com (petugas)
- petugas2@parkir.com (petugas)
- owner@parkir.com (owner)

### Areas (Sudah Ada)
- Area A (Lantai 1, 50 slot)
- Area B (Lantai 2, 50 slot)
- Area C (Lantai 3, 30 slot)

### Tarif (Sudah Ada)
- Mobil: Rp5.000/jam, Rp40.000/hari
- Motor: Rp2.000/jam, Rp15.000/hari
- Truk: Rp10.000/jam, Rp80.000/hari
- Bus: Rp15.000/jam, Rp100.000/hari

---

## 🎨 Warna Theme

- Admin: **Ungu** (#667eea, #764ba2)
- Petugas: **Biru** (#667eea)
- Owner: **Indigo** (#6366f1)

---

## 📱 Responsive

Semua dashboard sudah responsive untuk:
- Desktop
- Tablet
- Mobile

---

## Next Steps

1. ✅ Implementasi 3 role dashboard
2. ⏳ Buat sub-menu untuk Admin (Users, Tarif, Laporan)
3. ⏳ Integrasi data real dari API
4. ⏳ Tambah fitur export laporan
5. ⏳ Mobile optimization

