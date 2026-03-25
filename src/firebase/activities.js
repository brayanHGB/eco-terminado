import { 
  collection, 
  addDoc, 
  getDocs, 
  deleteDoc, 
  doc, 
  query, 
  orderBy, 
  where,
  Timestamp 
} from 'firebase/firestore';
import { db } from './config';
import { getCurrentUser } from './auth';

// Función para agregar una nueva actividad - ahora en subcolección
export const addActivity = async (activityData) => {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      console.error('Error: Usuario no autenticado en addActivity');
      throw new Error('Usuario no autenticado. Por favor inicia sesión.');
    }

    if (!currentUser.uid) {
      throw new Error('Error: El usuario no tiene UID válido');
    }

    console.log('Agregando actividad para usuario:', currentUser.uid, currentUser.email);

    // Guardar en users/[uid]/activities
    const activitiesRef = collection(db, 'users', currentUser.uid, 'activities');
    const docRef = await addDoc(activitiesRef, {
      ...activityData,
      createdAt: Timestamp.now(),
      userId: currentUser.uid,
      userEmail: currentUser.email,
      userName: currentUser.displayName || currentUser.email
    });
    
    console.log('Actividad agregada exitosamente:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error al agregar actividad:', error);
    throw error;
  }
};

// Función para obtener todas las actividades del usuario - desde subcolección
export const getUserActivities = async (userId = null) => {
  try {
    const currentUser = getCurrentUser();
    const targetUserId = userId || (currentUser ? currentUser.uid : null);
    
    if (!targetUserId) {
      console.warn('getUserActivities: No hay userId disponible');
      return [];
    }

    console.log('Buscando actividades para usuario:', targetUserId);

    // Leer desde users/[uid]/activities
    const activitiesRef = collection(db, 'users', targetUserId, 'activities');
    const q = query(activitiesRef, orderBy('createdAt', 'desc'));
    
    const querySnapshot = await getDocs(q);
    console.log(`Encontradas ${querySnapshot.size} actividades para ${targetUserId}`);
    
    const activities = [];
    querySnapshot.forEach((doc) => {
      activities.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    return activities;
  } catch (error) {
    console.error('Error al obtener actividades:', error);
    return [];
  }
};

// Función para eliminar una actividad
export const deleteActivity = async (activityId, userId = null) => {
  try {
    const currentUser = getCurrentUser();
    const targetUserId = userId || (currentUser ? currentUser.uid : null);

    if (!targetUserId) {
      throw new Error('Usuario no autenticado');
    }

    await deleteDoc(doc(db, 'users', targetUserId, 'activities', activityId));
    console.log('Actividad eliminada:', activityId);
  } catch (error) {
    console.error('Error al eliminar actividad:', error);
    throw error;
  }
};

// Función para calcular CO2 basado en categoría, tipo y cantidad
export const calculateCO2 = (category, type, quantity) => {
  const emissions = {
    meals: {
      'Carne': 1.8,
      'Pollo': 0.8,
      'Pescado': 0.6,
      'Vegetariana': 0.3,
      'Vegana': 0.1
    },
    transport: {
      'Auto': 0.2, // kg CO2 per km
      'Bus': 0.04,
      'Bicicleta': 0,
      'A pie': 0,
      'Moto': 0.1,
      'Taxi': 0.15
    },
    energy: {
      'Electricidad': 0.5, // kg CO2 per kWh
      'Gas': 2.0 // kg CO2 per m³
    }
  };

  console.log(`Calculando CO2 para: categoría=${category}, tipo=${type}, cantidad=${quantity}`);
  const result = emissions[category]?.[type] ? emissions[category][type] * quantity : 0;
  console.log(`Resultado CO2: ${result} kg`);
  return result;
};
