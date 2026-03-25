import { collection, getDocs } from 'firebase/firestore';
import { db } from './firebase/config';

export const exportarColeccionJSON = async (nombreColeccion) => {
  try {
    console.log(`Exportando colección: ${nombreColeccion}`);
    const snap = await getDocs(collection(db, nombreColeccion));
    
    const datos = [];
    snap.forEach(doc => {
      datos.push({
        id: doc.id,
        ...doc.data()
      });
    });

    const json = JSON.stringify(datos, null, 2);
    console.log(`Total de documentos: ${datos.length}`);
    console.log('==== JSON PARA COPIAR ====');
    console.log(json);
    console.log('==== FIN JSON ====');
    
    // Copiar al portapapeles
    navigator.clipboard.writeText(json).then(() => {
      console.log('✓ JSON copiado al portapapeles');
    });

    return json;
  } catch (error) {
    console.error('Error exportando:', error);
  }
};

// Llama esto desde la consola del navegador:
// import { exportarColeccionJSON } from './src/firebase/export.js'
// exportarColeccionJSON('activities')
