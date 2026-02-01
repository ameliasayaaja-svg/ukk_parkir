'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardModern from './components/DashboardModern';
import LoginForm from './components/LoginForm';

export default function Home() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Cek token login di localStorage
    const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
    const userRole = typeof window !== 'undefined' ? localStorage.getItem('userRole') : null;
    if (token) {
      setIsAuthenticated(true);
      // Redirect ke dashboard sesuai role
      if (userRole === 'admin') {
        router.push('/admin');
      } else if (userRole === 'petugas') {
        router.push('/petugas');
      } else if (userRole === 'owner') {
        router.push('/owner');
      } else {
        setIsLoading(false);
      }
    } else {
      setIsAuthenticated(false);
      setIsLoading(false);
    }
  }, [router]);

  if (isLoading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  // Jika belum login, tampilkan LoginForm sebagai halaman utama
  if (!isLoading && !isAuthenticated) {
    return <LoginForm />;
  }
  // Jika sudah login, user akan langsung di-redirect ke dashboard sesuai role
  return null;
}
