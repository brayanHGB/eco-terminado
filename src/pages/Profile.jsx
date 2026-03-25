import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getUserActivities } from '../firebase/activities';
import { getPendingInvitations, acceptFriendInvitation, rejectFriendInvitation } from '../firebase/friends';
import '../styles/Profile.css';

export default function ProfileMobile() {
  const { user, userEmail, userName } = useAuth();
  const [fullName, setFullName] = useState('');
  const [activities, setActivities] = useState([]);
  const [pendingInvitations, setPendingInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [acceptingInvite, setAcceptingInvite] = useState(null);
  const [rejectingInvite, setRejectingInvite] = useState(null);

  // Cargar actividades e invitaciones del usuario
  useEffect(() => {
    const loadData = async () => {
      try {
        console.log('Profile: Cargando datos. user:', user?.uid, 'userName:', userName);
        
        if (user) {
          setFullName(userName || userEmail || 'Usuario');
          console.log('Profile: Buscando actividades para userId:', user.uid);
          
          const userActs = await getUserActivities(user.uid);
          console.log('Profile: Actividades encontradas:', userActs?.length || 0);
          setActivities(userActs || []);

          // Cargar invitaciones pendientes
          try {
            const invites = await getPendingInvitations();
            console.log('Profile: Invitaciones pendientes:', invites?.length || 0);
            setPendingInvitations(invites || []);
          } catch (error) {
            console.error('Profile: Error al cargar invitaciones:', error);
            setPendingInvitations([]);
          }
        } else {
          console.log('Profile: Usuario no disponible aún');
        }
      } catch (error) {
        console.error('Profile: Error al cargar actividades:', error);
        setActivities([]);
      } finally {
        setLoading(false);
      }
    };
    
    if (user) {
      loadData();
    }
  }, [user, userName, userEmail]);

  // Calcular estadísticas en tiempo real
  const calculateStats = () => {
    if (activities.length === 0) {
      return {
        totalDays: 0,
        totalActivities: 0,
        totalCO2Reduced: 0,
        totalAchievements: 0
      };
    }

    const totalActivities = activities.length;
    const totalCO2Reduced = activities.reduce((sum, act) => sum + (act.co2 || 0), 0);
    
    // Calcular días únicos
    const uniqueDays = new Set(
      activities.map(act => {
        const date = act.createdAt?.toDate ? act.createdAt.toDate() : new Date(act.datetime);
        return date.toDateString();
      })
    );
    const totalDays = uniqueDays.size;
    
    // Logros basados en actividades
    const totalAchievements = Math.min(Math.floor(totalActivities / 10), 8);

    return {
      totalDays,
      totalActivities,
      totalCO2Reduced: totalCO2Reduced.toFixed(2),
      totalAchievements
    };
  };

  const userStats = calculateStats();

  // Generar logros dinámicos
  const generateAchievements = () => {
    const { totalActivities: total, totalCO2Reduced: co2 } = userStats;
    const baseAchievements = [
      { id: 1, icon: '⭐', name: 'Primera Actividad', unlocked: total >= 1 },
      { id: 2, icon: '🚴', name: 'Ciclista', unlocked: activities.some(a => a.type === 'Bicicleta') },
      { id: 3, icon: '♻️', name: 'Reciclador Pro', unlocked: total >= 10 },
      { id: 4, icon: '💧', name: 'Ahorrador de Agua', unlocked: co2 >= 5 },
      { id: 5, icon: '🌱', name: 'Eco Warrior', unlocked: total >= 25 },
      { id: 6, icon: '🏆', name: 'Campeón Verde', unlocked: total >= 50 },
      { id: 7, icon: '⚡', name: 'Energía Limpia', unlocked: activities.some(a => a.category === 'energy') },
      { id: 8, icon: '🌍', name: 'Guardián del Planeta', unlocked: co2 >= 50 },
      { id: 9, icon: '🔐', name: 'Desbloqueado 9', unlocked: false },
      { id: 10, icon: '🔐', name: 'Desbloqueado 10', unlocked: false },
      { id: 11, icon: '🔐', name: 'Desbloqueado 11', unlocked: false },
      { id: 12, icon: '🔐', name: 'Desbloqueado 12', unlocked: false }
    ];
    return baseAchievements;
  };

  const achievements = generateAchievements();

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      if (user) {
        const { updateProfile } = await import('firebase/auth');
        await updateProfile(user, { displayName: fullName });
        alert('✅ Perfil actualizado exitosamente');
      }
    } catch (error) {
      alert(`❌ Error al guardar: ${error.message}`);
    }
  };

  const handleAcceptInvite = async (invitationId, fromUserId) => {
    try {
      setAcceptingInvite(invitationId);
      console.log('Aceptando invitación:', invitationId, 'de usuario:', fromUserId);
      
      await acceptFriendInvitation(invitationId, fromUserId);
      
      // Remover de la lista
      setPendingInvitations(prev => prev.filter(inv => inv.id !== invitationId));
      console.log('✓ Invitación aceptada exitosamente');
    } catch (error) {
      console.error('Error al aceptar invitación:', error);
      alert(`Error: ${error.message}`);
    } finally {
      setAcceptingInvite(null);
    }
  };

  const handleRejectInvite = async (invitationId) => {
    try {
      setRejectingInvite(invitationId);
      console.log('Rechazando invitación:', invitationId);
      
      await rejectFriendInvitation(invitationId);
      
      // Remover de la lista
      setPendingInvitations(prev => prev.filter(inv => inv.id !== invitationId));
      console.log('✓ Invitación rechazada');
    } catch (error) {
      console.error('Error al rechazar invitación:', error);
      alert(`Error: ${error.message}`);
    } finally {
      setRejectingInvite(null);
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm('¿Estás seguro de que quieres eliminar tu cuenta? Esta acción no se puede deshacer.')) {
      try {
        if (user) {
          const { deleteUser } = await import('firebase/auth');
          await deleteUser(user);
          alert('Cuenta eliminada');
        }
      } catch (error) {
        alert(`Error: ${error.message}`);
      }
    }
  };

  const getInitial = (name) => {
    return name.charAt(0).toUpperCase();
  };

  return (
    <>
      {loading ? (
        <div style={{ padding: '20px', textAlign: 'center', marginTop: '50px' }}>
          <h2>Cargando perfil...</h2>
        </div>
      ) : (
      <div className="profile-app">

        {/* Mobile Content */}
        <div className="mobile-content">

          {/* Main Content */}
          <main className="profile-main">
            {/* Profile Header */}
            <div className="profile-header">
              <div className="profile-avatar">
                <span>{getInitial(fullName)}</span>
              </div>
              <div className="profile-info">
                <h1>{fullName || 'Mi Perfil'}</h1>
                <p>{userEmail || 'No autenticado'}</p>
                <p className="member-since">Miembro desde {user?.metadata?.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString('es-ES', { year: 'numeric', month: 'long' }) : 'Enero 2025'}</p>
              </div>
            </div>

            {/* Stats */}
            <div className="profile-stats">
              <div className="stat-item">
                <div className="stat-number">{userStats.totalDays}</div>
                <div className="stat-label">Días Activo</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">{userStats.totalActivities}</div>
                <div className="stat-label">Actividades</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">{userStats.totalCO2Reduced} kg</div>
                <div className="stat-label">CO₂ Registrado</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">{userStats.totalAchievements}</div>
                <div className="stat-label">Logros</div>
              </div>
            </div>

            {/* Friend Requests Section */}
            {pendingInvitations.length > 0 && (
              <div className="friend-requests-section">
                <h2>Solicitudes de Amistad ({pendingInvitations.length})</h2>
                <div className="friend-requests-list">
                  {pendingInvitations.map(invite => (
                    <div key={invite.id} className="friend-request-card">
                      <div className="friend-request-header">
                        <div className="friend-avatar">
                          {invite.fromName?.charAt(0).toUpperCase() || '?'}
                        </div>
                        <div className="friend-details">
                          <div className="friend-name">{invite.fromName || invite.fromEmail}</div>
                          <div className="friend-email">{invite.fromEmail}</div>
                        </div>
                      </div>
                      <div className="friend-request-actions">
                        <button 
                          className="btn-accept"
                          onClick={() => handleAcceptInvite(invite.id, invite.from)}
                          disabled={acceptingInvite === invite.id}
                        >
                          {acceptingInvite === invite.id ? '⏳' : '✓'}
                        </button>
                        <button 
                          className="btn-reject"
                          onClick={() => handleRejectInvite(invite.id)}
                          disabled={rejectingInvite === invite.id}
                        >
                          {rejectingInvite === invite.id ? '⏳' : '✕'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Achievements */}
            <div className="achievements-section">
              <h2>Tus Logros</h2>
              <div className="achievements-grid">
                {achievements.map(achievement => (
                  <div 
                    key={achievement.id} 
                    className={`achievement-badge ${!achievement.unlocked ? 'locked' : ''}`}
                  >
                    <div className="achievement-icon">{achievement.icon}</div>
                    <div className="achievement-name">{achievement.name}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Settings */}
            <div className="settings-section">
              <h2>Configuración</h2>
              <div className="settings-form">
                <div className="form-group">
                  <label className="form-label">Nombre Completo</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input 
                    type="email" 
                    className="form-input" 
                    value={userEmail || ''}
                    disabled
                  />
                </div>

                <div className="form-group">
                  <label className="checkbox-label">
                    <input 
                      type="checkbox" 
                      checked={emailNotifications}
                      onChange={(e) => setEmailNotifications(e.target.checked)}
                    />
                    Recibir notificaciones por email
                  </label>
                </div>

                <button 
                  onClick={handleSaveSettings} 
                  className="btn btn-primary"
                >
                  Guardar Cambios
                </button>
              </div>
            </div>

            {/* Delete Account */}
            <div className="danger-section">
              <h2>Zona de Peligro</h2>
              <button 
                onClick={handleDeleteAccount} 
                className="btn btn-danger"
              >
                Eliminar Cuenta
              </button>
            </div>
          </main>
        </div>
      </div>
      )}
    </>
  );
}