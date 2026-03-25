import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import '../styles/Navigation.css';
import { 
  MdDashboard, 
  MdAssignment, 
  MdLeaderboard, 
  MdPerson, 
  MdLightbulb,
  MdLogin
} from 'react-icons/md';

const Navigation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  // Ocultar navegación si el usuario no está autenticado o en páginas específicas
  const hideNavigation = !isAuthenticated || location.pathname === '/login';
  
  if (hideNavigation) {
    return null;
  }

  const navRoutes = [
    { 
      path: '/actividades', 
      label: 'Actividades', 
      icon: MdAssignment,
      description: 'Registrar actividades'
    },
    { 
      path: '/dashboard', 
      label: 'Dashboard', 
      icon: MdDashboard,
      description: 'Estadísticas personales'
    },
    { 
      path: '/ranking', 
      label: 'Ranking', 
      icon: MdLeaderboard,
      description: 'Tabla de posiciones'
    },
    { 
      path: '/tips', 
      label: 'Tips', 
      icon: MdLightbulb,
      description: 'Consejos ecológicos'
    },
    { 
      path: '/profile', 
      label: 'Perfil', 
      icon: MdPerson,
      description: 'Mi perfil'
    }
  ];

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const handleNavigation = (path) => {
    // Añadir un pequeño efecto de clic
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => item.classList.remove('nav-clicked'));
    
    // Encontrar el elemento clickeado y añadir la clase
    setTimeout(() => {
      navigate(path);
    }, 150);
  };

  return (
    <nav className="main-navigation">
      <div className="nav-container">
        <div className="nav-items">
          {navRoutes.map((route) => {
            const IconComponent = route.icon;
            return (
              <button
                key={route.path}
                onClick={() => handleNavigation(route.path)}
                className={`nav-item ${isActive(route.path) ? 'active' : ''}`}
                title={route.description}
              >
                <IconComponent className="nav-icon" />
                <span className="nav-label">{route.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
