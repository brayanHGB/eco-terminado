import { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../contexts/AuthContext';
import { getCurrentUser } from '../firebase/auth';
import { getUserActivities } from '../firebase/activities';

export default function DiagnosticDB() {
  const { user, userEmail, userName } = useAuth();
  const [diagnosis, setDiagnosis] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const runDiagnostics = async () => {
      const result = {
        timestamp: new Date().toLocaleTimeString(),
        authStatus: '',
        currentUser: null,
        userActivities: [],
        allActivities: [],
        errors: []
      };

      try {
        // Verificar estado de autenticación
        const authUser = getCurrentUser();
        result.currentUser = authUser ? {
          uid: authUser.uid,
          email: authUser.email,
          displayName: authUser.displayName
        } : null;

        result.authStatus = authUser ? 'Autenticado' : 'No autenticado';

        // Verificar si hay actividades del usuario
        if (authUser) {
          try {
            const userActs = await getUserActivities(authUser.uid);
            result.userActivities = userActs;
          } catch (err) {
            result.errors.push(`Error obteniendo actividades: ${err.message}`);
          }

          // Verificar todas las actividades en la BD
          try {
            const allSnap = await getDocs(collection(db, 'activities'));
            result.allActivities = [];
            allSnap.forEach(doc => {
              result.allActivities.push({
                id: doc.id,
                ...doc.data()
              });
            });
          } catch (err) {
            result.errors.push(`Error obteniendo todas las actividades: ${err.message}`);
          }

          // Verificar invitaciones
          try {
            const invSnap = await getDocs(collection(db, 'invitations'));
            result.invitations = invSnap.size;
          } catch (err) {
            result.errors.push(`Error en invitaciones: ${err.message}`);
          }

          // Verificar amistades
          try {
            const friendSnap = await getDocs(collection(db, 'friendships'));
            result.friendships = friendSnap.size;
          } catch (err) {
            result.errors.push(`Error en amistades: ${err.message}`);
          }
        }

        setDiagnosis(result);
      } catch (error) {
        result.errors.push(`Error general: ${error.message}`);
        setDiagnosis(result);
      } finally {
        setLoading(false);
      }
    };

    runDiagnostics();
  }, [user]);

  if (loading) {
    return <div style={{ padding: '20px' }}>Ejecutando diagnóstico...</div>;
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace', fontSize: '12px' }}>
      <h2>Diagnóstico de Base de Datos</h2>
      
      <div style={{ marginBottom: '20px', padding: '10px', background: '#f0f0f0', borderRadius: '4px' }}>
        <strong>Estado de Autenticación:</strong>
        <pre>{JSON.stringify({
          status: diagnosis.authStatus,
          currentUser: diagnosis.currentUser
        }, null, 2)}</pre>
      </div>

      <div style={{ marginBottom: '20px', padding: '10px', background: '#e8f5e9', borderRadius: '4px' }}>
        <strong>Actividades del Usuario:</strong>
        <p>Total: {diagnosis.userActivities?.length || 0}</p>
        <pre>{JSON.stringify(diagnosis.userActivities, null, 2)}</pre>
      </div>

      <div style={{ marginBottom: '20px', padding: '10px', background: '#fff3e0', borderRadius: '4px' }}>
        <strong>Todas las Actividades en BD:</strong>
        <p>Total en la base de datos: {diagnosis.allActivities?.length || 0}</p>
        <pre>{JSON.stringify(diagnosis.allActivities, null, 2)}</pre>
      </div>

      <div style={{ marginBottom: '20px', padding: '10px', background: '#f3e5f5', borderRadius: '4px' }}>
        <strong>Otros Datos:</strong>
        <p>Invitaciones: {diagnosis.invitations || 0}</p>
        <p>Amistades: {diagnosis.friendships || 0}</p>
      </div>

      {diagnosis.errors && diagnosis.errors.length > 0 && (
        <div style={{ padding: '10px', background: '#ffebee', borderRadius: '4px', borderLeft: '4px solid #f44336' }}>
          <strong>Errores Encontrados:</strong>
          {diagnosis.errors.map((err, i) => (
            <div key={i}>• {err}</div>
          ))}
        </div>
      )}
    </div>
  );
}
