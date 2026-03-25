import React, { useState, useEffect } from 'react';
import { MdEmail, MdLock, MdLockOpen, MdPerson, MdLogin } from 'react-icons/md';
import { FcGoogle } from 'react-icons/fc';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import '../styles/form.css';
import { 
  loginWithEmail, 
  registerWithEmail, 
  loginWithGoogle, 
  logout
} from '../firebase/auth';

const AuthForm = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    correo: '',
    password: ''
  });

  // Redirigir si ya está autenticado
  useEffect(() => {
    if (!loading && isAuthenticated) {
      console.log('Usuario ya autenticado, redirigiendo a home...');
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, loading, navigate]);

  // Si el contexto aún está cargando, mostrar pantalla de carga
  if (loading) {
    return (
      <div style={{ 
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #ECFAE5 0%, #D1FAE5 50%, #A7F3D0 100%)'
      }}>
        <div style={{
          textAlign: 'center',
          background: 'white',
          padding: '40px',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <h2>Verificando autenticación...</h2>
          <p style={{ color: '#666', marginTop: '10px' }}>Por favor espera</p>
        </div>
      </div>
    );
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      if (isLogin) {
        // Iniciar sesión
        const result = await loginWithEmail(formData.correo, formData.password);
        if (result.success) {
          alert(`¡Bienvenido! ${result.message}`);
          setFormData({ nombre: '', correo: '', password: '' });
          // El router manejará la redirección automáticamente
        } else {
          alert(`Error: ${result.message}`);
        }
      } else {
        // Registrar nuevo usuario
        if (!formData.nombre) {
          alert('Por favor ingresa tu nombre completo');
          setFormLoading(false);
          return;
        }
        
        const result = await registerWithEmail(formData.correo, formData.password, formData.nombre);
        if (result.success) {
          alert(`¡Registro exitoso! ${result.message}`);
          setFormData({ nombre: '', correo: '', password: '' });
          setIsLogin(true); // Cambiar a vista de login
          // El router manejará la redirección automáticamente
        } else {
          alert(`Error: ${result.message}`);
        }
      }
    } catch (error) {
      alert('Error inesperado. Intenta nuevamente.');
      console.error('Error en autenticación:', error);
    }

    setFormLoading(false);
  };

  const handleGoogleLogin = async () => {
    setFormLoading(true);
    try {
      const result = await loginWithGoogle();
      if (result.success) {
        alert(`¡Bienvenido! ${result.message}`);
        // El router manejará la redirección automáticamente
      } else {
        alert(`Error: ${result.message}`);
      }
    } catch (error) {
      alert('Error al iniciar sesión con Google');
      console.error('Error Google login:', error);
    }
    setFormLoading(false);
  };

  const handleLogout = async () => {
    setFormLoading(true);
    try {
      const result = await logout();
      if (result.success) {
        alert(result.message);
        setFormData({ nombre: '', correo: '', password: '' });
        setIsLogin(true);
      } else {
        alert('Error al cerrar sesión');
      }
    } catch (error) {
      alert('Error al cerrar sesión');
      console.error('Error logout:', error);
    }
    setFormLoading(false);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const switchToLogin = () => {
    setIsLogin(true);
    setFormData({ nombre: '', correo: '', password: '' });
    setShowPassword(false);
  };

  const switchToRegister = () => {
    setIsLogin(false);
    setFormData({ nombre: '', correo: '', password: '' });
    setShowPassword(false);
  };

  // Formulario de login/registro
  return (
    <div className="auth-container">
      <div className="auth-card">
        {/* Tabs superiores */}
        <div className="auth-tabs">
          <button
            className={`auth-tab ${isLogin ? 'active' : ''}`}
            onClick={switchToLogin}
          >
            <MdLogin className="tab-icon" /> Iniciar Sesión
          </button>
          <button
            className={`auth-tab ${!isLogin ? 'active' : ''}`}
            onClick={switchToRegister}
          >
            <MdPerson className="tab-icon" /> Registrarse
          </button>
        </div>

        {/* Título */}
        <h2 className="auth-title">
          {isLogin ? 'Iniciar Sesión' : 'Crear Cuenta'}
        </h2>

        {/* Formulario */}
        <form className="auth-form" onSubmit={handleSubmit}>
          {/* Campo Nombre - siempre presente pero oculto cuando no es necesario */}
          <div className="form-group" style={{
            maxHeight: isLogin ? '0px' : '120px',
            overflow: 'hidden',
            opacity: isLogin ? '0' : '1',
            transition: 'all 0.3s ease',
            marginBottom: isLogin ? '0px' : '20px'
          }}>
            <label className="form-label">NOMBRE COMPLETO</label>
            <div className="input-wrapper">
              <MdPerson className="input-icon" />
              <input
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleInputChange}
                placeholder="Ingresa tu nombre completo"
                className="form-input"
                required={!isLogin}
                disabled={formLoading || isLogin}
              />
            </div>
          </div>

          {/* Campo Email */}
          <div className="form-group">
            <label className="form-label">CORREO ELECTRÓNICO</label>
            <div className="input-wrapper">
              <MdEmail className="input-icon" />
              <input
                type="email"
                name="correo"
                value={formData.correo}
                onChange={handleInputChange}
                placeholder="ejemplo@correo.com"
                className="form-input"
                required
                disabled={formLoading}
              />
            </div>
          </div>

          {/* Campo Contraseña */}
          <div className="form-group">
            <label className="form-label">CONTRASEÑA</label>
            <div className="input-wrapper">
              {showPassword ? (
                <MdLockOpen 
                  className="input-icon clickable" 
                  onClick={togglePasswordVisibility} 
                />
              ) : (
                <MdLock 
                  className="input-icon clickable" 
                  onClick={togglePasswordVisibility} 
                />
              )}
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="Mínimo 6 caracteres"
                className="form-input"
                required
                disabled={formLoading}
                minLength="6"
              />
            </div>
          </div>

          {/* Botón Submit */}
          <button 
            type="submit" 
            className="auth-button"
            disabled={formLoading}
          >
            <MdLogin className="button-icon" /> 
            {formLoading ? (isLogin ? 'Iniciando...' : 'Registrando...') : (isLogin ? 'Acceder' : 'Registrarse')}
          </button>
        </form>

        {/* Separador */}
        <div className="auth-separator">
          <span>o continúa con</span>
        </div>

        {/* Botón de Google */}
        <button 
          onClick={handleGoogleLogin}
          className="google-button"
          disabled={formLoading}
        >
          <FcGoogle className="google-icon" />
          {formLoading ? 'Conectando...' : 'Continuar con Google'}
        </button>

        {/* Texto informativo */}
        <div className="auth-info">
          <p>
            {isLogin ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}{' '}
            <span 
              className="auth-link"
              onClick={isLogin ? switchToRegister : switchToLogin}
            >
              {isLogin ? 'Regístrate aquí' : 'Inicia sesión aquí'}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthForm;