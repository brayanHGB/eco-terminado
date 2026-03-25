import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getUserActivities } from '../firebase/activities';
import { sendFriendInvitation, getFriendsWithCO2, getPendingInvitations, acceptFriendInvitation, rejectFriendInvitation } from '../firebase/friends';
import '../styles/Ranking.css';

export default function RankingMobile() {
  const { user, userName, userEmail } = useAuth();
  const [friendEmail, setFriendEmail] = useState('');
  const [friends, setFriends] = useState([]);
  const [pendingInvites, setPendingInvites] = useState([]);
  const [userCO2, setUserCO2] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Cargar datos del usuario y sus amigos
  useEffect(() => {
    const loadData = async () => {
      try {
        if (user) {
          console.log('Ranking: Cargando datos para usuario:', user.uid);
          
          // Obtener CO2 del usuario actual
          const userActivities = await getUserActivities(user.uid);
          const totalCO2 = userActivities.reduce((sum, act) => sum + (act.co2 || 0), 0);
          setUserCO2(parseFloat(totalCO2.toFixed(2)));
          console.log('Ranking: CO2 usuario:', totalCO2);

          // Obtener amigos con CO2
          const friendsData = await getFriendsWithCO2();
          setFriends(friendsData);
          console.log('Ranking: Amigos cargados:', friendsData.length);

          // Obtener invitaciones pendientes
          const invites = await getPendingInvitations();
          setPendingInvites(invites);
          console.log('Ranking: Invitaciones pendientes:', invites.length);
        } else {
          console.log('Ranking: Usuario no disponible aún');
        }
      } catch (err) {
        console.error('Ranking: Error al cargar datos:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    if (user) {
      loadData();
    }
  }, [user]);

  // Manejar envío de invitación
  const handleInviteSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await sendFriendInvitation(friendEmail);
      setSuccessMessage(`Invitación enviada a ${friendEmail}`);
      setFriendEmail('');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  // Aceptar invitación
  const handleAcceptInvite = async (invitationId, fromUserId) => {
    try {
      await acceptFriendInvitation(invitationId, fromUserId);
      setPendingInvites(pendingInvites.filter(inv => inv.id !== invitationId));
      const friendsData = await getFriendsWithCO2();
      setFriends(friendsData);
      setSuccessMessage('Amistad aceptada');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  // Rechazar invitación
  const handleRejectInvite = async (invitationId) => {
    try {
      await rejectFriendInvitation(invitationId);
      setPendingInvites(pendingInvites.filter(inv => inv.id !== invitationId));
    } catch (err) {
      setError(err.message);
    }
  };

  // Crear ranking con el usuario actual incluido
  const getRankingData = () => {
    const ranking = [
      {
        rank: 1,
        name: userName || userEmail || 'Mi Perfil',
        co2: userCO2,
        isYou: true
      },
      ...friends.map((friend, index) => ({
        rank: index + 2,
        name: friend.name,
        co2: friend.co2,
        isYou: false
      }))
    ];
    
    // Ordenar por CO2 y reasignar rangos
    return ranking.sort((a, b) => b.co2 - a.co2).map((item, index) => ({
      ...item,
      rank: index + 1
    }));
  };

  const ranking = getRankingData();
  const userRank = ranking.find(r => r.isYou) || ranking[0];

  if (loading) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', marginTop: '50px' }}>
        <h2>Cargando ranking...</h2>
      </div>
    );
  }

  return (
    <>
      <div className="ranking-app">
        <div className="mobile-content">
          <main className="ranking-main">
            <div className="page-header">
              <h1>Ranking de Amigos</h1>
              <p>Compite con tus amigos por el menor CO2</p>
            </div>

            {/* Mensajes */}
            {error && <div style={{ background: '#fee', padding: '10px', borderRadius: '4px', marginBottom: '10px', color: '#c33' }}>{error}</div>}
            {successMessage && <div style={{ background: '#efe', padding: '10px', borderRadius: '4px', marginBottom: '10px', color: '#3c3' }}>{successMessage}</div>}

            {/* Tu Posición */}
            <div className="your-position">
              <div className="position-card">
                <div className="position-badge">#{userRank.rank}</div>
                <div className="position-info">
                  <p className="position-label">Tu Posición</p>
                  <p className="position-name">{userRank.name}</p>
                  <p className="position-co2">{userRank.co2} kg CO2 reducidos</p>
                </div>
              </div>
            </div>

            {/* Tabla de Líderes */}
            <div className="leaderboard-card">
              <h2>Ranking</h2>
              <div className="leaderboard-list">
                {ranking.length === 1 ? (
                  <div className="empty-state">
                    <p>Aún no tienes amigos en la competencia</p>
                    <p className="invite-note">Invita a tus amigos para empezar a competir</p>
                  </div>
                ) : (
                  ranking.map((user) => (
                    <div key={user.rank} className={`leaderboard-item ${user.isYou ? 'is-you' : ''}`}>
                      <div className={`rank-number ${user.rank <= 3 ? 'top-three' : ''}`}>
                        {user.rank <= 3 
                          ? (user.rank === 1 ? '🥇' : user.rank === 2 ? '🥈' : '🥉')
                          : `#${user.rank}`
                        }
                      </div>
                      <div className="user-info">
                        <span className="user-name">{user.name}</span>
                      </div>
                      <div className="co2-value">{user.co2} kg</div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Invitaciones Pendientes */}
            {pendingInvites.length > 0 && (
              <div className="invitations-section">
                <h2>Invitaciones Pendientes</h2>
                {pendingInvites.map(invite => (
                  <div key={invite.id} className="invitation-card">
                    <div className="invitation-info">
                      <p className="invitation-from">{invite.fromName} ({invite.fromEmail})</p>
                      <p className="invitation-text">quiere ser tu amigo</p>
                    </div>
                    <div className="invitation-actions">
                      <button 
                        onClick={() => handleAcceptInvite(invite.id, invite.from)}
                        className="btn btn-small btn-primary"
                      >
                        Aceptar
                      </button>
                      <button 
                        onClick={() => handleRejectInvite(invite.id)}
                        className="btn btn-small btn-secondary"
                      >
                        Rechazar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Invitar Amigo */}
            <div className="add-friend-section">
              <div className="add-friend-card">
                <h2>Invitar Amigos</h2>
                <p>Comparte EcoTracker con tus amigos y compitan juntos</p>
                <form onSubmit={handleInviteSubmit}>
                  <div className="form-group">
                    <label className="form-label">Email del Amigo</label>
                    <input 
                      type="email" 
                      className="form-input" 
                      placeholder="amigo@ejemplo.com"
                      value={friendEmail}
                      onChange={(e) => setFriendEmail(e.target.value)}
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary">
                    Enviar Invitación
                  </button>
                </form>
              </div>
            </div>
          </main>
        </div>
      </div>
    </>
  );
}