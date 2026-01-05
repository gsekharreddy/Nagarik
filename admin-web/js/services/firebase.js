// firebase.js - Firebase initialization
import { initializeApp } from 'https://www.gstatic.com/firebasejs/9.22.0/firebase-app.js';
import { getDatabase } from 'https://www.gstatic.com/firebasejs/9.22.0/firebase-database.js';

let firebaseApp = null;
let database = null;

// Load environment variables from global window object (set by server)
function loadEnv() {
  // Try to get from window object first (if provided by server)
  if (window.firebaseConfig) {
    console.log('Firebase config loaded from window object');
    return window.firebaseConfig;
  }
  
  console.warn('Firebase config not found in window object');
  // Fallback - this will be replaced by actual values
  return {
    VITE_FIREBASE_API_KEY: "",
    VITE_FIREBASE_AUTH_DOMAIN: "",
    VITE_FIREBASE_DATABASE_URL: "",
    VITE_FIREBASE_PROJECT_ID: "",
    VITE_FIREBASE_STORAGE_BUCKET: "",
    VITE_FIREBASE_MESSAGING_SENDER_ID: "",
    VITE_FIREBASE_APP_ID: ""
  };
}

export async function initializeFirebase() {
  if (firebaseApp) return firebaseApp;

  const env = loadEnv();

  // Validate that we have actual credentials
  if (!env.VITE_FIREBASE_API_KEY || env.VITE_FIREBASE_API_KEY === "demo_api_key" || env.VITE_FIREBASE_API_KEY === "") {
    const errorMsg = 'Firebase configuration not loaded. Please ensure server provides configuration with valid API key.';
    console.error(errorMsg);
    console.error('Loaded config:', env);
    throw new Error(errorMsg);
  }

  const config = {
    apiKey: env.VITE_FIREBASE_API_KEY,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    databaseURL: env.VITE_FIREBASE_DATABASE_URL,
    projectId: env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: env.VITE_FIREBASE_APP_ID
  };

  try {
    console.log('Initializing Firebase with project:', config.projectId);
    firebaseApp = initializeApp(config);
    database = getDatabase(firebaseApp);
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