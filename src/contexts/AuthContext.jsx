import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChange, getCurrentUser } from '../firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

// Crear el contexto
const AuthContext = createContext({});

// Hook personalizado para usar el contexto
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de AuthProvider');
  }
  return context;
};

// Función para crear documento de usuario con manejo de errores
const ensureUserDocument = async (authUser) => {
  if (!authUser) return;
  
  try {
    const userRef = doc(db, 'users', authUser.uid);
    const userDoc = await getDoc(userRef);
    
    if (!userDoc.exists()) {
      // Crear documento de usuario si no existe
      await setDoc(userRef, {
        email: authUser.email,
        displayName: authUser.displayName || authUser.email,
        createdAt: new Date(),
        lastLogin: new Date()
      }, { merge: true });
      console.log('✓ Documento de usuario creado para:', authUser.uid);
    } else {
      // Actualizar último login
      await setDoc(userRef, {
        lastLogin: new Date()
      }, { merge: true });
    }
  } catch (error) {
    // Ignorar errores de IndexedDB que ocurren cuando la DB se está cerrando
    if (error.message?.includes('IDBDatabase') || error.message?.includes('closed database')) {
      console.warn('Advertencia: IndexedDB temporalmente no disponible (normal al recargar)');
      return;
    }
    console.error('Error al crear/actualizar documento de usuario:', error);
  }
};

// Proveedor del contexto
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unsubscribe, setUnsubscribe] = useState(null);

  useEffect(() => {
    console.log('AuthProvider: Inicializando listener de autenticación');

    // Escuchar cambios en el estado de autenticación
    let isMounted = true;
    
    try {
      const unsub = onAuthStateChange(async (authUser) => {
        if (!isMounted) return;
        
        console.log('AuthProvider: Cambio de autenticación detectado', authUser?.email);
        
        if (authUser) {
          // Crear el documento de usuario si no existe
          await ensureUserDocument(authUser);
        }
        
        if (isMounted) {
          setUser(authUser);
          setLoading(false);
        }
      });

      setUnsubscribe(() => unsub);
    } catch (error) {
      console.error('Error inicializando AuthProvider:', error);
      if (isMounted) {
        setLoading(false);
      }
    }

    // Cleanup
    return () => {
      isMounted = false;
      if (unsubscribe) {
        console.log('AuthProvider: Limpiando listener');
        unsubscribe();
      }
    };
  }, []);

  // Valores que se proporcionarán a los componentes
  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    userId: user?.uid || null,
    userEmail: user?.email || null,
    userName: user?.displayName || user?.email || null
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
