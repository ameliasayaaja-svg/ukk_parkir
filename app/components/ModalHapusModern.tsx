'use client';

import { useState } from 'react';

interface ModalHapusProps {
  isOpen: boolean;
  kendaraanId?: number;
  nomorPlat?: string;
  onClose: () => void;
  onConfirm: (id: number) => Promise<void>;
}

export default function ModalHapus({ isOpen, kendaraanId, nomorPlat, onClose, onConfirm }: ModalHapusProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    if (!kendaraanId) return;

    setLoading(true);
    setError(null);

    try {
      await onConfirm(kendaraanId);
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
        <div
          className="card-header border-bottom d-flex justify-content-between align-items-center"
          style={{ backgroundColor: '#fff5f5', borderBottomColor: '#f5576c' }}
        >
          <h5 className="card-title fw-bold mb-0" style={{ fontSize: '1.25rem', color: '#f5576c' }}>
            🗑️ Hapus Kendaraan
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
        <div className="card-body text-center">
          {/* Warning Icon */}
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>⚠️</div>

          {/* Message */}
          <h6 className="fw-bold mb-3" style={{ color: '#2c3e50' }}>
            Yakin ingin menghapus kendaraan ini?
          </h6>
          <p className="text-muted mb-4">
            Nomor Plat: <strong style={{ color: '#f5576c', fontSize: '1.25rem' }}>{nomorPlat}</strong>
          </p>

          {/* Alert */}
          <div className="alert alert-warning mb-4" role="alert">
            ⚠️ Aksi ini <strong>tidak dapat dibatalkan</strong>. Data kendaraan akan dihapus secara permanen dari sistem.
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

          {/* Buttons */}
          <div className="d-grid gap-2 d-sm-flex">
            <button
              onClick={handleConfirm}
              disabled={loading}
              className="btn fw-bold flex-grow-1"
              style={{
                backgroundColor: loading ? '#6c757d' : '#f5576c',
                color: 'white',
                borderRadius: '0.5rem',
                padding: '0.75rem',
                border: 'none',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1
              }}
            >
              {loading ? '⏳ Menghapus...' : '✓ Hapus Sekarang'}
            </button>
            <button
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
