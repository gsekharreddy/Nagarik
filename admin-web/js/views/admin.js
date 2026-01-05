// admin.js - Admin settings view
import { showConnectionError } from '../services/connectionStatus.js';
// Use Firebase objects from window (set in index.html)
const db = window.firebaseDb;
const ref = window.firebaseRef;
const onValue = window.firebaseOnValue;
const update = window.firebaseUpdate;

export function loadAdminView(container, isConnected = false) {
  container.innerHTML = '';
  
  // If not connected, show error
  if (!isConnected) {
    showConnectionError(container);
    return;
  }

  container.className = 'container admin animate-fade-in';

  // Header
  const header = document.createElement('div');
  header.className = 'flex justify-between items-center mb-6';

  const title = document.createElement('h2');
  title.className = 'text-xl font-bold text-gray-900';
  title.textContent = 'Admin Settings';

  header.appendChild(title);

  // Settings grid
  const settingsGrid = document.createElement('div');
  settingsGrid.className = 'settings-grid';

  // System Settings Card
  const systemCard = createSettingsCard('System Settings', [
    { label: 'Application Name', value: 'Nagarik Admin Portal', type: 'text' },
    { label: 'Version', value: '1.0.0', type: 'text', readonly: true },
    { label: 'Environment', value: 'Production', type: 'select', options: ['Development', 'Staging', 'Production'] },
    { label: 'Maintenance Mode', value: false, type: 'toggle' }
  ]);

  // User Management Card
  const userCard = createSettingsCard('User Management', [
    { label: 'Max Operators', value: '50', type: 'number' },
    { label: 'Auto Approval', value: true, type: 'toggle' },
    { label: 'Session Timeout (hours)', value: '24', type: 'number' },
    { label: 'Two-Factor Auth', value: false, type: 'toggle' }
  ]);

  // Notification Settings Card
  const notificationCard = createSettingsCard('Notifications', [
    { label: 'Email Alerts', value: true, type: 'toggle' },
    { label: 'SMS Alerts', value: false, type: 'toggle' },
    { label: 'Push Notifications', value: true, type: 'toggle' },
    { label: 'Alert Threshold', value: '10', type: 'number' }
  ]);

  // Database Settings Card
  const databaseCard = createSettingsCard('Database', [
    { label: 'Backup Frequency', value: 'Daily', type: 'select', options: ['Hourly', 'Daily', 'Weekly', 'Monthly'] },
    { label: 'Retention Period (days)', value: '30', type: 'number' },
    { label: 'Auto Cleanup', value: true, type: 'toggle' },
    { label: 'Encryption', value: true, type: 'toggle', readonly: true }
  ]);

  settingsGrid.appendChild(systemCard);
  settingsGrid.appendChild(userCard);
  settingsGrid.appendChild(notificationCard);
  settingsGrid.appendChild(databaseCard);

  // Action buttons
  const actions = document.createElement('div');
  actions.className = 'settings-actions';

  const saveBtn = document.createElement('button');
  saveBtn.className = 'btn btn-primary';
  saveBtn.textContent = 'Save Changes';
  saveBtn.addEventListener('click', () => {
    alert('Settings saved successfully!');
  });

  const resetBtn = document.createElement('button');
  resetBtn.className = 'btn btn-secondary';
  resetBtn.textContent = 'Reset to Defaults';
  resetBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to reset all settings to defaults?')) {
      alert('Settings reset to defaults.');
    }
  });

  actions.appendChild(saveBtn);
  actions.appendChild(resetBtn);

  container.appendChild(header);
  container.appendChild(settingsGrid);
  container.appendChild(actions);

  // Fetch issues from /issues (newest first)
  const issuesRef = ref(db, "issues");
  onValue(issuesRef, (snapshot) => {
    const issues = [];
    snapshot.forEach(child => {
      const issue = child.val();
      issue.issueId = child.key;
      issues.unshift(issue); // newest first
    });
    renderIssues(issues);
  });

  function renderIssues(issues) {
    const list = document.getElementById("issues-list");
    list.innerHTML = issues.map(issue => `
      <div class="issue-card">
        <div><b>Type:</b> ${issue.type || ""}</div>
        <div><b>Description:</b> ${issue.description || ""}</div>
        <div><b>Location:</b> ${issue.location || ""}</div>
        <div><b>Status:</b> 
          ${issue.status === "Pending" ? 
            `<span style="color:#e53935;">Pending</span>` : 
            `<span style="color:#43a047;">Assigned to ${issue.assignedTo || ""}</span>`
          }
        </div>
        <div>
          <img src="${issue.imageUri || 'https://via.placeholder.com/100x80?text=No+Image'}" class="issue-img" style="max-width:100px;cursor:pointer;" data-img="${issue.imageUri || ''}" />
        </div>
        ${issue.status === "Pending" ? `
          <button class="assign-btn" data-id="${issue.issueId}" data-dept="Sanitation">Assign to Sanitation</button>
          <button class="assign-btn" data-id="${issue.issueId}" data-dept="Electrical">Assign to Electrical</button>
        ` : ""}
      </div>
    `).join("");

    // Assign button listeners
    list.querySelectorAll(".assign-btn").forEach(btn => {
      btn.onclick = () => {
        const issueId = btn.getAttribute("data-id");
        const dept = btn.getAttribute("data-dept");
        update(ref(db, `issues/${issueId}`), {
          status: "Assigned",
          assignedTo: dept
        });
      };
    });

    // Image modal
    list.querySelectorAll(".issue-img").forEach(img => {
      img.onclick = () => {
        const modal = document.getElementById("image-modal");
        const modalImg = document.getElementById("modal-img");
        modalImg.src = img.getAttribute("data-img") || img.src;
        modal.style.display = "block";
      };
    });
    document.getElementById("close-modal").onclick = () => {
      document.getElementById("image-modal").style.display = "none";
    };
  }

  // Manage Users dialog (mocked)
  document.getElementById("manage-users-btn").onclick = () => {
    import("./operators.js").then(mod => mod.default());
  };
}

function createSettingsCard(title, settings) {
  const card = document.createElement('div');
  card.className = 'settings-card';

  const cardHeader = document.createElement('div');
  cardHeader.className = 'settings-card-header';

  const cardTitle = document.createElement('h3');
  cardTitle.className = 'settings-card-title';
  cardTitle.textContent = title;

  cardHeader.appendChild(cardTitle);

  const cardBody = document.createElement('div');
  cardBody.className = 'settings-card-body';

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
      if (setting.readonly) checkbox.disabled = true;

      const slider = document.createElement('span');
      slider.className = 'toggle-slider';

      input.appendChild(checkbox);
      input.appendChild(slider);
    } else if (setting.type === 'select') {
      input = document.createElement('select');
      input.className = 'setting-input';
      if (setting.readonly) input.disabled = true;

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
      if (setting.readonly) input.readOnly = true;
    }

    settingItem.appendChild(label);
    settingItem.appendChild(input);
    cardBody.appendChild(settingItem);
  });

  card.appendChild(cardHeader);
  card.appendChild(cardBody);

  return card;
}