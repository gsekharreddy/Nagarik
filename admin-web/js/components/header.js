// header.js - Header component
import { createIcon } from '../utils/icons.js';
import { getFirebaseAuth } from "../services/firebase.js";
import { signOut } from "firebase/auth";

export function createHeader(router) {
  const header = document.createElement('header');
  header.className = 'header';

  const left = document.createElement('div');
  left.className = 'left';

  const menuBtn = document.createElement('button');
  menuBtn.className = 'menu-btn sidebar-toggle';
  menuBtn.innerHTML = createIcon('menu');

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
  notificationBtn.className = 'icon-btn';
  notificationBtn.innerHTML = createIcon('bell');

  const userMenu = document.createElement('div');
  userMenu.className = 'user-menu';

  const avatar = document.createElement('div');
  avatar.className = 'avatar';
  avatar.textContent = 'AD';

  const userName = document.createElement('span');
  userName.className = 'name';
  userName.textContent = 'Admin';

  const logoutBtn = document.createElement('button');
  logoutBtn.className = 'icon-btn';
  logoutBtn.innerHTML = createIcon('log-out');
  logoutBtn.title = 'Logout';
  logoutBtn.addEventListener('click', async () => {
    const auth = getFirebaseAuth();
    if (auth) {
      try {
        await signOut(auth);
        console.log('User signed out');
        // Optionally redirect to login
        window.location.reload();
      } catch (error) {
        console.error('Error signing out:', error);
      }
    }
  });

  userMenu.appendChild(avatar);
  userMenu.appendChild(userName);

  right.appendChild(search);
  right.appendChild(notificationBtn);
  right.appendChild(userMenu);
  right.appendChild(logoutBtn);

  header.appendChild(left);
  header.appendChild(right);

  // Update title when route changes
  const updateTitle = () => {
    title.textContent = getTitleForRoute(router.getCurrentRoute());
  };

  window.addEventListener('hashchange', updateTitle);

  return header;
}

function getTitleForRoute(route) {
  const titles = {
    dashboard: 'Dashboard',
    operators: 'Operator Management',
    reports: 'Reports & Analytics',
    admin: 'Admin Panel',
    settings: 'Settings'
  };
  return titles[route] || 'Dashboard';
}