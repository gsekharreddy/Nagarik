// firebase.js - Firebase initialization
import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getAuth } from 'firebase/auth';

let firebaseApp = null;
let database = null;
let auth = null;

// Load environment variables from Vite's import.meta.env
function loadEnv() {
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID
  };
}

export async function initializeFirebase() {
  if (firebaseApp) return firebaseApp;

  const config = loadEnv();

  // Validate that we have actual credentials
  if (!config.apiKey) {
    const errorMsg = 'Firebase configuration not loaded. Please check your .env file.';
    console.error(errorMsg);
    console.error('Loaded config:', config);
    throw new Error(errorMsg);
  }

  try {
    console.log('Initializing Firebase with project:', config.projectId);
    console.log('Database URL:', config.databaseURL);
    firebaseApp = initializeApp(config);
    database = getDatabase(firebaseApp);
    auth = getAuth(firebaseApp);
    console.log('✅ Firebase initialized successfully for project:', config.projectId);
    return firebaseApp;
  } catch (error) {
    console.error('❌ Failed to initialize Firebase:', error);
    throw error;
  }
}

export function getFirebaseApp() {
  return firebaseApp;
}

export function getFirebaseDatabase() {
  return database;
}

export function getFirebaseAuth() {
  return auth;
}

// Export auth and database directly for convenience
export { auth, database };