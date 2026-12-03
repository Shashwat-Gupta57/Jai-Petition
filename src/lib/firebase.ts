import {getApp, getApps, initializeApp, type FirebaseApp} from 'firebase/app';
import {getDatabase, type Database} from 'firebase/database';

export const firebaseConfig = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ||
    'AIzaSyAYnd63Dwmhq0F-AWlWo1nTmoYX9TPO9DM',
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'backbench-ef95e.firebaseapp.com',
  databaseURL:
    import.meta.env.VITE_FIREBASE_DATABASE_URL ||
    'https://backbench-ef95e-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'backbench-ef95e',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'backbench-ef95e.firebasestorage.app',
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '806379718696',
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID || '1:806379718696:web:14924eda0e2f548f344d1d',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-TZMVVSH1FJ',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.databaseURL && firebaseConfig.databaseURL.trim().length > 0
);

let firebaseApp: FirebaseApp | null = null;
let realtimeDb: Database | null = null;

if (isFirebaseConfigured) {
  try {
    firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    realtimeDb = getDatabase(firebaseApp);
  } catch (error) {
    console.error('Failed to initialize Firebase RTDB:', error);
    realtimeDb = null;
  }
}

export {firebaseApp, realtimeDb};
