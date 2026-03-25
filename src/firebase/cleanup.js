import { 
  collection, 
  getDocs, 
  deleteDoc, 
  doc,
  writeBatch 
} from 'firebase/firestore';
import { db } from './config';

/**
 * Limpia completamente una colección específica
 */
export const cleanCollection = async (collectionName) => {
  try {
    console.log(`Iniciando limpieza de colección: ${collectionName}`);
    
    const collectionRef = collection(db, collectionName);
    const snapshot = await getDocs(collectionRef);
    
    if (snapshot.empty) {
      console.log(`Colección ${collectionName} ya está vacía`);
      return { success: true, deletedCount: 0 };
    }

    const batch = writeBatch(db);
    let deletedCount = 0;

    snapshot.forEach((doc) => {
      batch.delete(doc.ref);
      deletedCount++;
    });

    await batch.commit();
    console.log(`✓ Colección ${collectionName} limpiada. Documentos eliminados: ${deletedCount}`);
    
    return { success: true, deletedCount };
  } catch (error) {
    console.error(`Error al limpiar colección ${collectionName}:`, error);
    return { success: false, error: error.message };
  }
};

/**
 * Limpia todas las subcolecciones de un usuario
 */
export const cleanUserSubcollections = async (userId) => {
  try {
    console.log(`Limpiando subcolecciones del usuario: ${userId}`);
    
    const subcollections = ['activities', 'friends', 'received_invitations', 'sent_invitations'];
    const results = {};

    for (const subcoll of subcollections) {
      try {
        const subcollRef = collection(db, 'users', userId, subcoll);
        const snapshot = await getDocs(subcollRef);
        
        if (!snapshot.empty) {
          const batch = writeBatch(db);
          let count = 0;

          snapshot.forEach((doc) => {
            batch.delete(doc.ref);
            count++;
          });

          await batch.commit();
          results[subcoll] = count;
          console.log(`  ✓ ${subcoll}: ${count} documentos eliminados`);
        }
      } catch (error) {
        console.warn(`  No se encontró subcolección ${subcoll}`);
        results[subcoll] = 0;
      }
    }

    return { success: true, results };
  } catch (error) {
    console.error(`Error al limpiar subcolecciones del usuario:`, error);
    return { success: false, error: error.message };
  }
};

/**
 * Limpia la colección de usuarios y todas sus subcolecciones
 */
export const cleanAllUsers = async () => {
  try {
    console.log('Iniciando limpieza de todos los usuarios...');
    
    const usersRef = collection(db, 'users');
    const snapshot = await getDocs(usersRef);
    
    if (snapshot.empty) {
      console.log('No hay usuarios para limpiar');
      return { success: true, totalUsers: 0, details: [] };
    }

    const details = [];
    let totalUsers = 0;

    // Limpiar subcolecciones de cada usuario
    for (const userDoc of snapshot.docs) {
      const userId = userDoc.id;
      console.log(`Limpiando usuario: ${userId}`);
      
      const subcollResult = await cleanUserSubcollections(userId);
      details.push({
        userId,
        subcollections: subcollResult.results
      });
      totalUsers++;
    }

    // Eliminar todos los documentos de usuarios
    const batch = writeBatch(db);
    snapshot.forEach((doc) => {
      batch.delete(doc.ref);
    });
    await batch.commit();

    console.log(`✓ ${totalUsers} usuarios y sus subcolecciones eliminados`);
    
    return { success: true, totalUsers, details };
  } catch (error) {
    console.error('Error al limpiar usuarios:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Limpia todas las colecciones principales
 */
export const cleanAllCollections = async () => {
  try {
    console.log('Iniciando limpieza de todas las colecciones...');
    
    // Primero limpiar los usuarios y sus subcolecciones
    const usersResult = await cleanAllUsers();
    
    if (!usersResult.success) {
      return { success: false, error: usersResult.error };
    }

    // Colecciones a limpiar
    const collections = ['activities', 'friendships', 'invitations'];
    const results = {};

    for (const collName of collections) {
      const result = await cleanCollection(collName);
      results[collName] = result;
    }

    console.log('✓ Limpieza de base de datos completada');
    
    return {
      success: true,
      users: usersResult,
      collections: results
    };
  } catch (error) {
    console.error('Error fatal en limpieza:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Obtiene estadísticas de la base de datos
 */
export const getDatabaseStats = async () => {
  try {
    console.log('Obteniendo estadísticas de la base de datos...');
    
    const stats = {};

    // Colecciones principales
    const mainCollections = ['users', 'activities', 'friendships', 'invitations'];
    
    for (const collName of mainCollections) {
      try {
        const collRef = collection(db, collName);
        const snapshot = await getDocs(collRef);
        stats[collName] = snapshot.size;
        
        // Si es usuarios, contar también subcolecciones
        if (collName === 'users') {
          let totalActivities = 0;
          let totalFriends = 0;
          let totalInvitations = 0;

          for (const userDoc of snapshot.docs) {
            const userId = userDoc.id;
            
            try {
              const actRef = collection(db, 'users', userId, 'activities');
              const actSnap = await getDocs(actRef);
              totalActivities += actSnap.size;
            } catch (e) {}
            
            try {
              const frRef = collection(db, 'users', userId, 'friends');
              const frSnap = await getDocs(frRef);
              totalFriends += frSnap.size;
            } catch (e) {}
            
            try {
              const invRef = collection(db, 'users', userId, 'received_invitations');
              const invSnap = await getDocs(invRef);
              totalInvitations += invSnap.size;
            } catch (e) {}
          }

          stats['users_activities'] = totalActivities;
          stats['users_friends'] = totalFriends;
          stats['users_invitations'] = totalInvitations;
        }
      } catch (error) {
        stats[collName] = 0;
      }
    }

    console.log('Estadísticas:', stats);
    return { success: true, stats };
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    return { success: false, error: error.message };
  }
};
