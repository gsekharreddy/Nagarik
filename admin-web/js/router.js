// router.js - Hash-based routing
import { getFirebaseAuth } from "./services/firebase.js";
import { onAuthStateChanged } from "firebase/auth";
import { loadDashboardView } from './views/dashboard.js';
import { loadOperatorsView } from './views/operators.js';
import { loadReportsView } from './views/reports.js';
import { loadAdminView } from './views/admin.js';
import { loadSettingsView } from './views/settings.js';
import renderLogin from "./views/login.js";

export function initializeRouter(container, isConnected = false) {
  const routes = {
    dashboard: (container) => loadDashboardView(container, isConnected),
    operators: (container) => loadOperatorsView(container, isConnected),
    reports: (container) => loadReportsView(container, isConnected),
    admin: (container) => loadAdminView(container, isConnected),
    settings: (container) => loadSettingsView(container, isConnected)
  };

  let currentCleanup = null;
  let isNavigating = false;

  function getCurrentRoute() {
    const hash = window.location.hash.substring(1); // Remove #
    return routes[hash] ? hash : 'dashboard';
  }

  function navigateTo(route) {
    if (routes[route] && !isNavigating) {
      isNavigating = true;
      
      // Cleanup previous view
      if (currentCleanup) {
        currentCleanup();
        currentCleanup = null;
      }

      console.log(`Navigating to route: ${route}`);
      
      // Load new view
      const loadView = routes[route];
      loadView(container);

      // Store cleanup function if available
      if (container._cleanup) {
        currentCleanup = container._cleanup;
      }

      // Only set hash if not already set
      if (window.location.hash.substring(1) !== route) {
        window.location.hash = route;
      }

      isNavigating = false;
    }
  }

  // Handle browser back/forward
  window.addEventListener('hashchange', () => {
    const route = getCurrentRoute();
    navigateTo(route);
  });

  // Initial route
  const initialRoute = getCurrentRoute();
  navigateTo(initialRoute);

  // Set up auth state listener (auth should be initialized by now)
  const auth = getFirebaseAuth();
  if (auth) {
    onAuthStateChanged(auth, (user) => {
      console.log('Auth state changed:', user ? 'logged in' : 'logged out');
      // You can add login redirect logic here if needed
    });
  }

  return {
    navigateTo,
    getCurrentRoute
  };
}