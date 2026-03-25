import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';

export default function AuditComplete() {
  const [auditData, setAuditData] = useState({
    colecciones: [],
    detalleColecciones: {},
    totalDocumentos: 0,
    loading: true,
    error: '',
    estructura: {}
  });

  useEffect(() => {
    const auditarCompletamente = async () => {
      try {
        console.log('Iniciando auditoría completa de Firebase...');

        // Colecciones esperadas
        const coleccionesEsperadas = [
          'activities',
          'friendships',
          'invitations',
          'users',
          'profiles',
          'settings'
        ];

        const detalleColecciones = {};
        let totalDocumentos = 0;

        // Revisar cada colección esperada
        for (const nombreColeccion of coleccionesEsperadas) {
          try {
            console.log(`Verificando colección: ${nombreColeccion}`);
            const snap = await getDocs(collection(db, nombreColeccion));
            
            const documentos = [];
            snap.forEach(doc => {
              documentos.push({
                id: doc.id,
                data: doc.data()
              });
            });

            detalleColecciones[nombreColeccion] = {
              existe: true,
              cantidad: snap.size,
              documentos
            };

            totalDocumentos += snap.size;
            console.log(`${nombreColeccion}: ${snap.size} documentos`);
          } catch (err) {
            console.log(`${nombreColeccion}: No existe o error -`, err.message);
            detalleColecciones[nombreColeccion] = {
              existe: false,
              cantidad: 0,
              documentos: [],
              error: err.message
            };
          }
        }

        // Simplemente usamos las colecciones esperadas
        setAuditData({
          colecciones: coleccionesEsperadas,
          coleccionesEncontradas: coleccionesEsperadas.filter(col => detalleColecciones[col]?.cantidad > 0),
          detalleColecciones,
          totalDocumentos,
          loading: false,
          error: ''
        });
      } catch (err) {
        console.error('Error en auditoría:', err);
        setAuditData(prev => ({
          ...prev,
          loading: false,
          error: `Error: ${err.message}`
        }));
      }
    };

    auditarCompletamente();
  }, []);

  if (auditData.loading) {
    return <div style={{ padding: '20px', textAlign: 'center' }}>Auditando Firebase...</div>;
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial', fontSize: '14px' }}>
      <h1>Auditoría Completa de Firebase</h1>

      {auditData.error && (
        <div style={{ background: '#ffebee', padding: '15px', borderRadius: '4px', marginBottom: '20px', color: '#c33' }}>
          {auditData.error}
        </div>
      )}

      {/* Resumen */}
      <div style={{ background: '#e3f2fd', padding: '15px', borderRadius: '4px', marginBottom: '20px' }}>
        <h2>Resumen</h2>
        <p><strong>Total de documentos en BD:</strong> {auditData.totalDocumentos}</p>
        <p><strong>Colecciones esperadas auditadas:</strong> {auditData.colecciones.length}</p>
        {auditData.coleccionesEncontradas.length > 0 && (
          <p><strong>Colecciones dinámicamente encontradas:</strong> {auditData.coleccionesEncontradas.join(', ')}</p>
        )}
      </div>

      {/* Detalle de Colecciones */}
      <div style={{ background: '#f5f5f5', padding: '15px', borderRadius: '4px', marginBottom: '20px' }}>
        <h2>Estado de Colecciones</h2>
        {Object.entries(auditData.detalleColecciones).map(([nombre, info]) => (
          <div key={nombre} style={{ 
            marginBottom: '15px', 
            padding: '10px', 
            background: info.cantidad > 0 ? '#e8f5e9' : '#fff3e0',
            border: `2px solid ${info.cantidad > 0 ? '#4CAF50' : '#ff9800'}`,
            borderRadius: '4px'
          }}>
            <h3 style={{ margin: '0 0 10px 0' }}>
              {nombre} {info.existe ? '✓' : '✗'} ({info.cantidad} docs)
            </h3>
            
            {info.error && (
              <p style={{ color: '#d32f2f', margin: '5px 0' }}>Error: {info.error}</p>
            )}

            {info.documentos.length > 0 && (
              <div style={{ background: 'white', padding: '10px', borderRadius: '3px', overflow: 'auto' }}>
                <h4>Documentos ({info.documentos.length}):</h4>
                {info.documentos.map((doc, idx) => (
                  <details key={idx} style={{ marginBottom: '8px', padding: '8px', background: '#f9f9f9', borderRadius: '3px' }}>
                    <summary style={{ cursor: 'pointer', fontWeight: 'bold' }}>
                      Doc {idx + 1}: {doc.id}
                    </summary>
                    <pre style={{ 
                      background: '#f5f5f5', 
                      padding: '10px', 
                      borderRadius: '3px',
                      fontSize: '11px',
                      overflow: 'auto'
                    }}>
                      {JSON.stringify(doc.data, null, 2)}
                    </pre>
                  </details>
                ))}
              </div>
            )}

            {info.documentos.length === 0 && info.existe && (
              <p style={{ color: '#666', fontStyle: 'italic' }}>Colección está vacía</p>
            )}

            {!info.existe && (
              <p style={{ color: '#d32f2f', fontStyle: 'italic' }}>Colección no existe</p>
            )}
          </div>
        ))}
      </div>

      {/* Recomendaciones */}
      <div style={{ background: '#fff9c4', padding: '15px', borderRadius: '4px', marginBottom: '20px' }}>
        <h2>Análisis</h2>
        {auditData.totalDocumentos === 0 ? (
          <div>
            <p style={{ color: '#d32f2f', fontWeight: 'bold' }}>⚠️ La base de datos está VACÍA</p>
            <p>Posibles causas:</p>
            <ul>
              <li>Los datos nunca fueron guardados en Firebase</li>
              <li>Se está usando una instancia diferente de Firebase</li>
              <li>Las credenciales en .env.local apuntan a otro proyecto</li>
              <li>Las reglas de Firestore deniegan el acceso de lectura</li>
            </ul>
            <p><strong>Siguiente paso:</strong> Verifica que .env.local apunte al proyecto correcto (ecohack-7c5e5)</p>
          </div>
        ) : (
          <div>
            <p style={{ color: '#388E3C', fontWeight: 'bold' }}>✓ Se encontraron {auditData.totalDocumentos} documentos</p>
          </div>
        )}
      </div>

      {/* Verificar Firebase Config */}
      <div style={{ background: '#f3e5f5', padding: '15px', borderRadius: '4px' }}>
        <h2>Configuración de Firebase</h2>
        <pre style={{ background: 'white', padding: '10px', borderRadius: '3px', overflow: 'auto' }}>
          Project ID: {db._key?.projectId || 'No disponible'}
          Database: {db._key?.database || 'No disponible'}
        </pre>
        <p style={{ fontSize: '12px', color: '#666', marginTop: '10px' }}>
          Verifica que el Project ID sea: <strong>ecohack-7c5e5</strong>
        </p>
      </div>

      {/* JSON Completo */}
      <div style={{ background: '#f5f5f5', padding: '15px', borderRadius: '4px', marginTop: '20px' }}>
        <h2>Datos JSON Completos</h2>
        <pre style={{ background: 'white', padding: '10px', borderRadius: '3px', overflow: 'auto', maxHeight: '500px' }}>
          {JSON.stringify(auditData.detalleColecciones, null, 2)}
        </pre>
      </div>
    </div>
  );
}
