'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface User {
  id_user?: number;
  username?: string;
  email?: string;
  password?: string;
  role?: string;
  nama_lengkap?: string;
  no_telepon?: string;
  alamat?: string;
}

export default function AdminUsers() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModal, setIsDeleteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<User>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [message, setMessage] = useState<{ type: string; text: string } | null>(null);


  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('http://localhost:5000/users');
      if (!response.ok) throw new Error('Gagal mengambil data user');
      const data = await response.json();
      setUsers(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  // Filter users saat ada perubahan
  useEffect(() => {
    let filtered = users;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (user) =>
          (user.username?.toLowerCase() || '').includes(query) ||
          (user.email?.toLowerCase() || '').includes(query) ||
          (user.nama_lengkap?.toLowerCase() || '').includes(query)
      );
    }

    if (filterRole) {
      filtered = filtered.filter((user) => user.role === filterRole);
    }

    setFilteredUsers(filtered);
  }, [users, searchQuery, filterRole]);

  const handleAddClick = () => {
    setFormData({});
    setSelectedUser(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (user: User) => {
    setFormData({ ...user });
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (user: User) => {
    setSelectedUser(user);
    setIsDeleteModal(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSave = async () => {
    if (!formData.username || !formData.email || !formData.role) {
      setMessage({ type: 'error', text: 'Username, Email, dan Role harus diisi!' });
      return;
    }

    try {
      const method = selectedUser ? 'PUT' : 'POST';
      const url = selectedUser ? `http://localhost:5000/users/${selectedUser.id_user}` : 'http://localhost:5000/users';

      const token = localStorage.getItem('authToken');
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': token ? `Bearer ${token}` : '' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Gagal menyimpan user');

      setMessage({ type: 'success', text: selectedUser ? 'User berhasil diupdate!' : 'User berhasil ditambahkan!' });
      await fetchUsers();
      setIsModalOpen(false);
      setFormData({});
      setSelectedUser(null);
      setTimeout(() => setMessage(null), 2000);
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Terjadi kesalahan' });
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedUser?.id_user) return;

    try {
    const token = localStorage.getItem('authToken');
    const response = await fetch(`http://localhost:5000/users/${selectedUser.id_user}`, { method: 'DELETE', headers: { 'Authorization': token ? `Bearer ${token}` : '' } });

      if (!response.ok) throw new Error('Gagal menghapus user');

      setMessage({ type: 'success', text: 'User berhasil dihapus!' });
      await fetchUsers();
      setIsDeleteModal(false);
      setSelectedUser(null);
      setTimeout(() => setMessage(null), 2000);
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Terjadi kesalahan' });
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f3f4f6' }}>
      {/* Sidebar */}
      <div style={{
        width: '280px',
        backgroundColor: '#1f2937',
        color: 'white',
        padding: '2rem 1rem',
        boxShadow: '2px 0 10px rgba(0,0,0,0.1)',
        position: 'fixed',
        height: '100vh',
        overflowY: 'auto'
      }}>
        <h3 className="fw-bold mb-4" style={{ fontSize: '1.3rem' }}>🏢 Admin</h3>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <Link href="/admin" className="nav-link" style={{
            color: '#d1d5db',
            textDecoration: 'none',
            padding: '0.75rem 1rem',
            backgroundColor: '#374151',
            borderRadius: '0.5rem',
            fontWeight: '500',
            display: 'block',
            transition: 'all 0.2s ease'
          }}>
            📊 Dashboard
          </Link>
          <Link href="/admin/users" className="nav-link" style={{
            color: 'white',
            textDecoration: 'none',
            padding: '0.75rem 1rem',
            backgroundColor: '#2563eb',
            borderRadius: '0.5rem',
            fontWeight: 'bold',
            display: 'block'
          }}>
            👥 Manajemen User
          </Link>
          <Link href="/admin/tarif" className="nav-link" style={{
            color: '#d1d5db',
            textDecoration: 'none',
            padding: '0.75rem 1rem',
            backgroundColor: '#374151',
            borderRadius: '0.5rem',
            fontWeight: '500',
            display: 'block'
          }}>
            💰 Tarif Parkir
          </Link>
          <Link href="/admin/laporan" className="nav-link" style={{
            color: '#d1d5db',
            textDecoration: 'none',
            padding: '0.75rem 1rem',
            backgroundColor: '#374151',
            borderRadius: '0.5rem',
            fontWeight: '500',
            display: 'block'
          }}>
            📈 Laporan
          </Link>
          <hr style={{ borderColor: '#4b5563', margin: '1.5rem 0' }} />
          <Link href="/" className="nav-link" style={{
            color: '#d1d5db',
            textDecoration: 'none',
            padding: '0.75rem 1rem',
            backgroundColor: '#374151',
            borderRadius: '0.5rem',
            fontWeight: '500',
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
              backgroundColor: '#9ca3af',
              borderRadius: '0.5rem',
              fontWeight: 'bold',
              border: 'none',
              cursor: 'pointer',
              display: 'block',
              width: '100%',
              textAlign: 'left',
              marginTop: '0.5rem'
            }}>
            🚪 Logout
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div style={{ marginLeft: '280px', flex: 1, padding: '2rem' }}>
        {/* Header */}
        <div className="mb-4 d-flex justify-content-between align-items-center">
          <div>
            <h1 className="fw-bold mb-1" style={{ fontSize: '2.2rem', color: '#1f2937' }}>
              👥 Manajemen User
            </h1>
            <p className="text-muted mb-0">Kelola semua pengguna sistem parkir</p>
          </div>
          <button
            onClick={handleAddClick}
            className="btn fw-bold"
            style={{
              backgroundColor: '#2563eb',
              color: 'white',
              padding: '0.7rem 1.5rem',
              borderRadius: '0.5rem',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            ➕ Tambah User
          </button>
        </div>

        {/* Message */}
        {message && (
          <div className={`alert alert-${message.type === 'success' ? 'success' : 'danger'} alert-dismissible fade show mb-3`} role="alert">
            <strong>{message.type === 'success' ? '✅' : '❌'}</strong> {message.text}
            <button type="button" className="btn-close btn-icon" onClick={() => setMessage(null)}></button>
          </div>
        )}

        {/* Search & Filter */}
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-light border-bottom">
            <h5 className="card-title fw-bold mb-0">🔍 Cari & Filter</h5>
          </div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-bold small text-muted">Cari User</label>
                <input
                  type="text"
                  className="form-control"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Username, email, nama..."
                  style={{ borderRadius: '0.5rem', border: '2px solid #e5e7eb' }}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-bold small text-muted">Filter Role</label>
                <select
                  className="form-select"
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value)}
                  style={{ borderRadius: '0.5rem', border: '2px solid #e5e7eb' }}
                >
                  <option value="">Semua Role</option>
                  <option value="admin">🛡️ Admin</option>
                  <option value="petugas">👮 Petugas</option>
                  <option value="owner">🏢 Owner</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="card border-0 shadow-sm">
          <div className="card-header bg-light border-bottom">
            <h5 className="card-title fw-bold mb-0">📋 Daftar User ({filteredUsers.length})</h5>
          </div>
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead style={{ backgroundColor: '#e5e7eb' }}>
                <tr>
                  <th className="fw-bold">No</th>
                  <th className="fw-bold">Username</th>
                  <th className="fw-bold">Email</th>
                  <th className="fw-bold">Nama</th>
                  <th className="fw-bold">Role</th>
                  <th className="fw-bold text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user, idx) => (
                    <tr key={user.id_user} style={{ borderBottom: '1px solid #e5e7eb' }}>
                      <td className="fw-bold text-muted">{idx + 1}</td>
                      <td className="fw-semibold">{user.username}</td>
                      <td className="text-muted small">{user.email}</td>
                      <td>{user.nama_lengkap || '-'}</td>
                      <td>
                        <span
                          className="badge fw-bold"
                          style={{
                            backgroundColor: user.role === 'admin' ? '#2563eb' : user.role === 'petugas' ? '#3b82f6' : '#6b7280',
                            color: 'white'
                          }}
                        >
                          {user.role === 'admin' && '🛡️'} {user.role === 'petugas' && '👮'} {user.role === 'owner' && '🏢'} {user.role}
                        </span>
                      </td>
                      <td className="text-center">
                        <div className="btn-group" role="group">
                          <button
                            onClick={() => handleEditClick(user)}
                            className="btn btn-sm fw-bold btn-icon"
                            style={{ backgroundColor: '#2563eb', color: 'white', border: 'none', padding: '0.4rem 0.8rem' }}
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => handleDeleteClick(user)}
                            className="btn btn-sm fw-bold btn-icon"
                            style={{ backgroundColor: '#9ca3af', color: 'white', border: 'none', padding: '0.4rem 0.8rem' }}
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center text-muted py-5">
                      <span style={{ fontSize: '2rem' }}>📭</span>
                      <p className="mt-3 mb-0">Tidak ada user yang sesuai</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal Add/Edit */}
      {isModalOpen && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} role="dialog">
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header bg-light border-bottom">
                <h5 className="modal-title fw-bold">{selectedUser ? '✏️ Edit User' : '➕ Tambah User Baru'}</h5>
                <button type="button" className="btn-close btn-icon" onClick={() => setIsModalOpen(false)}></button>
              </div>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Username</label>
                    <input type="text" name="username" className="form-control" value={formData.username || ''} onChange={handleInputChange} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Email</label>
                    <input type="email" name="email" className="form-control" value={formData.email || ''} onChange={handleInputChange} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Password</label>
                    <input type="password" name="password" className="form-control" value={formData.password || ''} onChange={handleInputChange} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Role</label>
                    <select name="role" className="form-select" value={formData.role || ''} onChange={handleInputChange}>
                      <option value="">Pilih Role</option>
                      <option value="admin">Admin</option>
                      <option value="petugas">Petugas</option>
                      <option value="owner">Owner</option>
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-bold">Nama Lengkap</label>
                    <input type="text" name="nama_lengkap" className="form-control" value={formData.nama_lengkap || ''} onChange={handleInputChange} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-bold">No Telepon</label>
                    <input type="text" name="no_telepon" className="form-control" value={formData.no_telepon || ''} onChange={handleInputChange} />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-bold">Alamat</label>
                    <textarea name="alamat" className="form-control" value={formData.alamat || ''} onChange={handleInputChange} rows={2}></textarea>
                  </div>
                </div>
              </div>
              <div className="modal-footer border-top">
                <button type="button" className="btn" onClick={() => setIsModalOpen(false)} style={{ backgroundColor: '#e5e7eb' }}>Batal</button>
                <button type="button" className="btn fw-bold" onClick={handleSave} style={{ backgroundColor: '#2563eb', color: 'white' }}>Simpan</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Delete */}
      {isDeleteModal && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} role="dialog">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header bg-light border-bottom">
                <h5 className="modal-title fw-bold">🗑️ Hapus User</h5>
                <button type="button" className="btn-close btn-icon" onClick={() => setIsDeleteModal(false)}></button>
              </div>
              <div className="modal-body">
                <p>Apakah Anda yakin ingin menghapus user <strong>{selectedUser?.username}</strong>?</p>
              </div>
              <div className="modal-footer border-top">
                <button type="button" className="btn" onClick={() => setIsDeleteModal(false)} style={{ backgroundColor: '#e5e7eb' }}>Batal</button>
                <button type="button" className="btn fw-bold" onClick={handleConfirmDelete} style={{ backgroundColor: '#9ca3af', color: 'white' }}>Hapus</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
