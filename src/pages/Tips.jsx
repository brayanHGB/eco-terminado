import { useState, useMemo, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getUserActivities } from '../firebase/activities';
import '../styles/Tips.css';

export default function TipsPage() {
  const { user } = useAuth();
  const [activeFilter, setActiveFilter] = useState('all');
  const [userStats, setUserStats] = useState({
    totalCO2: 0,
    categoryStats: { meals: 0, transport: 0, energy: 0 },
    topCategory: null
  });
  const [loading, setLoading] = useState(true);

  // Cargar datos del usuario
  useEffect(() => {
    const loadUserData = async () => {
      if (!user) return;
      
      try {
        const activities = await getUserActivities(user.uid);
        
        // Calcular CO2 por categoría
        const stats = { meals: 0, transport: 0, energy: 0 };
        let totalCO2 = 0;
        
        activities.forEach(activity => {
          const category = activity.category || 'meals';
          const co2 = activity.co2 || 0;
          stats[category] = (stats[category] || 0) + co2;
          totalCO2 += co2;
        });
        
        // Encontrar categoría con más emisiones
        const topCategory = Object.entries(stats).sort((a, b) => b[1] - a[1])[0]?.[0];
        
        setUserStats({
          totalCO2: parseFloat(totalCO2.toFixed(2)),
          categoryStats: stats,
          topCategory: topCategory
        });
      } catch (error) {
        console.error('Error cargando datos de usuario:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadUserData();
  }, [user]);

  // Tips ecológicos - memo para evitar recreación en cada render
  const allTips = useMemo(() => [
    {
      id: 1,
      category: 'meals',
      title: 'Reduce el consumo de carne',
      description: 'Opta por comidas vegetarianas al menos 2-3 veces por semana. La producción de carne genera grandes cantidades de CO₂.',
      impact: '2.5 kg CO₂ por día'
    },
    {
      id: 2,
      category: 'meals',
      title: 'Compra productos locales',
      description: 'Los alimentos locales tienen menor huella de carbono al evitar largos transportes. Visita mercados de agricultores.',
      impact: '1.8 kg CO₂ por semana'
    },
    {
      id: 3,
      category: 'meals',
      title: 'Evita el desperdicio de comida',
      description: 'Planifica tus comidas y utiliza las sobras creativamente. El desperdicio de alimentos genera metano en los vertederos.',
      impact: '1.2 kg CO₂ por semana'
    },
    {
      id: 4,
      category: 'transport',
      title: 'Usa la bicicleta',
      description: 'Para trayectos cortos, la bicicleta es perfecta. Es saludable, económica y cero emisiones.',
      impact: '3.5 kg CO₂ por día'
    },
    {
      id: 5,
      category: 'transport',
      title: 'Transporte público',
      description: 'Utiliza metro, autobús o tren en lugar de tu coche. Es más eficiente y reduce significativamente las emisiones.',
      impact: '2.8 kg CO₂ por día'
    },
    {
      id: 6,
      category: 'transport',
      title: 'Comparte coche',
      description: 'Si necesitas usar coche, compártelo con compañeros de trabajo o amigos. Menos coches, menos emisiones.',
      impact: '1.5 kg CO₂ por viaje'
    },
    {
      id: 7,
      category: 'energy',
      title: 'Apaga las luces',
      description: 'No dejes luces encendidas en habitaciones vacías. Un hábito simple que marca la diferencia.',
      impact: '0.8 kg CO₂ por mes'
    },
    {
      id: 8,
      category: 'energy',
      title: 'Desenchufa dispositivos',
      description: 'Los aparatos en standby siguen consumiendo energía. Desenchúfalos cuando no los uses.',
      impact: '1.2 kg CO₂ por mes'
    },
    {
      id: 9,
      category: 'energy',
      title: 'Usa bombillas LED',
      description: 'Las bombillas LED consumen hasta 80% menos energía que las tradicionales y duran mucho más.',
      impact: '2.0 kg CO₂ por mes'
    },
    {
      id: 10,
      category: 'energy',
      title: 'Regula la calefacción',
      description: 'Baja 1°C la temperatura en invierno. Usa ropa abrigada en casa y ahorra energía significativamente.',
      impact: '3.5 kg CO₂ por mes'
    },
    {
      id: 11,
      category: 'meals',
      title: 'Bebe agua del grifo',
      description: 'Evita el agua embotellada. Usa una botella reutilizable y ahorra plástico y transporte.',
      impact: '0.5 kg CO₂ por semana'
    },
    {
      id: 12,
      category: 'transport',
      title: 'Camina más',
      description: 'Para distancias cortas, caminar es la mejor opción. Es saludable y totalmente sostenible.',
      impact: '2.0 kg CO₂ por día'
    }
  ], []);

  // Memo para las etiquetas de categoría
  const getCategoryLabel = useMemo(() => {
    const labels = {
      meals: 'Comidas',
      transport: 'Transporte',
      energy: 'Energía'
    };
    return (category) => labels[category] || category;
  }, []);

  // Determinar tips a mostrar basado en el perfil del usuario
  const getRecommendedTips = useMemo(() => {
    if (userStats.totalCO2 === 0) {
      // Sin datos, mostrar todos
      return allTips;
    }
    
    if (userStats.totalCO2 > 15) {
      // Usuario con alto consumo: mostrar tips de sus categorías principales
      const topCategories = Object.entries(userStats.categoryStats)
        .filter(([_, value]) => value > 0)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 2)
        .map(([category]) => category);
      
      if (topCategories.length > 0) {
        // Priorizar tips de categorías problemáticas
        return allTips.filter(tip => topCategories.includes(tip.category))
          .concat(allTips.filter(tip => !topCategories.includes(tip.category)));
      }
    }
    
    // Usuario con bajo consumo: mostrar todos los tips generales
    return allTips;
  }, [userStats, allTips]);

  // Memo para el filtrado de tips
  const filteredTips = useMemo(() => {
    const tipsToUse = activeFilter === 'all' 
      ? getRecommendedTips 
      : getRecommendedTips.filter(tip => tip.category === activeFilter);
    
    return tipsToUse;
  }, [activeFilter, getRecommendedTips]);

  return (
    <div className="page-content">
      <div className="page-header" data-aos="fade-down" data-aos-duration="800">
        <h1 data-aos="fade-up" data-aos-delay="200">💡 Consejos Personalizados para Reducir tu Huella de Carbono</h1>
        <p data-aos="fade-up" data-aos-delay="300">Descubre acciones simples adaptadas a tus hábitos</p>
      </div>

      {/* User Stats Section */}
      {!loading && userStats.totalCO2 > 0 && (
        <div className="user-stats-card" data-aos="fade-up" data-aos-delay="350">
          <div className="stat-row">
            <div className="stat-item">
              <span className="stat-label">Tu CO2 Total</span>
              <span className="stat-value">{userStats.totalCO2} kg</span>
            </div>
            {userStats.totalCO2 > 15 && (
              <div className="stat-item alert">
                <span className="stat-label">⚠️ Consumo Alto</span>
                <span className="stat-message">Enfócate en tips de: <strong>{getCategoryLabel(userStats.topCategory)}</strong></span>
              </div>
            )}
            {userStats.totalCO2 <= 15 && (
              <div className="stat-item success">
                <span className="stat-label">✓ Buen Desempeño</span>
                <span className="stat-message">Sigue así, aquí hay más ideas</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Filter Tabs - Optimized animations */}
      <div className="filter-tabs" data-aos="fade-up" data-aos-delay="400">
        <button 
          className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
          onClick={() => setActiveFilter('all')}
          data-aos="zoom-in" 
          data-aos-delay="500"
          data-aos-duration="400"
        >
          Todos
        </button>
        <button 
          className={`filter-btn ${activeFilter === 'meals' ? 'active' : ''}`}
          onClick={() => setActiveFilter('meals')}
          data-aos="zoom-in" 
          data-aos-delay="550"
          data-aos-duration="400"
        >
          Comidas
        </button>
        <button 
          className={`filter-btn ${activeFilter === 'transport' ? 'active' : ''}`}
          onClick={() => setActiveFilter('transport')}
          data-aos="zoom-in" 
          data-aos-delay="600"
          data-aos-duration="400"
        >
          Transporte
        </button>
        <button 
          className={`filter-btn ${activeFilter === 'energy' ? 'active' : ''}`}
          onClick={() => setActiveFilter('energy')}
          data-aos="zoom-in" 
          data-aos-delay="650"
          data-aos-duration="400"
        >
          Energía
        </button>
      </div>

      {/* Tips Grid - Simplified animations for better performance */}
      <div className="tips-grid">
        {filteredTips.map((tip, index) => (
          <div 
            key={`${tip.id}-${activeFilter}`} // Key optimization for re-renders
            className="tip-card"
            data-aos="fade-up"
            data-aos-delay={Math.min(700 + (index * 50), 1200)} // Limit max delay
            data-aos-duration="500"
            data-aos-once="true" // Only animate once
          >
            <div className="tip-badge">{getCategoryLabel(tip.category)}</div>
            <h3 className="tip-title">{tip.title}</h3>
            <p className="tip-description">{tip.description}</p>
            <div className="tip-impact">💚 Ahorro: {tip.impact}</div>
          </div>
        ))}
      </div>
    </div>
  );
}