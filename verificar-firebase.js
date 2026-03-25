import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDyfnf3UxMg2vKTX5O2Y9x4GOiOwEv0VQE",
  authDomain: "ecohack-7c5e5.firebaseapp.com",
  projectId: "ecohack-7c5e5",
  storageBucket: "ecohack-7c5e5.firebasestorage.app",
  messagingSenderId: "612015527265",
  appId: "1:612015527265:web:3945a2bfc79d049c552120"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function verificarColecciones() {
  console.log('\n=== VERIFICANDO FIREBASE ===\n');
  
  const colecciones = ['activities', 'friendships', 'invitations', 'users', 'profiles'];
  
  for (const nombreColeccion of colecciones) {
    try {
      console.log(`\n📂 Colección: ${nombreColeccion}`);
      const snap = await getDocs(collection(db, nombreColeccion));
      
      if (snap.size === 0) {
        console.log('   ❌ VACÍA (0 documentos)');
      } else {
        console.log(`   ✅ CONTIENE ${snap.size} documentos`);
        
        // Mostrar primer documento como muestra
        const primerDoc = snap.docs[0];
        console.log(`   Primer documento ID: ${primerDoc.id}`);
        console.log(`   Datos: ${JSON.stringify(primerDoc.data()).substring(0, 100)}...`);
      }
    } catch (error) {
      console.log(`   ⚠️  Error o no existe: ${error.message}`);
    }
  }
  
  console.log('\n=== FIN ===\n');
  process.exit(0);
}

verificarColecciones();
