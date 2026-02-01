'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface Kendaraan {
  id_kendaraan?: number;
  plat_nomor?: string;
  nomor_plat?: string;
  jenis_kendaraan?: string;
  jam_masuk?: string;
  jam_keluar?: string | null;
  tarif?: number | null;
  warna?: string;
  pemilik?: string;
}

interface StatistikData {
  totalKendaraan: number;
  kendaraanAktif: number;
  kendaraanKeluar: number;
  totalPendapatan: number;
  mobilCount: number;
  motorCount: number;
  trukCount: number;
  busCount: number;
  warnaPopuler: string;
  pemasukkanHariIni: number;
  rataRataTarif: number;
}

export default function DashboardModern() {
  const [statistik, setStatistik] = useState<StatistikData>({
    totalKendaraan: 0,
    kendaraanAktif: 0,
    kendaraanKeluar: 0,
    totalPendapatan: 0,
    mobilCount: 0,
    motorCount: 0,
    trukCount: 0,
    busCount: 0,
    warnaPopuler: '-',
    pemasukkanHariIni: 0,
    rataRataTarif: 0,
  });
  const [recentData, setRecentData] = useState<Kendaraan[]>([]);
  const router = useRouter();

  // Hapus pengecekan token dan redirect di sini, sudah diatur di halaman utama

  const calculateStatistik = async () => {
    try {
      const response = await fetch('http://localhost:5000/kendaraan');
      if (!response.ok) throw new Error('Gagal mengambil data');
      
      const data: Kendaraan[] = await response.json();


      const mobilCount = data.filter((k) => k.jenis_kendaraan === 'mobil').length;
      const motorCount = data.filter((k) => k.jenis_kendaraan === 'motor').length;
      const trukCount = data.filter((k) => k.jenis_kendaraan === 'truk').length;
      const busCount = data.filter((k) => k.jenis_kendaraan === 'bus').length;

      const warnaCounts = data.reduce((acc, k) => {
        if (k.warna) {
          acc[k.warna] = (acc[k.warna] || 0) + 1;
        }
        return acc;
      }, {} as Record<string, number>);
      
      const warnaPopuler = Object.keys(warnaCounts).length > 0 
        ? Object.entries(warnaCounts).sort((a, b) => b[1] - a[1])[0][0]
        : '-';

      const kendaraanKeluar = data.filter((k) => k.jam_keluar).length;
      const totalPendapatan = data.reduce((sum, k) => sum + (k.tarif || 0), 0);
      const pemasukkanHariIni = data
        .filter((k) => k.jam_keluar && new Date(k.jam_keluar).toDateString() === new Date().toDateString())
        .reduce((sum, k) => sum + (k.tarif || 0), 0);

      const rataRataTarif = kendaraanKeluar > 0 ? Math.round(totalPendapatan / kendaraanKeluar) : 0;

      setStatistik({
        totalKendaraan: data.length,
        kendaraanAktif: data.filter((k) => !k.jam_keluar).length,
        kendaraanKeluar,
        totalPendapatan,
        mobilCount,
        motorCount,
        trukCount,
        busCount,
        warnaPopuler,
        pemasukkanHariIni,
        rataRataTarif,
      });

      setRecentData(data.slice(0, 8));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    calculateStatistik();
    const interval = setInterval(calculateStatistik, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      {/* KPI Cards - Main Stats */}
      <div className="row mb-4 g-4">
        {/* Card 1: Total Kendaraan */}
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="card border-0 shadow-sm" style={{ borderTop: '4px solid #667eea' }}>
            <div className="card-body">
              <h6 className="card-title text-muted small fw-bold">Total Kendaraan</h6>
              <h2 className="fw-bold mb-2" style={{ color: '#667eea', fontSize: '2rem' }}>
                {statistik.totalKendaraan}
              </h2>
              <small className="text-success">📈 Data Real-time</small>
            </div>
          </div>
        </div>

        {/* Card 2: Sedang Parkir */}
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="card border-0 shadow-sm" style={{ borderTop: '4px solid #11998e' }}>
            <div className="card-body">
              <h6 className="card-title text-muted small fw-bold">Kendaraan Aktif</h6>
              <h2 className="fw-bold mb-2" style={{ color: '#11998e', fontSize: '2rem' }}>
                {statistik.kendaraanAktif}
              </h2>
              <small className="text-success">🚗 Sedang Parkir</small>
            </div>
          </div>
        </div>

        {/* Card 3: Sudah Keluar */}
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="card border-0 shadow-sm" style={{ borderTop: '4px solid #f5576c' }}>
            <div className="card-body">
              <h6 className="card-title text-muted small fw-bold">Sudah Keluar</h6>
              <h2 className="fw-bold mb-2" style={{ color: '#f5576c', fontSize: '2rem' }}>
                {statistik.kendaraanKeluar}
              </h2>
              <small className="text-success">✓ Transaksi Selesai</small>
            </div>
          </div>
        </div>

        {/* Card 4: Total Pendapatan */}
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="card border-0 shadow-sm" style={{ borderTop: '4px solid #27ae60' }}>
            <div className="card-body">
              <h6 className="card-title text-muted small fw-bold">Total Pendapatan</h6>
              <h5 className="fw-bold mb-2" style={{ color: '#27ae60' }}>
                Rp {new Intl.NumberFormat('id-ID').format(statistik.totalPendapatan)}
              </h5>
              <small className="text-success">💰 Hari Ini</small>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Row */}
      <div className="row mb-4 g-4">
        {/* Distribusi Jenis Kendaraan */}
        <div className="col-12 col-lg-6">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-light border-bottom">
              <h5 className="card-title fw-bold mb-0">📊 Distribusi Jenis Kendaraan</h5>
            </div>
            <div className="card-body">
              <div className="row g-3">
                {[
                  { jenis: 'Mobil', count: statistik.mobilCount, icon: '🚗', color: '#667eea' },
                  { jenis: 'Motor', count: statistik.motorCount, icon: '🏍️', color: '#11998e' },
                  { jenis: 'Truk', count: statistik.trukCount, icon: '🚚', color: '#f5576c' },
                  { jenis: 'Bus', count: statistik.busCount, icon: '🚌', color: '#4facfe' },
                ].map((item) => {
                  const percentage = statistik.totalKendaraan > 0 ? (item.count / statistik.totalKendaraan) * 100 : 0;
                  return (
                    <div key={item.jenis} className="col-6 col-md-3">
                      <div className="text-center p-3 rounded" style={{ backgroundColor: '#f8f9fa', borderLeft: `4px solid ${item.color}` }}>
                        <div style={{ fontSize: '2rem' }} className="mb-2">{item.icon}</div>
                        <h5 className="fw-bold mb-1">{item.count}</h5>
                        <small className="text-muted">{item.jenis}</small>
                        <div className="mt-2">
                          <small className="fw-bold" style={{ color: item.color }}>{percentage.toFixed(1)}%</small>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Status Overview */}
        <div className="col-12 col-lg-6">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-light border-bottom">
              <h5 className="card-title fw-bold mb-0">📈 Ringkasan Status</h5>
            </div>
            <div className="card-body">
              {/* Occupancy Rate */}
              <div className="mb-4">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="fw-semibold">Tingkat Okupansi</span>
                  <span className="fw-bold" style={{ color: '#667eea', fontSize: '1.2rem' }}>
                    {statistik.totalKendaraan > 0 ? ((statistik.kendaraanAktif / statistik.totalKendaraan) * 100).toFixed(1) : 0}%
                  </span>
                </div>
                <div className="progress" style={{ height: '8px' }}>
                  <div 
                    className="progress-bar" 
                    style={{ 
                      width: `${statistik.totalKendaraan > 0 ? (statistik.kendaraanAktif / statistik.totalKendaraan) * 100 : 0}%`,
                      backgroundColor: '#667eea'
                    }}
                  ></div>
                </div>
              </div>

              {/* Status Boxes */}
              <div className="row g-3 mb-4">
                <div className="col-6">
                  <div className="p-3 text-center rounded" style={{ backgroundColor: '#11998e20', borderLeft: '4px solid #11998e' }}>
                    <div style={{ fontSize: '1.5rem' }}>✅</div>
                    <h6 className="fw-bold mt-2 mb-1">Aktif</h6>
                    <h5 className="fw-bold mb-0" style={{ color: '#11998e' }}>{statistik.kendaraanAktif}</h5>
                  </div>
                </div>
                <div className="col-6">
                  <div className="p-3 text-center rounded" style={{ backgroundColor: '#f5576c20', borderLeft: '4px solid #f5576c' }}>
                    <div style={{ fontSize: '1.5rem' }}>🚪</div>
                    <h6 className="fw-bold mt-2 mb-1">Keluar</h6>
                    <h5 className="fw-bold mb-0" style={{ color: '#f5576c' }}>{statistik.kendaraanKeluar}</h5>
                  </div>
                </div>
              </div>

              {/* Additional Metrics */}
              <div className="p-3 rounded" style={{ backgroundColor: '#f8f9fa', borderLeft: '4px solid #4facfe' }}>
                <small className="text-muted d-block mb-1">Pemasukan Hari Ini</small>
                <h5 className="fw-bold mb-0" style={{ color: '#4facfe' }}>
                  Rp {new Intl.NumberFormat('id-ID').format(statistik.pemasukkanHariIni)}
                </h5>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-light border-bottom">
              <h5 className="card-title fw-bold mb-0">📋 Aktivitas Terbaru</h5>
            </div>
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead style={{ backgroundColor: '#f8f9fa' }}>
                  <tr>
                    <th className="fw-bold">No</th>
                    <th className="fw-bold">Plat Nomor</th>
                    <th className="fw-bold">Jenis</th>
                    <th className="fw-bold">Pemilik</th>
                    <th className="fw-bold">Jam Masuk</th>
                    <th className="fw-bold text-center">Status</th>
                    <th className="fw-bold text-end">Tarif</th>
                  </tr>
                </thead>
                <tbody>
                  {recentData.length > 0 ? (
                    recentData.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #e9ecef' }}>
                        <td className="fw-bold text-muted small">{idx + 1}</td>
                        <td>
                          <span className="badge bg-primary">{item.plat_nomor || item.nomor_plat}</span>
                        </td>
                        <td>
                          <span className="badge bg-info text-dark">{item.jenis_kendaraan}</span>
                        </td>
                        <td className="fw-semibold">{item.pemilik || '-'}</td>
                        <td className="text-muted small">
                          {item.jam_masuk ? new Date(item.jam_masuk).toLocaleString('id-ID') : '-'}
                        </td>
                        <td className="text-center">
                          <span className={`badge ${item.jam_keluar ? 'bg-warning text-dark' : 'bg-success'}`}>
                            {item.jam_keluar ? '🚪 Keluar' : '✅ Parkir'}
                          </span>
                        </td>
                        <td className="text-end fw-bold" style={{ color: '#11998e' }}>
                          {item.tarif ? `Rp ${new Intl.NumberFormat('id-ID').format(item.tarif)}` : '-'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="text-center text-muted py-5">
                        📭 Tidak ada data kendaraan
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="card-footer bg-light border-top small text-muted">
              Total: <strong>{recentData.length}</strong> aktivitas terbaru ditampilkan
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="row g-4">
        {[
          { label: 'Slot Tersedia', value: Math.max(0, 100 - statistik.kendaraanAktif), icon: '🟢', color: '#11998e' },
          { label: 'Rata-rata Tarif', value: `Rp ${new Intl.NumberFormat('id-ID').format(statistik.rataRataTarif)}`, icon: '💵', color: '#4facfe' },
          { label: 'Warna Populer', value: statistik.warnaPopuler, icon: '🎨', color: '#f5576c' },
          { label: 'Tingkat Efisiensi', value: '94%', icon: '⚡', color: '#ffa500' },
        ].map((item, idx) => (
          <div key={idx} className="col-6 col-md-3">
            <div className="card border-0 shadow-sm text-center" style={{ borderTop: `4px solid ${item.color}` }}>
              <div className="card-body">
                <div style={{ fontSize: '2rem', marginBottom: '10px' }}>{item.icon}</div>
                <h6 className="text-muted mb-2 small fw-semibold">{item.label}</h6>
                <h5 className="fw-bold mb-0" style={{ color: item.color }}>{item.value}</h5>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
