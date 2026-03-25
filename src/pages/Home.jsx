import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import '../styles/Home.css';

export default function LandingMobile() {
  const navigate = useNavigate();
  const { user, isAuthenticated, userName } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const features = [
    {
      id: 1,
      title: 'Rastreo Fácil',
      description: 'Registra comidas, viajes y consumo de energía en segundos.',
      list: ['Registro rápido', 'Historial', 'Estadísticas']
    },
    {
      id: 2,
      title: 'Insights Personalizados',
      description: 'Recibe recomendaciones para reducir tu huella.',
      list: ['Consejos diarios', 'Sugerencias prácticas']
    },
    {
      id: 3,
      title: 'Comparte y Compite',
      description: 'Invita amigos y sube en el ranking por sostenibilidad.',
      list: ['Invitaciones', 'Desafíos', 'Logros']
    }
  ];

  const stats = [
    { icon: '🌍', value: '12.4k', label: 'Usuarios activos' },
    { icon: '♻️', value: '8.2k', label: 'Toneladas CO₂ evitadas' },
    { icon: '🏆', value: '3.1k', label: 'Retos completados' }
  ];

  return (
    <>
      {/* Styles moved to src/styles/Home.css */}

      <div className="landing-app">

        {/* Mobile Content */}
        <div className="mobile-content">
          {/* Hero Section */}
          <section className="hero" data-aos="fade-up" data-aos-duration="1000">
            {isAuthenticated ? (
              // Contenido para usuario autenticado
              <div className="hero-authenticated">
                <h1 className="hero-title" data-aos="fade-down" data-aos-delay="200">¡Bienvenido de vuelta, {userName}! 🌱</h1>
                <p className="hero-description" data-aos="fade-up" data-aos-delay="400">
                  Continúa rastreando tu huella de carbono y contribuyendo a un futuro más sostenible.
                </p>
                <div className="authenticated-actions" data-aos="zoom-in" data-aos-delay="600">
                  <button 
                    className="cta-primary"
                    onClick={() => navigate('/actividades')}
                    data-aos="fade-right" data-aos-delay="800"
                  >
                    📊 Ver Mis Actividades
                  </button>
                  <button 
                    className="cta-secondary"
                    onClick={() => navigate('/dashboard')}
                    data-aos="fade-left" data-aos-delay="800"
                  >
                    📈 Mi Dashboard
                  </button>
                </div>
              </div>
            ) : (
              // Contenido para usuario no autenticado
              <div className="hero-guest">
                <h1 className="hero-title" data-aos="fade-down" data-aos-delay="200">Reduce tu huella de carbono, un día a la vez</h1>
                <p className="hero-description" data-aos="fade-up" data-aos-delay="400">
                  Rastrea tus comidas, transporte y consumo de energía. Recibe insights personalizados 
                  y compite con amigos para crear un futuro más sostenible.
                </p>
                <div className="guest-actions" data-aos="zoom-in" data-aos-delay="600">
                  <button 
                    className="cta-primary"
                    onClick={() => navigate('/login')}
                    data-aos="bounce" data-aos-delay="800"
                  >
                    🚀 Empezar Ahora
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Features Section */}
          <section id="features" className="features" data-aos="fade-up" data-aos-duration="1200">
            <div className="section-header">
              <h2 className="section-title" data-aos="fade-down" data-aos-delay="200">Todo lo que necesitas para ser más verde</h2>
              <p className="section-subtitle" data-aos="fade-up" data-aos-delay="400">Herramientas poderosas para entender y reducir tu impacto ambiental</p>
            </div>
            <div className="features-grid">
              {features.map((feature, index) => (
                <div 
                  key={feature.id} 
                  className="feature-card"
                  data-aos="flip-up"
                  data-aos-delay={600 + (index * 200)}
                  data-aos-duration="800"
                >
                  <h3 className="feature-title">{feature.title}</h3>
                  <p className="feature-description">{feature.description}</p>
                  <ul className="feature-list">
                    {feature.list.map((item, listIndex) => (
                      <li 
                        key={listIndex}
                        data-aos="fade-right" 
                        data-aos-delay={800 + (index * 200) + (listIndex * 100)}
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Stats Section */}
          <section id="stats" className="stats-section" data-aos="fade-up" data-aos-duration="1000">
            <h2 className="stats-title" data-aos="fade-down" data-aos-delay="200">Nuestro Impacto Colectivo</h2>
            <p className="stats-description" data-aos="fade-up" data-aos-delay="400">
              Miles de usuarios están haciendo la diferencia cada día. 
              Únete a nuestra comunidad y sé parte del cambio.
            </p>
            <div className="stats-grid-large">
              {stats.map((stat, index) => (
                <div 
                  key={index} 
                  className="stat-card-large"
                  data-aos="zoom-in-up"
                  data-aos-delay={600 + (index * 200)}
                  data-aos-duration="800"
                >
                  <div className="stat-icon" data-aos="bounce" data-aos-delay={800 + (index * 200)}>{stat.icon}</div>
                  <div className="stat-value" data-aos="fade-up" data-aos-delay={900 + (index * 200)}>{stat.value}</div>
                  <div className="stat-card-description" data-aos="fade-up" data-aos-delay={1000 + (index * 200)}>{stat.label}</div>
                </div>
              ))}
            </div>
            <button 
              className="btn btn-primary" 
              onClick={() => navigate(isAuthenticated ? '/actividades' : '/login')}
              data-aos="pulse" 
              data-aos-delay="1400"
            >
              {isAuthenticated ? 'Ver Mis Actividades' : 'Únete Ahora'}
            </button>
          </section>

          {/* CTA Section */}
          <section className="cta-section" data-aos="fade-up" data-aos-duration="1000">
            <div className="cta-card" data-aos="zoom-in" data-aos-delay="200">
              <h2 className="cta-title" data-aos="fade-down" data-aos-delay="400">¿Listo para hacer la diferencia?</h2>
              <p className="cta-description" data-aos="fade-up" data-aos-delay="600">
                Únete a miles de personas que ya están reduciendo su huella de carbono 
                y creando un futuro más sostenible.
              </p>
              <div className="cta-buttons" data-aos="fade-up" data-aos-delay="800">
                <button 
                  className="btn btn-primary"
                  onClick={() => navigate(isAuthenticated ? '/actividades' : '/login')}
                  data-aos="bounce" 
                  data-aos-delay="1000"
                >
                  {isAuthenticated ? 'Ver Mis Actividades' : 'Comenzar Gratis'}
                </button>
                <button 
                  className="btn btn-outline"
                  onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
                  data-aos="bounce" 
                  data-aos-delay="1200"
                >
                  {isAuthenticated ? 'Mi Dashboard' : 'Ya tengo cuenta'}
                </button>
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="footer" data-aos="fade-up" data-aos-duration="1000">
            <div className="footer-brand" data-aos="fade-right" data-aos-delay="200">
              <div className="logo">EcoTracker</div>
              <p className="footer-description">
                Ayudando a las personas a entender y reducir su huella de carbono 
                para un futuro más sostenible.
              </p>
            </div>
            <div className="footer-column" data-aos="fade-up" data-aos-delay="400">
              <h4 className="footer-title">Producto</h4>
              <a href="#features" className="footer-link">Características</a>
              <a href="#" className="footer-link">Cómo Funciona</a>
              <a href="#" className="footer-link">Blog</a>
            </div>
            <div className="footer-column" data-aos="fade-up" data-aos-delay="600">
              <h4 className="footer-title">Recursos</h4>
              <a href="#" className="footer-link">Guías</a>
              <a href="#" className="footer-link">FAQ</a>
              <a href="#" className="footer-link">Soporte</a>
            </div>
            <div className="footer-column" data-aos="fade-up" data-aos-delay="800">
              <h4 className="footer-title">Legal</h4>
              <a href="#" className="footer-link">Privacidad</a>
              <a href="#" className="footer-link">Términos</a>
              <a href="#" className="footer-link">Contacto</a>
            </div>
            <div className="footer-bottom" data-aos="fade-in" data-aos-delay="1000">
              <p>&copy; 2025 EcoTracker. Todos los derechos reservados.</p>
            </div>
          </footer>
        </div>
      </div>
    </>
  );
}