'use client';

import { useState } from 'react';

interface FormData {
  plat_nomor: string;
  jenis_kendaraan: string;
  warna: string;
  pemilik: string;
  id_user: string;
}

export default function FormTambahKendaraanModern() {
  const [formData, setFormData] = useState<FormData>({
    plat_nomor: '',
    jenis_kendaraan: 'mobil',
    warna: '',
    pemilik: '',
    id_user: '1',
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showForm, setShowForm] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.plat_nomor || !formData.pemilik || !formData.warna) {
      setMessage({ type: 'error', text: 'Semua field harus diisi!' });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch('http://localhost:5000/kendaraan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Gagal menambah kendaraan');
      }

      setMessage({ type: 'success', text: 'Kendaraan berhasil ditambahkan!' });
      setFormData({
        plat_nomor: '',
        jenis_kendaraan: 'mobil',
        warna: '',
        pemilik: '',
        id_user: '1',
      });
      setShowForm(false);

      setTimeout(() => {
        setMessage(null);
        window.location.reload();
      }, 1500);
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Terjadi kesalahan' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mb-5">
      {/* Header dengan Button */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-1">➕ Tambah Kendaraan Baru</h4>
          <small className="text-muted">Daftarkan kendaraan parkir baru ke sistem</small>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn fw-bold"
          style={{
            backgroundColor: showForm ? '#dc3545' : '#667eea',
            color: 'white',
            padding: '0.7rem 1.5rem',
            borderRadius: '0.5rem',
            border: 'none',
            transition: 'all 0.3s'
          }}
        >
          {showForm ? '❌ Tutup' : '➕ Tambah'}
        </button>
      </div>

      {/* Alert Messages */}
      {message && (
        <div className={`alert alert-${message.type === 'success' ? 'success' : 'danger'} alert-dismissible fade show mb-4`} role="alert">
          <strong>{message.type === 'success' ? '✅ Berhasil!' : '❌ Gagal!'}</strong> {message.text}
          <button type="button" className="btn-close btn-icon" onClick={() => setMessage(null)}></button>
        </div>
      )}

      {/* Form Collapsible */}
      {showForm && (
        <div className="card border-0 shadow-sm mb-4" style={{ animation: 'slideDown 0.3s ease-out' }}>
          <div className="card-header bg-light border-bottom">
            <h5 className="fw-bold mb-0">📝 Form Input Kendaraan</h5>
          </div>
          <div className="card-body p-5">
            <form onSubmit={handleSubmit}>
              <div className="row g-4">
                {/* Nomor Plat */}
                <div className="col-12 col-md-6">
                  <label className="form-label fw-bold text-dark">Nomor Plat <span className="text-danger">*</span></label>
                  <input
                    type="text"
                    className="form-control"
                    name="plat_nomor"
                    value={formData.plat_nomor}
                    onChange={handleChange}
                    placeholder="Contoh: B 1234 ABC"
                    required
                    style={{
                      borderRadius: '0.5rem',
                      border: '2px solid #e9ecef',
                      padding: '0.75rem'
                    }}
                  />
                </div>

                {/* Jenis Kendaraan */}
                <div className="col-12 col-md-6">
                  <label className="form-label fw-bold text-dark">Jenis Kendaraan <span className="text-danger">*</span></label>
                  <select
                    className="form-select"
                    name="jenis_kendaraan"
                    value={formData.jenis_kendaraan}
                    onChange={handleChange}
                    style={{
                      borderRadius: '0.5rem',
                      border: '2px solid #e9ecef',
                      padding: '0.75rem'
                    }}
                  >
                    <option value="mobil">🚗 Mobil</option>
                    <option value="motor">🏍️ Motor</option>
                    <option value="truk">🚚 Truk</option>
                    <option value="bus">🚌 Bus</option>
                  </select>
                </div>

                {/* Warna */}
                <div className="col-12 col-md-6">
                  <label className="form-label fw-bold text-dark">Warna <span className="text-danger">*</span></label>
                  <input
                    type="text"
                    className="form-control"
                    name="warna"
                    value={formData.warna}
                    onChange={handleChange}
                    placeholder="Contoh: Putih, Merah, Biru"
                    required
                    style={{
                      borderRadius: '0.5rem',
                      border: '2px solid #e9ecef',
                      padding: '0.75rem'
                    }}
                  />
                </div>

                {/* Pemilik */}
                <div className="col-12 col-md-6">
                  <label className="form-label fw-bold text-dark">Nama Pemilik <span className="text-danger">*</span></label>
                  <input
                    type="text"
                    className="form-control"
                    name="pemilik"
                    value={formData.pemilik}
                    onChange={handleChange}
                    placeholder="Masukkan nama pemilik kendaraan"
                    required
                    style={{
                      borderRadius: '0.5rem',
                      border: '2px solid #e9ecef',
                      padding: '0.75rem'
                    }}
                  />
                </div>
              </div>

              {/* Buttons */}
              <div className="d-flex gap-3 mt-5">
                <button
                  type="submit"
                  className="btn fw-bold flex-grow-1"
                  disabled={loading}
                  style={{
                    backgroundColor: '#667eea',
                    color: 'white',
                    padding: '0.9rem',
                    borderRadius: '0.5rem',
                    border: 'none',
                    transition: 'all 0.3s'
                  }}
                >
                  {loading ? '⏳ Menyimpan...' : '💾 Simpan Kendaraan'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="btn fw-bold"
                  style={{
                    backgroundColor: '#e9ecef',
                    color: '#495057',
                    padding: '0.9rem',
                    paddingLeft: '2rem',
                    paddingRight: '2rem',
                    borderRadius: '0.5rem',
                    border: 'none'
                  }}
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
