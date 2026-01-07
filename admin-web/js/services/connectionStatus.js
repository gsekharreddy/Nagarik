// connectionStatus.js - Check database connectivity
import { getFirebaseDatabase } from './firebase.js';
import { ref, onValue } from 'firebase/database';

let isConnected = false;

export async function checkDatabaseConnection() {
  try {
    const db = getFirebaseDatabase();
    if (!db) {
      console.error('Database instance not initialized');
      return false;
    }

    // Try to read from the root of the database
    const testRef = ref(db, '.info/connected');
    
    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        console.error('Database connection timeout');
        resolve(false);
      }, 10000); // 10 second timeout

      const unsubscribe = onValue(testRef, (snapshot) => {
        clearTimeout(timeout);
        const connected = snapshot.val();
        console.log('Firebase connection status:', connected);
        unsubscribe();
        resolve(connected === true);
      }, (error) => {
        clearTimeout(timeout);
        console.error('Database connection error:', error);
        unsubscribe();
        resolve(false);
      });
    });
  } catch (error) {
    console.error('Error checking database connection:', error);
    return false;
  }
}

export function showConnectionError(container) {
  container.innerHTML = `
    <div style="display: flex; justify-content: center; align-items: center; height: 60vh;">
      <div style="text-align: center; max-width: 500px; padding: 32px;">
        <div style="font-size: 48px; margin-bottom: 16px;">🔌</div>
        <h2 style="color: #ef4444; margin-bottom: 16px; font-size: 24px;">Database Connection Failed</h2>
        <p style="color: #6b7280; margin-bottom: 24px; line-height: 1.6;">
          Unable to connect to Firebase Realtime Database. Please check:
        </p>
        <ul style="text-align: left; color: #6b7280; margin-bottom: 24px; line-height: 1.8;">
          <li>Firebase configuration is correct in .env file</li>
          <li>Database URL is properly set</li>
          <li>Database rules allow read/write access</li>
          <li>Internet connection is stable</li>
        </ul>
        <button onclick="location.reload()" style="padding: 12px 24px; background: #3b82f6; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 16px; font-weight: 600;">
          Retry Connection
        </button>
      </div>
    </div>
  `;
}
