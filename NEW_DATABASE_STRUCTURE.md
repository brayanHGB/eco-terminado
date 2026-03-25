# Nueva Estructura de Firebase - EcoTracker

## 📊 Descripción de la Nueva Estructura

La base de datos ha sido reorganizada para mejor escalabilidad y seguridad. La nueva estructura es:

```
users/ (colección principal)
├─ [userId] (documento por usuario)
│  ├─ email: string
│  ├─ displayName: string
│  ├─ createdAt: timestamp
│  ├─ activities/ (subcolección)
│  │  ├─ [activityId]
│  │  │  ├─ category: "meals" | "transport" | "energy"
│  │  │  ├─ type: string (ej: "Pollo", "Auto", "Solar")
│  │  │  ├─ quantity: number
│  │  │  ├─ co2: number (kg CO2)
│  │  │  ├─ createdAt: timestamp
│  │  │  └─ ...otros campos
│  │  └─ [...más actividades]
│  │
│  └─ friends/ (subcolección)
│     ├─ [friendDocID]
│     │  ├─ friendId: string (uid del amigo)
│     │  ├─ addedAt: timestamp
│     │  └─ status: "active"
│     └─ [...más amigos]
│
├─ received_invitations/ (subcolección optional)
│  ├─ [invitationId]
│  │  ├─ recipientEmail: string
│  │  ├─ status: "pending" | "accepted" | "rejected"
│  │  └─ createdAt: timestamp
│
└─ [...más usuarios]
```

## 🔄 Cambios de la Estructura Antigua

### Antes (Antiguo)
```
activities/ (colección)
├─ [docId]
│  ├─ userId: string
│  ├─ category: string
│  └─ ...datos

friendships/ (colección)
├─ [docId]
│  ├─ user1: string
│  ├─ user2: string
│  └─ createdAt

invitations/ (colección)
├─ [docId]
│  ├─ from: string
│  ├─ recipientEmail: string
│  ├─ status: string
│  └─ createdAt
```

### Ahora (Nuevo)
```
users/
├─ [userId]/
│  ├─ activities/ (subcolección)
│  ├─ friends/ (subcolección)
│  └─ received_invitations/ (subcolección)
```

## 📚 Funciones Actualizadas

### 1. **activities.js**

#### `addActivity(activityData)`
```javascript
// Antes: Guardaba en colección "activities"
// Ahora: Guarda en users/[uid]/activities

const activityId = await addActivity({
  category: 'meals',
  type: 'Pollo',
  quantity: 1,
  co2: 0.8
});
```

#### `getUserActivities(userId?)`
```javascript
// Antes: Usaba query en colección "activities" con where('userId', '==', uid)
// Ahora: Lee directamente de users/[uid]/activities

const activities = await getUserActivities(userId);
// Devuelve array de actividades del usuario
```

#### `deleteActivity(activityId, userId?)`
```javascript
// Antes: Eliminaba de colección "activities"
// Ahora: Elimina de users/[uid]/activities/[activityId]

await deleteActivity(activityId, userId);
```

### 2. **friends.js**

#### `sendFriendInvitation(recipientEmail)`
```javascript
// Antes: Guardaba en colección "invitations"
// Ahora: Guarda en users/[currentUserId]/sent_invitations

const inviteId = await sendFriendInvitation('amigo@email.com');
```

#### `getPendingInvitations()`
```javascript
// Antes: Usaba query en colección "invitations" con where('recipientEmail', '==', email)
// Ahora: Lee de users/[uid]/received_invitations

const invites = await getPendingInvitations();
```

#### `getUserFriends(userId?)`
```javascript
// Antes: Usaba query en colección "friendships"
// Ahora: Lee de users/[uid]/friends

const friendIds = await getUserFriends(userId);
// Devuelve array de IDs de amigos
```

#### `getFriendsWithCO2()`
```javascript
// Antes: Buscaba en colección "activities" para cada amigo
// Ahora: Lee de users/[friendId]/activities

const friendsRanking = await getFriendsWithCO2();
// Devuelve array con datos y CO2 de cada amigo
```

#### `removeFriend(friendId)`
```javascript
// Nueva función para eliminar amigos
// Elimina la relación bidireccional

await removeFriend(friendId);
```

## 🛠️ Migración de Datos

### Método 1: Usar Automáticamente
Las funciones nuevas funcionan con la estructura nueva. Solo usa la interfaz normalmente.

### Método 2: Migración Manual (Recomendado)

Visita: **http://localhost:5174/migration**

Opción 1: **Migrar Actividades**
- Copia datos de la colección antigua `activities` a `users/[uid]/activities`
- Tiempo: Depende de cantidad de datos

Opción 2: **Migrar Amistades**
- Copia datos de colecciones `friendships` e `invitations`
- Crea la estructura de subcolecciones

Opción 3: **Migrar Todo**
- Ejecuta ambas migraciones automáticamente
- Recomendado como primer paso

### Método 3: Programática
```javascript
import { runAllMigrations } from './firebase/migration';

const result = await runAllMigrations();
console.log(result);
// {
//   success: true,
//   activities: { migratedCount: 50, ... },
//   friends: { friendsMigratedCount: 30, ... }
// }
```

## 📋 Ventajas de la Nueva Estructura

✅ **Seguridad**: Cada usuario solo puede ver sus datos (Firestore Rules)
✅ **Escalabilidad**: Mejor particionamiento de datos
✅ **Queries más rápidas**: Menos documentos por search
✅ **Menos costos**: Queries más eficientes
✅ **Mejor organización**: Datos relacionados junto al usuario
✅ **Datos históricos**: Fácil acceder a datos pasados

## Cambios en los componentes

### Profile.jsx
```javascript
// Sigue usando getUserActivities() - funciona igual
const userActs = await getUserActivities(user.uid);
```

### Ranking.jsx
```javascript
// Sigue usando getFriendsWithCO2() - estructura interna cambió
const friendsData = await getFriendsWithCO2();
```

### Actividades_Firebase.jsx
```javascript
// Sigue usando los mismos métodos
await addActivity(activityData);
const activities = await getUserActivities();
```

## 🐛 Troubleshooting

### "Activities no se cargan"
1. ✅ Verifica que user.uid esté disponible
2. ✅ Corre la migración desde http://localhost:5174/migration
3. ✅ Revisa console (F12) para más detalles

### "Friends no aparecen en Ranking"
1. ✅ Asegúrate que las amistades fueron migrradas
2. ✅ Verifica que ambos usuarios tengan la relación en users/[uid]/friends
3. ✅ Usa /audit para ver la estructura actual de datos

### "Invitaciones no llegan"
1. ✅ Las invitaciones se guardan con el email del destinatario
2. ✅ Cuando el destinatario inicia sesión, verá sus invitaciones
3. ✅ Revisa users/[recipient_uid]/received_invitations

## 📞 Contacto / Ayuda

Para problemas específicos:
1. Visita **http://localhost:5174/audit** - Ve toda la estructura
2. Visita **http://localhost:5174/diagnostic** - Diagnósticos por usuario
3. Visita **http://localhost:5174/recuperar** - Recupera datos antiguos

---

**Última actualización**: 2026-03-25
**Versión de Estructura**: 2.0
