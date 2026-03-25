import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getUserActivities } from '../firebase/activities';
import '../styles/Dashboard.css';

export default function DashboardPage() {
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalCO2: 0,
    mealsCO2: 0,
    transportCO2: 0,
    energyCO2: 0,
    totalActivities: 0
  });
  
  const { user, userName } = useAuth();
  const navigate = useNavigate();

  // Cargar actividades del usuario
  useEffect(() => {
    console.log('🔄 Dashboard useEffect ejecutado');
    console.log('👤 Usuario actual:', user);
    console.log('📝 Nombre de usuario:', userName);
    loadUserActivities();
  }, [user]);

  const loadUserActivities = async () => {
    try {
      setLoading(true);
      console.log('Cargando actividades del usuario...');
      const userActivities = await getUserActivities();
      console.log('✅ Actividades cargadas:', userActivities);
      console.log('📈 Total de actividades:', userActivities.length);
      setActivities(userActivities);
      calculateStats(userActivities);
    } catch (error) {
      console.error('❌ Error loading activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (userActivities) => {
    console.log('🧮 Calculando estadísticas para', userActivities.length, 'actividades');
    
    // Filtrar actividades de los últimos 7 días
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    console.log('📅 Fecha límite (7 días atrás):', sevenDaysAgo.toISOString());
    
    const recentActivities = userActivities.filter(activity => {
      const activityDate = new Date(activity.datetime || activity.date);
      const isRecent = activityDate >= sevenDaysAgo;
      if (!isRecent) {
        console.log('⏰ Actividad antigua filtrada:', activity.type, activityDate.toISOString());
      }
      return isRecent;
    });

    console.log('✅ Actividades recientes (últimos 7 días):', recentActivities.length);

    // Calcular estadísticas por categoría
    const mealsCO2 = recentActivities
      .filter(activity => activity.category === 'meals')
      .reduce((sum, activity) => sum + (activity.co2 || 0), 0);
    
    const transportCO2 = recentActivities
      .filter(activity => activity.category === 'transport')
      .reduce((sum, activity) => sum + (activity.co2 || 0), 0);
    
    const energyCO2 = recentActivities
      .filter(activity => activity.category === 'energy')
      .reduce((sum, activity) => sum + (activity.co2 || 0), 0);

    const totalCO2 = mealsCO2 + transportCO2 + energyCO2;

    const newStats = {
      totalCO2: totalCO2,
      mealsCO2: mealsCO2,
      transportCO2: transportCO2,
      energyCO2: energyCO2,
      totalActivities: recentActivities.length
    };

    console.log('Estadísticas calculadas:', newStats);

    setStats(newStats);
  };

  return (
    <>
      <div>
        <main className="dashboard-main">
          {/* Welcome Section */}
          <div className="welcome-section" data-aos="fade-down" data-aos-duration="1000">
            <div className="container">
              <div className="welcome-content" data-aos="fade-right" data-aos-delay="200">
                <h1 className="welcome-title" data-aos="fade-up" data-aos-delay="400">
                  Bienvenido, <span>{userName || 'Usuario'}</span>
                </h1>
                <p className="welcome-subtitle" data-aos="fade-up" data-aos-delay="600">
                  Aquí está tu resumen semanal de huella de carbono
                </p>
              </div>
              <div className="welcome-actions" data-aos="fade-left" data-aos-delay="800">
                <button 
                  onClick={() => navigate('/actividades')} 
                  className="btn-primary" 
                  data-aos="bounce" 
                  data-aos-delay="1000"
                >
                  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  Registrar Actividad
                </button>
                <button 
                  onClick={loadUserActivities} 
                  className="btn-secondary" 
                  disabled={loading}
                  data-aos="bounce" 
                  data-aos-delay="1200"
                  style={{
                    marginLeft: '10px',
                    backgroundColor: loading ? '#e5e7eb' : '#f3f4f6',
                    color: loading ? '#9ca3af' : '#374151',
                    border: '2px solid #d1d5db',
                    padding: '12px 20px',
                    borderRadius: '12px',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  {loading ? 'Actualizando...' : 'Actualizar Datos'}
                </button>
              </div>
            </div>
          </div>

          <div className="container">
            {/* Loading State */}
            {loading && (
              <div style={{textAlign: 'center', margin: '40px 0'}} data-aos="pulse">
                <p>⏳ Cargando tus datos...</p>
              </div>
            )}

            {/* Stats Cards */}
            {!loading && (
              <div className="stats-grid" data-aos="fade-up" data-aos-delay="1200">
                <div className="stat-card" data-aos="zoom-in" data-aos-delay="1400">
                  <div className="stat-icon-wrapper" style={{ backgroundColor: '#d1fae5' }} data-aos="bounce" data-aos-delay="1600">
                    <span className="stat-icon">🌍</span>
                  </div>
                  <div className="stat-content">
                    <p className="stat-label" data-aos="fade-up" data-aos-delay="1700">CO₂ Total (7 días)</p>
                    <p className="stat-value" data-aos="fade-up" data-aos-delay="1800">{stats.totalCO2.toFixed(2)} kg</p>
                  </div>
                </div>

                <div className="stat-card" data-aos="zoom-in" data-aos-delay="1500">
                  <div className="stat-icon-wrapper" style={{ backgroundColor: '#fef3c7' }} data-aos="bounce" data-aos-delay="1700">
                    <span className="stat-icon">🍽️</span>
                  </div>
                  <div className="stat-content">
                    <p className="stat-label">Comidas</p>
                    <p className="stat-value">{stats.mealsCO2.toFixed(2)} kg</p>
                  </div>
                </div>

                <div className="stat-card" data-aos="zoom-in" data-aos-delay="1600">
                  <div className="stat-icon-wrapper" style={{ backgroundColor: '#dbeafe' }} data-aos="bounce" data-aos-delay="1800">
                    <span className="stat-icon">🚗</span>
                  </div>
                  <div className="stat-content">
                    <p className="stat-label">Transporte</p>
                    <p className="stat-value">{stats.transportCO2.toFixed(2)} kg</p>
                  </div>
                </div>

                <div className="stat-card" data-aos="zoom-in" data-aos-delay="1700">
                  <div className="stat-icon-wrapper" style={{ backgroundColor: '#fce7f3' }} data-aos="bounce" data-aos-delay="1900">
                    <span className="stat-icon">⚡</span>
                  </div>
                  <div className="stat-content">
                    <p className="stat-label">Energía</p>
                    <p className="stat-value">{stats.energyCO2.toFixed(2)} kg</p>
                  </div>
                </div>
              </div>
            )}

            {/* Summary Card */}
            {!loading && stats.totalActivities > 0 && (
              <div className="summary-card" data-aos="fade-up" data-aos-delay="2000" style={{
                margin: '30px 0',
                padding: '20px',
                backgroundColor: '#f0fdf4',
                borderRadius: '12px',
                border: '2px solid #bbf7d0',
                textAlign: 'center'
              }}>
                <h3 style={{color: '#065f46', marginBottom: '10px'}}>Resumen de la Semana</h3>
                <p style={{color: '#047857', fontSize: '16px', marginBottom: '10px'}}>
                  Has registrado <strong>{stats.totalActivities} actividades</strong> en los últimos 7 días
                </p>
                <p style={{color: '#059669', fontSize: '14px'}}>
                  Tu promedio diario es de <strong>{(stats.totalCO2 / 7).toFixed(2)} kg CO₂</strong>
                </p>
              </div>
            )}

            {/* No Data Message */}
            {!loading && stats.totalActivities === 0 && (
              <div className="no-data-card" data-aos="fade-up" data-aos-delay="1400" style={{
                margin: '30px 0',
                padding: '40px',
                backgroundColor: '#f9fafb',
                borderRadius: '12px',
                border: '2px dashed #d1d5db',
                textAlign: 'center'
              }}>
                <span style={{fontSize: '48px', display: 'block', marginBottom: '20px'}}>📝</span>
                <h3 style={{color: '#374151', marginBottom: '10px'}}>¡Comienza a registrar tus actividades!</h3>
                <p style={{color: '#6b7280', marginBottom: '20px'}}>
                  No tienes actividades registradas en los últimos 7 días. 
                  Empieza a rastrear tu huella de carbono para ver estadísticas aquí.
                </p>
                <button 
                  onClick={() => navigate('/actividades')}
                  style={{
                    backgroundColor: '#059669',
                    color: 'white',
                    padding: '12px 24px',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: 'bold'
                  }}
                >
                  Registrar Primera Actividad
                </button>
              </div>
            )}

            {/* Recent Activities */}
            {!loading && activities.length > 0 && (
              <div className="recent-activities" data-aos="fade-up" data-aos-delay="2200">
                <h3 style={{marginBottom: '20px', color: '#374151'}}> Actividades Recientes</h3>
                <div style={{
                  maxHeight: '300px',
                  overflowY: 'auto',
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  padding: '20px',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                }}>
                  {activities.slice(0, 10).map((activity, index) => (
                    <div 
                      key={activity.id} 
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px 0',
                        borderBottom: index < Math.min(activities.length, 10) - 1 ? '1px solid #e5e7eb' : 'none'
                      }}
                      data-aos="fade-right"
                      data-aos-delay={2300 + (index * 100)}
                    >
                      <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                        <span style={{fontSize: '20px'}}>
                          {activity.category === 'meals' ? '🍽️' : 
                           activity.category === 'transport' ? '🚗' : '⚡'}
                        </span>
                        <div>
                          <p style={{fontWeight: '600', color: '#374151', margin: 0}}>
                            {activity.type}
                          </p>
                          <p style={{fontSize: '14px', color: '#6b7280', margin: 0}}>
                            {new Date(activity.datetime || activity.date).toLocaleDateString('es-ES')}
                          </p>
                        </div>
                      </div>
                      <div style={{textAlign: 'right'}}>
                        <p style={{fontWeight: '600', color: '#059669', margin: 0}}>
                          {activity.co2?.toFixed(2)} kg CO₂
                        </p>
                        <p style={{fontSize: '14px', color: '#6b7280', margin: 0}}>
                          {activity.quantity} {activity.unit || (activity.category === 'transport' ? 'km' : 'porciones')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Charts Section */}
            {!loading && stats.totalActivities > 0 && (
              <div className="charts-grid" data-aos="fade-up" data-aos-delay="2400">
                <div className="chart-card" data-aos="fade-right" data-aos-delay="2600">
                  <div className="card-header">
                    <h3 className="card-title">Distribución por Categoría</h3>
                    <p className="card-description">Últimos 7 días</p>
                  </div>
                  <div className="chart-container" style={{padding: '16px 12px'}}>
                    <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', width: '100%'}}>
                      {/* Comidas */}
                      <div style={{
                        backgroundColor: '#fffbeb',
                        borderRadius: '10px',
                        padding: '14px 12px',
                        border: '2px solid #fcd34d',
                        width: '100%',
                        boxSizing: 'border-box'
                      }}>
                        <div style={{display: 'flex', flexDirection: 'column', gap: '8px', height: '100%'}}>
                          <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                            <span style={{fontSize: '24px', flexShrink: 0}}>🍽️</span>
                            <div style={{minWidth: 0}}>
                              <p style={{fontWeight: '700', fontSize: '14px', color: '#92400e', margin: 0}}>Comidas</p>
                            </div>
                          </div>
                          <div style={{textAlign: 'center'}}>
                            <p style={{fontWeight: '700', fontSize: '16px', color: '#b45309', margin: '4px 0'}}>
                              {stats.mealsCO2.toFixed(1)}kg
                            </p>
                            <p style={{fontSize: '12px', color: '#92400e', margin: '0'}}>
                              {stats.totalCO2 > 0 ? ((stats.mealsCO2 / stats.totalCO2) * 100).toFixed(0) : 0}%
                            </p>
                          </div>
                          <div style={{
                            width: '100%',
                            height: '5px',
                            backgroundColor: '#fef3c7',
                            borderRadius: '3px',
                            overflow: 'hidden',
                            boxSizing: 'border-box',
                            marginTop: '4px'
                          }}>
                            <div style={{
                              width: `${stats.totalCO2 > 0 ? (stats.mealsCO2 / stats.totalCO2) * 100 : 0}%`,
                              height: '100%',
                              backgroundColor: '#fbbf24',
                              borderRadius: '3px',
                              transition: 'width 0.5s ease'
                            }}></div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Transporte */}
                      <div style={{
                        backgroundColor: '#eff6ff',
                        borderRadius: '10px',
                        padding: '14px 12px',
                        border: '2px solid #93c5fd',
                        width: '100%',
                        boxSizing: 'border-box'
                      }}>
                        <div style={{display: 'flex', flexDirection: 'column', gap: '8px', height: '100%'}}>
                          <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                            <span style={{fontSize: '24px', flexShrink: 0}}>🚗</span>
                            <div style={{minWidth: 0}}>
                              <p style={{fontWeight: '700', fontSize: '14px', color: '#1e40af', margin: 0}}>Transporte</p>
                            </div>
                          </div>
                          <div style={{textAlign: 'center'}}>
                            <p style={{fontWeight: '700', fontSize: '16px', color: '#1e40af', margin: '4px 0'}}>
                              {stats.transportCO2.toFixed(1)}kg
                            </p>
                            <p style={{fontSize: '12px', color: '#1e3a8a', margin: '0'}}>
                              {stats.totalCO2 > 0 ? ((stats.transportCO2 / stats.totalCO2) * 100).toFixed(0) : 0}%
                            </p>
                          </div>
                          <div style={{
                            width: '100%',
                            height: '5px',
                            backgroundColor: '#dbeafe',
                            borderRadius: '3px',
                            overflow: 'hidden',
                            boxSizing: 'border-box',
                            marginTop: '4px'
                          }}>
                            <div style={{
                              width: `${stats.totalCO2 > 0 ? (stats.transportCO2 / stats.totalCO2) * 100 : 0}%`,
                              height: '100%',
                              backgroundColor: '#3b82f6',
                              borderRadius: '3px',
                              transition: 'width 0.5s ease'
                            }}></div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Energía */}
                      <div style={{
                        backgroundColor: '#fdf2f8',
                        borderRadius: '10px',
                        padding: '14px 12px',
                        border: '2px solid #f472b6',
                        width: '100%',
                        boxSizing: 'border-box'
                      }}>
                        <div style={{display: 'flex', flexDirection: 'column', gap: '8px', height: '100%'}}>
                          <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                            <span style={{fontSize: '24px', flexShrink: 0}}>⚡</span>
                            <div style={{minWidth: 0}}>
                              <p style={{fontWeight: '700', fontSize: '14px', color: '#831843', margin: 0}}>Energía</p>
                            </div>
                          </div>
                          <div style={{textAlign: 'center'}}>
                            <p style={{fontWeight: '700', fontSize: '16px', color: '#be185d', margin: '4px 0'}}>
                              {stats.energyCO2.toFixed(1)}kg
                            </p>
                            <p style={{fontSize: '12px', color: '#831843', margin: '0'}}>
                              {stats.totalCO2 > 0 ? ((stats.energyCO2 / stats.totalCO2) * 100).toFixed(0) : 0}%
                            </p>
                          </div>
                          <div style={{
                            width: '100%',
                            height: '5px',
                            backgroundColor: '#fbcfe8',
                            borderRadius: '3px',
                            overflow: 'hidden',
                            boxSizing: 'border-box',
                            marginTop: '4px'
                          }}>
                            <div style={{
                              width: `${stats.totalCO2 > 0 ? (stats.energyCO2 / stats.totalCO2) * 100 : 0}%`,
                              height: '100%',
                              backgroundColor: '#ec4899',
                              borderRadius: '3px',
                              transition: 'width 0.5s ease'
                            }}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="chart-card" data-aos="fade-left" data-aos-delay="2800">
                  <div className="card-header">
                    <h3 className="card-title">Resumen de Actividades</h3>
                    <p className="card-description">Últimos 7 días</p>
                  </div>
                  <div className="chart-container" style={{padding: '20px'}}>
                    <div style={{textAlign: 'center'}}>
                      <div style={{fontSize: '48px', marginBottom: '20px'}}>
                        {stats.totalCO2 < 10 ? '🌱' : stats.totalCO2 < 20 ? '🌿' : '🌳'}
                      </div>
                      <h3 style={{color: '#059669', marginBottom: '10px'}}>
                        {stats.totalCO2 < 10 ? '¡Excelente!' : 
                         stats.totalCO2 < 20 ? '¡Buen trabajo!' : 'Puedes mejorar'}
                      </h3>
                      <p style={{color: '#6b7280', fontSize: '14px'}}>
                        {stats.totalCO2 < 10 ? 'Tu huella de carbono está muy por debajo del promedio.' :
                         stats.totalCO2 < 20 ? 'Estás en el camino correcto hacia la sostenibilidad.' :
                         'Considera reducir algunas actividades para un futuro más verde.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </>
  );
}