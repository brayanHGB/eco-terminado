import { useEffect, useState } from 'react';
import { collection, getDocs, query } from 'firebase/firestore';
import { db } from '../firebase/config';

export default function RecuperarDatos() {
  const [data, setData] = useState({
    usuarios: [],
    actividades: [],
    amistades: [],
    invitaciones: [],
    loading: true,
    error: ''
  });

  useEffect(() => {
    const recuperarTodosDatos = async () => {
      try {
        console.log('Iniciando recuperación de datos históricos...');

        // Obtener todas las actividades
        const activitiesSnap = await getDocs(collection(db, 'activities'));
        const actividades = [];
        const usuariosMap = new Map();

        activitiesSnap.forEach(doc => {
          const activity = { id: doc.id, ...doc.data() };
          actividades.push(activity);

          // Agrupar por usuario
          const userId = activity.userId;
          if (!usuariosMap.has(userId)) {
            usuariosMap.set(userId, {
              userId,
              email: activity.userEmail,
              nombre: activity.userName,
              actividades: [],
              co2Total: 0
            });
          }
          const usuario = usuariosMap.get(userId);
          usuario.actividades.push(activity);
          usuario.co2Total += activity.co2 || 0;
        });

        const usuarios = Array.from(usuariosMap.values()).map(u => ({
          ...u,
          co2Total: parseFloat(u.co2Total.toFixed(2)),
          cantidadActividades: u.actividades.length
        }));

        // Obtener amistades
        const friendshipsSnap = await getDocs(collection(db, 'friendships'));
        const amistades = [];
        friendshipsSnap.forEach(doc => {
          amistades.push({ id: doc.id, ...doc.data() });
        });

        // Obtener invitaciones
        const invitationsSnap = await getDocs(collection(db, 'invitations'));
        const invitaciones = [];
        invitationsSnap.forEach(doc => {
          invitaciones.push({ id: doc.id, ...doc.data() });
        });

        console.log('Recuperación completada:');
        console.log('- Usuarios encontrados:', usuarios.length);
        console.log('- Actividades encontradas:', actividades.length);
        console.log('- Amistades encontradas:', amistades.length);
        console.log('- Invitaciones encontradas:', invitaciones.length);

        setData({
          usuarios: usuarios.sort((a, b) => b.co2Total - a.co2Total),
          actividades,
          amistades,
          invitaciones,
          loading: false,
          error: ''
        });
      } catch (err) {
        console.error('Error recuperando datos:', err);
        setData(prev => ({
          ...prev,
          loading: false,
          error: err.message
        }));
      }
    };

    recuperarTodosDatos();
  }, []);

  if (data.loading) {
    return <div style={{ padding: '20px', textAlign: 'center' }}>Recuperando datos históricos...</div>;
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace', fontSize: '13px' }}>
      <h1>Recuperación de Datos EcoTracker</h1>
      
      {data.error && (
        <div style={{ background: '#ffebee', padding: '15px', borderRadius: '4px', marginBottom: '20px', color: '#c33' }}>
          Error: {data.error}
        </div>
      )}

      {/* Resumen General */}
      <div style={{ background: '#e3f2fd', padding: '15px', borderRadius: '4px', marginBottom: '20px' }}>
        <h2>Resumen General</h2>
        <p><strong>Usuarios activos:</strong> {data.usuarios.length}</p>
        <p><strong>Actividades registradas:</strong> {data.actividades.length}</p>
        <p><strong>Amistades:</strong> {data.amistades.length}</p>
        <p><strong>Invitaciones:</strong> {data.invitaciones.length}</p>
      </div>

      {/* Ranking de Usuarios */}
      <div style={{ background: '#f5f5f5', padding: '15px', borderRadius: '4px', marginBottom: '20px' }}>
        <h2>Ranking de Usuarios (por CO2 reducido)</h2>
        {data.usuarios.length === 0 ? (
          <p>No hay usuarios registrados</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#ddd', borderBottom: '2px solid #999' }}>
                <th style={{ padding: '8px', textAlign: 'left' }}>Rango</th>
                <th style={{ padding: '8px', textAlign: 'left' }}>Nombre</th>
                <th style={{ padding: '8px', textAlign: 'left' }}>Email</th>
                <th style={{ padding: '8px', textAlign: 'center' }}>Actividades</th>
                <th style={{ padding: '8px', textAlign: 'right' }}>CO2 (kg)</th>
              </tr>
            </thead>
            <tbody>
              {data.usuarios.map((usuario, idx) => (
                <tr key={usuario.userId} style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={{ padding: '8px' }}>#{idx + 1}</td>
                  <td style={{ padding: '8px' }}>{usuario.nombre}</td>
                  <td style={{ padding: '8px' }}>{usuario.email}</td>
                  <td style={{ padding: '8px', textAlign: 'center' }}>{usuario.cantidadActividades}</td>
                  <td style={{ padding: '8px', textAlign: 'right', fontWeight: 'bold' }}>{usuario.co2Total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Detalles de Actividades por Usuario */}
      <div style={{ background: '#f5f5f5', padding: '15px', borderRadius: '4px', marginBottom: '20px' }}>
        <h2>Actividades por Usuario</h2>
        {data.usuarios.map(usuario => (
          <details key={usuario.userId} style={{ marginBottom: '10px', padding: '10px', background: 'white', borderRadius: '4px', border: '1px solid #ddd' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 'bold' }}>
              {usuario.nombre} - {usuario.cantidadActividades} actividades - {usuario.co2Total} kg CO2
            </summary>
            <div style={{ marginTop: '10px', paddingLeft: '20px' }}>
              <table style={{ width: '100%', fontSize: '11px' }}>
                <thead>
                  <tr style={{ background: '#eee' }}>
                    <th style={{ padding: '5px', textAlign: 'left' }}>Fecha</th>
                    <th style={{ padding: '5px', textAlign: 'left' }}>Categoría</th>
                    <th style={{ padding: '5px', textAlign: 'left' }}>Tipo</th>
                    <th style={{ padding: '5px', textAlign: 'right' }}>Cantidad</th>
                    <th style={{ padding: '5px', textAlign: 'right' }}>CO2 (kg)</th>
                  </tr>
                </thead>
                <tbody>
                  {usuario.actividades.map(act => (
                    <tr key={act.id} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '5px' }}>
                        {act.createdAt?.toDate?.().toLocaleDateString?.() || act.datetime || 'N/A'}
                      </td>
                      <td style={{ padding: '5px' }}>{act.category || 'N/A'}</td>
                      <td style={{ padding: '5px' }}>{act.type || 'N/A'}</td>
                      <td style={{ padding: '5px', textAlign: 'right' }}>{act.quantity || 0}</td>
                      <td style={{ padding: '5px', textAlign: 'right', fontWeight: 'bold' }}>{act.co2?.toFixed(2) || 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        ))}
      </div>

      {/* Amistades */}
      {data.amistades.length > 0 && (
        <div style={{ background: '#f5f5f5', padding: '15px', borderRadius: '4px', marginBottom: '20px' }}>
          <h2>Amistades Registradas ({data.amistades.length})</h2>
          <pre style={{ background: 'white', padding: '10px', overflow: 'auto' }}>
            {JSON.stringify(data.amistades, null, 2)}
          </pre>
        </div>
      )}

      {/* Invitaciones */}
      {data.invitaciones.length > 0 && (
        <div style={{ background: '#f5f5f5', padding: '15px', borderRadius: '4px', marginBottom: '20px' }}>
          <h2>Invitaciones Pendientes ({data.invitaciones.length})</h2>
          <pre style={{ background: 'white', padding: '10px', overflow: 'auto' }}>
            {JSON.stringify(data.invitaciones, null, 2)}
          </pre>
        </div>
      )}

      {/* Datos Crudos JSON */}
      <div style={{ background: '#f5f5f5', padding: '15px', borderRadius: '4px' }}>
        <h2>Export JSON (Copia para backup)</h2>
        <button 
          onClick={() => {
            const jsonData = JSON.stringify(data, null, 2);
            navigator.clipboard.writeText(jsonData);
            alert('Datos copiados al portapapeles');
          }}
          style={{ padding: '10px 20px', background: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          Copiar JSON al Portapapeles
        </button>
        <pre style={{ background: 'white', padding: '10px', overflow: 'auto', marginTop: '10px', maxHeight: '400px' }}>
          {JSON.stringify(data, null, 2)}
        </pre>
      </div>
    </div>
  );
}
