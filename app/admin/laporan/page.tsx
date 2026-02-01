'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface LaporanData {
  totalTransaksi: number;
  totalPendapatan: number;
  rataRataTarif: number;
  kendaraanPopuler: string;
}

export default function AdminLaporan() {
  const router = useRouter();
  const [laporan, setLaporan] = useState<LaporanData>({
    totalTransaksi: 0,
    totalPendapatan: 0,
    rataRataTarif: 0,
    kendaraanPopuler: '-',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
    if (!token) {
      router.push('/login');
    } else {
      setLoading(false);
    }
  }, [router]);

  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  useEffect(() => {
    const fetchLaporan = async () => {
      try {
        const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;

        // If a token exists and date range provided, call reports endpoint
        if (token && fromDate && toDate) {
          const url = `http://localhost:5000/reports/transaksi?from=${fromDate}&to=${toDate}`;
          const response = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` } });
          if (!response.ok) throw new Error('Gagal mengambil laporan');
          const data = await response.json();
          setLaporan({
            totalTransaksi: Number(data.total_transaksi) || 0,
            totalPendapatan: Number(data.total_pendapatan) || 0,
            rataRataTarif: Number(data.rata_rata) || 0,
            kendaraanPopuler: '-' // not provided by report endpoint
          });
          return;
        }

        // Fallback: compute from kendaraan table
        const response = await fetch('http://localhost:5000/kendaraan');
        if (!response.ok) throw new Error('Gagal mengambil data');
        const data = await response.json();
        const totalTransaksi = data.filter((k: any) => k.jam_keluar).length;
        const totalPendapatan = data.reduce((sum: number, k: any) => sum + (k.tarif || 0), 0);
        const rataRataTarif = totalTransaksi > 0 ? Math.round(totalPendapatan / totalTransaksi) : 0;

        const jenisCounts = data.reduce((acc: any, k: any) => {
          acc[k.jenis_kendaraan] = (acc[k.jenis_kendaraan] || 0) + 1;
          return acc;
        }, {});

        const kendaraanPopuler = Object.entries(jenisCounts).length > 0
          ? Object.entries(jenisCounts).sort((a: any, b: any) => b[1] - a[1])[0][0]
          : '-';

        setLaporan({
          totalTransaksi,
          totalPendapatan,
          rataRataTarif,
          kendaraanPopuler,
        });
      } catch (err) {
        console.error(err);
      }
    };

    fetchLaporan();
  }, [fromDate, toDate]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: '#f5f7fa', minHeight: '100vh' }}>
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        {/* Sidebar */}
        <div style={{
          width: '250px',
          backgroundColor: '#2c3e50',
          color: 'white',
          padding: '2rem',
          boxShadow: '2px 0 10px rgba(0,0,0,0.1)'
        }}>
          <h2 className="fw-bold mb-4" style={{ fontSize: '1.5rem' }}>🛡️ Admin Panel</h2>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Link href="/admin" className="nav-link" style={{
              color: 'white',
              textDecoration: 'none',
              padding: '0.75rem 1rem',
              backgroundColor: '#495057',
              borderRadius: '0.5rem',
              fontWeight: 'bold',
              display: 'block'
            }}>
              📊 Dashboard
            </Link>
            <Link href="/admin/users" className="nav-link" style={{
              color: 'white',
              textDecoration: 'none',
              padding: '0.75rem 1rem',
              backgroundColor: '#495057',
              borderRadius: '0.5rem',
              fontWeight: 'bold',
              display: 'block'
            }}>
              👥 Manajemen User
            </Link>
            <Link href="/admin/tarif" className="nav-link" style={{
              color: 'white',
              textDecoration: 'none',
              padding: '0.75rem 1rem',
              backgroundColor: '#495057',
              borderRadius: '0.5rem',
              fontWeight: 'bold',
              display: 'block'
            }}>
              💰 Manajemen Tarif
            </Link>
            <Link href="/admin/laporan" className="nav-link" style={{
              color: 'white',
              textDecoration: 'none',
              padding: '0.75rem 1rem',
              backgroundColor: '#667eea',
              borderRadius: '0.5rem',
              fontWeight: 'bold',
              display: 'block'
            }}>
              📈 Laporan
            </Link>
            <hr style={{ borderColor: '#495057', margin: '1rem 0' }} />
            <Link href="/" className="nav-link" style={{
              color: 'white',
              textDecoration: 'none',
              padding: '0.75rem 1rem',
              backgroundColor: '#495057',
              borderRadius: '0.5rem',
              fontWeight: 'bold',
              display: 'block'
            }}>
              🏠 Ke Dashboard
            </Link>
            <button
              onClick={() => {
                localStorage.removeItem('authToken');
                router.push('/login');
              }}
              style={{
                color: 'white',
                padding: '0.75rem 1rem',
                backgroundColor: '#dc3545',
                borderRadius: '0.5rem',
                fontWeight: 'bold',
                border: 'none',
                cursor: 'pointer',
                display: 'block',
                width: '100%',
                textAlign: 'left'
              }}>
              🚪 Logout
            </button>
          </nav>
        </div>

        {/* Main Content */}
        <div style={{ flex: 1, padding: '2rem' }}>
          <h1 className="fw-bold mb-4" style={{ fontSize: '2rem', color: '#2c3e50' }}>
            📈 Laporan Aktivitas
          </h1>

          {/* Statistik Cards */}
          <div className="row g-4 mb-5">
            <div className="col-12 col-md-6 col-lg-3">
              <div className="card border-0 shadow-sm" style={{ borderTop: '4px solid #667eea' }}>
                <div className="card-body">
                  <h6 className="card-title text-muted small fw-bold">Total Transaksi</h6>
                  <h2 className="fw-bold" style={{ color: '#667eea', fontSize: '2rem' }}>
                    {laporan.totalTransaksi}
                  </h2>
                  <small className="text-success">✓ Selesai</small>
                </div>
              </div>
            </div>

            <div className="col-12 col-md-6 col-lg-3">
              <div className="card border-0 shadow-sm" style={{ borderTop: '4px solid #27ae60' }}>
                <div className="card-body">
                  <h6 className="card-title text-muted small fw-bold">Total Pendapatan</h6>
                  <h2 className="fw-bold" style={{ color: '#27ae60', fontSize: '1.5rem' }}>
                    Rp {new Intl.NumberFormat('id-ID').format(laporan.totalPendapatan)}
                  </h2>
                  <small className="text-success">💰 Total</small>
                </div>
              </div>
            </div>

            <div className="col-12 col-md-6 col-lg-3">
              <div className="card border-0 shadow-sm" style={{ borderTop: '4px solid #f39c12' }}>
                <div className="card-body">
                  <h6 className="card-title text-muted small fw-bold">Rata-rata Tarif</h6>
                  <h2 className="fw-bold" style={{ color: '#f39c12', fontSize: '1.5rem' }}>
                    Rp {new Intl.NumberFormat('id-ID').format(laporan.rataRataTarif)}
                  </h2>
                  <small className="text-success">📊 Per Transaksi</small>
                </div>
              </div>
            </div>

            <div className="col-12 col-md-6 col-lg-3">
              <div className="card border-0 shadow-sm" style={{ borderTop: '4px solid #e74c3c' }}>
                <div className="card-body">
                  <h6 className="card-title text-muted small fw-bold">Kendaraan Populer</h6>
                  <h2 className="fw-bold" style={{ color: '#e74c3c', fontSize: '2rem' }}>
                    {laporan.kendaraanPopuler}
                  </h2>
                  <small className="text-success">🏆 Terbanyak</small>
                </div>
              </div>
            </div>
          </div>

          {/* Detail Report */}
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-light">
              <h5 className="card-title fw-bold mb-0">Ringkasan Laporan</h5>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-6">
                  <h6 className="fw-bold mb-3">Periode Laporan</h6>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <input type="date" className="form-control" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
                    <input type="date" className="form-control" value={toDate} onChange={(e) => setToDate(e.target.value)} />
                    <button className="btn btn-primary" onClick={() => { /* trigger useEffect by updating state */ }}>🔎 Filter</button>
                    <button className="btn btn-secondary" onClick={() => { setFromDate(''); setToDate(''); }}>↩️ Reset</button>
                  </div>
                  <p className="text-muted mt-2">{fromDate && toDate ? `${fromDate} → ${toDate}` : new Date().toLocaleDateString('id-ID')}</p>
                </div>
                <div className="col-md-6">
                  <h6 className="fw-bold mb-3">Status Sistem</h6>
                  <span className="badge bg-success">🟢 Aktif & Berjalan Normal</span>
                </div>
              </div>
            </div>
          </div>

          {/* Export Options */}
          <div className="mt-4">
            <button className="btn btn-primary fw-bold me-2">📥 Export Excel</button>
            <button className="btn btn-secondary fw-bold">📄 Export PDF</button>
          </div>
        </div>
      </div>
    </div>
  );
}
