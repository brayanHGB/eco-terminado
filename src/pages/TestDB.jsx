import { useEffect, useState } from 'react';
import { collection, getDocs, query, limit } from 'firebase/firestore';
import { db } from '../firebase/config';

export default function TestDB() {
  const [status, setStatus] = useState('Conectando...');
  const [data, setData] = useState(null);

  useEffect(() => {
    const test = async () => {
      try {
        const q = query(collection(db, 'activities'), limit(1));
        const snap = await getDocs(q);
        
        setStatus('✅ CONECTADO A FIREBASE');
        setData({
          documentos: snap.size,
          coleccion: 'activities'
        });
      } catch (error) {
        setStatus(`❌ ERROR: ${error.message}`);
        setData(null);
      }
    };
    test();
  }, []);

  return (
    <div style={{ padding: '20px', textAlign: 'center', marginTop: '50px' }}>
      <h1>{status}</h1>
      {data && <pre>{JSON.stringify(data, null, 2)}</pre>}
    </div>
  );
}
