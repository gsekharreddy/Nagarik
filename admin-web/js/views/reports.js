// reports.js - Civic reports view
import { subscribeToReports, updateReportStatus } from '../services/database.js';
import { showConnectionError } from '../services/connectionStatus.js';

export function loadReportsView(container, isConnected = false) {
  container.innerHTML = '';
  
  // If not connected, show error
  if (!isConnected) {
    showConnectionError(container);
    return;
  }

  container.className = 'container reports animate-fade-in';

  // Header
  const header = document.createElement('div');
  header.className = 'flex justify-between items-center mb-6';

  const title = document.createElement('h2');
  title.className = 'text-xl font-bold text-gray-900';
  title.textContent = 'Civic Reports';

  const searchContainer = document.createElement('div');
  searchContainer.className = 'relative';

  const searchInput = document.createElement('input');
  searchInput.type = 'text';
  searchInput.placeholder = 'Search reports...';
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
  table.className = 'reports-table';

  const thead = document.createElement('thead');
  const headerRow = document.createElement('tr');

  ['Title', 'Category', 'Priority', 'Status', 'Submitted', 'Location', 'Actions'].forEach(headerText => {
    const th = document.createElement('th');
    th.textContent = headerText;
    headerRow.appendChild(th);
  });

  thead.appendChild(headerRow);

  const tbody = document.createElement('tbody');
  tbody.className = 'reports-tbody';

  table.appendChild(thead);
  table.appendChild(tbody);
  tableContainer.appendChild(table);

  container.appendChild(header);
  container.appendChild(tableContainer);

  let reports = [];
  let filteredReports = [];

  // Subscribe to reports data
  const unsubscribe = subscribeToReports((reportsData) => {
    reports = reportsData;
    filteredReports = [...reports];
    renderReports();
  });

  // Search functionality
  searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    filteredReports = reports.filter(report =>
      report.title.toLowerCase().includes(searchTerm) ||
      report.category.toLowerCase().includes(searchTerm) ||
      report.location.toLowerCase().includes(searchTerm)
    );
    renderReports();
  });

  function renderReports() {
    tbody.innerHTML = '';

    filteredReports.forEach(report => {
      const row = document.createElement('tr');

      // Title
      const titleCell = document.createElement('td');
      const titleDiv = document.createElement('div');
      titleDiv.className = 'report-title';
      titleDiv.textContent = report.title;
      titleCell.appendChild(titleDiv);

      // Category (default to 'General' if not available)
      const categoryCell = document.createElement('td');
      const categoryBadge = document.createElement('span');
      categoryBadge.className = 'category-badge';
      categoryBadge.textContent = report.category || 'General';
      categoryCell.appendChild(categoryBadge);

      // Priority
      const priorityCell = document.createElement('td');
      const priorityBadge = document.createElement('span');
      priorityBadge.className = `priority-badge ${report.priority.toLowerCase()}`;
      priorityBadge.textContent = report.priority.charAt(0).toUpperCase() + report.priority.slice(1);
      priorityCell.appendChild(priorityBadge);

      // Status
      const statusCell = document.createElement('td');
      const statusBadge = document.createElement('span');
      statusBadge.className = `status-badge ${report.status.toLowerCase()}`;
      statusBadge.textContent = report.status.charAt(0).toUpperCase() + report.status.slice(1);
      statusCell.appendChild(statusBadge);

      // Submitted (using date field)
      const submittedCell = document.createElement('td');
      submittedCell.textContent = report.date;

      // Location
      const locationCell = document.createElement('td');
      locationCell.textContent = report.location;

      // Actions
      const actionsCell = document.createElement('td');
      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'actions';

      if (report.status === 'pending') {
        const assignBtn = document.createElement('button');
        assignBtn.className = 'action-btn assign';
        assignBtn.textContent = 'Assign';
        assignBtn.addEventListener('click', () => handleStatusChange(report.id, 'assigned'));

        const resolveBtn = document.createElement('button');
        resolveBtn.className = 'action-btn resolve';
        resolveBtn.textContent = 'Resolve';
        resolveBtn.addEventListener('click', () => handleStatusChange(report.id, 'resolved'));

        actionsDiv.appendChild(assignBtn);
        actionsDiv.appendChild(resolveBtn);
      } else {
        const statusText = document.createElement('span');
        statusText.className = 'status-text';
        statusText.textContent = report.status.charAt(0).toUpperCase() + report.status.slice(1);
        actionsDiv.appendChild(statusText);
      }

      actionsCell.appendChild(actionsDiv);

      row.appendChild(titleCell);
      row.appendChild(categoryCell);
      row.appendChild(priorityCell);
      row.appendChild(statusCell);
      row.appendChild(submittedCell);
      row.appendChild(locationCell);
      row.appendChild(actionsCell);

      tbody.appendChild(row);
    });
  }

  async function handleStatusChange(reportId, newStatus) {
    try {
      await updateReportStatus(reportId, newStatus);
      // Status will be updated via Firebase subscription
    } catch (error) {
      console.error('Error updating report status:', error);
      alert('Failed to update report status. Please try again.');
    }
  }

  // Cleanup on view change
  const cleanup = () => {
    if (unsubscribe) unsubscribe();
  };

  container._cleanup = cleanup;
}