import { 
  collection, 
  addDoc, 
  getDocs, 
  deleteDoc, 
  doc, 
  query, 
  where,
  updateDoc,
  serverTimestamp,
  getDoc,
  setDoc
} from 'firebase/firestore';
import { db } from './config';
import { getCurrentUser } from './auth';
import { getUserActivities } from './activities';

// Estructura nueva: users/[uid]/friends (subcolección)
// Estructura: users/[uid]/received_invitations (subcolección para invitaciones recibidas)

// Función auxiliar para obtener UID por email
const getUserIdByEmail = async (email) => {
  try {
    const usersRef = collection(db, 'users');
    const snapshot = await getDocs(usersRef);
    
    let foundUserId = null;
    snapshot.forEach(doc => {
      const userData = doc.data();
      if (userData.email === email) {
        foundUserId = doc.id;
      }
    });
    
    return foundUserId;
  } catch (error) {
    console.error('Error buscando usuario por email:', error);
    return null;
  }
};

// Enviar invitación de amistad
export const sendFriendInvitation = async (recipientEmail) => {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      throw new Error('Usuario no autenticado');
    }

    if (currentUser.email === recipientEmail) {
      throw new Error('No puedes enviarte una invitación a ti mismo');
    }

    console.log('Buscando usuario con email:', recipientEmail);
    
    // Buscar el UID del usuario destinatario por su email
    const recipientUid = await getUserIdByEmail(recipientEmail);
    
    if (!recipientUid) {
      console.warn('Usuario no encontrado, guardando invitación con email');
      // Si no existe el usuario aún, guardar en sent_invitations
      // Se transferirá cuando el usuario se registre
      const inviteRef = await addDoc(
        collection(db, 'users', currentUser.uid, 'sent_invitations'),
        {
          recipientEmail: recipientEmail,
          status: 'pending',
          createdAt: serverTimestamp()
        }
      );
      console.log('Invitación pendiente guardada (usuario no existe aún)');
      return inviteRef.id;
    }

    // Si existe el usuario, guardar en su received_invitations
    console.log('Usuario encontrado:', recipientUid);
    
    const invitationData = {
      from: currentUser.uid,
      fromName: currentUser.displayName || currentUser.email,
      fromEmail: currentUser.email,
      recipientEmail: recipientEmail,
      status: 'pending',
      createdAt: serverTimestamp()
    };

    // Guardar en received_invitations del destinatario
    const recipientInviteRef = await addDoc(
      collection(db, 'users', recipientUid, 'received_invitations'),
      invitationData
    );

    // También guardar en sent_invitations del que envía
    await addDoc(
      collection(db, 'users', currentUser.uid, 'sent_invitations'),
      {
        recipientEmail: recipientEmail,
        recipientUid: recipientUid,
        status: 'pending',
        createdAt: serverTimestamp()
      }
    );

    console.log('Invitación enviada exitosamente a:', recipientEmail);
    return recipientInviteRef.id;
  } catch (error) {
    console.error('Error al enviar invitación:', error);
    throw error;
  }
};

// Obtener invitaciones pendientes para el usuario actual
export const getPendingInvitations = async () => {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      console.warn('Usuario no autenticado en getPendingInvitations');
      return [];
    }

    // Crear documento de usuario si no existe
    const userRef = doc(db, 'users', currentUser.uid);
    const userDoc = await getDoc(userRef);
    
    if (!userDoc.exists()) {
      try {
        // Crear documento de usuario con setDoc
        await setDoc(userRef, {
          email: currentUser.email,
          displayName: currentUser.displayName || currentUser.email,
          createdAt: serverTimestamp()
        }, { merge: true });
        console.log('✓ Documento de usuario creado:', currentUser.uid);
      } catch (e) {
        console.error('Error creando documento de usuario:', e);
      }
    }

    // Obtener todas las invitaciones recibidas
    const invitationsRef = collection(db, 'users', currentUser.uid, 'received_invitations');
    const snapshot = await getDocs(invitationsRef);
    
    const invitations = [];
    snapshot.forEach((doc) => {
      invitations.push({
        id: doc.id,
        ...doc.data()
      });
    });

    console.log('Invitaciones pendientes cargadas:', invitations.length);
    return invitations;
  } catch (error) {
    console.error('Error al obtener invitaciones:', error);
    return [];
  }
};

// Aceptar invitación de amistad
export const acceptFriendInvitation = async (invitationId, fromUserId) => {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      throw new Error('Usuario no autenticado');
    }

    // Agregar amigo a subcolección friends del usuario actual
    await addDoc(
      collection(db, 'users', currentUser.uid, 'friends'),
      {
        friendId: fromUserId,
        addedAt: serverTimestamp(),
        status: 'active'
      }
    );

    // Agregar amigo a subcolección friends del otro usuario
    await addDoc(
      collection(db, 'users', fromUserId, 'friends'),
      {
        friendId: currentUser.uid,
        addedAt: serverTimestamp(),
        status: 'active'
      }
    );

    // Eliminar invitación
    await deleteDoc(
      doc(db, 'users', currentUser.uid, 'received_invitations', invitationId)
    );

    console.log('Amigo agregado exitosamente');
    return true;
  } catch (error) {
    console.error('Error al aceptar invitación:', error);
    throw error;
  }
};

// Rechazar invitación
export const rejectFriendInvitation = async (invitationId) => {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      throw new Error('Usuario no autenticado');
    }

    await deleteDoc(
      doc(db, 'users', currentUser.uid, 'received_invitations', invitationId)
    );

    console.log('Invitación rechazada');
    return true;
  } catch (error) {
    console.error('Error al rechazar invitación:', error);
    throw error;
  }
};

// Obtener IDs de amigos del usuario
export const getUserFriends = async (userId = null) => {
  try {
    const currentUser = getCurrentUser();
    const targetUserId = userId || (currentUser ? currentUser.uid : null);

    if (!targetUserId) {
      throw new Error('Usuario no autenticado');
    }

    const friendsRef = collection(db, 'users', targetUserId, 'friends');
    const snapshot = await getDocs(friendsRef);
    
    const friendIds = [];
    snapshot.forEach((doc) => {
      if (doc.data().friendId) {
        friendIds.push(doc.data().friendId);
      }
    });

    console.log(`Amigos encontrados para ${targetUserId}:`, friendIds.length);
    return friendIds;
  } catch (error) {
    console.error('Error al obtener amigos:', error);
    return [];
  }
};

// Obtener datos de amigos con ranking de CO2
export const getFriendsWithCO2 = async () => {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      throw new Error('Usuario no autenticado');
    }

    // Obtener lista de amigos
    const friendIds = await getUserFriends(currentUser.uid);
    
    if (friendIds.length === 0) {
      console.log('No hay amigos');
      return [];
    }

    // Para cada amigo, obtener sus actividades y calcular CO2 total
    const friendsData = [];
    
    for (const friendId of friendIds) {
      try {
        // Obtener actividades del amigo desde users/[friendId]/activities
        const activities = await getUserActivities(friendId);
        
        // Calcular CO2 total
        let totalCO2 = 0;
        activities.forEach((activity) => {
          totalCO2 += activity.co2 || 0;
        });

        // Obtener datos del usuario amigo
        const friendUserRef = doc(db, 'users', friendId);
        const friendUserDoc = await getDoc(friendUserRef);
        const friendData = friendUserDoc.data() || {};

        friendsData.push({
          id: friendId,
          name: friendData.displayName || friendData.email || 'Anónimo',
          email: friendData.email || 'N/A',
          co2: parseFloat(totalCO2.toFixed(2)),
          activitiesCount: activities.length
        });
      } catch (error) {
        console.error(`Error al obtener datos del amigo ${friendId}:`, error);
      }
    }

    // Ordenar por CO2 ascendente (menor CO2 = mejor)
    friendsData.sort((a, b) => a.totalCO2 - b.totalCO2);

    console.log('Amigos con CO2:', friendsData);
    return friendsData;
  } catch (error) {
    console.error('Error al obtener amigos con CO2:', error);
    return [];
  }
};

// Eliminar un amigo
export const removeFriend = async (friendId) => {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      throw new Error('Usuario no autenticado');
    }

    // Buscar y eliminar la relación de amistad en ambos sentidos
    const friendsRef = collection(db, 'users', currentUser.uid, 'friends');
    const q = query(friendsRef, where('friendId', '==', friendId));
    const snapshot = await getDocs(q);

    snapshot.forEach(async (docSnap) => {
      await deleteDoc(doc(db, 'users', currentUser.uid, 'friends', docSnap.id));
    });

    // Eliminar también del otro usuario
    const reverseFriendsRef = collection(db, 'users', friendId, 'friends');
    const q2 = query(reverseFriendsRef, where('friendId', '==', currentUser.uid));
    const snapshot2 = await getDocs(q2);

    snapshot2.forEach(async (docSnap) => {
      await deleteDoc(doc(db, 'users', friendId, 'friends', docSnap.id));
    });

    console.log('Amigo eliminado');
    return true;
  } catch (error) {
    console.error('Error al eliminar amigo:', error);
    throw error;
  }
};
