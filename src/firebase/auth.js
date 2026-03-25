import { auth } from './config';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  signInWithPopup,
  updateProfile,
  onAuthStateChanged 
} from 'firebase/auth';
import { googleProvider } from './config';

// Función para convertir códigos de error a mensajes amigables
const getErrorMessage = (errorCode) => {
  switch (errorCode) {
    case 'auth/user-not-found':
      return 'No existe un usuario con este email';
    case 'auth/wrong-password':
      return 'Contraseña incorrecta';
    case 'auth/email-already-in-use':
      return 'Este email ya está registrado';
    case 'auth/weak-password':
      return 'La contraseña debe tener al menos 6 caracteres';
    case 'auth/invalid-email':
      return 'El email no es válido';
    case 'auth/user-disabled':
      return 'Esta cuenta ha sido deshabilitada';
    case 'auth/too-many-requests':
      return 'Demasiados intentos fallidos. Intenta más tarde';
    case 'auth/popup-closed-by-user':
      return 'Ventana de Google cerrada por el usuario';
    default:
      return 'Error en la autenticación. Intenta nuevamente';
  }
};

export const registerWithEmail = async (email, password, displayName) => {
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    
    // Actualizar el perfil con el nombre del usuario
    if (displayName) {
      await updateProfile(result.user, { displayName });
    }
    
    return {
      success: true,
      user: result.user,
      message: 'Usuario registrado exitosamente'
    };
  } catch (error) {
    console.error('Error al registrar usuario:', error);
    return {
      success: false,
      error: error.code,
      message: getErrorMessage(error.code)
    };
  }
};

// Iniciar sesión con email y password
export const loginWithEmail = async (email, password) => {
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    return {
      success: true,
      user: result.user,
      message: 'Sesión iniciada exitosamente'
    };
  } catch (error) {
    console.error('Error al iniciar sesión:', error);
    return {
      success: false,
      error: error.code,
      message: getErrorMessage(error.code)
    };
  }
};

// Iniciar sesión con Google
export const loginWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return {
      success: true,
      user: result.user,
      message: 'Sesión iniciada con Google exitosamente'
    };
  } catch (error) {
    console.error('Error al iniciar sesión con Google:', error);
    return {
      success: false,
      error: error.code,
      message: getErrorMessage(error.code)
    };
  }
};

// Cerrar sesión
export const logout = async () => {
  try {
    await signOut(auth);
    return {
      success: true,
      message: 'Sesión cerrada exitosamente'
    };
  } catch (error) {
    console.error('Error al cerrar sesión:', error);
    return {
      success: false,
      error: error.code,
      message: 'Error al cerrar sesión'
    };
  }
};

// Obtener usuario actual
export const getCurrentUser = () => {
  return auth.currentUser;
};

// Observador de cambios de autenticación
export const onAuthStateChange = (callback) => {
  return onAuthStateChanged(auth, callback);
};
