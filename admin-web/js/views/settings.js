// settings.js - User settings view
import { showConnectionError } from '../services/connectionStatus.js';

export function loadSettingsView(container, isConnected = false) {
  container.innerHTML = '';
  
  // If not connected, show error
  if (!isConnected) {
    showConnectionError(container);
    return;
  }

  container.className = 'container settings animate-fade-in';

  // Header
  const header = document.createElement('div');
  header.className = 'flex justify-between items-center mb-6';

  const title = document.createElement('h2');
  title.className = 'text-xl font-bold text-gray-900';
  title.textContent = 'Settings';

  header.appendChild(title);

  // Settings sections
  const settingsSections = document.createElement('div');
  settingsSections.className = 'settings-sections';

  // Profile Section
  const profileSection = createSettingsSection('Profile', [
    { label: 'Full Name', value: 'Admin User', type: 'text' },
    { label: 'Email', value: 'admin@nagarik.gov.in', type: 'email' },
    { label: 'Phone', value: '+91 98765 43210', type: 'tel' },
    { label: 'Department', value: 'Administration', type: 'text' }
  ]);

  // Preferences Section
  const preferencesSection = createSettingsSection('Preferences', [
    { label: 'Theme', value: 'Light', type: 'select', options: ['Light', 'Dark', 'Auto'] },
    { label: 'Language', value: 'English', type: 'select', options: ['English', 'Hindi', 'Marathi'] },
    { label: 'Timezone', value: 'Asia/Kolkata', type: 'select', options: ['Asia/Kolkata', 'UTC', 'America/New_York'] },
    { label: 'Date Format', value: 'DD/MM/YYYY', type: 'select', options: ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'] }
  ]);

  // Security Section
  const securitySection = createSettingsSection('Security', [
    { label: 'Current Password', value: '', type: 'password', placeholder: 'Enter current password' },
    { label: 'New Password', value: '', type: 'password', placeholder: 'Enter new password' },
    { label: 'Confirm Password', value: '', type: 'password', placeholder: 'Confirm new password' },
    { label: 'Two-Factor Auth', value: false, type: 'toggle' }
  ]);

  // Notifications Section
  const notificationsSection = createSettingsSection('Notifications', [
    { label: 'Email Notifications', value: true, type: 'toggle' },
    { label: 'Push Notifications', value: true, type: 'toggle' },
    { label: 'SMS Alerts', value: false, type: 'toggle' },
    { label: 'Weekly Reports', value: true, type: 'toggle' }
  ]);

  settingsSections.appendChild(profileSection);
  settingsSections.appendChild(preferencesSection);
  settingsSections.appendChild(securitySection);
  settingsSections.appendChild(notificationsSection);

  // Action buttons
  const actions = document.createElement('div');
  actions.className = 'settings-actions';

  const saveBtn = document.createElement('button');
  saveBtn.className = 'btn btn-primary';
  saveBtn.textContent = 'Save Changes';
  saveBtn.addEventListener('click', () => {
    alert('Settings saved successfully!');
  });

  const cancelBtn = document.createElement('button');
  cancelBtn.className = 'btn btn-secondary';
  cancelBtn.textContent = 'Cancel';
  cancelBtn.addEventListener('click', () => {
    if (confirm('Discard changes?')) {
      // Reload current settings
      loadSettingsView(container);
    }
  });

  actions.appendChild(saveBtn);
  actions.appendChild(cancelBtn);

  container.appendChild(header);
  container.appendChild(settingsSections);
  container.appendChild(actions);
}

function createSettingsSection(title, settings) {
  const section = document.createElement('div');
  section.className = 'settings-section';

  const sectionHeader = document.createElement('div');
  sectionHeader.className = 'settings-section-header';

  const sectionTitle = document.createElement('h3');
  sectionTitle.className = 'settings-section-title';
  sectionTitle.textContent = title;

  sectionHeader.appendChild(sectionTitle);

  const sectionBody = document.createElement('div');
  sectionBody.className = 'settings-section-body';

  settings.forEach(setting => {
    const settingItem = document.createElement('div');
    settingItem.className = 'setting-item';

    const label = document.createElement('label');
    label.className = 'setting-label';
    label.textContent = setting.label;

    let input;
    if (setting.type === 'toggle') {
      input = document.createElement('label');
      input.className = 'toggle-switch';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = setting.value;

      const slider = document.createElement('span');
      slider.className = 'toggle-slider';

      input.appendChild(checkbox);
      input.appendChild(slider);
    } else if (setting.type === 'select') {
      input = document.createElement('select');
      input.className = 'setting-input';

      setting.options.forEach(option => {
        const opt = document.createElement('option');
        opt.value = option;
        opt.textContent = option;
        if (option === setting.value) opt.selected = true;
        input.appendChild(opt);
      });
    } else {
      input = document.createElement('input');
      input.className = 'setting-input';
      input.type = setting.type;
      input.value = setting.value;
      if (setting.placeholder) input.placeholder = setting.placeholder;
    }

    settingItem.appendChild(label);
    settingItem.appendChild(input);
    sectionBody.appendChild(settingItem);
  });

  section.appendChild(sectionHeader);
  section.appendChild(sectionBody);

  return section;
}