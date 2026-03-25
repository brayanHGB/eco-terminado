# 🔥 Configuración de Firebase para EcoTracker

## 🚀 Pasos para configurar Firebase

### 1. Crear proyecto en Firebase Console
1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Haz clic en "Crear un proyecto"
3. Sigue los pasos del asistente

### 2. Configurar Firestore Database
1. En tu proyecto de Firebase, ve a "Firestore Database"
2. Haz clic en "Crear base de datos"
3. Selecciona "Empezar en modo de prueba" para desarrollo

### 3. Obtener configuración del proyecto
1. Ve a "Configuración del proyecto" (ícono de engranaje)
2. En la pestaña "General", busca "Tus aplicaciones"
3. Haz clic en "Agregar aplicación web" (ícono </>)
4. Registra tu aplicación con el nombre "EcoTracker"
5. Copia la configuración que aparece

### 4. Configurar variables de entorno
1. Edita el archivo `.env.local` en la raíz del proyecto
2. Reemplaza los valores de ejemplo con tu configuración:

```env
VITE_FIREBASE_API_KEY=tu-api-key-aquí
VITE_FIREBASE_AUTH_DOMAIN=tu-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu-project-id
VITE_FIREBASE_STORAGE_BUCKET=tu-project-id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=tu-app-id-aquí
```

### 5. Configurar reglas de Firestore (opcional para desarrollo)
En la consola de Firebase, ve a Firestore Database > Reglas y usa:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Permitir lectura/escritura solo durante desarrollo
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

### 6. Reiniciar el servidor de desarrollo
```bash
npm run dev
```

## 📋 Estructura de datos en Firestore

Las actividades se guardan en la colección `activities` con esta estructura:

```javascript
{
  category: 'meals' | 'transport' | 'energy',
  type: string,              // Ej: 'Pollo', 'Auto', 'Electricidad'
  quantity: number,          // Cantidad
  datetime: string,          // Fecha y hora ISO
  co2: number,              // CO2 calculado en kg
  unit: string,             // Unidad de medida
  userId: string,           // ID del usuario
  createdAt: Timestamp      // Timestamp de Firebase
}
```

## 🔧 Funcionalidades implementadas

- ✅ **Agregar actividades**: Comidas, transporte y energía
- ✅ **Calcular CO2**: Automático basado en tipo y cantidad
- ✅ **Historial**: Ver todas las actividades registradas
- ✅ **Eliminar**: Borrar actividades del historial
- ✅ **Tiempo real**: Los datos se sincronizan inmediatamente
- ✅ **Validación**: Formularios con validación de campos requeridos

## 🎯 Próximos pasos sugeridos

1. **Autenticación**: Implementar login real con Firebase Auth
2. **Dashboard**: Conectar estadísticas con datos reales
3. **Gráficos**: Agregar visualización de datos
4. **PWA**: Convertir en Progressive Web App
5. **Notificaciones**: Recordatorios para registrar actividades

## 📞 Soporte

Si tienes problemas:
1. Verifica que las credenciales en `.env.local` sean correctas
2. Asegúrate de que Firestore esté habilitado en tu proyecto
3. Revisa la consola del navegador para errores específicos
