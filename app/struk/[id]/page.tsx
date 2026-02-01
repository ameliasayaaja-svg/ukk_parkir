'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';

interface Struk {
  id_struk: number;
  id_transaksi: number;
  nomor_struk: string;
  plat_nomor: string;
  jenis_kendaraan: string;
  jam_masuk: string;
  jam_keluar: string;
  total_bayar: number;
  cetak_pada: string;
}

export default function StrukPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string | undefined;
  const [struk, setStruk] = useState<Struk | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchStruk = async () => {
      try {
        const res = await fetch(`http://localhost:5000/struk/${id}`);
        if (!res.ok) throw new Error('Gagal mengambil struk');
        const data = await res.json();
        setStruk(data);
      } catch (err) {
        console.error(err);
        setStruk(null);
      } finally {
        setLoading(false);
      }
    };
    fetchStruk();
  }, [id]);

  if (loading) return <div className="p-5">Loading...</div>;
  if (!struk) return <div className="p-5">Struk tidak ditemukan</div>;

  return (
    <div style={{ padding: '2rem', maxWidth: '720px', margin: '0 auto', background: '#fff' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2>Struk Parkir</h2>
        <div>
          <button className="btn btn-secondary me-2" onClick={() => router.back()}>Kembali</button>
          <a className="btn btn-outline-primary me-2" href={`http://localhost:5000/struk/${id}/pdf`} target="_blank" rel="noreferrer">⬇️ Download PDF</a>
          <button className="btn btn-primary" onClick={() => window.print()}>🖨️ Cetak</button>
        </div>
      </div>

      <div style={{ border: '1px dashed #ddd', padding: '1.5rem', borderRadius: '0.5rem' }}>
        <p><strong>No. Struk:</strong> {struk.nomor_struk}</p>
        <p><strong>Plat:</strong> {struk.plat_nomor}</p>
        <p><strong>Jenis:</strong> {struk.jenis_kendaraan}</p>
        <p><strong>Jam Masuk:</strong> {new Date(struk.jam_masuk).toLocaleString()}</p>
        <p><strong>Jam Keluar:</strong> {struk.jam_keluar ? new Date(struk.jam_keluar).toLocaleString() : '-'}</p>
        <hr />
        <h4>Total Bayar: Rp {new Intl.NumberFormat('id-ID').format(struk.total_bayar || 0)}</h4>
        <p className="text-muted">Dicetak pada: {new Date(struk.cetak_pada).toLocaleString()}</p>
      </div>
    </div>
  );
}
