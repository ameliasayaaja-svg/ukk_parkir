'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (!email || !password) {
      setError('Email/Username dan password harus diisi');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: email, // Send as username since field accepts both
          password: password,
        }),
      });

      const data = await response.json();

      // Check if response has success flag or if it's OK
      if (!response.ok && !data.success) {
        throw new Error(data.error || 'Login gagal');
      }

      // Simpan token JWT jika ada, jika tidak fallback ke legacy token
      const tokenToStore = data.jwt || data.token;
      if (tokenToStore) {
        localStorage.setItem('authToken', tokenToStore);
        localStorage.setItem('userId', String(data.id_user || ''));
        localStorage.setItem('userName', data.nama_user || '');
        localStorage.setItem('username', data.username || '');
        localStorage.setItem('userRole', data.role || 'petugas');
        
        if (rememberMe) {
          localStorage.setItem('rememberMe', 'true');
        }

        // Redirect ke dashboard berdasarkan role setelah login
        const role = data.role || localStorage.getItem('userRole') || 'petugas';
        let path = '/';
        if (role === 'admin') path = '/admin';
        else if (role === 'petugas') path = '/petugas';
        else if (role === 'owner') path = '/owner';
        router.push(path);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login gagal. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem'
      }}
    >
      <div className="card border-0 shadow-xl" style={{ maxWidth: '450px', width: '100%', borderRadius: '1rem' }}>
        {/* Header */}
        <div
          className="card-header border-0"
          style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '1rem 1rem 0 0',
            padding: '2rem 1.5rem'
          }}
        >
          <div className="text-center">
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🅿️</div>
            <h1 className="fw-bold text-white mb-1" style={{ fontSize: '1.75rem' }}>
              Parkir Master
            </h1>
            <p className="text-white text-opacity-75">Sistem Manajemen Parkir</p>
          </div>
        </div>

        {/* Body */}
        <div className="card-body" style={{ padding: '2rem 1.5rem' }}>
          {/* Title */}
          <h4 className="fw-bold mb-4" style={{ color: '#2c3e50', textAlign: 'center' }}>
            Masuk Ke Akun Anda
          </h4>

          {/* Error Alert */}
          {error && (
            <div className="alert alert-danger alert-dismissible fade show mb-4" role="alert">
              <strong>❌ Error:</strong> {error}
              <button
                type="button"
                className="btn-close btn-icon"
                onClick={() => setError(null)}
              ></button>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Email Field */}
            <div className="mb-3">
              <label className="form-label fw-bold" style={{ color: '#2c3e50', marginBottom: '0.5rem' }}>
                � Username atau Email
              </label>
              <input
                type="text"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Masukkan username atau email"
                required
                style={{
                  borderRadius: '0.5rem',
                  border: '2px solid #e9ecef',
                  padding: '0.75rem',
                  fontSize: '1rem',
                  transition: 'border-color 0.3s'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#667eea';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#e9ecef';
                }}
              />
            </div>

            {/* Password Field */}
            <div className="mb-4">
              <label className="form-label fw-bold" style={{ color: '#2c3e50', marginBottom: '0.5rem' }}>
                🔒 Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  required
                  style={{
                    borderRadius: '0.5rem',
                    border: '2px solid #e9ecef',
                    padding: '0.75rem',
                    fontSize: '1rem',
                    paddingRight: '2.5rem',
                    transition: 'border-color 0.3s'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#667eea';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e9ecef';
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '1.2rem',
                    color: '#667eea'
                  }}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="form-check mb-4">
              <input
                className="form-check-input"
                type="checkbox"
                id="rememberMe"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={{
                  accentColor: '#667eea'
                }}
              />
              <label className="form-check-label" htmlFor="rememberMe" style={{ color: '#495057' }}>
                Ingat saya
              </label>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn fw-bold w-100 py-2"
              style={{
                background: loading ? '#6c757d' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                borderRadius: '0.5rem',
                border: 'none',
                fontSize: '1rem',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
                marginBottom: '1rem',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  (e.target as HTMLButtonElement).style.transform = 'translateY(-2px)';
                  (e.target as HTMLButtonElement).style.boxShadow = '0 10px 20px rgba(102, 126, 234, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLButtonElement).style.transform = 'translateY(0)';
                (e.target as HTMLButtonElement).style.boxShadow = 'none';
              }}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Sedang Masuk...
                </>
              ) : (
                '✓ Masuk'
              )}
            </button>

            {/* Divider */}
            <div style={{ textAlign: 'center', margin: '1rem 0', position: 'relative' }}>
              <span
                style={{
                  backgroundColor: 'white',
                  padding: '0 0.5rem',
                  color: '#999',
                  fontSize: '0.875rem'
                }}
              >
                atau
              </span>
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: 0,
                  right: 0,
                  borderTop: '1px solid #e9ecef',
                  zIndex: -1
                }}
              ></div>
            </div>

            {/* Guest Button */}
            <button
              type="button"
              onClick={() => router.push('/')}
              className="btn fw-bold w-100 py-2"
              style={{
                backgroundColor: '#f0f2f5',
                color: '#667eea',
                borderRadius: '0.5rem',
                border: '2px solid #e9ecef',
                fontSize: '1rem',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLButtonElement).style.backgroundColor = '#e9ecef';
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLButtonElement).style.backgroundColor = '#f0f2f5';
              }}
            >
              👤 Masuk Sebagai Tamu
            </button>
          </form>
        </div>

        {/* Footer */}
        <div
          className="card-footer border-top text-center"
          style={{
            padding: '1.5rem',
            backgroundColor: '#f8f9fa',
            borderRadius: '0 0 1rem 1rem'
          }}
        >
          <p style={{ margin: 0, color: '#495057', fontSize: '0.875rem' }}>
            Belum punya akun?{' '}
            <a
              href="#"
              style={{
                color: '#667eea',
                textDecoration: 'none',
                fontWeight: 'bold'
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLAnchorElement).style.textDecoration = 'underline';
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLAnchorElement).style.textDecoration = 'none';
              }}
            >
              Daftar di sini
            </a>
          </p>
        </div>
      </div>

      <style>{`
        .shadow-xl {
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15) !important;
        }
        
        .form-control:focus {
          border-color: #667eea !important;
          box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25) !important;
        }
        
        .form-select:focus {
          border-color: #667eea !important;
          box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25) !important;
        }
      `}</style>
    </div>
  );
}
