'use client';

import { useEffect, useState } from 'react';
import ModalKeluar from './ModalKeluarModern';
import ModalHapus from './ModalHapusModern';
import ModalEditKendaraan from './ModalEditKendaraanModern';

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

export default function KendaraanTableModern() {
  const [kendaraan, setKendaraan] = useState<Kendaraan[]>([]);
  const [filteredKendaraan, setFilteredKendaraan] = useState<Kendaraan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalKeluarOpen, setModalKeluarOpen] = useState(false);
  const [modalHapusOpen, setModalHapusOpen] = useState(false);
  const [modalEditOpen, setModalEditOpen] = useState(false);
  const [selectedKendaraan, setSelectedKendaraan] = useState<Kendaraan | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterJenis, setFilterJenis] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const fetchKendaraan = async () => {
    try {
      const response = await fetch('http://localhost:5000/kendaraan');
      if (!response.ok) throw new Error('Gagal mengambil data');
      const data = await response.json();
      setKendaraan(data);
      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKendaraan();
    const interval = setInterval(fetchKendaraan, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let filtered = kendaraan;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          (item.plat_nomor?.toLowerCase() || item.nomor_plat?.toLowerCase() || '').includes(query) ||
          (item.pemilik?.toLowerCase() || '').includes(query) ||
          (item.warna?.toLowerCase() || '').includes(query)
      );
    }

    if (filterJenis) {
      filtered = filtered.filter((item) => item.jenis_kendaraan === filterJenis);
    }

    if (filterStatus === 'aktif') {
      filtered = filtered.filter((item) => !item.jam_keluar);
    } else if (filterStatus === 'keluar') {
      filtered = filtered.filter((item) => item.jam_keluar);
    }

    setFilteredKendaraan(filtered);
  }, [kendaraan, searchQuery, filterJenis, filterStatus]);

  const handleKeluarClick = (item: Kendaraan) => {
    setSelectedKendaraan(item);
    setModalKeluarOpen(true);
  };

  const handleHapusClick = (item: Kendaraan) => {
    setSelectedKendaraan(item);
    setModalHapusOpen(true);
  };

  const handleEditClick = (item: Kendaraan) => {
    setSelectedKendaraan(item);
    setModalEditOpen(true);
  };

  const handleConfirmKeluar = async (id: number, tarif: number) => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`http://localhost:5000/kendaraan/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': token ? `Bearer ${token}` : '' },
        body: JSON.stringify({
          jam_keluar: new Date().toISOString().slice(0, 19).replace('T', ' '),
          tarif: tarif,
          plat_nomor: selectedKendaraan?.plat_nomor || selectedKendaraan?.nomor_plat,
          jenis_kendaraan: selectedKendaraan?.jenis_kendaraan,
          warna: selectedKendaraan?.warna,
          pemilik: selectedKendaraan?.pemilik,
        }),
      });
      if (!response.ok) throw new Error('Gagal update data');
      const result = await response.json();
      await fetchKendaraan();
      setModalKeluarOpen(false);
      // jika ada struk yang dibuat, buka file PDF struk di tab baru
      if (result && result.strukId) {
        window.open(`http://localhost:5000/struk/${result.strukId}/pdf`, '_blank');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleConfirmHapus = async (id: number) => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`http://localhost:5000/kendaraan/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', 'Authorization': token ? `Bearer ${token}` : '' },
      });
      if (!response.ok) throw new Error('Gagal menghapus data');
      await fetchKendaraan();
      setModalHapusOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleConfirmEdit = async (data: Kendaraan) => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`http://localhost:5000/kendaraan/${data.id_kendaraan}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': token ? `Bearer ${token}` : '' },
        body: JSON.stringify({
          plat_nomor: data.plat_nomor,
          jenis_kendaraan: data.jenis_kendaraan,
          warna: data.warna,
          pemilik: data.pemilik,
          id_user: data.id_user,
        }),
      });
      if (!response.ok) throw new Error('Gagal update data');
      await fetchKendaraan();
      setModalEditOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      {/* Search & Filter Section */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-light border-bottom">
          <h5 className="card-title fw-bold mb-0">🔍 Cari & Filter Kendaraan</h5>
        </div>
        <div className="card-body">
          <div className="row g-3 mb-3">
            {/* Search Input */}
            <div className="col-12 col-md-6 col-lg-3">
              <label className="form-label fw-bold small text-muted">Cari Kendaraan</label>
              <input
                type="text"
                className="form-control"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Plat, pemilik, warna..."
                style={{ borderRadius: '0.5rem', border: '2px solid #e9ecef', padding: '0.75rem' }}
              />
            </div>

            {/* Filter Jenis */}
            <div className="col-12 col-md-6 col-lg-3">
              <label className="form-label fw-bold small text-muted">Jenis Kendaraan</label>
              <select
                className="form-select"
                value={filterJenis}
                onChange={(e) => setFilterJenis(e.target.value)}
                style={{ borderRadius: '0.5rem', border: '2px solid #e9ecef', padding: '0.75rem' }}
              >
                <option value="">Semua Jenis</option>
                <option value="mobil">🚗 Mobil</option>
                <option value="motor">🏍️ Motor</option>
                <option value="truk">🚚 Truk</option>
                <option value="bus">🚌 Bus</option>
              </select>
            </div>

            {/* Filter Status */}
            <div className="col-12 col-md-6 col-lg-3">
              <label className="form-label fw-bold small text-muted">Status</label>
              <select
                className="form-select"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                style={{ borderRadius: '0.5rem', border: '2px solid #e9ecef', padding: '0.75rem' }}
              >
                <option value="">Semua Status</option>
                <option value="aktif">✓ Sedang Parkir</option>
                <option value="keluar">→ Sudah Keluar</option>
              </select>
            </div>

            {/* Reset Button */}
            <div className="col-12 col-md-6 col-lg-3 d-flex align-items-end">
              <button
                onClick={() => {
                  setSearchQuery('');
                  setFilterJenis('');
                  setFilterStatus('');
                }}
                className="btn fw-bold w-100"
                style={{
                  backgroundColor: '#e9ecef',
                  color: '#495057',
                  borderRadius: '0.5rem',
                  padding: '0.75rem'
                }}
              >
                🔄 Reset
              </button>
            </div>
          </div>

          {/* Info */}
          <div className="alert alert-info mb-0" role="alert">
            📊 Menampilkan <strong>{filteredKendaraan.length}</strong> dari <strong>{kendaraan.length}</strong> kendaraan
          </div>
        </div>
      </div>

      {/* Table Section */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : error ? (
        <div className="alert alert-danger" role="alert">
          ❌ Error: {error}
        </div>
      ) : (
        <div className="card border-0 shadow-sm">
          <div className="card-header bg-light border-bottom">
            <h5 className="card-title fw-bold mb-0">📋 Data Kendaraan Parkir</h5>
          </div>
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead style={{ backgroundColor: '#f8f9fa' }}>
                <tr>
                  <th className="fw-bold">No</th>
                  <th className="fw-bold">Plat Nomor</th>
                  <th className="fw-bold">Jenis</th>
                  <th className="fw-bold">Warna</th>
                  <th className="fw-bold">Pemilik</th>
                  <th className="fw-bold">Jam Masuk</th>
                  <th className="fw-bold">Jam Keluar</th>
                  <th className="fw-bold text-end">Tarif</th>
                  <th className="fw-bold text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredKendaraan.length > 0 ? (
                  filteredKendaraan.map((item, idx) => (
                    <tr key={item.id_kendaraan} style={{ borderBottom: '1px solid #e9ecef' }}>
                      <td className="fw-bold text-muted small">{idx + 1}</td>
                      <td>
                        <span className="badge bg-primary fw-bold" style={{ fontSize: '0.95rem', padding: '0.5rem 0.75rem' }}>
                          {item.plat_nomor || item.nomor_plat}
                        </span>
                      </td>
                      <td>
                        <span className="badge bg-info text-dark fw-bold">
                          {item.jenis_kendaraan === 'mobil' && '🚗'}
                          {item.jenis_kendaraan === 'motor' && '🏍️'}
                          {item.jenis_kendaraan === 'truk' && '🚚'}
                          {item.jenis_kendaraan === 'bus' && '🚌'}
                          {' ' + item.jenis_kendaraan}
                        </span>
                      </td>
                      <td className="fw-semibold">{item.warna}</td>
                      <td className="fw-semibold">{item.pemilik}</td>
                      <td className="text-muted small">
                        {item.jam_masuk ? new Date(item.jam_masuk).toLocaleString('id-ID') : '-'}
                      </td>
                      <td className="text-muted small">
                        {item.jam_keluar ? new Date(item.jam_keluar).toLocaleString('id-ID') : '-'}
                      </td>
                      <td className="text-end fw-bold" style={{ color: '#11998e' }}>
                        {item.tarif ? `Rp ${new Intl.NumberFormat('id-ID').format(item.tarif)}` : '-'}
                      </td>
                      <td className="text-center">
                        <div className="btn-group" role="group">
                          <button
                            onClick={() => handleEditClick(item)}
                            className="btn btn-sm fw-bold btn-icon"
                            style={{
                              backgroundColor: '#667eea',
                              color: 'white',
                              borderRadius: '0.3rem',
                              padding: '0.4rem 0.8rem',
                              marginRight: '0.25rem',
                              border: 'none'
                            }}
                            title="Edit"
                          >
                            ✏️
                          </button>
                          {!item.jam_keluar && (
                            <button
                              onClick={() => handleKeluarClick(item)}
                              className="btn btn-sm fw-bold btn-icon"
                              style={{
                                backgroundColor: '#11998e',
                                color: 'white',
                                borderRadius: '0.3rem',
                                padding: '0.4rem 0.8rem',
                                marginRight: '0.25rem',
                                border: 'none'
                              }}
                              title="Keluar"
                            >
                              🚗
                            </button>
                          )}
                          <button
                            onClick={() => handleHapusClick(item)}
                            className="btn btn-sm fw-bold btn-icon"
                            style={{
                              backgroundColor: '#f5576c',
                              color: 'white',
                              borderRadius: '0.3rem',
                              padding: '0.4rem 0.8rem',
                              border: 'none'
                            }}
                            title="Hapus"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={9} className="text-center text-muted py-5">
                      <span style={{ fontSize: '2rem' }}>📭</span>
                      <p className="mt-3 mb-0">Tidak ada data kendaraan yang sesuai dengan filter</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="card-footer bg-light border-top small text-muted">
            Total: <strong>{filteredKendaraan.length}</strong> data ditampilkan dari <strong>{kendaraan.length}</strong> total kendaraan
          </div>
        </div>
      )}

      {/* Modals */}
      <ModalKeluar
        isOpen={modalKeluarOpen}
        kendaraanId={selectedKendaraan?.id_kendaraan}
        nomorPlat={selectedKendaraan?.plat_nomor || selectedKendaraan?.nomor_plat}
        onClose={() => {
          setModalKeluarOpen(false);
          setSelectedKendaraan(null);
        }}
        onConfirm={handleConfirmKeluar}
      />

      <ModalHapus
        isOpen={modalHapusOpen}
        kendaraanId={selectedKendaraan?.id_kendaraan}
        nomorPlat={selectedKendaraan?.plat_nomor || selectedKendaraan?.nomor_plat}
        onClose={() => {
          setModalHapusOpen(false);
          setSelectedKendaraan(null);
        }}
        onConfirm={handleConfirmHapus}
      />

      <ModalEditKendaraan
        isOpen={modalEditOpen}
        kendaraan={selectedKendaraan || undefined}
        onClose={() => {
          setModalEditOpen(false);
          setSelectedKendaraan(null);
        }}
        onConfirm={handleConfirmEdit}
      />
    </>
  );
}
