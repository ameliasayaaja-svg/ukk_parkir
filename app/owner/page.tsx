'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface StatistikData {
  totalKendaraan: number;
  kendaraanAktif: number;
  totalPendapatan: number;
  totalPetugas: number;
}

interface PendapatanBulanan {
  bulan: string;
  pendapatan: number;
}

export default function OwnerDashboard() {
  const router = useRouter();
  const [userName, setUserName] = useState('');
  const [statistik, setStatistik] = useState<StatistikData>({
    totalKendaraan: 0,
    kendaraanAktif: 0,
    totalPendapatan: 0,
    totalPetugas: 0,
  });
  const [pendapatanBulanan, setPendapatanBulanan] = useState<PendapatanBulanan[]>([]);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    setLoading(false);
    // Fetch data for owner dashboard
    fetchData();
  }, [router]);



  const fetchData = async () => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
      const response = await fetch('http://localhost:5000/kendaraan', { headers: { 'Authorization': `Bearer ${token}` } });
      if (!response.ok) throw new Error('Gagal mengambil data');

      const data = await response.json();

      const totalPendapatan = data.reduce((sum: number, k: any) => sum + (k.tarif || 0), 0);
      const kendaraanAktif = data.filter((k: any) => !k.jam_keluar).length;

      setStatistik({
        totalKendaraan: data.length,
        kendaraanAktif,
        totalPendapatan,
        totalPetugas: 5, // Dummy data
      });

      // Generate data bulanan (dummy)
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'];
      setPendapatanBulanan(
        months.map((bulan, i) => ({
          bulan,
          pendapatan: Math.floor(Math.random() * 10000000) + 5000000,
        }))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userRole');
    localStorage.removeItem('email');
    router.push('/login');
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f7fa' }}>
      {/* Header */}
      <div style={{ backgroundColor: '#6366f1', color: 'white', padding: '1.5rem' }}>
        <div className="container-fluid">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1 style={{ margin: 0, fontSize: '1.75rem' }}>👑 Dashboard Owner</h1>
              <p style={{ margin: '0.5rem 0 0 0', opacity: 0.9 }}>Pantau performa bisnis parkir Anda</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ margin: 0, fontSize: '0.9rem' }}>Pemilik Area,</p>
              <h3 style={{ margin: '0.25rem 0 0.5rem 0' }}>{userName}</h3>
              <button
                onClick={handleLogout}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  color: 'white',
                  padding: '0.5rem 1rem',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  fontSize: '0.9rem'
                }}
              >
                🚪 Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container-fluid" style={{ padding: '2rem 1rem' }}>
        {/* Key Metrics */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.75rem', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ color: '#999', margin: 0, fontSize: '0.9rem' }}>Total Kendaraan</p>
                <h2 style={{ margin: '0.5rem 0 0 0', color: '#6366f1' }}>{statistik.totalKendaraan}</h2>
              </div>
              <div style={{ fontSize: '3rem' }}>🚗</div>
            </div>
          </div>

          <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.75rem', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ color: '#999', margin: 0, fontSize: '0.9rem' }}>Kendaraan Aktif</p>
                <h2 style={{ margin: '0.5rem 0 0 0', color: '#6366f1' }}>{statistik.kendaraanAktif}</h2>
              </div>
              <div style={{ fontSize: '3rem' }}>⏱️</div>
            </div>
          </div>

          <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.75rem', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ color: '#999', margin: 0, fontSize: '0.9rem' }}>Total Pendapatan</p>
                <h2 style={{ margin: '0.5rem 0 0 0', color: '#6366f1' }}>Rp {statistik.totalPendapatan.toLocaleString('id-ID')}</h2>
              </div>
              <div style={{ fontSize: '3rem' }}>💰</div>
            </div>
          </div>

          <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.75rem', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ color: '#999', margin: 0, fontSize: '0.9rem' }}>Total Petugas</p>
                <h2 style={{ margin: '0.5rem 0 0 0', color: '#6366f1' }}>{statistik.totalPetugas}</h2>
              </div>
              <div style={{ fontSize: '3rem' }}>👥</div>
            </div>
          </div>
        </div>

        {/* Management Links */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          <Link href="/admin/users" style={{ textDecoration: 'none' }}>
            <button style={{
              width: '100%',
              padding: '1rem',
              backgroundColor: '#6366f1',
              color: 'white',
              border: 'none',
              borderRadius: '0.75rem',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: 'bold'
            }}>
              👥 Kelola Pengguna
            </button>
          </Link>
          <Link href="/admin/tarif" style={{ textDecoration: 'none' }}>
            <button style={{
              width: '100%',
              padding: '1rem',
              backgroundColor: '#8b5cf6',
              color: 'white',
              border: 'none',
              borderRadius: '0.75rem',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: 'bold'
            }}>
              💵 Kelola Tarif
            </button>
          </Link>
          <Link href="/admin/laporan" style={{ textDecoration: 'none' }}>
            <button style={{
              width: '100%',
              padding: '1rem',
              backgroundColor: '#ec4899',
              color: 'white',
              border: 'none',
              borderRadius: '0.75rem',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: 'bold'
            }}>
              📊 Laporan Lengkap
            </button>
          </Link>
        </div>

        {/* Revenue Chart */}
        <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', padding: '1.5rem' }}>
          <h3 style={{ margin: '0 0 1.5rem 0' }}>📈 Pendapatan 6 Bulan Terakhir</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '1rem' }}>
            {pendapatanBulanan.map((data) => (
              <div key={data.bulan} style={{ textAlign: 'center' }}>
                <div style={{
                  backgroundColor: '#e0e7ff',
                  height: '150px',
                  borderRadius: '0.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  padding: '0.5rem',
                  position: 'relative'
                }}>
                  <div style={{
                    backgroundColor: '#6366f1',
                    height: `${(data.pendapatan / 10000000) * 120}px`,
                    width: '100%',
                    borderRadius: '0.5rem 0.5rem 0 0'
                  }}></div>
                </div>
                <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem', fontWeight: 'bold' }}>{data.bulan}</p>
                <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem', color: '#999' }}>
                  Rp {Math.floor(data.pendapatan / 1000000)}M
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
