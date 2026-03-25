import { useState } from 'react';
import '../styles/Ranking.css';

export default function RankingPage() {
  const [friendEmail, setFriendEmail] = useState('');

  const handleInviteSubmit = (e) => {
    e.preventDefault();
    alert(`Invitación enviada a ${friendEmail}`);
    setFriendEmail('');
  };

  // Datos de ejemplo para tu posición
  const yourPosition = {
    rank: 5,
    name: 'Tu Nombre',
    co2Reduced: 45.8
  };

  // Desafíos semanales de ejemplo
  const challenges = [
    {
      id: 1,
      icon: '🚴',
      title: 'Ciclo Semanal',
      description: 'Usa la bicicleta 5 días esta semana',
      progress: 60
    },
    {
      id: 2,
      icon: '♻️',
      title: 'Maestro del Reciclaje',
      description: 'Recicla 10 items diferentes',
      progress: 30
    },
    {
      id: 3,
      icon: '💧',
      title: 'Ahorro de Agua',
      description: 'Reduce tu consumo de agua un 20%',
      progress: 75
    }
  ];

  return (
    <>
      <div className="ranking-app">
        {/* Page Header */}
        <div className="page-header">
          <h1>🏆 Ranking EcoTracker</h1>
          <p>Compite con tus amigos y salva el planeta</p>
        </div>

        <div className="ranking-main">
          {/* Main Content */}
          <div className="main-content">
            {/* Your Position */}
            <div className="your-position">
              <div className="position-card">
                <div className="position-badge">#{yourPosition.rank}</div>
                <div className="position-info">
                  <p className="position-label">Tu Posición</p>
                  <h3 className="position-name">{yourPosition.name}</h3>
                  <p className="position-co2">{yourPosition.co2Reduced} kg CO₂ reducidos</p>
                </div>
              </div>
            </div>

            {/* Leaderboard */}
            <div className="leaderboard-card">
              <h2>🥇 Tabla de Líderes</h2>
              <div className="leaderboard-list">
                {[
                  { rank: 1, name: 'Ana García', co2: 89.5, avatar: '👩‍💼' },
                  { rank: 2, name: 'Carlos Ruiz', co2: 76.2, avatar: '👨‍🔬' },
                  { rank: 3, name: 'Sofia López', co2: 68.8, avatar: '👩‍🎨' },
                  { rank: 4, name: 'Miguel Torres', co2: 52.1, avatar: '👨‍💻' },
                  { rank: 5, name: yourPosition.name, co2: yourPosition.co2Reduced, avatar: '🫵', isYou: true },
                  { rank: 6, name: 'Laura Martín', co2: 41.3, avatar: '👩‍🚀' },
                  { rank: 7, name: 'Diego Silva', co2: 38.7, avatar: '👨‍🎓' },
                  { rank: 8, name: 'Carmen Vega', co2: 35.2, avatar: '👩‍⚕️' }
                ].map((user) => (
                  <div key={user.rank} className={`leaderboard-item ${user.isYou ? 'is-you' : ''}`}>
                    <div className={`rank-number ${user.rank <= 3 ? 'top-three' : ''}`}>
                      {user.rank <= 3 ? (user.rank === 1 ? '🥇' : user.rank === 2 ? '🥈' : '🥉') : user.rank}
                    </div>
                    <div className="user-info">
                      <span className="user-avatar">{user.avatar}</span>
                      <span className="user-name">{user.name}</span>
                    </div>
                    <div className="co2-value">{user.co2} kg</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar Content */}
          <div className="sidebar-content">
            {/* Weekly Challenges */}
            <div className="challenges-card">
              <h2>🎯 Desafíos Semanales</h2>
              <div className="challenges-grid">
                {challenges.map((challenge) => (
                  <div key={challenge.id} className="challenge-card">
                    <div className="challenge-header">
                      <span className="challenge-icon">{challenge.icon}</span>
                      <div className="challenge-info">
                        <h3 className="challenge-title">{challenge.title}</h3>
                        <p className="challenge-description">{challenge.description}</p>
                      </div>
                    </div>
                    <div className="challenge-progress">
                      <div className="progress-bar">
                        <div 
                          className="progress-fill" 
                          style={{ width: `${challenge.progress}%` }}
                        ></div>
                      </div>
                      <span className="progress-text">{challenge.progress}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Add Friend */}
            <div className="add-friend-section">
              <div className="add-friend-card">
                <h2>👥 Invitar Amigos</h2>
                <p>Comparte EcoTracker con tus amigos y compitan juntos</p>
                <form onSubmit={handleInviteSubmit}>
                  <div className="form-group">
                    <label className="form-label">Email del Amigo</label>
                    <input 
                      type="email" 
                      className="form-input" 
                      placeholder="tu-amigo@ejemplo.com"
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
          </div>
        </div>
      </div>
    </>
  );
}
