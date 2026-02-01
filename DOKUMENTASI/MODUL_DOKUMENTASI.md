# DOKUMENTASI MODUL APLIKASI PARKIR
## Deskripsi Detail Setiap Fitur

---

## MODUL 1: AUTHENTIKASI (LOGIN/LOGOUT)

### 1.1 PROSES LOGIN

**Tujuan:** Validasi user dan memberikan akses sesuai role

**INPUT:**
- Email: Text (format: xxx@xxx.com)
- Password: Text (terenkripsi)

**PROSES:**
1. User masukkan email dan password
2. Sistem cek di tabel `users`
3. Validasi email ada & password cocok
4. Cek status user = 'aktif'
5. Ambil data user (id_user, nama_user, role)
6. Generate token/session
7. Simpan ke localStorage/session
8. Log aktivitas login ke tabel `log_aktifitas`

**OUTPUT:**
- ✅ Login berhasil → Redirect ke Dashboard
- ❌ Email/Password salah → Error message
- ❌ User tidak aktif → Error message

**KODE IMPLEMENTASI:**
```javascript
// Backend: POST /login
app.post('/login', (req, res) => {
  const { email, password } = req.body;
  
  db.query(
    `SELECT * FROM users WHERE email = ? AND password = ? AND status = 'aktif'`,
    [email, password],
    (err, results) => {
      if (err) throw err;
      
      if (results.length > 0) {
        const user = results[0];
        const token = jwt.sign(
          { id: user.id_user, role: user.role },
          process.env.JWT_SECRET
        );
        
        // Log aktivitas
        db.query(
          `INSERT INTO log_aktifitas (id_user, aktivitas, deskripsi) 
           VALUES (?, ?, ?)`,
          [user.id_user, 'LOGIN', `Login dari ${req.ip}`]
        );
        
        res.json({ success: true, token, user });
      } else {
        res.status(401).json({ error: 'Invalid credentials' });
      }
    }
  );
});
```

---

### 1.2 PROSES LOGOUT

**TUJUAN:** Menghapus session user

**INPUT:** User ID (dari token/session)

**PROSES:**
1. Ambil user ID dari session
2. Hapus token dari frontend
3. Log aktivitas logout
4. Redirect ke halaman login

**OUTPUT:**
- ✅ Logout berhasil → Redirect ke Login page

---

## MODUL 2: MANAJEMEN USER (ADMIN ONLY)

### 2.1 CREATE USER

**TUJUAN:** Admin membuat user baru (petugas/owner)

**INPUT:**
- Nama User: Text (max 100 char)
- Email: Email (unique)
- Password: Text (min 6 char)
- Role: Dropdown (petugas/owner)

**PROSES:**
1. Validasi input (tidak kosong, email format)
2. Cek email sudah terdaftar?
3. Hash password
4. Insert ke tabel `users`
5. Log aktivitas
6. Return user ID

**OUTPUT:**
- ✅ User created → Response with user_id
- ❌ Email sudah ada → Error message
- ❌ Validasi gagal → Error message

**KODE:**
```javascript
app.post('/users', (req, res) => {
  const { nama_user, email, password, role } = req.body;
  
  // Validasi
  if (!nama_user || !email || !password) {
    return res.status(400).json({ error: 'Semua field harus diisi' });
  }
  
  // Cek email exist
  db.query(
    `SELECT id_user FROM users WHERE email = ?`,
    [email],
    (err, results) => {
      if (results.length > 0) {
        return res.status(400).json({ error: 'Email sudah terdaftar' });
      }
      
      // Insert user
      db.query(
        `INSERT INTO users (nama_user, email, password, role, status)
         VALUES (?, ?, ?, ?, 'aktif')`,
        [nama_user, email, password, role],
        (err, result) => {
          if (err) throw err;
          res.json({ success: true, id_user: result.insertId });
        }
      );
    }
  );
});
```

### 2.2 READ USER (GET ALL)

**TUJUAN:** Menampilkan daftar semua user

**INPUT:** None (optional: filter role)

**QUERY SQL:**
```sql
SELECT id_user, nama_user, email, role, status, created_at
FROM users
WHERE role IN ('petugas', 'owner')  -- Exclude admin
ORDER BY created_at DESC
LIMIT 100;
```

**OUTPUT:** Array of users

---

### 2.3 UPDATE USER

**INPUT:**
- User ID (dari URL param)
- Nama User, Email, Role, Status

**PROSES:**
1. Cek user ID valid
2. Update record
3. Log aktivitas

**QUERY SQL:**
```sql
UPDATE users 
SET nama_user = ?, email = ?, role = ?, status = ?, updated_at = NOW()
WHERE id_user = ?;
```

---

### 2.4 DELETE USER

**INPUT:** User ID

**PROSES:**
1. Validasi user bukan admin
2. Soft delete (ubah status = 'nonaktif') ATAU hard delete
3. Log aktivitas

---

## MODUL 3: MANAJEMEN TARIF PARKIR (ADMIN/OWNER)

### 3.1 CREATE TARIF

**INPUT:**
- Jenis Kendaraan: Dropdown (mobil/motor/truk/bus)
- Tarif per Jam: Number (Rp)
- Tarif per Hari: Number (Rp)
- Deskripsi: Text

**PROCESS:**
```javascript
INSERT INTO tarif_parkir 
(jenis_kendaraan, tarif_per_jam, tarif_per_hari, deskripsi, id_user)
VALUES (?, ?, ?, ?, ?)
```

---

### 3.2 READ TARIF

**QUERY:**
```sql
SELECT * FROM tarif_parkir 
ORDER BY jenis_kendaraan;
```

---

### 3.3 UPDATE TARIF

**INPUT:** ID Tarif, data baru

**QUERY:**
```sql
UPDATE tarif_parkir 
SET tarif_per_jam = ?, tarif_per_hari = ?, deskripsi = ?
WHERE id_tarif = ?;
```

---

### 3.4 DELETE TARIF

**QUERY:**
```sql
DELETE FROM tarif_parkir WHERE id_tarif = ?;
```

---

## MODUL 4: MANAJEMEN AREA PARKIR (ADMIN/OWNER)

### 4.1 CREATE AREA

**INPUT:**
- Nama Area: Text
- Lokasi: Text
- Kapasitas: Number (slot tersedia)

**QUERY:**
```sql
INSERT INTO area_parkir (nama_area, lokasi, kapasitas, id_user)
VALUES (?, ?, ?, ?)
```

---

## MODUL 5: MANAJEMEN KENDARAAN (PETUGAS/OWNER)

### 5.1 CHECK-IN KENDARAAN (CREATE)

**TUJUAN:** Catat kendaraan yang masuk parkir

**INPUT:**
- Plat Nomor: Text (format: AB 1234 CD)
- Jenis Kendaraan: Dropdown (mobil/motor/truk/bus)
- Warna: Text
- Pemilik: Text
- Area: Dropdown (Lantai 1/2/3)

**PROSES:**
1. Validasi plat nomor belum terdaftar (hari ini)
2. Get tarif sesuai jenis kendaraan
3. Insert ke tabel `kendaraan` dengan jam_masuk = NOW()
4. Update terpakai di tabel `area_parkir`
5. Log aktivitas
6. Cetak kartu masuk (optional)

**QUERY:**
```sql
INSERT INTO kendaraan 
(plat_nomor, jenis_kendaraan, warna, pemilik, jam_masuk, status, id_user, id_area)
VALUES (?, ?, ?, ?, NOW(), 'masuk', ?, ?)
```

**OUTPUT:**
- ✅ Kendaraan terdaftar → Tampilkan ID & jam masuk
- ❌ Plat sudah ada (masih parkir) → Error

---

### 5.2 READ KENDARAAN (GET ALL)

**TUJUAN:** Tampilkan list kendaraan (masih parkir & sudah keluar)

**QUERY:**
```sql
SELECT 
  k.*,
  t.tarif_per_jam,
  a.nama_area
FROM kendaraan k
LEFT JOIN tarif_parkir t ON k.jenis_kendaraan = t.jenis_kendaraan
LEFT JOIN area_parkir a ON k.id_area = a.id_area
WHERE DATE(k.jam_masuk) = CURDATE()  -- Hari ini
ORDER BY k.jam_masuk DESC
LIMIT 100;
```

**FILTER:** Status (masuk/keluar), Jenis, Tanggal

---

### 5.3 CHECK-OUT KENDARAAN (UPDATE)

**TUJUAN:** Proses kendaraan keluar & hitung tarif

**INPUT:**
- ID Kendaraan
- Tarif: Number (override optional)

**PROSES:**
1. Get data kendaraan (jam_masuk)
2. Hitung durasi: jam_keluar - jam_masuk
3. Get tarif dari tabel `tarif_parkir`
4. Hitung total_tarif = durasi × tarif_per_jam
5. Update jam_keluar, tarif, status = 'keluar'
6. Create record di tabel `transaksi`
7. Create struk (simpan di `struk_parkir`)
8. Log aktivitas
9. Update kapasitas area_parkir

**RUMUS PERHITUNGAN:**
```
Durasi (jam) = (jam_keluar - jam_masuk) / 3600 detik
Jika durasi < 1 jam = 1 jam (minimum charge)
Total Tarif = durasi × tarif_per_jam
```

**QUERY UPDATE:**
```sql
UPDATE kendaraan 
SET 
  jam_keluar = NOW(),
  tarif = ?,
  status = 'keluar',
  updated_at = NOW()
WHERE id_kendaraan = ?;
```

**INSERT TRANSAKSI:**
```sql
INSERT INTO transaksi 
(id_kendaraan, jam_masuk, jam_keluar, durasi_jam, tarif_per_jam, total_tarif, status_bayar, id_petugas)
VALUES (?, ?, NOW(), ?, ?, ?, 'belum', ?)
```

---

### 5.4 DELETE KENDARAAN

**TUJUAN:** Hapus record kendaraan (jika salah input)

**Validasi:** Hanya bisa dihapus jika belum ada transaksi

**QUERY:**
```sql
DELETE FROM kendaraan WHERE id_kendaraan = ? AND id_kendaraan NOT IN (SELECT id_kendaraan FROM transaksi);
```

---

## MODUL 6: TRANSAKSI & PEMBAYARAN

### 6.1 CREATE TRANSAKSI

**Otomatis dibuat saat check-out kendaraan**

Data yang disimpan:
- ID Kendaraan
- Jam masuk/keluar
- Durasi
- Tarif
- Total bayar (Rp)
- Status: 'belum' (belum lunas)

---

### 6.2 UPDATE STATUS PEMBAYARAN

**TUJUAN:** Tandai transaksi sudah dibayar

**INPUT:**
- ID Transaksi
- Metode Bayar: Dropdown (Cash/Debit/Qris)

**QUERY:**
```sql
UPDATE transaksi 
SET status_bayar = 'lunas', metode_bayar = ?
WHERE id_transaksi = ?;
```

---

### 6.3 REKAP TRANSAKSI

**TUJUAN:** Laporan pendapatan per periode

**INPUT:**
- Tanggal Mulai
- Tanggal Selesai

**QUERY:**
```sql
SELECT 
  DATE(created_at) as tanggal,
  COUNT(*) as total_transaksi,
  SUM(total_tarif) as total_pendapatan,
  AVG(total_tarif) as rata_rata
FROM transaksi
WHERE status_bayar = 'lunas'
  AND DATE(created_at) BETWEEN ? AND ?
GROUP BY DATE(created_at)
ORDER BY tanggal DESC;
```

---

## MODUL 7: CETAK STRUK PARKIR

### 7.1 GENERATE STRUK

**TUJUAN:** Buat & simpan struk parkir untuk dicetak

**INPUT:**
- ID Transaksi

**PROSES:**
1. Get data transaksi + kendaraan
2. Generate nomor struk: STRUK-{id_transaksi}-{DDMMYYYY}
3. Insert ke tabel `struk_parkir`
4. Generate format struk (HTML/PDF)
5. Return untuk print/download

**FORMAT STRUK:**
```
================================
     KUITANSI PARKIR
================================
No. Struk   : STRUK-001-20260123
Plat Nomor  : B 1234 ABC
Jenis       : Mobil
Warna       : Putih
Pemilik     : Budi Santoso

Jam Masuk   : 09:30:00
Jam Keluar  : 12:45:00
Durasi      : 3 jam 15 menit

Tarif/Jam   : Rp 5.000
Durasi      : 4 jam (dibulatkan)
Total Bayar : Rp 20.000

Metode      : Cash
Status      : LUNAS

Dicetak     : 23-Jan-2026 12:45:00
Petugas     : Petugas 1
================================
```

---

## MODUL 8: LOG AKTIFITAS (ADMIN ONLY)

### 8.1 VIEW LOG AKTIFITAS

**TUJUAN:** Audit trail semua aktivitas

**QUERY:**
```sql
SELECT 
  u.nama_user,
  l.aktivitas,
  l.deskripsi,
  l.ip_address,
  l.created_at
FROM log_aktifitas l
JOIN users u ON l.id_user = u.id_user
WHERE DATE(l.created_at) = CURDATE()
ORDER BY l.created_at DESC
LIMIT 100;
```

**Aktivitas yang tercatat:**
- LOGIN: User login
- LOGOUT: User logout
- CREATE_USER: Buat user baru
- UPDATE_USER: Update data user
- DELETE_USER: Hapus user
- CREATE_TARIF: Buat tarif
- UPDATE_TARIF: Update tarif
- DELETE_TARIF: Hapus tarif
- CHECK_IN: Kendaraan masuk
- CHECK_OUT: Kendaraan keluar
- DELETE_KENDARAAN: Hapus kendaraan
- CETAK_STRUK: Cetak struk
- UPDATE_PEMBAYARAN: Update status bayar

---

## SUMMARY MODUL

| No | Modul | Fungsi | Role |
|----|-------|--------|------|
| 1 | Login/Logout | Authentikasi | All |
| 2 | Manage User | CRUD User | Admin |
| 3 | Manage Tarif | CRUD Tarif | Admin/Owner |
| 4 | Manage Area | CRUD Area | Admin/Owner |
| 5 | Manage Kendaraan | Check-in/out | Petugas/Owner |
| 6 | Transaksi | Pembayaran | Petugas/Owner |
| 7 | Cetak Struk | Laporan | Petugas |
| 8 | Log Aktifitas | Audit | Admin |

---

## CODING GUIDELINES

1. **Validasi Input:** Selalu validasi di frontend & backend
2. **Error Handling:** Gunakan try-catch & return error message yang jelas
3. **Query Optimization:** Gunakan INDEX pada kolom yang sering di-filter
4. **Stored Procedure:** Gunakan untuk transaksi kompleks
5. **Transaction:** Wrap multiple query dalam transaction
6. **Logging:** Log semua aktivitas penting
7. **Security:** Hash password, validate token, prevent SQL injection

