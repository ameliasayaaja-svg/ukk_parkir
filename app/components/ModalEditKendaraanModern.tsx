'use client';

import { useState, useEffect } from 'react';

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
  id_user?: string;
}

interface ModalEditKendaraanProps {
  isOpen: boolean;
  kendaraan?: Kendaraan;
  onClose: () => void;
  onConfirm: (data: Kendaraan) => Promise<void>;
}

export default function ModalEditKendaraan({ isOpen, kendaraan, onClose, onConfirm }: ModalEditKendaraanProps) {
  const [formData, setFormData] = useState<Kendaraan>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (kendaraan) {
      setFormData({
        id_kendaraan: kendaraan.id_kendaraan,
        plat_nomor: kendaraan.plat_nomor || kendaraan.nomor_plat,
        jenis_kendaraan: kendaraan.jenis_kendaraan,
        warna: kendaraan.warna,
        pemilik: kendaraan.pemilik,
        id_user: kendaraan.id_user,
      });
      setError(null);
    }
  }, [kendaraan, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.plat_nomor || !formData.jenis_kendaraan || !formData.warna || !formData.pemilik) {
      setError('Semua field harus diisi');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await onConfirm(formData);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        backdropFilter: 'blur(4px)',
        overflowY: 'auto',
        padding: '1rem 0'
      }}
      onClick={onClose}
    >
      <div
        className="card border-0 shadow-lg"
        style={{
          maxWidth: '500px',
          width: '100%',
          margin: 'auto',
          borderRadius: '0.75rem',
          animation: 'slideDown 0.3s ease-out'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="card-header bg-light border-bottom d-flex justify-content-between align-items-center">
          <h5 className="card-title fw-bold mb-0" style={{ fontSize: '1.25rem', color: '#667eea' }}>
            ✏️ Edit Kendaraan
          </h5>
          <button
            onClick={onClose}
            className="btn-close btn-icon"
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem' }}
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="card-body">
          {error && (
            <div className="alert alert-danger alert-dismissible fade show mb-3" role="alert">
              <strong>❌ Error:</strong> {error}
              <button
                type="button"
                className="btn-close btn-icon"
                onClick={() => setError(null)}
              ></button>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Nomor Plat */}
            <div className="mb-3">
              <label className="form-label fw-bold small">Nomor Plat</label>
              <input
                type="text"
                name="plat_nomor"
                className="form-control"
                value={formData.plat_nomor || ''}
                onChange={handleChange}
                placeholder="Masukkan nomor plat"
                required
                style={{
                  borderRadius: '0.5rem',
                  border: '2px solid #e9ecef',
                  padding: '0.75rem'
                }}
              />
            </div>

            {/* Jenis Kendaraan */}
            <div className="mb-3">
              <label className="form-label fw-bold small">Jenis Kendaraan</label>
              <select
                name="jenis_kendaraan"
                className="form-select"
                value={formData.jenis_kendaraan || ''}
                onChange={handleChange}
                required
                style={{
                  borderRadius: '0.5rem',
                  border: '2px solid #e9ecef',
                  padding: '0.75rem'
                }}
              >
                <option value="">Pilih Jenis Kendaraan</option>
                <option value="mobil">🚗 Mobil</option>
                <option value="motor">🏍️ Motor</option>
                <option value="truk">🚚 Truk</option>
                <option value="bus">🚌 Bus</option>
              </select>
            </div>

            {/* Warna */}
            <div className="mb-3">
              <label className="form-label fw-bold small">Warna</label>
              <input
                type="text"
                name="warna"
                className="form-control"
                value={formData.warna || ''}
                onChange={handleChange}
                placeholder="Masukkan warna kendaraan"
                required
                style={{
                  borderRadius: '0.5rem',
                  border: '2px solid #e9ecef',
                  padding: '0.75rem'
                }}
              />
            </div>

            {/* Pemilik */}
            <div className="mb-4">
              <label className="form-label fw-bold small">Nama Pemilik</label>
              <input
                type="text"
                name="pemilik"
                className="form-control"
                value={formData.pemilik || ''}
                onChange={handleChange}
                placeholder="Masukkan nama pemilik"
                required
                style={{
                  borderRadius: '0.5rem',
                  border: '2px solid #e9ecef',
                  padding: '0.75rem'
                }}
              />
            </div>

            {/* Buttons */}
            <div className="d-grid gap-2 d-sm-flex">
              <button
                type="submit"
                disabled={loading}
                className="btn fw-bold flex-grow-1"
                style={{
                  backgroundColor: loading ? '#6c757d' : '#667eea',
                  color: 'white',
                  borderRadius: '0.5rem',
                  padding: '0.75rem',
                  border: 'none',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.7 : 1
                }}
              >
                {loading ? '⏳ Menyimpan...' : '✓ Simpan Perubahan'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="btn fw-bold flex-grow-1"
                style={{
                  backgroundColor: '#e9ecef',
                  color: '#495057',
                  borderRadius: '0.5rem',
                  padding: '0.75rem',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      </div>

      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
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
