// Script para verificar conexión a Firebase
import { db, auth } from '../firebase/config.js';
import { collection, getDocs } from 'firebase/firestore';

export const verifyFirebaseConnection = async () => {
  console.log('🔍 Verificando conexión a Firebase...\n');
  
  try {
    // Verificar configuración
    console.log('✅ Configuración de Firebase cargada');
    console.log(`   - Project ID: ${db.app.options.projectId}`);
    console.log(`   - Auth Domain: ${auth.currentUser?.email || 'No autenticado'}\n`);
    
    // Intentar acceder a Firestore
    console.log('📡 Intentando conectar a Firestore...');
    const activitiesRef = collection(db, 'activities');
    const snapshot = await getDocs(activitiesRef);
    
    console.log(`✅ Conexión a Firestore EXITOSA`);
    console.log(`   - Documentos en colección 'activities': ${snapshot.size}`);
    
    // Mostrar primer documento como prueba
    if (snapshot.size > 0) {
      const firstDoc = snapshot.docs[0];
      console.log(`\n📊 Ejemplo de documento:`);
      console.log(`   - ID: ${firstDoc.id}`);
      console.log(`   - Datos: ${JSON.stringify(firstDoc.data()).substring(0, 100)}...`);
    }
    
    console.log('\n🎉 ¡FIREBASE ESTÁ CORRECTAMENTE CONECTADO!');
    return { connected: true, docCount: snapshot.size };
    
  } catch (error) {
    console.error('❌ ERROR al conectar a Firebase:', error.message);
    console.error('   Código:', error.code);
    return { connected: false, error: error.message };
  }
};

// Ejecutar automáticamente
verifyFirebaseConnection();
