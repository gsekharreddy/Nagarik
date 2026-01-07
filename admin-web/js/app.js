// app.js - Main application entry point
import { initializeFirebase, getFirebaseAuth } from './services/firebase.js';
import { onAuthStateChanged } from 'firebase/auth';
import { checkDatabaseConnection, showConnectionError } from './services/connectionStatus.js';
import { initializeRouter } from './router.js';
import { createSidebar } from './components/sidebar.js';
import { createHeader } from './components/header.js';
import renderLogin from './views/login.js';

let currentUser = null;

async function initializeApp() {
  try {
    // Initialize Firebase
    await initializeFirebase();

    // Get main container
    const app = document.getElementById('app');
    if (!app) {
      throw new Error('Main app container not found');
    }

    const auth = getFirebaseAuth();
    
    // Listen for auth state changes
    onAuthStateChanged(auth, async (user) => {
      if (user) {
        // User is signed in
        currentUser = user;
        console.log('User logged in:', user.email);
        await renderMainApp(app);
      } else {
        // No user signed in, show login
        currentUser = null;
        console.log('No user logged in, showing login page');
        renderLogin(app, async () => {
          // After successful login, render main app
          await renderMainApp(app);
        });
      }
    });

  } catch (error) {
    console.error('Failed to initialize app:', error);
    document.body.innerHTML = `
      <div style="display: flex; justify-content: center; align-items: center; height: 100vh; font-family: Arial, sans-serif;">
        <div style="text-align: center;">
          <h1 style="color: #ef4444; margin-bottom: 16px;">Initialization Error</h1>
          <p style="color: #6b7280;">${error.message}</p>
          <button onclick="location.reload()" style="margin-top: 16px; padding: 8px 16px; background: #3b82f6; color: white; border: none; border-radius: 4px; cursor: pointer;">Retry</button>
        </div>
      </div>
    `;
  }
}

async function renderMainApp(app) {
  app.innerHTML = ''; // Clear login screen
  
  // Check database connection
  const isConnected = await checkDatabaseConnection();
  console.log('Connection status:', isConnected);
  
  // Create layout structure
  const layout = document.createElement('div');
  layout.className = 'layout';

  const sidebar = createSidebar(currentUser);
  const main = document.createElement('div');
  main.className = 'main';

  const content = document.createElement('div');
  content.className = 'content';
  content.id = 'main-content';

  // Initialize router with content container
  const router = initializeRouter(content, isConnected);

  const header = createHeader(router, currentUser);

  main.appendChild(header);
  main.appendChild(content);

  layout.appendChild(sidebar.element);
  layout.appendChild(sidebar.overlay);
  layout.appendChild(main);

  app.appendChild(layout);

  // Show connection error if not connected
  if (!isConnected) {
    console.log('Connection failed - showing error state');
    showConnectionError(content);
  } else {
    console.log('✅ Connection successful');
  }

  // Connect sidebar navigation to router
  const sidebarNav = sidebar.element.querySelector('.sidebar-menu');
  if (sidebarNav) {
    sidebarNav.addEventListener('click', (e) => {
      const menuItem = e.target.closest('.menu-item');
      if (menuItem) {
        e.preventDefault();
        const route = menuItem.getAttribute('data-route');
        if (route) {
          router.navigateTo(route);
          sidebar.updateActiveState(route);
        }
      }
    });
  }

  // Handle mobile sidebar toggle
  const sidebarToggle = header.querySelector('.sidebar-toggle');
  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', () => {
      sidebar.setIsOpen(true);
    });
  }

  // Close sidebar when clicking outside on mobile
  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768 &&
        !sidebar.element.contains(e.target) &&
        !sidebarToggle?.contains(e.target)) {
      sidebar.setIsOpen(false);
    }
  });

  console.log('Nagarik Admin Portal initialized successfully');
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}

export { currentUser };