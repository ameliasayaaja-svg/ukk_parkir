'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Tarif {
  id_tarif?: number;
  jenis_kendaraan?: string;
  tarif_per_jam?: number;
  tarif_per_hari?: number;
}

export default function AdminTarif() {
  const router = useRouter();
  const [tarifs, setTarifs] = useState<Tarif[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ jenis_kendaraan: 'mobil', tarif_per_jam: 0, tarif_per_hari: 0 });
  const [message, setMessage] = useState<{ type: string; text: string } | null>(null);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
    if (!token) {
      router.push('/login');
    } else {
      fetchTarifs();
      setLoading(false);
    }
  }, [router]);

  const fetchTarifs = async () => {
    try {
      const response = await fetch('http://localhost:5000/tarif');
      if (!response.ok) throw new Error('Gagal mengambil data');
      const data = await response.json();
      setTarifs(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddTarif = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.tarif_per_jam || !formData.tarif_per_hari) {
      setMessage({ type: 'error', text: 'Semua field tarif harus diisi!' });
      return;
    }

    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch('http://localhost:5000/tarif', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': token ? `Bearer ${token}` : '' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Gagal menambah tarif');

      setMessage({ type: 'success', text: 'Tarif berhasil ditambahkan!' });
      setFormData({ jenis_kendaraan: 'mobil', tarif_per_jam: 0, tarif_per_hari: 0 });
      setShowForm(false);
      await fetchTarifs();
      
      setTimeout(() => setMessage(null), 2000);
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Terjadi kesalahan' });
    }
  };

  const handleEdit = async (tarif: Tarif) => {
    const jenis = prompt('Jenis Kendaraan', tarif.jenis_kendaraan || 'mobil');
    if (jenis === null) return;
    const perJamStr = prompt('Tarif per jam (Rp)', String(tarif.tarif_per_jam || 0));
    if (perJamStr === null) return;
    const perHariStr = prompt('Tarif per hari (Rp)', String(tarif.tarif_per_hari || 0));
    if (perHariStr === null) return;

    const payload = { jenis_kendaraan: jenis, tarif_per_jam: parseInt(perJamStr, 10) || 0, tarif_per_hari: parseInt(perHariStr, 10) || 0 };

    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`http://localhost:5000/tarif/${tarif.id_tarif}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': token ? `Bearer ${token}` : '' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error('Gagal update tarif');
      setMessage({ type: 'success', text: 'Tarif berhasil diupdate!' });
      await fetchTarifs();
      setTimeout(() => setMessage(null), 2000);
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Terjadi kesalahan' });
    }
  };

  const handleDelete = async (id?: number) => {
    if (!id) return;
    if (!confirm('Yakin ingin menghapus tarif ini?')) return;
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`http://localhost:5000/tarif/${id}`, { method: 'DELETE', headers: { 'Authorization': token ? `Bearer ${token}` : '' } });
      if (!response.ok) throw new Error('Gagal menghapus tarif');
      setMessage({ type: 'success', text: 'Tarif berhasil dihapus!' });
      await fetchTarifs();
      setTimeout(() => setMessage(null), 2000);
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Terjadi kesalahan' });
    }
  };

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
              backgroundColor: '#667eea',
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
              backgroundColor: '#495057',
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
            💰 Manajemen Tarif
          </h1>

          {message && (
            <div className={`alert alert-${message.type === 'success' ? 'success' : 'danger'} alert-dismissible fade show mb-4`} role="alert">
              <strong>{message.type === 'success' ? '✅' : '❌'}</strong> {message.text}
              <button type="button" className="btn-close btn-icon" onClick={() => setMessage(null)}></button>
            </div>
          )}

          <button
            onClick={() => setShowForm(!showForm)}
            className="btn fw-bold mb-4"
            style={{
              backgroundColor: showForm ? '#dc3545' : '#667eea',
              color: 'white',
              padding: '0.7rem 1.5rem',
              borderRadius: '0.5rem',
              border: 'none'
            }}
          >
            {showForm ? '❌ Batal' : '➕ Tambah Tarif'}
          </button>

          {showForm && (
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body">
                <h5 className="fw-bold mb-3">Tambah Tarif Baru</h5>
                <form onSubmit={handleAddTarif}>
                  <div className="row">
                    <div className="col-md-4 mb-3">
                      <label className="form-label fw-bold">Jenis Kendaraan</label>
                      <select
                        className="form-select"
                        value={formData.jenis_kendaraan}
                        onChange={(e) => setFormData({...formData, jenis_kendaraan: e.target.value})}
                      >
                        <option value="mobil">🚗 Mobil</option>
                        <option value="motor">🏍️ Motor</option>
                        <option value="truk">🚚 Truk</option>
                        <option value="bus">🚌 Bus</option>
                      </select>
                    </div>
                    <div className="col-md-4 mb-3">
                      <label className="form-label fw-bold">Tarif Per Jam (Rp)</label>
                      <input
                        type="number"
                        className="form-control"
                        value={formData.tarif_per_jam}
                        onChange={(e) => setFormData({...formData, tarif_per_jam: parseInt(e.target.value)})}
                        placeholder="5000"
                        required
                      />
                    </div>
                    <div className="col-md-4 mb-3">
                      <label className="form-label fw-bold">Tarif Per Hari (Rp)</label>
                      <input
                        type="number"
                        className="form-control"
                        value={formData.tarif_per_hari}
                        onChange={(e) => setFormData({...formData, tarif_per_hari: parseInt(e.target.value)})}
                        placeholder="50000"
                        required
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary fw-bold">💾 Simpan</button>
                </form>
              </div>
            </div>
          )}

          <div className="card border-0 shadow-sm">
            <div className="card-header bg-light">
              <h5 className="card-title fw-bold mb-0">Daftar Tarif</h5>
            </div>
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="bg-light">
                  <tr>
                    <th>No</th>
                    <th>Jenis Kendaraan</th>
                    <th>Tarif Per Jam</th>
                    <th>Tarif Per Hari</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {tarifs.length > 0 ? (
                    tarifs.map((tarif, idx) => (
                      <tr key={tarif.id_tarif}>
                        <td>{idx + 1}</td>
                        <td className="fw-bold">{tarif.jenis_kendaraan}</td>
                        <td>Rp {new Intl.NumberFormat('id-ID').format(tarif.tarif_per_jam || 0)}</td>
                        <td>Rp {new Intl.NumberFormat('id-ID').format(tarif.tarif_per_hari || 0)}</td>
                        <td>
                          <button onClick={() => handleEdit(tarif)} className="btn btn-sm btn-warning me-2">✏️ Edit</button>
                          <button onClick={() => handleDelete(tarif.id_tarif)} className="btn btn-sm btn-danger">🗑️ Hapus</button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="text-center text-muted py-4">
                        📭 Tidak ada data tarif
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
