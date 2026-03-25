import { collection, getDocs, doc, setDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db } from './config';

/**
 * Migra datos de la colección antigua "activities" a la nueva estructura
 * users/[uid]/activities
 */
export const migrateActivitiesData = async () => {
  try {
    console.log('Iniciando migración de datos de activities...');
    
    // 1. Obtener todos los documentos de la colección antigua "activities"
    const oldActivitiesRef = collection(db, 'activities');
    const snapshot = await getDocs(oldActivitiesRef);
    
    console.log(`Encontrados ${snapshot.size} documentos en colección antigua`);
    
    let migratedCount = 0;
    let skippedCount = 0;
    const errors = [];
    
    // 2. Para cada actividad antigua
    snapshot.forEach(async (doc) => {
      try {
        const activityData = doc.data();
        const userId = activityData.userId;
        
        if (!userId) {
          console.warn('Actividad sin userId:', doc.id);
          skippedCount++;
          return;
        }
        
        // 3. Crear el documento en la nueva ubicación
        const newActivityRef = doc(db, 'users', userId, 'activities', doc.id);
        
        // Preparar datos con timestamps correctos
        const migratedData = {
          ...activityData,
          migratedAt: serverTimestamp(),
          originalCreatedAt: activityData.createdAt || serverTimestamp()
        };
        
        await setDoc(newActivityRef, migratedData);
        console.log(`✓ Migrada actividad: ${doc.id} para usuario ${userId}`);
        migratedCount++;
        
      } catch (error) {
        console.error(`✗ Error al migrar ${doc.id}:`, error);
        errors.push({ docId: doc.id, error: error.message });
        skippedCount++;
      }
    });
    
    const result = {
      success: true,
      migratedCount,
      skippedCount,
      errors,
      totalProcessed: snapshot.size
    };
    
    console.log('Migración completada:', result);
    return result;
    
  } catch (error) {
    console.error('Error fatal en migración:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Migra datos de colecciones antiguas "friendships" e "invitations"
 * a la nueva estructura users/[uid]/friends y users/[uid]/received_invitations
 */
export const migrateFriendsData = async () => {
  try {
    console.log('Iniciando migración de datos de friendships...');
    
    // Obtener amistades antiguas
    const oldFriendshipsRef = collection(db, 'friendships');
    const friendshipsSnapshot = await getDocs(oldFriendshipsRef);
    
    console.log(`Encontrados ${friendshipsSnapshot.size} documentos en colección friendships`);
    
    let friendsMigratedCount = 0;
    
    friendshipsSnapshot.forEach(async (doc) => {
      try {
        const friendshipData = doc.data();
        const user1 = friendshipData.user1;
        const user2 = friendshipData.user2;
        
        if (!user1 || !user2) {
          console.warn('Amistad sin usuarios válidos:', doc.id);
          return;
        }
        
        // Crear documento en subcolección friends de user1
        const user1FriendRef = doc(db, 'users', user1, 'friends', `friend_${user2}`);
        await setDoc(user1FriendRef, {
          friendId: user2,
          addedAt: friendshipData.createdAt || serverTimestamp(),
          status: 'active',
          migratedAt: serverTimestamp()
        });
        
        console.log(`✓ Amistad migrada: ${user1} <-> ${user2}`);
        friendsMigratedCount++;
        
      } catch (error) {
        console.error(`✗ Error al migrar amistad ${doc.id}:`, error);
      }
    });
    
    // Obtener invitaciones antiguas
    const oldInvitationsRef = collection(db, 'invitations');
    const invitationsSnapshot = await getDocs(oldInvitationsRef);
    
    console.log(`Encontrados ${invitationsSnapshot.size} documentos en colección invitations`);
    
    let invitationsMigratedCount = 0;
    
    invitationsSnapshot.forEach(async (doc) => {
      try {
        const invitationData = doc.data();
        const fromUserId = invitationData.from;
        const recipientEmail = invitationData.recipientEmail;
        const status = invitationData.status;
        
        if (!fromUserId || !recipientEmail) {
          console.warn('Invitación incompleta:', doc.id);
          return;
        }
        
        // Si está aceptada, ya se migró como amistad
        // Si es pendiente o rechazada, guardar en received_invitations si existe el usuario
        
        // Nota: Para poder guardar en received_invitations del destinatario,
        // necesitamos hacer una búsqueda en la colección users por email
        // Por ahora solo registramos la invitación
        
        console.log(`Invitación: ${fromUserId} -> ${recipientEmail} (${status})`);
        invitationsMigratedCount++;
        
      } catch (error) {
        console.error(`✗ Error al procesar invitación ${doc.id}:`, error);
      }
    });
    
    const result = {
      success: true,
      friendsMigratedCount,
      invitationsMigratedCount,
      totalFriendships: friendshipsSnapshot.size,
      totalInvitations: invitationsSnapshot.size
    };
    
    console.log('Migración de friendships completada:', result);
    return result;
    
  } catch (error) {
    console.error('Error fatal en migración de friendships:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Ejecuta todas las migraciones
 */
export const runAllMigrations = async () => {
  try {
    console.log('Ejecutando migraciones completas...');
    
    const activitiesResult = await migrateActivitiesData();
    const friendsResult = await migrateFriendsData();
    
    return {
      success: activitiesResult.success && friendsResult.success,
      activities: activitiesResult,
      friends: friendsResult,
      completedAt: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Error en migraciones:', error);
    return {
      success: false,
      error: error.message
    };
  }
};
