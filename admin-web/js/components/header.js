// header.js - Header component
import { createIcon } from '../utils/icons.js';
import { auth } from "../services/firebase.js";
import { signOut } from "firebase/auth";

export function createHeader(router) {
  const header = document.createElement('header');
  header.className = 'header';

  const left = document.createElement('div');
  left.className = 'left';

  const menuBtn = document.createElement('button');
  menuBtn.className = 'menu-btn';
  menuBtn.innerHTML = createIcon('menu');
  menuBtn.addEventListener('click', () => {
    // This will be handled by the sidebar
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) {
      sidebar.classList.toggle('open');
      const overlay = document.querySelector('.mobile-overlay');
      if (overlay) {
        overlay.classList.toggle('hidden');
      }
    }
  });

  const title = document.createElement('h1');
  title.className = 'title';
  title.textContent = getTitleForRoute(router.getCurrentRoute());

  left.appendChild(menuBtn);
  left.appendChild(title);

  const right = document.createElement('div');
  right.className = 'right';

  const search = document.createElement('div');
  search.className = 'search';

  const searchIcon = document.createElement('div');
  searchIcon.className = 'icon';
  searchIcon.innerHTML = createIcon('search');

  const searchInput = document.createElement('input');
  searchInput.type = 'text';
  searchInput.placeholder = 'Global search...';

  search.appendChild(searchIcon);
  search.appendChild(searchInput);

  const notificationBtn = document.createElement('button');
  notificationBtn.className = 'notification-btn';
  notificationBtn.innerHTML = createIcon('bell');

  const badge = document.createElement('span');
  badge.className = 'badge';
  notificationBtn.appendChild(badge);

  const divider = document.createElement('div');
  divider.className = 'divider';

  const generateBtn = document.createElement('button');
  generateBtn.className = 'generate-btn';
  generateBtn.textContent = 'Generate Report';

  const logoutBtn = document.createElement('button');
  logoutBtn.id = 'logout-btn';
  logoutBtn.textContent = 'Logout';
  logoutBtn.addEventListener('click', () => signOut(auth));

  right.appendChild(search);
  right.appendChild(notificationBtn);
  right.appendChild(divider);
  right.appendChild(generateBtn);
  right.appendChild(logoutBtn);

  header.appendChild(left);
  header.appendChild(right);

  // Update title on route change
  function updateTitle(route) {
    title.textContent = getTitleForRoute(route);
  }

  // Listen for route changes
  window.addEventListener('hashchange', () => {
    updateTitle(router.getCurrentRoute());
  });

  return header;
}

function getTitleForRoute(route) {
  switch (route) {
    case 'dashboard':
      return 'Overview';
    case 'operators':
      return "Operator's Directory";
    case 'reports':
      return 'Civic Reports';
    case 'admin':
      return 'Administration';
    case 'settings':
      return 'Settings';
    default:
      return 'Overview';
  }
}