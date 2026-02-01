'use client';

import { useState } from 'react';

interface ModalKeluarProps {
  isOpen: boolean;
  kendaraanId?: number;
  nomorPlat?: string;
  onClose: () => void;
  onConfirm: (id: number, tarif: number) => Promise<void>;
}

export default function ModalKeluar({ isOpen, kendaraanId, nomorPlat, onClose, onConfirm }: ModalKeluarProps) {
  const [tarif, setTarif] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!tarif || isNaN(Number(tarif)) || !kendaraanId) {
      setError('Tarif harus diisi dengan angka');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await onConfirm(kendaraanId, Number(tarif));
      setTarif('');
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
        backdropFilter: 'blur(4px)'
      }}
      onClick={onClose}
    >
      <div
        className="card border-0 shadow-lg"
        style={{
          maxWidth: '450px',
          width: '100%',
          margin: '1rem',
          borderRadius: '0.75rem',
          animation: 'slideDown 0.3s ease-out'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="card-header bg-light border-bottom d-flex justify-content-between align-items-center">
          <h5 className="card-title fw-bold mb-0" style={{ fontSize: '1.25rem', color: '#11998e' }}>
            🚗 Kendaraan Keluar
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
          {/* Info Kendaraan */}
          <div
            className="p-3 mb-4 rounded"
            style={{
              backgroundColor: '#d1ecf1',
              borderLeft: '4px solid #11998e'
            }}
          >
            <p className="mb-1 small text-muted fw-bold">Nomor Plat:</p>
            <p className="mb-0 fw-bold" style={{ fontSize: '1.75rem', color: '#11998e' }}>
              {nomorPlat}
            </p>
          </div>

          {/* Error Alert */}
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

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="form-label fw-bold">💰 Tarif Parkir (Rp)</label>
              <input
                type="number"
                className="form-control"
                value={tarif}
                onChange={(e) => setTarif(e.target.value)}
                placeholder="Masukkan tarif parkir..."
                required
                style={{
                  borderRadius: '0.5rem',
                  border: '2px solid #e9ecef',
                  padding: '0.75rem',
                  fontSize: '1rem'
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
                  backgroundColor: loading ? '#6c757d' : '#11998e',
                  color: 'white',
                  borderRadius: '0.5rem',
                  padding: '0.75rem',
                  border: 'none',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.7 : 1
                }}
              >
                {loading ? '⏳ Proses...' : '✓ Konfirmasi Keluar'}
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
