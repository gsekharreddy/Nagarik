// router.js - Hash-based routing
import { auth } from "./services/firebase.js";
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

  function setActiveTab(route) {
    navigateTo(route);
  }

  // Handle initial load and hash changes
  function handleRouteChange() {
    const route = getCurrentRoute();
    navigateTo(route);
  }

  // Listen for hash changes
  window.addEventListener('hashchange', handleRouteChange);

  // Handle initial load - load dashboard immediately
  const currentRoute = getCurrentRoute();
  navigateTo(currentRoute);

  return {
    getCurrentRoute,
    navigateTo,
    setActiveTab,
    routes: Object.keys(routes)
  };
}

function renderApp() {
  const container = document.getElementById("app");
  if (!auth.currentUser) {
    renderLogin(container, () => renderApp());
    return;
  }
  // Example: render dashboard by default, or use your routing logic
  loadDashboardView(container);
  // ...add your sidebar/header logic here...
}

auth.onAuthStateChanged(() => {
  renderApp();
});

window.addEventListener("DOMContentLoaded", renderApp);