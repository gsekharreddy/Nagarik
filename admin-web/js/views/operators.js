// operators.js - Operators directory view
import { subscribeToOperators, updateOperatorStatus } from '../services/database.js';
import { showConnectionError } from '../services/connectionStatus.js';

export function loadOperatorsView(container, isConnected = false) {
  container.innerHTML = '';
  
  // If not connected, show error
  if (!isConnected) {
    showConnectionError(container);
    return;
  }

  container.className = 'container operators animate-fade-in';

  // Header
  const header = document.createElement('div');
  header.className = 'flex justify-between items-center mb-6';

  const title = document.createElement('h2');
  title.className = 'text-xl font-bold text-gray-900';
  title.textContent = 'Operators Directory';

  const searchContainer = document.createElement('div');
  searchContainer.className = 'relative';

  const searchInput = document.createElement('input');
  searchInput.type = 'text';
  searchInput.placeholder = 'Search operators...';
  searchInput.className = 'search-input';

  const searchIcon = document.createElement('div');
  searchIcon.className = 'search-icon';
  searchIcon.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="11" cy="11" r="8"></circle>
      <path d="m21 21-4.35-4.35"></path>
    </svg>
  `;

  searchContainer.appendChild(searchInput);
  searchContainer.appendChild(searchIcon);

  header.appendChild(title);
  header.appendChild(searchContainer);

  // Table container
  const tableContainer = document.createElement('div');
  tableContainer.className = 'table-container';

  const table = document.createElement('table');
  table.className = 'operators-table';

  const thead = document.createElement('thead');
  const headerRow = document.createElement('tr');

  ['Name', 'Location', 'Status', 'Tasks Completed', 'Rating', 'Actions'].forEach(headerText => {
    const th = document.createElement('th');
    th.textContent = headerText;
    headerRow.appendChild(th);
  });

  thead.appendChild(headerRow);

  const tbody = document.createElement('tbody');
  tbody.className = 'operators-tbody';

  table.appendChild(thead);
  table.appendChild(tbody);
  tableContainer.appendChild(table);

  container.appendChild(header);
  container.appendChild(tableContainer);

  let operators = [];
  let filteredOperators = [];

  // Subscribe to operators data
  const unsubscribe = subscribeToOperators((operatorsData) => {
    operators = operatorsData;
    filteredOperators = [...operators];
    renderOperators();
  });

  // Search functionality
  searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    filteredOperators = operators.filter(op =>
      op.name.toLowerCase().includes(searchTerm) ||
      op.region.toLowerCase().includes(searchTerm)
    );
    renderOperators();
  });

  function renderOperators() {
    tbody.innerHTML = '';

    filteredOperators.forEach(operator => {
      const row = document.createElement('tr');

      // Name
      const nameCell = document.createElement('td');
      const nameDiv = document.createElement('div');
      nameDiv.className = 'operator-name';

      const avatar = document.createElement('div');
      avatar.className = 'operator-avatar';
      avatar.textContent = operator.name.charAt(0).toUpperCase();

      const nameText = document.createElement('span');
      nameText.textContent = operator.name;

      nameDiv.appendChild(avatar);
      nameDiv.appendChild(nameText);
      nameCell.appendChild(nameDiv);

      // Location (using region instead of location)
      const locationCell = document.createElement('td');
      locationCell.textContent = operator.region;

      // Status
      const statusCell = document.createElement('td');
      const statusBadge = document.createElement('span');
      statusBadge.className = `status-badge ${operator.status.toLowerCase()}`;
      statusBadge.textContent = operator.status.charAt(0).toUpperCase() + operator.status.slice(1);
      statusCell.appendChild(statusBadge);

      // Tasks Completed (using experience as fallback)
      const tasksCell = document.createElement('td');
      tasksCell.textContent = operator.experience || 'N/A';

      // Rating (default to 3 if not available)
      const ratingCell = document.createElement('td');
      const ratingDiv = document.createElement('div');
      ratingDiv.className = 'rating';

      const rating = operator.rating || 3;
      for (let i = 1; i <= 5; i++) {
        const star = document.createElement('span');
        star.className = `star ${i <= rating ? 'filled' : ''}`;
        star.innerHTML = '★';
        ratingDiv.appendChild(star);
      }

      ratingCell.appendChild(ratingDiv);

      // Actions
      const actionsCell = document.createElement('td');
      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'actions';

      if (operator.status === 'pending') {
        const approveBtn = document.createElement('button');
        approveBtn.className = 'action-btn approve';
        approveBtn.textContent = 'Approve';
        approveBtn.addEventListener('click', () => handleStatusChange(operator.id, 'active'));

        const rejectBtn = document.createElement('button');
        rejectBtn.className = 'action-btn reject';
        rejectBtn.textContent = 'Reject';
        rejectBtn.addEventListener('click', () => handleStatusChange(operator.id, 'rejected'));

        actionsDiv.appendChild(approveBtn);
        actionsDiv.appendChild(rejectBtn);
      } else {
        const statusText = document.createElement('span');
        statusText.className = 'status-text';
        statusText.textContent = operator.status === 'active' ? 'Active' : 'Rejected';
        actionsDiv.appendChild(statusText);
      }

      actionsCell.appendChild(actionsDiv);

      row.appendChild(nameCell);
      row.appendChild(locationCell);
      row.appendChild(statusCell);
      row.appendChild(tasksCell);
      row.appendChild(ratingCell);
      row.appendChild(actionsCell);

      tbody.appendChild(row);
    });
  }

  async function handleStatusChange(operatorId, newStatus) {
    try {
      await updateOperatorStatus(operatorId, newStatus);
      // Status will be updated via Firebase subscription
    } catch (error) {
      console.error('Error updating operator status:', error);
      alert('Failed to update operator status. Please try again.');
    }
  }

  // Cleanup on view change
  const cleanup = () => {
    if (unsubscribe) unsubscribe();
  };

  container._cleanup = cleanup;
}

export default function showOperatorsDialog() {
  // Remove any existing modal
  const old = document.getElementById("operators-modal");
  if (old) old.remove();

  // Mocked operator data (same as Android)
  const operators = [
    { name: "Ashok Kumar (OP001)", assignedTasks: 3, isActive: true, status: "BUSY" },
    { name: "Sunita Sharma (OP002)", assignedTasks: 0, isActive: true, status: "IDLE" },
    { name: "Manoj Singh (OP003)", assignedTasks: 1, isActive: false, status: "OFFLINE" },
    { name: "Preeti Das (OP004)", assignedTasks: 0, isActive: true, status: "IDLE" }
  ];

  // Modal HTML
  const modal = document.createElement("div");
  modal.id = "operators-modal";
  modal.className = "modal";
  modal.style.display = "block";
  modal.innerHTML = `
    <div class="modal-content" style="max-width:400px;margin:10% auto;padding:2rem;position:relative;background:#fff;border-radius:8px;">
      <span id="close-operators-modal" class="close" style="position:absolute;top:10px;right:18px;font-size:2rem;cursor:pointer;">&times;</span>
      <h3>Operators</h3>
      <div id="operators-list">
        ${operators.map(op => `
          <div class="operator-row" style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;">
            <div>
              <div style="font-weight:bold;">${op.name}</div>
              <div style="font-size:0.95em;">Assigned: ${op.assignedTasks} tasks</div>
            </div>
            <span style="
              padding:0.3em 0.8em;
              border-radius:12px;
              color:#fff;
              background:${op.isActive ? (op.assignedTasks === 0 ? '#4CAF50' : '#FF9800') : '#9E9E9E'};
              font-size:0.95em;
            ">${op.status}</span>
          </div>
        `).join("")}
      </div>
      <button id="close-operators-btn" style="margin-top:1rem;padding:0.6em 1.5em;border:none;background:#1e88e5;color:#fff;border-radius:4px;cursor:pointer;">CLOSE</button>
    </div>
  `;
  document.body.appendChild(modal);

  // Close handlers
  document.getElementById("close-operators-modal").onclick =
    document.getElementById("close-operators-btn").onclick = () => modal.remove();
}