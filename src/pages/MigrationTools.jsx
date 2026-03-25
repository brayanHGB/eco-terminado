import React, { useState } from 'react';
import { runAllMigrations, migrateActivitiesData, migrateFriendsData } from '../firebase/migration';
import '../styles/Dashboard.css';

export default function MigrationTools() {
  const [migrationStatus, setMigrationStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);

  const handleMigrateActivities = async () => {
    setLoading(true);
    setMigrationStatus('Migrando actividades...');
    try {
      const result = await migrateActivitiesData();
      setResults(result);
      setMigrationStatus(`✓ Migración de actividades completada: ${result.migratedCount} documentos trasladados`);
    } catch (error) {
      setMigrationStatus(`✗ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleMigrateFriends = async () => {
    setLoading(true);
    setMigrationStatus('Migrando amistades...');
    try {
      const result = await migrateFriendsData();
      setResults(result);
      setMigrationStatus(`✓ Migración de amistades completada: ${result.friendsMigratedCount} amistades trasladadas`);
    } catch (error) {
      setMigrationStatus(`✗ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleMigrateAll = async () => {
    setLoading(true);
    setMigrationStatus('Ejecutando migraciones completas...');
    try {
      const result = await runAllMigrations();
      setResults(result);
      if (result.success) {
        setMigrationStatus('✓ Todas las migraciones completadas exitosamente');
      } else {
        setMigrationStatus(`✗ Error en las migraciones: ${result.error}`);
      }
    } catch (error) {
      setMigrationStatus(`✗ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>🔧 Herramientas de Migración</h1>
        <p>Migra datos de la estructura antigua a la nueva estructura de Firebase</p>
      </div>

      <div className="dashboard-content">
        <div className="section">
          <h2>Migración de Datos</h2>
          
          <div className="button-group">
            <button 
              onClick={handleMigrateActivities}
              disabled={loading}
              className="btn btn-primary"
            >
              {loading ? '⏳ Procesando...' : '📊 Migrar Actividades'}
            </button>
            
            <button 
              onClick={handleMigrateFriends}
              disabled={loading}
              className="btn btn-secondary"
            >
              {loading ? '⏳ Procesando...' : '👥 Migrar Amistades'}
            </button>
            
            <button 
              onClick={handleMigrateAll}
              disabled={loading}
              className="btn btn-success"
            >
              {loading ? '⏳ Procesando...' : '⚡ Migrar Todo'}
            </button>
          </div>

          {migrationStatus && (
            <div className="status-message">
              <p>{migrationStatus}</p>
            </div>
          )}

          {results && (
            <div className="results-container">
              <h3>📋 Resultados de la Migración</h3>
              <pre>{JSON.stringify(results, null, 2)}</pre>
            </div>
          )}
        </div>

        <div className="section info-section">
          <h3>ℹ️ Información Importante</h3>
          <ul>
            <li><strong>Actividades:</strong> Se trasladarán de la colección <code>activities</code> a <code>users/[uid]/activities</code></li>
            <li><strong>Amistades:</strong> Se trasladarán de <code>friendships</code> a <code>users/[uid]/friends</code></li>
            <li><strong>Invitaciones:</strong> Se procesarán desde la colección antigua <code>invitations</code></li>
            <li><strong>Seguridad:</strong> Los datos antiguos NO se eliminarán, solo se copiarán</li>
            <li><strong>Tiempo:</strong> Dependiendo de la cantidad de datos, puede tardar varios minutos</li>
          </ul>
        </div>
      </div>

      <style>{`
        .button-group {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          margin: 20px 0;
        }

        .btn {
          padding: 12px 20px;
          border: none;
          border-radius: 8px;
          font-size: 1rem;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-primary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }

        .btn-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 16px rgba(102, 126, 234, 0.4);
        }

        .btn-secondary {
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          color: white;
        }

        .btn-secondary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 16px rgba(245, 87, 108, 0.4);
        }

        .btn-success {
          background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
          color: white;
        }

        .btn-success:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 16px rgba(79, 172, 254, 0.4);
        }

        .status-message {
          background: #f0f4ff;
          border-left: 4px solid #667eea;
          padding: 15px;
          margin: 15px 0;
          border-radius: 4px;
          font-weight: 500;
          color: #333;
        }

        .results-container {
          background: #f9f9f9;
          border: 1px solid #ddd;
          border-radius: 8px;
          padding: 15px;
          margin-top: 20px;
          overflow-x: auto;
        }

        .results-container h3 {
          margin-top: 0;
          color: #667eea;
        }

        .results-container pre {
          background: #f5f5f5;
          padding: 10px;
          border-radius: 4px;
          overflow-x: auto;
          font-size: 0.85rem;
          max-height: 400px;
          overflow-y: auto;
        }

        .info-section {
          background: #f0f8ff;
          border-left: 4px solid #4facfe;
        }

        .info-section ul {
          margin: 10px 0;
          padding-left: 20px;
        }

        .info-section li {
          margin: 8px 0;
          line-height: 1.6;
        }

        .info-section code {
          background: #fff3cd;
          padding: 2px 6px;
          border-radius: 3px;
          font-size: 0.9rem;
          color: #666;
        }
      `}</style>
    </div>
  );
}
