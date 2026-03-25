import React, { useState, useEffect } from 'react';
import { cleanAllCollections, getDatabaseStats } from '../firebase/cleanup';
import '../styles/Dashboard.css';

export default function CleanupDatabase() {
  const [dbStats, setDbStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [confirmStep, setConfirmStep] = useState(0);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const statsResult = await getDatabaseStats();
      if (statsResult.success) {
        setDbStats(statsResult.stats);
      }
    } catch (err) {
      console.error('Error cargando estadísticas:', err);
    }
  };

  const handleStartCleanup = () => {
    setConfirmStep(1);
  };

  const handleUnderstand = () => {
    setConfirmStep(2);
  };

  const handleFinalConfirm = async () => {
    setLoading(true);
    setError('');
    
    try {
      console.log('Iniciando limpieza completa de base de datos...');
      const result = await cleanAllCollections();
      
      if (result.success) {
        setResults(result);
        alert('✓ Base de datos limpiada completamente');
        setConfirmStep(0);
        // Recargar estadísticas
        await loadStats();
      } else {
        setError(`Error: ${result.error}`);
      }
    } catch (err) {
      setError(`Error fatal: ${err.message}`);
      console.error('Error en limpieza:', err);
    }
    
    setLoading(false);
  };

  const handleCancel = () => {
    setConfirmStep(0);
    setError('');
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>🗑️ Limpieza de Base de Datos</h1>
        <p>Elimina completamente todos los datos de Firebase</p>
      </div>

      <div className="dashboard-content">
        {/* Estadísticas Actuales */}
        {dbStats && (
          <div className="section">
            <h2>📊 Estadísticas Actuales</h2>
            <div className="stats-grid">
              <div className="stat-box">
                <div className="stat-label">Usuarios</div>
                <div className="stat-value">{dbStats.users || 0}</div>
              </div>
              <div className="stat-box">
                <div className="stat-label">Actividades (total)</div>
                <div className="stat-value">{(dbStats.activities || 0) + (dbStats.users_activities || 0)}</div>
              </div>
              <div className="stat-box">
                <div className="stat-label">Amistades</div>
                <div className="stat-value">{(dbStats.friendships || 0) + (dbStats.users_friends || 0)}</div>
              </div>
              <div className="stat-box">
                <div className="stat-label">Invitaciones</div>
                <div className="stat-value">{(dbStats.invitations || 0) + (dbStats.users_invitations || 0)}</div>
              </div>
            </div>
          </div>
        )}

        {/* Área de Control */}
        <div className="section danger-zone">
          <h2 style={{ color: '#ef4444' }}>⚠️ Zona de Peligro</h2>

          {confirmStep === 0 && (
            <div>
              <p style={{ marginBottom: '20px', color: '#666' }}>
                Esta acción eliminará <strong>todos</strong> los datos de la base de datos, incluyendo:
              </p>
              <ul style={{ marginBottom: '20px', marginLeft: '20px' }}>
                <li>✗ Todos los usuarios</li>
                <li>✗ Todas las actividades</li>
                <li>✗ Todas las amistades</li>
                <li>✗ Todas las invitaciones</li>
              </ul>
              <button
                onClick={handleStartCleanup}
                className="btn-danger"
                style={{
                  background: '#ef4444',
                  color: 'white',
                  padding: '12px 24px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: '600'
                }}
              >
                Entiendo, Limpiar Base de Datos
              </button>
            </div>
          )}

          {confirmStep === 1 && (
            <div style={{ 
              background: '#fef2f2', 
              border: '2px solid #fca5a5',
              padding: '20px',
              borderRadius: '8px'
            }}>
              <h3 style={{ color: '#dc2626', marginBottom: '15px' }}>⚠️ Última Confirmación</h3>
              <p style={{ marginBottom: '15px' }}>
                Estás a punto de limpiar<strong> permanentemente</strong> toda la base de datos.
              </p>
              <p style={{ marginBottom: '15px', color: '#991b1b' }}>
                <strong>Esto NO se puede deshacer.</strong>
              </p>
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button
                  onClick={handleUnderstand}
                  className="btn-primary"
                  style={{
                    background: '#dc2626',
                    color: 'white',
                    padding: '10px 20px',
                    borderRadius: '6px',
                    border: 'none',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  Sí, continuar
                </button>
                <button
                  onClick={handleCancel}
                  className="btn-secondary"
                  style={{
                    background: '#e5e7eb',
                    color: '#1f2937',
                    padding: '10px 20px',
                    borderRadius: '6px',
                    border: 'none',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {confirmStep === 2 && (
            <div style={{ 
              background: '#dcfce7', 
              border: '2px solid #86efac',
              padding: '20px',
              borderRadius: '8px'
            }}>
              <h3 style={{ color: '#16a34a', marginBottom: '15px' }}>✓ Confirmar Limpieza</h3>
              <p style={{ marginBottom: '15px' }}>
                Escribe <strong>"LIMPIAR"</strong> para confirmar:
              </p>
              <ConfirmationInput 
                onConfirm={handleFinalConfirm}
                onCancel={handleCancel}
                loading={loading}
              />
            </div>
          )}

          {error && (
            <div style={{
              background: '#fee2e2',
              border: '1px solid #fca5a5',
              padding: '15px',
              borderRadius: '8px',
              marginTop: '15px',
              color: '#dc2626'
            }}>
              {error}
            </div>
          )}
        </div>

        {/* Resultados */}
        {results && (
          <div className="section">
            <h2>✓ Limpieza Completada</h2>
            <pre style={{
              background: '#f3f4f6',
              padding: '15px',
              borderRadius: '8px',
              overflowX: 'auto',
              fontSize: '0.85rem'
            }}>
              {JSON.stringify(results, null, 2)}
            </pre>
          </div>
        )}

        {/* Info */}
        <div className="section info-section">
          <h3>ℹ️ Información Importante</h3>
          <ul>
            <li><strong>Irreversible:</strong> No hay forma de recuperar los datos después de limpiarlos</li>
            <li><strong>Completo:</strong> Se eliminan todas las colecciones y subcolecciones</li>
            <li><strong>Seguro:</strong> Requiere múltiples confirmaciones</li>
            <li><strong>Backup:</strong> Considera exportar datos antes de limpiar</li>
          </ul>
        </div>
      </div>

      <style>{`
        .dashboard-container {
          padding: 20px;
          max-width: 1200px;
          margin: 0 auto;
        }

        .dashboard-header {
          margin-bottom: 30px;
        }

        .section {
          background: white;
          border-radius: 8px;
          padding: 20px;
          margin-bottom: 20px;
          border: 1px solid #e5e7eb;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
          margin-top: 15px;
        }

        .stat-box {
          background: linear-gradient(135deg, #f0fdf4 0%, #f0fdfa 100%);
          padding: 15px;
          border-radius: 8px;
          border-left: 4px solid #10b981;
          text-align: center;
        }

        .stat-label {
          font-size: 0.875rem;
          color: #6b7280;
          margin-bottom: 8px;
        }

        .stat-value {
          font-size: 2rem;
          font-weight: bold;
          color: #059669;
        }

        .danger-zone {
          border-left: 4px solid #ef4444;
          background: #fef2f2;
        }

        .info-section {
          background: #f0f8ff;
          border-left: 4px solid #0ea5e9;
        }

        .info-section ul {
          margin-left: 20px;
        }

        .info-section li {
          margin: 8px 0;
          line-height: 1.6;
        }
      `}</style>
    </div>
  );
}

function ConfirmationInput({ onConfirm, onCancel, loading }) {
  const [input, setInput] = React.useState('');

  const isValid = input === 'LIMPIAR';

  return (
    <div>
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Escribe: LIMPIAR"
        style={{
          width: '100%',
          padding: '12px',
          fontSize: '1rem',
          border: `2px solid ${isValid ? '#10b981' : '#d1d5db'}`,
          borderRadius: '6px',
          marginBottom: '15px',
          fontFamily: 'monospace',
          letterSpacing: '2px'
        }}
        disabled={loading}
      />
      <div style={{ display: 'flex', gap: '10px' }}>
        <button
          onClick={onConfirm}
          disabled={!isValid || loading}
          style={{
            flex: 1,
            background: isValid && !loading ? '#dc2626' : '#d1d5db',
            color: 'white',
            padding: '12px',
            borderRadius: '6px',
            border: 'none',
            cursor: isValid && !loading ? 'pointer' : 'not-allowed',
            fontWeight: '600',
            fontSize: '1rem'
          }}
        >
          {loading ? '⏳ Limpiando...' : '🗑️ Limpiar Todo'}
        </button>
        <button
          onClick={onCancel}
          disabled={loading}
          style={{
            background: '#e5e7eb',
            color: '#1f2937',
            padding: '12px 20px',
            borderRadius: '6px',
            border: 'none',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontWeight: '600'
          }}
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}
