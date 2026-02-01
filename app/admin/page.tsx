'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface StatistikData {
  totalKendaraan: number;
  kendaraanAktif: number;
  kendaraanKeluar: number;
  totalPendapatan: number;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [statistik, setStatistik] = useState<StatistikData>({
    totalKendaraan: 0,
    kendaraanAktif: 0,
    kendaraanKeluar: 0,
    totalPendapatan: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
    const userRole = typeof window !== 'undefined' ? localStorage.getItem('userRole') : null;
    
    if (!token) {
      router.push('/login');
    } else if (userRole && userRole !== 'admin') {
      // Redirect ke role yang sesuai
      router.push(userRole === 'petugas' ? '/petugas' : userRole === 'owner' ? '/owner' : '/');
    } else {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const fetchStatistik = async () => {
      try {
        const response = await fetch('http://localhost:5000/kendaraan');
        if (!response.ok) throw new Error('Gagal mengambil data');
        
        const data = await response.json();
        const kendaraanKeluar = data.filter((k: any) => k.jam_keluar).length;
        const totalPendapatan = data.reduce((sum: number, k: any) => sum + (k.tarif || 0), 0);

        setStatistik({
          totalKendaraan: data.length,
          kendaraanAktif: data.filter((k: any) => !k.jam_keluar).length,
          kendaraanKeluar,
          totalPendapatan,
        });
      } catch (err) {
        console.error(err);
      }
    };

    fetchStatistik();
    const interval = setInterval(fetchStatistik, 5000);
    return () => clearInterval(interval);
  }, []);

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
              backgroundColor: '#667eea',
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
              display: 'block',
              transition: 'all 0.3s'
            }} onMouseEnter={(e) => {
              (e.target as HTMLElement).style.backgroundColor = '#667eea';
            }} onMouseLeave={(e) => {
              (e.target as HTMLElement).style.backgroundColor = '#495057';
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
              display: 'block',
              transition: 'all 0.3s'
            }} onMouseEnter={(e) => {
              (e.target as HTMLElement).style.backgroundColor = '#667eea';
            }} onMouseLeave={(e) => {
              (e.target as HTMLElement).style.backgroundColor = '#495057';
            }}>
              💰 Manajemen Tarif
            </Link>
            <Link href="/admin/laporan" className="nav-link" style={{
              color: 'white',
              textDecoration: 'none',
              padding: '0.75rem 1rem',
              backgroundColor: '#495057',
              borderRadius: '0.5rem',
              fontWeight: 'bold',
              display: 'block',
              transition: 'all 0.3s'
            }} onMouseEnter={(e) => {
              (e.target as HTMLElement).style.backgroundColor = '#667eea';
            }} onMouseLeave={(e) => {
              (e.target as HTMLElement).style.backgroundColor = '#495057';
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
              display: 'block',
              transition: 'all 0.3s'
            }} onMouseEnter={(e) => {
              (e.target as HTMLElement).style.backgroundColor = '#11998e';
            }} onMouseLeave={(e) => {
              (e.target as HTMLElement).style.backgroundColor = '#495057';
            }}>
              🏠 Ke Dashboard
            </Link>
            <button
              onClick={() => {
                localStorage.removeItem('authToken');
                localStorage.removeItem('userId');
                localStorage.removeItem('userName');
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
                textAlign: 'left',
                transition: 'all 0.3s'
              }} onMouseEnter={(e) => {
                (e.target as HTMLElement).style.backgroundColor = '#c82333';
              }} onMouseLeave={(e) => {
                (e.target as HTMLElement).style.backgroundColor = '#dc3545';
              }}>
              🚪 Logout
            </button>
          </nav>
        </div>

        {/* Main Content */}
        <div style={{ flex: 1, padding: '2rem' }}>
          {/* Header */}
          <div className="mb-5">
            <h1 className="fw-bold mb-2" style={{ fontSize: '2.5rem', color: '#2c3e50' }}>
              🛡️ Admin Dashboard
            </h1>
            <p className="text-muted mb-0">Kelola sistem parkir Anda</p>
          </div>

          {/* Statistik Cards */}
          <div className="row g-4 mb-5">
            <div className="col-12 col-md-6 col-lg-3">
              <div className="card border-0 shadow-sm" style={{ borderTop: '4px solid #667eea' }}>
                <div className="card-body">
                  <h6 className="card-title text-muted small fw-bold">Total Kendaraan</h6>
                  <h2 className="fw-bold" style={{ color: '#667eea', fontSize: '2rem' }}>
                    {statistik.totalKendaraan}
                  </h2>
                  <small className="text-success">📈 Data Real-time</small>
                </div>
              </div>
            </div>

            <div className="col-12 col-md-6 col-lg-3">
              <div className="card border-0 shadow-sm" style={{ borderTop: '4px solid #11998e' }}>
                <div className="card-body">
                  <h6 className="card-title text-muted small fw-bold">Kendaraan Aktif</h6>
                  <h2 className="fw-bold" style={{ color: '#11998e', fontSize: '2rem' }}>
                    {statistik.kendaraanAktif}
                  </h2>
                  <small className="text-success">🚗 Sedang Parkir</small>
                </div>
              </div>
            </div>

            <div className="col-12 col-md-6 col-lg-3">
              <div className="card border-0 shadow-sm" style={{ borderTop: '4px solid #f39c12' }}>
                <div className="card-body">
                  <h6 className="card-title text-muted small fw-bold">Sudah Keluar</h6>
                  <h2 className="fw-bold" style={{ color: '#f39c12', fontSize: '2rem' }}>
                    {statistik.kendaraanKeluar}
                  </h2>
                  <small className="text-success">✓ Transaksi Selesai</small>
                </div>
              </div>
            </div>

            <div className="col-12 col-md-6 col-lg-3">
              <div className="card border-0 shadow-sm" style={{ borderTop: '4px solid #27ae60' }}>
                <div className="card-body">
                  <h6 className="card-title text-muted small fw-bold">Total Pendapatan</h6>
                  <h2 className="fw-bold" style={{ color: '#27ae60', fontSize: '1.5rem' }}>
                    Rp {new Intl.NumberFormat('id-ID').format(statistik.totalPendapatan)}
                  </h2>
                  <small className="text-success">💰 Hari Ini</small>
                </div>
              </div>
            </div>
          </div>

          {/* Menu Cards */}
          <div className="row g-4">
            <div className="col-12 col-md-6">
              <Link href="/admin/users" style={{ textDecoration: 'none' }}>
                <div className="card border-0 shadow-sm hover-lift" style={{ cursor: 'pointer', transition: 'all 0.3s' }}>
                  <div className="card-body text-center py-5">
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👥</div>
                    <h4 className="fw-bold mb-2">Manajemen User</h4>
                    <p className="text-muted mb-0">Kelola akun pengguna sistem</p>
                  </div>
                </div>
              </Link>
            </div>

            <div className="col-12 col-md-6">
              <Link href="/admin/tarif" style={{ textDecoration: 'none' }}>
                <div className="card border-0 shadow-sm hover-lift" style={{ cursor: 'pointer', transition: 'all 0.3s' }}>
                  <div className="card-body text-center py-5">
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💰</div>
                    <h4 className="fw-bold mb-2">Manajemen Tarif</h4>
                    <p className="text-muted mb-0">Atur harga parkir per jam/hari</p>
                  </div>
                </div>
              </Link>
            </div>

            <div className="col-12 col-md-6">
              <Link href="/admin/laporan" style={{ textDecoration: 'none' }}>
                <div className="card border-0 shadow-sm hover-lift" style={{ cursor: 'pointer', transition: 'all 0.3s' }}>
                  <div className="card-body text-center py-5">
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📈</div>
                    <h4 className="fw-bold mb-2">Laporan</h4>
                    <p className="text-muted mb-0">Lihat laporan pendapatan & aktivitas</p>
                  </div>
                </div>
              </Link>
            </div>

            <div className="col-12 col-md-6">
              <Link href="/" style={{ textDecoration: 'none' }}>
                <div className="card border-0 shadow-sm hover-lift" style={{ cursor: 'pointer', transition: 'all 0.3s' }}>
                  <div className="card-body text-center py-5">
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏠</div>
                    <h4 className="fw-bold mb-2">Dashboard User</h4>
                    <p className="text-muted mb-0">Kembali ke dashboard utama</p>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
