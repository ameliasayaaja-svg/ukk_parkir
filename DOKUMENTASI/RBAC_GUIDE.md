# Sistem Role-Based Access Control (RBAC)

## 3 Role Utama

### 1. 👨‍💼 ADMIN (Administrator)
**URL:** `/admin`
**Akses:**
- Dashboard dengan statistik lengkap
- Kelola pengguna (CRUD)
- Kelola tarif parkir
- Lihat laporan komprehensif
- Manajemen petugas

**Fitur:**
- Lihat total kendaraan, kendaraan aktif, kendaraan keluar, total pendapatan
- Akses ke sub-menu: Users, Tarif, Laporan

---

### 2. 👷 PETUGAS (Staff/Officer)
**URL:** `/petugas`
**Akses:**
- Dashboard dengan statistik harian
- Tambah kendaraan masuk
- Lihat kendaraan aktif
- Catat kendaraan keluar

**Fitur:**
- Statistik: Kendaraan Aktif, Kendaraan Hari Ini, Pendapatan Hari Ini
- Tombol cepat: Tambah Kendaraan Masuk, Refresh Data
- Tabel kendaraan aktif (5 teratas)

---

### 3. 👑 OWNER (Pemilik/Tuan Rumah)
**URL:** `/owner`
**Akses:**
- Dashboard dengan performa bisnis
- Lihat statistik keseluruhan
- Kelola pengguna (owner permissions)
- Kelola tarif (owner permissions)
- Lihat laporan lengkap
- Chart pendapatan bulanan

**Fitur:**
- Statistik: Total Kendaraan, Kendaraan Aktif, Total Pendapatan, Total Petugas
- Quick links: Kelola Pengguna, Kelola Tarif, Laporan Lengkap
- Chart: Visualisasi pendapatan 6 bulan terakhir

---

## Alur Login

1. User login dengan email dan password
2. Backend cek database dan kirim `role` dalam response
3. Frontend simpan `role` ke localStorage
4. Frontend redirect ke dashboard sesuai role:
   - Admin → `/admin`
   - Petugas → `/petugas`
   - Owner → `/owner`
   - User biasa → `/` (dashboard umum)

---

## Struktur Database

### Tabel: users
```sql
CREATE TABLE users (
  id_user INT PRIMARY KEY AUTO_INCREMENT,
  nama_user VARCHAR(100),
  email VARCHAR(100) UNIQUE,
  password VARCHAR(255),
  role ENUM('admin', 'petugas', 'owner', 'user') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## Implementasi di Frontend

### Storage Keys:
- `authToken` - Token autentikasi
- `userId` - ID pengguna
- `userName` - Nama pengguna
- `userRole` - Role pengguna (admin/petugas/owner/user)
- `email` - Email pengguna
- `rememberMe` - Flag remember me

### Komponen:
1. **LoginForm** (`/app/components/LoginForm.tsx`)
   - Handle login dan penyimpanan role

2. **Page Router** (`/app/page.tsx`)
   - Redirect ke dashboard sesuai role

3. **Admin Dashboard** (`/app/admin/page.tsx`)
   - Hanya admin yang bisa akses

4. **Petugas Dashboard** (`/app/petugas/page.tsx`)
   - Hanya petugas yang bisa akses

5. **Owner Dashboard** (`/app/owner/page.tsx`)
   - Hanya owner yang bisa akses

---

## Testing Role Redirect

Test dengan login menggunakan email yang berbeda:

1. **Admin:**
   - Email: admin@parkir.com
   - Role: admin
   - Hasil: Redirect ke `/admin`

2. **Petugas:**
   - Email: petugas@parkir.com
   - Role: petugas
   - Hasil: Redirect ke `/petugas`

3. **Owner:**
   - Email: owner@parkir.com
   - Role: owner
   - Hasil: Redirect ke `/owner`

---

## Logout

Logout akan menghapus semua data login dari localStorage dan redirect ke `/login`.

Kode logout di semua halaman:
```typescript
const handleLogout = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('userId');
  localStorage.removeItem('userName');
  localStorage.removeItem('userRole');
  localStorage.removeItem('email');
  router.push('/login');
};
```

---

## Keamanan

1. ✅ Role check di setiap halaman
2. ✅ Redirect otomatis jika role tidak sesuai
3. ✅ Token validation di backend
4. ✅ Demo mode fallback untuk testing

