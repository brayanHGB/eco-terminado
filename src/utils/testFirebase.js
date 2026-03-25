// Script de prueba para Firebase - EcoTracker
// Este archivo prueba la conexión y creación de datos en Firebase

import { addActivity, getUserActivities, calculateCO2 } from '../firebase/activities.js';

// Función para probar todas las categorías
export const testFirebaseConnection = async () => {
  console.log('🔥 Iniciando pruebas de Firebase...');

  try {
    // Datos de prueba para cada categoría
    const testActivities = [
      {
        category: 'meals',
        type: 'Pollo',
        quantity: 1,
        datetime: new Date().toISOString().slice(0, 16),
        co2: calculateCO2('meals', 'Pollo', 1),
        unit: 'porciones'
      },
      {
        category: 'transport', 
        type: 'Auto',
        quantity: 10,
        datetime: new Date().toISOString().slice(0, 16),
        co2: calculateCO2('transport', 'Auto', 10),
        unit: 'km'
      },
      {
        category: 'energy',
        type: 'Electricidad',
        quantity: 5,
        datetime: new Date().toISOString().slice(0, 10),
        co2: calculateCO2('energy', 'Electricidad', 5),
        unit: 'kWh'
      }
    ];

    // Agregar actividades de prueba
    console.log('📝 Agregando actividades de prueba...');
    
    for (const activity of testActivities) {
      try {
        const id = await addActivity(activity);
        console.log(`✅ ${activity.category} agregada con ID: ${id}`);
        console.log(`   └─ CO2: ${activity.co2} kg`);
      } catch (error) {
        console.error(`❌ Error agregando ${activity.category}:`, error);
      }
    }

    // Obtener y mostrar actividades
    console.log('\n📋 Obteniendo actividades desde Firebase...');
    const activities = await getUserActivities();
    console.log(`✅ Se encontraron ${activities.length} actividades`);
    
    activities.forEach((activity, index) => {
      console.log(`${index + 1}. ${activity.category}: ${activity.type} - ${activity.quantity} ${activity.unit} = ${activity.co2} kg CO₂`);
    });

    console.log('\n🎉 ¡Pruebas completadas exitosamente!');
    console.log('📊 Verifica tu Firebase Console para ver los datos creados');
    
    return { success: true, activities };

  } catch (error) {
    console.error('💥 Error en las pruebas:', error);
    return { success: false, error: error.message };
  }
};

// Función para limpiar datos de prueba (opcional)
export const clearTestData = async () => {
  console.log('🧹 Función de limpieza disponible (implementar si es necesario)');
};
