import React, { useState, useEffect } from 'react';
import '../styles/Actividades.css';
import { addActivity, getUserActivities, deleteActivity, calculateCO2 } from '../firebase/activities';

const ActivitiesPage = () => {
  const [activeTab, setActiveTab] = useState('meals');
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Estados para los formularios
  const [mealForm, setMealForm] = useState({
    type: '',
    quantity: 1,
    datetime: ''
  });
  
  const [transportForm, setTransportForm] = useState({
    type: '',
    distance: 1,
    datetime: ''
  });
  
  const [energyForm, setEnergyForm] = useState({
    type: '',
    quantity: 1,
    date: ''
  });

  // Cargar actividades al montar el componente
  useEffect(() => {
    loadActivities();
  }, []);

  const loadActivities = async () => {
    setLoading(true);
    try {
      const userActivities = await getUserActivities();
      console.log('🔍 Actividades cargadas desde Firebase:', userActivities);
      
      // Filtrar actividades válidas (que tengan ID y datos básicos)
      const validActivities = userActivities.filter(activity => {
        const isValid = activity.id && activity.category && activity.type;
        if (!isValid) {
          console.warn('⚠️ Actividad inválida filtrada:', activity);
        }
        return isValid;
      });

      console.log(`📊 Actividades válidas: ${validActivities.length} de ${userActivities.length}`);
      setActivities(validActivities);
    } catch (error) {
      console.error('Error al cargar actividades:', error);
      // Limpiar completamente las actividades si hay error
      setActivities([]);
    }
    setLoading(false);
  };

  // Función para agregar comida
  const handleAddMeal = async (e) => {
    e.preventDefault();
    if (!mealForm.type || !mealForm.datetime) {
      alert('Por favor completa todos los campos');
      return;
    }

    setLoading(true);
    try {
      const co2 = calculateCO2('meals', mealForm.type, mealForm.quantity);
      
      await addActivity({
        category: 'meals',
        type: mealForm.type,
        quantity: mealForm.quantity,
        datetime: mealForm.datetime,
        co2: co2,
        unit: 'porciones'
      });

      setMealForm({ type: '', quantity: 1, datetime: '' });
      await loadActivities();
      alert('¡Comida registrada exitosamente!');
    } catch (error) {
      console.error('Error:', error);
      alert('Error al registrar comida: ' + error.message);
    }
    setLoading(false);
  };

  // Función para agregar transporte
  const handleAddTransport = async (e) => {
    e.preventDefault();
    if (!transportForm.type || !transportForm.datetime) {
      alert('Por favor completa todos los campos');
      return;
    }

    setLoading(true);
    try {
      const co2 = calculateCO2('transport', transportForm.type, transportForm.distance);
      
      await addActivity({
        category: 'transport',
        type: transportForm.type,
        quantity: transportForm.distance,
        datetime: transportForm.datetime,
        co2: co2,
        unit: 'km'
      });

      setTransportForm({ type: '', distance: 1, datetime: '' });
      await loadActivities();
      alert('¡Viaje registrado exitosamente!');
    } catch (error) {
      console.error('Error:', error);
      alert('Error al registrar viaje: ' + error.message);
    }
    setLoading(false);
  };

  // Función para agregar energía
  const handleAddEnergy = async (e) => {
    e.preventDefault();
    if (!energyForm.type || !energyForm.date) {
      alert('Por favor completa todos los campos');
      return;
    }

    setLoading(true);
    try {
      const co2 = calculateCO2('energy', energyForm.type, energyForm.quantity);
      
      await addActivity({
        category: 'energy',
        type: energyForm.type,
        quantity: energyForm.quantity,
        datetime: energyForm.date,
        co2: co2,
        unit: energyForm.type === 'Electricidad' ? 'kWh' : 'm³'
      });

      setEnergyForm({ type: '', quantity: 1, date: '' });
      await loadActivities();
      alert('¡Consumo de energía registrado exitosamente!');
    } catch (error) {
      console.error('Error:', error);
      alert('Error al registrar energía: ' + error.message);
    }
    setLoading(false);
  };

  // Función para eliminar actividad
  const handleDeleteActivity = async (activityId) => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar esta actividad?')) {
      return;
    }

    setLoading(true);
    try {
      await deleteActivity(activityId);
      await loadActivities();
      alert('¡Actividad eliminada exitosamente!');
    } catch (error) {
      console.error('Error eliminando actividad:', error);
      alert('Error al eliminar actividad: ' + error.message);
    }
    setLoading(false);
  };

  // Función para formatear fecha
  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Función para obtener icono por categoría
  const getCategoryIcon = (category) => {
    const icons = {
      'meals': '🍽️',
      'transport': '🚗',
      'energy': '⚡'
    };
    return icons[category] || '📋';
  };

  return (
    <div>
      {/* Page Header */}
      <div className="page-header" data-aos="fade-down" data-aos-duration="1000">
        <h2 className="page-title" data-aos="fade-up" data-aos-delay="200">Registrar Actividades</h2>
        <h3 className="page-description" data-aos="fade-up" data-aos-delay="400">
          Registra tus actividades diarias para calcular tu huella de carbono
        </h3>
      </div>

      {loading && <div style={{textAlign: 'center', margin: '20px'}} data-aos="pulse">⏳ Cargando...</div>}

      {/* Tabs */}
      <div className="tabs" data-aos="fade-up" data-aos-delay="800">
        <button
          className={`tab-btn ${activeTab === 'meals' ? 'active' : ''}`}
          onClick={() => setActiveTab('meals')}
          data-aos="zoom-in" data-aos-delay="1000"
        >
          🍽️ Comidas
        </button>
        <button
          className={`tab-btn ${activeTab === 'transport' ? 'active' : ''}`}
          onClick={() => setActiveTab('transport')}
          data-aos="zoom-in" data-aos-delay="1100"
        >
          🚗 Transporte
        </button>
        <button
          className={`tab-btn ${activeTab === 'energy' ? 'active' : ''}`}
          onClick={() => setActiveTab('energy')}
          data-aos="zoom-in" data-aos-delay="1200"
        >
          ⚡ Energía
        </button>
      </div>

      {/* Meals Tab */}
      <div className={`tab-content ${activeTab === 'meals' ? 'active' : ''}`}>
        <form className="form-card" onSubmit={handleAddMeal} data-aos="fade-right" data-aos-duration="800" data-aos-delay="1300">
          <h3 className="form-title" data-aos="fade-down" data-aos-delay="1500">Registrar Comida</h3>

          <div className="form-group" data-aos="fade-up" data-aos-delay="1600">
            <label className="form-label">Tipo de Comida</label>
            <select 
              className="form-select"
              value={mealForm.type}
              onChange={(e) => setMealForm({...mealForm, type: e.target.value})}
              required
            >
              <option value="">Selecciona un tipo</option>
              <option value="Carne">Carne de Res (1.8 kg CO₂)</option>
              <option value="Pollo">Pollo (0.8 kg CO₂)</option>
              <option value="Pescado">Pescado (0.6 kg CO₂)</option>
              <option value="Vegetariana">Vegetariana (0.3 kg CO₂)</option>
              <option value="Vegana">Vegana (0.1 kg CO₂)</option>
            </select>
          </div>

          <div className="form-group" data-aos="fade-up" data-aos-delay="1700">
            <label className="form-label">Cantidad (porciones)</label>
            <input
              type="number"
              className="form-input"
              min="0.5"
              step="0.5"
              value={mealForm.quantity}
              onChange={(e) => setMealForm({...mealForm, quantity: parseFloat(e.target.value)})}
              required
            />
          </div>

          <div className="form-group" data-aos="fade-up" data-aos-delay="1800">
            <label className="form-label">Hora de la Comida</label>
            <input 
              type="datetime-local" 
              className="form-input"
              value={mealForm.datetime}
              onChange={(e) => setMealForm({...mealForm, datetime: e.target.value})}
              required
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading} data-aos="bounce" data-aos-delay="1900">
            {loading ? 'Registrando...' : 'Registrar Comida'}
          </button>
        </form>
      </div>

      {/* Transport Tab */}
      <div className={`tab-content ${activeTab === 'transport' ? 'active' : ''}`}>
        <form className="form-card" onSubmit={handleAddTransport} data-aos="fade-left" data-aos-duration="800" data-aos-delay="1300">
          <h3 className="form-title" data-aos="fade-down" data-aos-delay="1500">Registrar Viaje</h3>

          <div className="form-group" data-aos="fade-up" data-aos-delay="1600">
            <label className="form-label">Medio de Transporte</label>
            <select 
              className="form-select"
              value={transportForm.type}
              onChange={(e) => setTransportForm({...transportForm, type: e.target.value})}
              required
            >
              <option value="">Selecciona un medio</option>
              <option value="Auto">Auto Particular (200 g/km)</option>
              <option value="Bus">Transporte Público (40 g/km)</option>
              <option value="Bicicleta">Bicicleta (0 g/km)</option>
              <option value="A pie">A Pie (0 g/km)</option>
              <option value="Moto">Moto (100 g/km)</option>
              <option value="Taxi">Taxi (150 g/km)</option>
            </select>
          </div>

          <div className="form-group" data-aos="fade-up" data-aos-delay="1700">
            <label className="form-label">Distancia (km)</label>
            <input
              type="number"
              className="form-input"
              min="0.1"
              step="0.1"
              value={transportForm.distance}
              onChange={(e) => setTransportForm({...transportForm, distance: parseFloat(e.target.value)})}
              required
            />
          </div>

          <div className="form-group" data-aos="fade-up" data-aos-delay="1800">
            <label className="form-label">Hora del Viaje</label>
            <input 
              type="datetime-local" 
              className="form-input"
              value={transportForm.datetime}
              onChange={(e) => setTransportForm({...transportForm, datetime: e.target.value})}
              required
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading} data-aos="bounce" data-aos-delay="1900">
            {loading ? 'Registrando...' : 'Registrar Viaje'}
          </button>
        </form>
      </div>

      {/* Energy Tab */}
      <div className={`tab-content ${activeTab === 'energy' ? 'active' : ''}`}>
        <form className="form-card" onSubmit={handleAddEnergy} data-aos="fade-up" data-aos-duration="800" data-aos-delay="1300">
          <h3 className="form-title" data-aos="fade-down" data-aos-delay="1500">Registrar Consumo de Energía</h3>

          <div className="form-group" data-aos="fade-up" data-aos-delay="1600">
            <label className="form-label">Tipo de Energía</label>
            <select 
              className="form-select"
              value={energyForm.type}
              onChange={(e) => setEnergyForm({...energyForm, type: e.target.value})}
              required
            >
              <option value="">Selecciona un tipo</option>
              <option value="Electricidad">Electricidad (0.5 kg CO₂/kWh)</option>
              <option value="Gas">Gas (2.0 kg CO₂/m³)</option>
            </select>
          </div>

          <div className="form-group" data-aos="fade-up" data-aos-delay="1700">
            <label className="form-label">Cantidad</label>
            <div className="input-with-unit">
              <input
                type="number"
                className="form-input"
                min="0.1"
                step="0.1"
                value={energyForm.quantity}
                onChange={(e) => setEnergyForm({...energyForm, quantity: parseFloat(e.target.value)})}
                required
              />
              <span className="unit-label">
                {energyForm.type === 'Electricidad' ? 'kWh' : energyForm.type === 'Gas' ? 'm³' : 'unidad'}
              </span>
            </div>
          </div>

          <div className="form-group" data-aos="fade-up" data-aos-delay="1800">
            <label className="form-label">Fecha</label>
            <input 
              type="date" 
              className="form-input"
              value={energyForm.date}
              onChange={(e) => setEnergyForm({...energyForm, date: e.target.value})}
              required
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading} data-aos="bounce" data-aos-delay="1900">
            {loading ? 'Registrando...' : 'Registrar Energía'}
          </button>
        </form>
      </div>

      {/* Activities History */}
      <div className="activities-history" data-aos="fade-up" data-aos-delay="2000">
        <h3 className="history-title" data-aos="fade-down" data-aos-delay="2200">Historial de Actividades ({activities.length})</h3>

        <div className="activities-list" data-aos="fade-up" data-aos-delay="2300">
          {activities.length === 0 ? (
            <div style={{textAlign: 'center', padding: '40px', color: '#666'}} data-aos="fade-up" data-aos-delay="2400">
              <span style={{fontSize: '48px', display: 'block', marginBottom: '20px'}} data-aos="bounce" data-aos-delay="2600">📋</span>
              <p data-aos="fade-up" data-aos-delay="2700">No hay actividades registradas aún</p>
              <small data-aos="fade-up" data-aos-delay="2800">Usa el botón de prueba arriba para crear datos de ejemplo</small>
            </div>
          ) : (
            activities.map((activity, index) => {
              // Log para debugging de actividades
              const isValidActivity = activity.id && activity.category && activity.type;
              if (!isValidActivity) {
                console.warn('👻 Actividad fantasma detectada en renderizado:', activity);
              }
              
              return (
              <div 
                key={activity.id || 'invalid-' + Math.random()} 
                className="activity-item"
                data-aos="fade-right" 
                data-aos-delay={2400 + (index * 100)}
                data-aos-duration="600"
              >
                <div className="activity-icon">{getCategoryIcon(activity.category)}</div>
                <div className="activity-info">
                  <p className="activity-name">
                    {activity.type || 'Tipo desconocido'} - {activity.quantity || 0} {activity.unit || 'unidad'}
                  </p>
                  <p className="activity-details">
                    {activity.co2 ? activity.co2.toFixed(1) : '0'} kg CO₂ • {formatDate(activity.createdAt)}
                    {!isValidActivity && <span style={{color: 'red', marginLeft: '10px'}}>👻 FANTASMA</span>}
                  </p>
                  {!activity.id && (
                    <p style={{color: 'red', fontSize: '12px', fontStyle: 'italic'}}>
                      ⚠️ Sin ID válido - Actividad fantasma
                    </p>
                  )}
                </div>
                <button 
                  className="activity-delete-btn"
                  onClick={() => handleDeleteActivity(activity.id)}
                  disabled={loading || !activity.id}
                  style={{
                    backgroundColor: !activity.id ? '#fca5a5' : '',
                    cursor: !activity.id ? 'not-allowed' : 'pointer'
                  }}
                >
                  {loading ? '...' : (!activity.id ? '👻' : 'Eliminar')}
                </button>
              </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default ActivitiesPage;
