// sidebar.js - Sidebar component
import { createIcon } from '../utils/icons.js';

const DEPARTMENTS = [
  "Waste & Sanitation",
  "Water & Drainage",
  "Roads & Infrastructure",
  "Electricity & Lighting",
  "Traffic & Civic Discipline",
  "Health & Environment",
  "Stray Animals",
  "Emergency Issues"
];

export function createSidebar() {
  let isOpen = false;
  let currentRoute = window.location.hash.substring(1) || 'dashboard';

  const sidebar = document.createElement('aside');
  sidebar.className = 'sidebar';

  // Mobile overlay
  const overlay = document.createElement('div');
  overlay.className = 'sidebar-overlay';
  overlay.addEventListener('click', () => setIsOpen(false));

  // Sidebar content
  const sidebarContent = document.createElement('div');
  sidebarContent.className = 'sidebar';

  // Header
  const header = document.createElement('div');
  header.className = 'sidebar-header';

  const logo = document.createElement('div');
  logo.className = 'logo';

  const iconContainer = document.createElement('div');
  iconContainer.className = 'icon';
  const iconSpan = document.createElement('span');
  iconSpan.textContent = 'N';
  iconContainer.appendChild(iconSpan);

  const title = document.createElement('div');
  title.className = 'title';
  title.textContent = 'Nagarik';

  logo.appendChild(iconContainer);
  logo.appendChild(title);

  const closeBtn = document.createElement('button');
  closeBtn.className = 'close-btn';
  closeBtn.innerHTML = createIcon('x');
  closeBtn.addEventListener('click', () => setIsOpen(false));

  header.appendChild(logo);
  header.appendChild(closeBtn);

  // Menu
  const menu = document.createElement('div');
  menu.className = 'sidebar-menu';

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
    { id: 'operators', label: "Operator's Directory", icon: 'briefcase' },
    { id: 'reports', label: 'Civic Reports', icon: 'file-text' },
    { id: 'admin', label: 'Administration', icon: 'shield-check' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
  ];

  menuItems.forEach(item => {
    const menuItem = document.createElement('button');
    menuItem.className = `menu-item ${currentRoute === item.id ? 'active' : ''}`;
    menuItem.setAttribute('data-route', item.id);

    const icon = document.createElement('div');
    icon.className = 'icon';
    icon.innerHTML = createIcon(item.icon);

    const label = document.createElement('span');
    label.textContent = item.label;

    menuItem.appendChild(icon);
    menuItem.appendChild(label);

    menuItem.addEventListener('click', () => {
      // Navigation will be handled by the parent component
      if (window.innerWidth < 1024) {
        setIsOpen(false);
      }
    });

    menu.appendChild(menuItem);
  });

  // Footer
  const footer = document.createElement('div');
  footer.className = 'sidebar-footer';

  const userInfo = document.createElement('div');
  userInfo.className = 'user-info';

  const avatar = document.createElement('img');
  avatar.src = 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin';
  avatar.alt = 'Admin';

  const details = document.createElement('div');
  details.className = 'details';

  const name = document.createElement('p');
  name.className = 'name';
  name.textContent = 'P. Binod';

  const role = document.createElement('p');
  role.className = 'role';
  role.textContent = 'Super Admin';

  details.appendChild(name);
  details.appendChild(role);

  const chevron = document.createElement('div');
  chevron.className = 'chevron';
  chevron.innerHTML = createIcon('chevron-down');

  userInfo.appendChild(avatar);
  userInfo.appendChild(details);
  userInfo.appendChild(chevron);

  footer.appendChild(userInfo);

  // Assemble sidebar
  sidebarContent.appendChild(header);
  sidebarContent.appendChild(menu);
  sidebarContent.appendChild(footer);

  // Update active state
  function updateActiveState(route) {
    currentRoute = route;
    const menuItems = sidebarContent.querySelectorAll('.menu-item');
    menuItems.forEach((item) => {
      const itemRoute = item.getAttribute('data-route');
      if (itemRoute === route) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  }

  // Set open state
  function setIsOpen(open) {
    isOpen = open;
    if (open) {
      sidebarContent.classList.add('open');
      overlay.classList.add('visible');
    } else {
      sidebarContent.classList.remove('open');
      overlay.classList.remove('visible');
    }
  }

  // Listen for route changes
  window.addEventListener('hashchange', () => {
    updateActiveState(window.location.hash.substring(1) || 'dashboard');
  });

  // Return the sidebar element and control functions
  return {
    element: sidebarContent,
    overlay: overlay,
    setIsOpen,
    updateActiveState
  };
}