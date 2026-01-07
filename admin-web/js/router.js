// router.js - Hash-based routing
import { getFirebaseAuth } from "./services/firebase.js";
import { onAuthStateChanged } from "firebase/auth";
import { loadDashboardView } from './views/dashboard.js';
import { loadOperatorsView } from './views/operators.js';
import { loadReportsView } from './views/reports.js';
import { loadAdminView } from './views/admin.js';
import { loadSettingsView } from './views/settings.js';
import { loadIssueDetailView } from './views/issueDetail.js';
import renderLogin from "./views/login.js";

export function initializeRouter(container, isConnected = false) {
  const routes = {
    dashboard: (container) => loadDashboardView(container, isConnected, router),
    operators: (container) => loadOperatorsView(container, isConnected),
    reports: (container) => loadReportsView(container, isConnected),
    admin: (container) => loadAdminView(container, isConnected),
    settings: (container) => loadSettingsView(container, isConnected)
  };

  let currentCleanup = null;
  let isNavigating = false;

  function getCurrentRoute() {
    const hash = window.location.hash.substring(1);
    // Check if it's an issue detail route
    if (hash.startsWith('issue/')) {
      return 'issue';
    }
    return routes[hash] ? hash : 'dashboard';
  }

  function navigateTo(route, params = {}) {
    // Handle issue detail route
    if (route.startsWith('issue/')) {
      const issueId = route.split('/')[1];
      if (isNavigating) return;
      isNavigating = true;

      if (currentCleanup) {
        currentCleanup();
        currentCleanup = null;
      }

      console.log(`Navigating to issue: ${issueId}`);
      loadIssueDetailView(container, issueId, router);

      if (container._cleanup) {
        currentCleanup = container._cleanup;
      }

      if (window.location.hash.substring(1) !== route) {
        window.location.hash = route;
      }

      isNavigating = false;
      return;
    }

    // Handle normal routes
    if (routes[route] && !isNavigating) {
      isNavigating = true;
      
      if (currentCleanup) {
        currentCleanup();
        currentCleanup = null;
      }

      console.log(`Navigating to route: ${route}`);
      
      const loadView = routes[route];
      loadView(container);

      if (container._cleanup) {
        currentCleanup = container._cleanup;
      }

      if (window.location.hash.substring(1) !== route) {
        window.location.hash = route;
      }

      isNavigating = false;
    }
  }

  const router = {
    navigateTo,
    getCurrentRoute
  };

  // Handle browser back/forward
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.substring(1);
    if (hash.startsWith('issue/')) {
      navigateTo(hash);
    } else {
      const route = getCurrentRoute();
      navigateTo(route);
    }
  });

  // Initial route
  const initialHash = window.location.hash.substring(1);
  if (initialHash.startsWith('issue/')) {
    navigateTo(initialHash);
  } else {
    const initialRoute = getCurrentRoute();
    navigateTo(initialRoute);
  }

  // Set up auth state listener
  const auth = getFirebaseAuth();
  if (auth) {
    onAuthStateChanged(auth, (user) => {
      console.log('Auth state changed:', user ? 'logged in' : 'logged out');
    });
  }

  return router;
}