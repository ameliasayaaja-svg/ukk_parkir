# ERD (ENTITY RELATIONSHIP DIAGRAM)
## Aplikasi Parkir - Skema Database

### RELASI ANTAR TABEL

```
┌─────────────────┐         ┌─────────────────┐
│     USERS       │         │   AREA_PARKIR   │
├─────────────────┤         ├─────────────────┤
│ id_user (PK)    │◄────┐   │ id_area (PK)    │
│ nama_user       │     └──┤ id_user (FK)    │
│ email           │         │ nama_area       │
│ password        │         │ lokasi          │
│ role            │         │ kapasitas       │
│ status          │         └─────────────────┘
│ created_at      │
│ updated_at      │
└─────────────────┘
       ▲
       │ (1:N)
       │
    ┌──┴────────────────────────────────┬──────────┐
    │                                   │          │
    │                                   │          │
┌───┴───────────┐  ┌─────────────────┐ │  ┌──────┴──────┐
│  TARIF_PARKIR │  │   KENDARAAN     │ │  │ LOG_AKTIFITAS│
├───────────────┤  ├─────────────────┤ │  ├──────────────┤
│ id_tarif (PK) │  │id_kendaraan(PK) │ │  │ id_log (PK)  │
│ jenis_ken.    │  │ plat_nomor      │ │  │ id_user (FK) │
│ tarif_per_jam │  │ jenis_kendaraan │ │  │ aktivitas    │
│ tarif_per_hari│  │ warna           │ │  │ deskripsi    │
│ id_user (FK)  │  │ pemilik         │ │  │ ip_address   │
└───────────────┘  │ jam_masuk       │ │  │ created_at   │
                   │ jam_keluar      │ │  └──────────────┘
                   │ tarif           │ │
                   │ id_user (FK)    │ │
                   │ id_area (FK)    │ │
                   │ status          │ │
                   └─────────────────┘ │
                           │           │
                           │ (1:N)     │
                           │           │
                           │      ┌────┴─────────────┐
                           │      │                  │
                    ┌──────┴──┐   │     ┌─────────────┴────┐
                    │ TRANSAKSI   │     │   STRUK_PARKIR   │
                    ├─────────────┤     ├──────────────────┤
                    │id_trans(PK) │     │ id_struk (PK)    │
                    │id_kendaraan │────▶│ id_transaksi(FK) │
                    │jam_masuk    │     │ nomor_struk      │
                    │jam_keluar   │     │ plat_nomor       │
                    │durasi_jam   │     │ jenis_kendaraan  │
                    │tarif_per_jam│     │ jam_masuk        │
                    │total_tarif  │     │ jam_keluar       │
                    │metode_bayar │     │ total_bayar      │
                    │status_bayar │     │ cetak_pada       │
                    │id_petugas(FK)     └──────────────────┘
                    │created_at   │
                    └─────────────┘
```

---

## DESKRIPSI TABEL

### 1. TABEL USERS
**Fungsi:** Menyimpan data pengguna sistem dengan role berbeda

| Kolom | Tipe | Keterangan |
|-------|------|-----------|
| id_user | INT PK | ID unik user |
| nama_user | VARCHAR(100) | Nama lengkap user |
| email | VARCHAR(100) UNIQUE | Email untuk login |
| password | VARCHAR(255) | Password (terenkripsi) |
| role | ENUM('admin','petugas','owner') | Hak akses user |
| status | ENUM('aktif','nonaktif') | Status aktif/nonaktif |
| created_at | TIMESTAMP | Waktu pembuatan |
| updated_at | TIMESTAMP | Waktu perubahan terakhir |

**Role dan Akses:**
- **Admin:** Full access (CRUD User, Tarif, Area, Kendaraan, Log Aktifitas)
- **Petugas:** CRUD Kendaraan, Transaksi, Cetak Struk
- **Owner:** View Dashboard, CRUD Tarif, Rekap Transaksi

---

### 2. TABEL AREA_PARKIR
**Fungsi:** Mengelola area/lokasi parkir yang tersedia

| Kolom | Tipe | Keterangan |
|-------|------|-----------|
| id_area | INT PK | ID unik area |
| nama_area | VARCHAR(100) | Nama area (Lantai 1, dll) |
| lokasi | VARCHAR(255) | Deskripsi lokasi |
| kapasitas | INT | Jumlah slot parkir |
| terpakai | INT | Slot yang sudah dipakai |
| id_user | INT FK | User yang membuat |

**Relasi:** 1 User dapat membuat banyak Area Parkir

---

### 3. TABEL TARIF_PARKIR
**Fungsi:** Menyimpan tarif parkir per jenis kendaraan

| Kolom | Tipe | Keterangan |
|-------|------|-----------|
| id_tarif | INT PK | ID unik tarif |
| jenis_kendaraan | VARCHAR(50) | Tipe kendaraan (mobil, motor, dll) |
| tarif_per_jam | INT | Tarif perjam (Rp) |
| tarif_per_hari | INT | Tarif sehari penuh (Rp) |
| deskripsi | TEXT | Keterangan |
| id_user | INT FK | User admin yang membuat |

**Jenis Kendaraan:** mobil, motor, truk, bus

---

### 4. TABEL KENDARAAN
**Fungsi:** Mencatat kendaraan yang masuk parkir (core table)

| Kolom | Tipe | Keterangan |
|-------|------|-----------|
| id_kendaraan | INT PK | ID unik kendaraan |
| plat_nomor | VARCHAR(20) UNIQUE | No. Polisi (unik) |
| jenis_kendaraan | VARCHAR(50) | Tipe kendaraan |
| warna | VARCHAR(50) | Warna kendaraan |
| pemilik | VARCHAR(100) | Nama pemilik |
| jam_masuk | DATETIME | Waktu masuk (auto) |
| jam_keluar | DATETIME | Waktu keluar (saat checkout) |
| tarif | INT | Tarif yang dikenakan |
| id_user | INT FK | Petugas yang catat |
| id_area | INT FK | Area parkir |
| status | ENUM('masuk','keluar') | Status kendaraan |

**Status Flow:** masuk → keluar

---

### 5. TABEL TRANSAKSI
**Fungsi:** Mencatat transaksi pembayaran parkir

| Kolom | Tipe | Keterangan |
|-------|------|-----------|
| id_transaksi | INT PK | ID unik transaksi |
| id_kendaraan | INT FK | Ref. ke kendaraan |
| jam_masuk | DATETIME | Waktu masuk |
| jam_keluar | DATETIME | Waktu keluar |
| durasi_jam | INT | Lama parkir (jam) |
| tarif_per_jam | INT | Tarif/jam |
| total_tarif | INT | Total bayar (Rp) |
| metode_bayar | VARCHAR(50) | Cash/Debit/dll |
| status_bayar | ENUM('belum','lunas') | Status pembayaran |
| id_petugas | INT FK | Petugas yang proses |

**Rumus:** total_tarif = durasi_jam × tarif_per_jam

---

### 6. TABEL LOG_AKTIFITAS
**Fungsi:** Audit trail semua aktivitas user untuk keamanan

| Kolom | Tipe | Keterangan |
|-------|------|-----------|
| id_log | INT PK | ID unik log |
| id_user | INT FK | User yang melakukan aktivitas |
| aktivitas | VARCHAR(255) | Jenis aktivitas (login, CRUD, dll) |
| deskripsi | TEXT | Detail aktivitas |
| ip_address | VARCHAR(50) | IP komputer |
| created_at | TIMESTAMP | Waktu aktivitas |

**Aktivitas Tercatat:** Login, Create/Update/Delete User/Tarif/Area, Check-in/Check-out Kendaraan, Cetak Struk

---

### 7. TABEL STRUK_PARKIR
**Fungsi:** Menyimpan data struk yang dicetak untuk referensi

| Kolom | Tipe | Keterangan |
|-------|------|-----------|
| id_struk | INT PK | ID unik struk |
| id_transaksi | INT FK | Ref. ke transaksi |
| nomor_struk | VARCHAR(50) UNIQUE | No. struk (STRUK-001-20260123) |
| plat_nomor | VARCHAR(20) | Plat kendaraan |
| jenis_kendaraan | VARCHAR(50) | Tipe kendaraan |
| jam_masuk | DATETIME | Waktu masuk |
| jam_keluar | DATETIME | Waktu keluar |
| total_bayar | INT | Total pembayaran |
| cetak_pada | TIMESTAMP | Waktu cetak struk |

---

## VIEW (Virtual Tables)

### v_ringkasan_hari_ini
Ringkasan kendaraan hari ini:
- Total kendaraan masuk
- Sudah keluar
- Masih parkir
- Breakdown per jenis

### v_pendapatan_harian
Ringkasan pendapatan harian:
- Tanggal
- Jumlah transaksi
- Total pendapatan
- Rata-rata tarif

---

## INDEXES
Untuk optimasi performa query:
- kendaraan (status, jam_masuk)
- transaksi (created_at, status_bayar)
- log_aktifitas (id_user, created_at)

