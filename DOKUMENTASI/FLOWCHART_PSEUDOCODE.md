# FLOWCHART & PSEUDOCODE
## Aplikasi Parkir

---

## FLOWCHART 1: PROSES LOGIN

```
START
  |
  v
INPUT: Email, Password
  |
  v
VALIDASI: Email & Password tidak kosong?
  | YES
  v
QUERY: SELECT FROM users WHERE email=? AND password=?
  |
  v
ADA RECORD?
  | YES
  v
CEK: status = 'aktif'?
  | YES
  v
GENERATE: JWT Token
  |
  v
INSERT: log_aktifitas (LOGIN)
  |
  v
RETURN: Token + User Data
  |
  v
REDIRECT: Dashboard
  |
  v
END (SUCCESS)

ALTERNATIVE PATHS:
- Input kosong? → ERROR: "Semua field wajib diisi"
- Record tidak ditemukan? → ERROR: "Email/Password salah"
- Status nonaktif? → ERROR: "User tidak aktif"
```

**PSEUDOCODE:**
```
FUNCTION Login(email, password)
  IF email EMPTY OR password EMPTY THEN
    RETURN ERROR("Semua field wajib diisi")
  END IF
  
  user = DATABASE.SELECT("users") 
         WHERE email = email 
         AND password = password 
         LIMIT 1
  
  IF user NOT FOUND THEN
    RETURN ERROR("Email atau password salah")
  END IF
  
  IF user.status != "aktif" THEN
    RETURN ERROR("User tidak aktif")
  END IF
  
  token = JWT.GENERATE(user.id, user.role)
  
  DATABASE.INSERT("log_aktifitas", {
    id_user: user.id,
    aktivitas: "LOGIN",
    ip_address: REQUEST.IP
  })
  
  RETURN SUCCESS(token, user)
END FUNCTION
```

---

## FLOWCHART 2: PROSES CHECK-IN KENDARAAN

```
START
  |
  v
INPUT: Plat, Jenis, Warna, Pemilik, Area
  |
  v
VALIDASI: Semua input tidak kosong?
  | YES
  v
VALIDASI: Format plat nomor valid?
  | YES
  v
CEK: Plat sudah parkir hari ini (jam_keluar = NULL)?
  | TIDAK
  v
GET: tarif_parkir WHERE jenis_kendaraan = ?
  |
  v
INSERT: kendaraan {
  plat_nomor, jenis, warna, pemilik,
  jam_masuk = NOW(),
  status = 'masuk',
  id_user = current_user,
  id_area = area
}
  |
  v
UPDATE: area_parkir SET terpakai = terpakai + 1
  |
  v
INSERT: log_aktifitas (CHECK_IN)
  |
  v
RETURN: ID Kendaraan + Jam Masuk
  |
  v
DISPLAY: Kartu Masuk / Receipt
  |
  v
END (SUCCESS)

ALTERNATIVE PATHS:
- Plat sudah parkir? → ERROR: "Kendaraan masih parkir"
- Input invalid? → ERROR: "Validasi gagal"
```

**PSEUDOCODE:**
```
FUNCTION CheckInKendaraan(plat, jenis, warna, pemilik, area_id)
  // Validasi
  IF plat EMPTY OR jenis EMPTY OR pemilik EMPTY THEN
    RETURN ERROR("Semua field wajib diisi")
  END IF
  
  // Format check plat: AB 1234 CD
  IF NOT MATCH(plat, "^[A-Z]{1,2} [0-9]{4} [A-Z]{1,3}$") THEN
    RETURN ERROR("Format plat tidak sesuai")
  END IF
  
  // Cek plat sudah ada & masih parkir
  kendaraan_aktif = DATABASE.SELECT("kendaraan")
                    WHERE plat_nomor = plat
                    AND jam_keluar IS NULL
                    LIMIT 1
  
  IF kendaraan_aktif EXIST THEN
    RETURN ERROR("Kendaraan ini sudah parkir. ID: " + kendaraan_aktif.id)
  END IF
  
  // Get tarif
  tarif = DATABASE.SELECT("tarif_parkir")
          WHERE jenis_kendaraan = jenis
          LIMIT 1
  
  IF tarif NOT FOUND THEN
    RETURN ERROR("Tarif untuk " + jenis + " tidak ditemukan")
  END IF
  
  // Insert kendaraan
  id_kendaraan = DATABASE.INSERT("kendaraan", {
    plat_nomor: plat,
    jenis_kendaraan: jenis,
    warna: warna,
    pemilik: pemilik,
    jam_masuk: NOW(),
    status: "masuk",
    id_user: CURRENT_USER.id,
    id_area: area_id
  })
  
  // Update area
  DATABASE.UPDATE("area_parkir")
    SET terpakai = terpakai + 1
    WHERE id_area = area_id
  
  // Log
  DATABASE.INSERT("log_aktifitas", {
    id_user: CURRENT_USER.id,
    aktivitas: "CHECK_IN",
    deskripsi: "Check-in plat " + plat
  })
  
  RETURN SUCCESS({
    id_kendaraan: id_kendaraan,
    jam_masuk: NOW(),
    tarif_per_jam: tarif.tarif_per_jam
  })
END FUNCTION
```

---

## FLOWCHART 3: PROSES CHECK-OUT & TRANSAKSI

```
START
  |
  v
INPUT: ID Kendaraan
  |
  v
GET: Data kendaraan dari DB
  |
  v
ADA?
  | YES
  v
JAM_KELUAR = NULL (masih parkir)?
  | YES
  v
HITUNG: durasi = (NOW() - jam_masuk) / 3600
  |
  v
DURASI < 1 JAM?
  | YES
  v
DURASI = 1 JAM (minimum charge)
  |
  v
GET: tarif_per_jam dari tarif_parkir
  |
  v
HITUNG: total_tarif = ROUND(durasi) * tarif_per_jam
  |
  v
UPDATE: kendaraan {
  jam_keluar = NOW(),
  tarif = total_tarif,
  status = 'keluar'
}
  |
  v
INSERT: transaksi {
  id_kendaraan, jam_masuk, jam_keluar,
  durasi_jam, tarif_per_jam, total_tarif,
  status_bayar = 'belum', id_petugas
}
  |
  v
GENERATE: nomor_struk = "STRUK-" + id_transaksi + "-" + DDMMYYYY
  |
  v
INSERT: struk_parkir {
  id_transaksi, nomor_struk, plat_nomor,
  jenis_kendaraan, jam_masuk, jam_keluar,
  total_bayar
}
  |
  v
UPDATE: area_parkir SET terpakai = terpakai - 1
  |
  v
INSERT: log_aktifitas (CHECK_OUT)
  |
  v
DISPLAY: Struk Parkir + Total Bayar
  |
  v
INPUT: Metode Pembayaran (Cash/Debit/Qris)
  |
  v
UPDATE: transaksi SET status_bayar = 'lunas', metode_bayar = ?
  |
  v
PRINT: Struk Parkir
  |
  v
END (SUCCESS)

ALTERNATIVE PATHS:
- Kendaraan tidak ditemukan? → ERROR
- Sudah keluar? → ERROR: "Kendaraan sudah keluar"
```

**PSEUDOCODE:**
```
FUNCTION CheckOutKendaraan(id_kendaraan, metode_bayar)
  // Get kendaraan
  kendaraan = DATABASE.SELECT("kendaraan")
              WHERE id_kendaraan = id_kendaraan
              LIMIT 1
  
  IF kendaraan NOT FOUND THEN
    RETURN ERROR("Kendaraan tidak ditemukan")
  END IF
  
  IF kendaraan.jam_keluar NOT NULL THEN
    RETURN ERROR("Kendaraan sudah keluar pada " + kendaraan.jam_keluar)
  END IF
  
  // Hitung durasi
  jam_keluar = NOW()
  durasi_detik = UNIX_TIMESTAMP(jam_keluar) - UNIX_TIMESTAMP(kendaraan.jam_masuk)
  durasi_jam = CEILING(durasi_detik / 3600)  // Bulatkan ke atas
  
  // Minimum 1 jam
  IF durasi_jam < 1 THEN
    durasi_jam = 1
  END IF
  
  // Get tarif
  tarif = DATABASE.SELECT("tarif_parkir")
          WHERE jenis_kendaraan = kendaraan.jenis_kendaraan
          LIMIT 1
  
  // Hitung total
  total_tarif = durasi_jam * tarif.tarif_per_jam
  
  // Update kendaraan
  DATABASE.UPDATE("kendaraan")
    SET 
      jam_keluar = jam_keluar,
      tarif = total_tarif,
      status = "keluar",
      updated_at = NOW()
    WHERE id_kendaraan = id_kendaraan
  
  // Insert transaksi
  id_transaksi = DATABASE.INSERT("transaksi", {
    id_kendaraan: id_kendaraan,
    jam_masuk: kendaraan.jam_masuk,
    jam_keluar: jam_keluar,
    durasi_jam: durasi_jam,
    tarif_per_jam: tarif.tarif_per_jam,
    total_tarif: total_tarif,
    status_bayar: "belum",
    id_petugas: CURRENT_USER.id
  })
  
  // Generate struk
  nomor_struk = "STRUK-" + id_transaksi + "-" + FORMAT(NOW(), "DDMMYYYY")
  
  // Insert struk
  DATABASE.INSERT("struk_parkir", {
    id_transaksi: id_transaksi,
    nomor_struk: nomor_struk,
    plat_nomor: kendaraan.plat_nomor,
    jenis_kendaraan: kendaraan.jenis_kendaraan,
    jam_masuk: kendaraan.jam_masuk,
    jam_keluar: jam_keluar,
    total_bayar: total_tarif
  })
  
  // Update area
  DATABASE.UPDATE("area_parkir")
    SET terpakai = terpakai - 1
    WHERE id_area = kendaraan.id_area
  
  // Log
  DATABASE.INSERT("log_aktifitas", {
    id_user: CURRENT_USER.id,
    aktivitas: "CHECK_OUT",
    deskripsi: "Check-out " + kendaraan.plat_nomor + " - Rp " + total_tarif
  })
  
  // Update pembayaran
  DATABASE.UPDATE("transaksi")
    SET 
      status_bayar = "lunas",
      metode_bayar = metode_bayar
    WHERE id_transaksi = id_transaksi
  
  RETURN SUCCESS({
    id_transaksi: id_transaksi,
    nomor_struk: nomor_struk,
    plat_nomor: kendaraan.plat_nomor,
    jam_masuk: kendaraan.jam_masuk,
    jam_keluar: jam_keluar,
    durasi_jam: durasi_jam,
    total_bayar: total_tarif,
    metode_bayar: metode_bayar
  })
END FUNCTION
```

---

## FLOWCHART 4: PROSES CETAK STRUK

```
START
  |
  v
INPUT: ID Struk / ID Transaksi
  |
  v
GET: Data struk dari DB (JOIN dengan transaksi & kendaraan)
  |
  v
ADA?
  | YES
  v
FORMAT: Data untuk template struk
  |
  v
GENERATE: HTML / PDF Format
  |
  v
DISPLAY: Preview di screen
  |
  v
USER CLICK: PRINT
  |
  v
PRINT: Struk ke printer
  |
  v
UPDATE: log_aktifitas (CETAK_STRUK)
  |
  v
END (SUCCESS)
```

**PSEUDOCODE:**
```
FUNCTION PrintStruk(id_struk)
  struk = DATABASE.SELECT("""
    SELECT 
      s.*, 
      t.id_transaksi, t.durasi_jam, t.metode_bayar,
      k.jenis_kendaraan, k.warna,
      u.nama_user as petugas
    FROM struk_parkir s
    JOIN transaksi t ON s.id_transaksi = t.id_transaksi
    JOIN kendaraan k ON t.id_kendaraan = k.id_kendaraan
    JOIN users u ON t.id_petugas = u.id_user
    WHERE s.id_struk = ?
  """, [id_struk])
  
  IF struk NOT FOUND THEN
    RETURN ERROR("Struk tidak ditemukan")
  END IF
  
  // Format struk untuk cetak
  struk_html = """
  <html>
    <body style="font-family: monospace; width: 200px;">
      <center><h3>KUITANSI PARKIR</h3></center>
      <hr>
      No. Struk    : {struk.nomor_struk}
      Tanggal      : {FORMAT(struk.cetak_pada, "DD-MMM-YYYY HH:MM:SS")}
      <hr>
      <b>DATA KENDARAAN</b>
      Plat Nomor   : {struk.plat_nomor}
      Jenis        : {struk.jenis_kendaraan}
      Warna        : {struk.warna}
      <hr>
      <b>WAKTU PARKIR</b>
      Masuk        : {FORMAT(struk.jam_masuk, "DD-MMM-YYYY HH:MM:SS")}
      Keluar       : {FORMAT(struk.jam_keluar, "DD-MMM-YYYY HH:MM:SS")}
      Durasi       : {struk.durasi_jam} Jam
      <hr>
      <b>TARIF</b>
      Total Bayar  : Rp {FORMAT(struk.total_bayar, "###,###")}
      Metode       : {struk.metode_bayar}
      Status       : LUNAS
      <hr>
      Petugas      : {struk.petugas}
      <hr>
      <center>Terima Kasih</center>
    </body>
  </html>
  """
  
  DISPLAY: struk_html
  
  IF USER.CLICK("PRINT") THEN
    BROWSER.PRINT(struk_html)
  END IF
  
  DATABASE.INSERT("log_aktifitas", {
    id_user: CURRENT_USER.id,
    aktivitas: "CETAK_STRUK",
    deskripsi: "Cetak struk #" + struk.nomor_struk
  })
  
  RETURN SUCCESS("Struk berhasil dicetak")
END FUNCTION
```

---

## FLOWCHART 5: PROSES REKAP TRANSAKSI

```
START
  |
  v
INPUT: Tanggal Mulai, Tanggal Selesai
  |
  v
VALIDASI: Tanggal Mulai <= Tanggal Selesai?
  | YES
  v
QUERY: SELECT * FROM transaksi
  WHERE status_bayar = 'lunas'
  AND DATE BETWEEN tgl_mulai AND tgl_selesai
  GROUP BY DATE
  |
  v
HITUNG: Total Pendapatan, Rata-rata Tarif
  |
  v
BREAKDOWN: Per Jenis Kendaraan
  |
  v
DISPLAY: Tabel Rekap
  |
  v
USER CLICK: EXPORT / PRINT?
  | YES
  v
GENERATE: PDF / Excel
  |
  v
END (SUCCESS)
```

---

## STRUKTUR ALGORITMA PERHITUNGAN TARIF

```
ALGORITHM: HitungTarif(jam_masuk, jam_keluar, jenis_kendaraan)

INPUT:
  jam_masuk: DATETIME
  jam_keluar: DATETIME
  jenis_kendaraan: STRING

PROCESS:
  1. durasi_detik ← jam_keluar - jam_masuk
  2. durasi_jam ← ROUND_UP(durasi_detik / 3600)  // Bulatkan ke atas
  3. IF durasi_jam < 1 THEN
       durasi_jam ← 1  // Minimum 1 jam
     END IF
  4. tarif_per_jam ← GetTarif(jenis_kendaraan)
  5. total_tarif ← durasi_jam × tarif_per_jam

OUTPUT:
  {
    durasi_jam: INTEGER,
    tarif_per_jam: INTEGER,
    total_tarif: INTEGER
  }

EXAMPLE:
  Input: jam_masuk = 09:00, jam_keluar = 10:30, jenis = 'mobil'
  durasi_jam = ROUND_UP(5400 / 3600) = ROUND_UP(1.5) = 2
  tarif_per_jam = 5000
  total_tarif = 2 × 5000 = 10000
  Output: {durasi_jam: 2, tarif_per_jam: 5000, total_tarif: 10000}
```

---

