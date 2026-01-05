// connectionStatus.js - Connection status checking
import { getFirebaseDatabase, getFirebaseApp } from './firebase.js';
import { ref, get } from 'https://www.gstatic.com/firebasejs/9.22.0/firebase-database.js';

let isConnected = false;

export async function checkDatabaseConnection() {
  try {
    const firebaseApp = getFirebaseApp();
    const database = getFirebaseDatabase();
    
    if (!firebaseApp) {
      console.error('Firebase app not initialized');
      return false;
    }

    if (!database) {
      console.error('Database reference is null');
      return false;
    }

    console.log('Testing Firebase database connection...');
    
    // Try to read a test path with a timeout
    const testRef = ref(database, 'connection-test');
    
    return new Promise((resolve) => {
      let resolved = false;
      
      const timeout = setTimeout(() => {
        if (!resolved) {
          resolved = true;
          console.log('Connection test timed out - assuming disconnected');
          isConnected = false;
          resolve(false);
        }
      }, 8000);

      get(testRef)
        .then((snapshot) => {
          if (!resolved) {
            resolved = true;
            clearTimeout(timeout);
            // If we got a response (even empty), connection is working
            isConnected = true;
            console.log('✅ Firebase database connected successfully');
            resolve(true);
          }
        })
        .catch((error) => {
          if (!resolved) {
            resolved = true;
            clearTimeout(timeout);
            console.warn('Firebase read attempt error:', error.code, error.message);
            
            // Permission denied typically means connection is working but no data
            if (error.code === 'PERMISSION_DENIED') {
              console.log('✅ Firebase database connected (permission denied on test path - normal)');
              isConnected = true;
              resolve(true);
            } else {
              console.error('Connection check failed:', error);
              isConnected = false;
              resolve(false);
            }
          }
        });
    });
  } catch (error) {
    console.error('Error checking database connection:', error);
    isConnected = false;
    return false;
  }
}

export function isFirebaseConnected() {
  return isConnected;
}

export function setConnectionStatus(status) {
  isConnected = status;
}

export function showConnectionError(container) {
  container.innerHTML = '';
  container.className = 'error-state';
  
  const errorIcon = document.createElement('div');
  errorIcon.style.fontSize = '3rem';
  errorIcon.style.color = '#dc2626';
  errorIcon.textContent = '⚠️';
  
  const title = document.createElement('h2');
  title.textContent = 'Server and Database Not Responding';
  
  const message = document.createElement('p');
  message.textContent = 'Unable to connect to Firebase. Please check your internet connection or contact support.';
  
  const retryBtn = document.createElement('button');
  retryBtn.style.marginTop = '1rem';
  retryBtn.style.padding = '0.75rem 1.5rem';
  retryBtn.style.backgroundColor = '#3b82f6';
  retryBtn.style.color = '#ffffff';
  retryBtn.style.border = 'none';
  retryBtn.style.borderRadius = '0.5rem';
  retryBtn.style.cursor = 'pointer';
  retryBtn.style.fontSize = '1rem';
  retryBtn.textContent = 'Retry Connection';
  retryBtn.addEventListener('click', () => {
    location.reload();
  });
  
  container.appendChild(errorIcon);
  container.appendChild(title);
  container.appendChild(message);
  container.appendChild(retryBtn);
}
