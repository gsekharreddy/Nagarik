// issueDetail.js - Issue detail view
import { getIssue, updateIssue } from '../services/database.js';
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

const STATUS_OPTIONS = ['Pending', 'Assigned', 'Resolved'];

export async function loadIssueDetailView(container, issueId, router) {
  container.innerHTML = '';
  container.className = 'container issue-detail animate-fade-in';

  // Loading state
  const loading = document.createElement('div');
  loading.style.cssText = 'display: flex; justify-content: center; align-items: center; min-height: 400px;';
  loading.innerHTML = '<div style="color: #6b7280;">Loading issue details...</div>';
  container.appendChild(loading);

  try {
    const issue = await getIssue(issueId);
    
    if (!issue) {
      container.innerHTML = `
        <div style="text-align: center; padding: 3rem;">
          <h2 style="color: #ef4444; margin-bottom: 1rem;">Issue Not Found</h2>
          <button id="back-btn" style="padding: 0.75rem 1.5rem; background: #3b82f6; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 500;">
            Back to Dashboard
          </button>
        </div>
      `;
      document.getElementById('back-btn').addEventListener('click', () => router.navigateTo('dashboard'));
      return;
    }

    container.innerHTML = '';
    
    // Header with back button
    const header = document.createElement('div');
    header.style.cssText = 'display: flex; align-items: center; gap: 1rem; margin-bottom: 2rem;';

    const backBtn = document.createElement('button');
    backBtn.style.cssText = 'padding: 0.5rem; background: white; border: 1px solid #e5e7eb; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s;';
    backBtn.innerHTML = createIcon('arrow-left');
    backBtn.addEventListener('mouseenter', () => backBtn.style.background = '#f3f4f6');
    backBtn.addEventListener('mouseleave', () => backBtn.style.background = 'white');
    backBtn.addEventListener('click', () => router.navigateTo('dashboard'));

    const title = document.createElement('h2');
    title.style.cssText = 'font-size: 1.5rem; font-weight: 600; color: #111827;';
    title.textContent = 'Issue Details';

    header.appendChild(backBtn);
    header.appendChild(title);

    // Main content
    const mainContent = document.createElement('div');
    mainContent.style.cssText = 'display: grid; grid-template-columns: 1fr; gap: 1.5rem;';

    // Issue Card
    const issueCard = document.createElement('div');
    issueCard.style.cssText = 'background: white; border-radius: 12px; padding: 2rem; box-shadow: 0 1px 3px rgba(0,0,0,0.1);';

    // Status and Type Header
    const cardHeader = document.createElement('div');
    cardHeader.style.cssText = 'display: flex; justify-content: space-between; align-items: start; margin-bottom: 1.5rem; padding-bottom: 1.5rem; border-bottom: 1px solid #e5e7eb;';

    const typeSection = document.createElement('div');
    const issueType = document.createElement('h3');
    issueType.style.cssText = 'font-size: 1.5rem; font-weight: 700; color: #111827; margin-bottom: 0.5rem;';
    issueType.textContent = issue.type || 'Unknown Issue';

    const issueId_display = document.createElement('p');
    issueId_display.style.cssText = 'color: #6b7280; font-size: 0.875rem;';
    issueId_display.innerHTML = `<strong>Issue ID:</strong> ${issue.issueId || issue.id}`;

    typeSection.appendChild(issueType);
    typeSection.appendChild(issueId_display);

    const statusBadge = document.createElement('span');
    const statusColors = {
      'Pending': '#f59e0b',
      'pending': '#f59e0b',
      'Assigned': '#3b82f6',
      'assigned': '#3b82f6',
      'Resolved': '#10b981',
      'resolved': '#10b981'
    };
    statusBadge.style.cssText = `padding: 0.5rem 1rem; border-radius: 9999px; font-size: 0.875rem; font-weight: 600; background: ${statusColors[issue.status] || '#6b7280'}; color: white;`;
    statusBadge.textContent = issue.status || 'Pending';
    statusBadge.id = 'status-badge';

    cardHeader.appendChild(typeSection);
    cardHeader.appendChild(statusBadge);

    // Description Section
    const descSection = document.createElement('div');
    descSection.style.cssText = 'margin-bottom: 1.5rem;';

    const descLabel = document.createElement('h4');
    descLabel.style.cssText = 'font-weight: 600; color: #374151; margin-bottom: 0.5rem; font-size: 1rem;';
    descLabel.textContent = 'Description';

    const descText = document.createElement('p');
    descText.style.cssText = 'color: #6b7280; line-height: 1.6;';
    descText.textContent = issue.description || 'No description provided';

    descSection.appendChild(descLabel);
    descSection.appendChild(descText);

    // Details Grid
    const detailsGrid = document.createElement('div');
    detailsGrid.style.cssText = 'display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem; margin-bottom: 1.5rem;';

    const details = [
      { label: 'Location', value: issue.location || 'Not specified', icon: 'map-pin' },
      { label: 'Reported On', value: issue.timestamp ? new Date(issue.timestamp).toLocaleString() : 'N/A', icon: 'clock' },
      { label: 'Assigned To', value: issue.assignedTo && issue.assignedTo !== 'None' ? issue.assignedTo : 'Not assigned', icon: 'briefcase' },
    ];

    details.forEach(detail => {
      const detailBox = document.createElement('div');
      detailBox.style.cssText = 'background: #f9fafb; padding: 1rem; border-radius: 8px; border-left: 3px solid #3b82f6;';

      const detailLabel = document.createElement('div');
      detailLabel.style.cssText = 'display: flex; align-items: center; gap: 0.5rem; color: #6b7280; font-size: 0.875rem; margin-bottom: 0.5rem;';
      detailLabel.innerHTML = createIcon(detail.icon) + ` ${detail.label}`;

      const detailValue = document.createElement('div');
      detailValue.style.cssText = 'color: #111827; font-weight: 600;';
      detailValue.textContent = detail.value;

      detailBox.appendChild(detailLabel);
      detailBox.appendChild(detailValue);
      detailsGrid.appendChild(detailBox);
    });

    // Image Section
    const imageSection = document.createElement('div');
    imageSection.style.cssText = 'margin-bottom: 1.5rem;';

    if (issue.imageUri || issue.imageUrl) {
      const imageLabel = document.createElement('h4');
      imageLabel.style.cssText = 'font-weight: 600; color: #374151; margin-bottom: 0.75rem; font-size: 1rem;';
      imageLabel.textContent = 'Attached Media';

      const imageContainer = document.createElement('div');
      imageContainer.style.cssText = 'border-radius: 8px; overflow: hidden; max-width: 100%; border: 1px solid #e5e7eb;';

      const img = document.createElement('img');
      img.src = issue.imageUri || issue.imageUrl;
      img.alt = 'Issue image';
      img.style.cssText = 'width: 100%; height: auto; max-height: 500px; object-fit: contain; cursor: pointer;';
      img.addEventListener('click', () => showFullImage(issue.imageUri || issue.imageUrl));

      imageContainer.appendChild(img);
      imageSection.appendChild(imageLabel);
      imageSection.appendChild(imageContainer);
    } else {
      const noImage = document.createElement('div');
      noImage.style.cssText = 'background: #f9fafb; padding: 2rem; border-radius: 8px; text-align: center; color: #9ca3af; border: 2px dashed #e5e7eb;';
      noImage.textContent = 'No media attached';
      imageSection.appendChild(noImage);
    }

    // Actions Section
    const actionsSection = document.createElement('div');
    actionsSection.style.cssText = 'display: flex; gap: 1rem; flex-wrap: wrap; padding-top: 1.5rem; border-top: 1px solid #e5e7eb;';

    // Change Status Button
    const changeStatusBtn = document.createElement('button');
    changeStatusBtn.style.cssText = 'padding: 0.75rem 1.5rem; background: #3b82f6; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 500; transition: all 0.2s;';
    changeStatusBtn.textContent = 'Change Status';
    changeStatusBtn.addEventListener('mouseenter', () => changeStatusBtn.style.background = '#2563eb');
    changeStatusBtn.addEventListener('mouseleave', () => changeStatusBtn.style.background = '#3b82f6');
    changeStatusBtn.addEventListener('click', () => showStatusDialog(issue));

    // Assign/Reassign Button
    if (issue.status === 'Pending' || issue.status === 'pending') {
      const assignBtn = document.createElement('button');
      assignBtn.style.cssText = 'padding: 0.75rem 1.5rem; background: #10b981; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 500; transition: all 0.2s;';
      assignBtn.textContent = 'Assign to Department';
      assignBtn.addEventListener('mouseenter', () => assignBtn.style.background = '#059669');
      assignBtn.addEventListener('mouseleave', () => assignBtn.style.background = '#10b981');
      assignBtn.addEventListener('click', () => showAssignDialog(issue));
      actionsSection.appendChild(assignBtn);
    } else if (issue.assignedTo && issue.assignedTo !== 'None') {
      const reassignBtn = document.createElement('button');
      reassignBtn.style.cssText = 'padding: 0.75rem 1.5rem; background: #f59e0b; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 500; transition: all 0.2s;';
      reassignBtn.textContent = 'Reassign Department';
      reassignBtn.addEventListener('mouseenter', () => reassignBtn.style.background = '#d97706');
      reassignBtn.addEventListener('mouseleave', () => reassignBtn.style.background = '#f59e0b');
      reassignBtn.addEventListener('click', () => showAssignDialog(issue));
      actionsSection.appendChild(reassignBtn);
    }

    actionsSection.appendChild(changeStatusBtn);

    // Assemble Issue Card
    issueCard.appendChild(cardHeader);
    issueCard.appendChild(descSection);
    issueCard.appendChild(detailsGrid);
    issueCard.appendChild(imageSection);
    issueCard.appendChild(actionsSection);

    mainContent.appendChild(issueCard);

    container.appendChild(header);
    container.appendChild(mainContent);

    // Dialog Functions
    function showAssignDialog(issue) {
      const dialog = createDialog('Assign to Department', `
        <div style="margin-bottom: 1rem; padding: 1rem; background: #f9fafb; border-radius: 6px;">
          <strong>${issue.type}</strong><br>
          <span style="color: #6b7280; font-size: 0.875rem;">${issue.description}</span>
        </div>
      `);

      const departmentList = document.createElement('div');
      departmentList.style.cssText = 'display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 1rem;';

      DEPARTMENTS.forEach(dept => {
        const deptBtn = document.createElement('button');
        deptBtn.style.cssText = 'padding: 0.75rem; border: 1px solid #e5e7eb; border-radius: 6px; background: white; text-align: left; cursor: pointer; transition: all 0.2s;';
        deptBtn.textContent = dept;
        deptBtn.addEventListener('mouseenter', () => {
          deptBtn.style.background = '#f3f4f6';
          deptBtn.style.borderColor = '#3b82f6';
        });
        deptBtn.addEventListener('mouseleave', () => {
          deptBtn.style.background = 'white';
          deptBtn.style.borderColor = '#e5e7eb';
        });
        deptBtn.addEventListener('click', async () => {
          await updateIssueField(issue, { status: 'Assigned', assignedTo: dept });
          closeDialog(dialog);
          showToast(`Issue assigned to ${dept}`, 'success');
          // Reload the view
          loadIssueDetailView(container, issueId, router);
        });
        departmentList.appendChild(deptBtn);
      });

      dialog.content.appendChild(departmentList);
      addDialogCloseButton(dialog);
      document.body.appendChild(dialog.element);
    }

    function showStatusDialog(issue) {
      const dialog = createDialog('Change Status', '');

      const statusList = document.createElement('div');
      statusList.style.cssText = 'display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 1rem;';

      STATUS_OPTIONS.forEach(status => {
        const statusBtn = document.createElement('button');
        statusBtn.style.cssText = `padding: 0.75rem; border: 2px solid ${issue.status === status ? '#3b82f6' : '#e5e7eb'}; border-radius: 6px; background: ${issue.status === status ? '#eff6ff' : 'white'}; text-align: left; cursor: pointer; transition: all 0.2s; font-weight: ${issue.status === status ? '600' : '400'};`;
        statusBtn.textContent = status;
        if (issue.status === status) {
          statusBtn.innerHTML += ' <span style="color: #3b82f6;">(Current)</span>';
        }
        statusBtn.addEventListener('mouseenter', () => {
          statusBtn.style.background = '#f3f4f6';
          statusBtn.style.borderColor = '#3b82f6';
        });
        statusBtn.addEventListener('mouseleave', () => {
          statusBtn.style.background = issue.status === status ? '#eff6ff' : 'white';
          statusBtn.style.borderColor = issue.status === status ? '#3b82f6' : '#e5e7eb';
        });
        statusBtn.addEventListener('click', async () => {
          await updateIssueField(issue, { status });
          closeDialog(dialog);
          showToast(`Status changed to ${status}`, 'success');
          // Reload the view
          loadIssueDetailView(container, issueId, router);
        });
        statusList.appendChild(statusBtn);
      });

      dialog.content.appendChild(statusList);
      addDialogCloseButton(dialog);
      document.body.appendChild(dialog.element);
    }

    async function updateIssueField(issue, updates) {
      try {
        await updateIssue(issue.id || issue.issueId, updates);
        console.log('✅ Issue updated successfully');
      } catch (error) {
        console.error('Failed to update issue:', error);
        showToast('Failed to update issue', 'error');
      }
    }

  } catch (error) {
    console.error('Error loading issue details:', error);
    container.innerHTML = `
      <div style="text-align: center; padding: 3rem;">
        <h2 style="color: #ef4444; margin-bottom: 1rem;">Error Loading Issue</h2>
        <p style="color: #6b7280; margin-bottom: 1.5rem;">${error.message}</p>
        <button id="back-btn" style="padding: 0.75rem 1.5rem; background: #3b82f6; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 500;">
          Back to Dashboard
        </button>
      </div>
    `;
    document.getElementById('back-btn').addEventListener('click', () => router.navigateTo('dashboard'));
  }
}

// Helper Functions
function createDialog(title, contentHTML) {
  const dialogElement = document.createElement('div');
  dialogElement.style.cssText = 'position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; animation: fadeIn 0.2s;';

  const dialogContent = document.createElement('div');
  dialogContent.style.cssText = 'background: white; border-radius: 12px; padding: 2rem; max-width: 500px; width: 90%; max-height: 80vh; overflow-y: auto;';

  const dialogTitle = document.createElement('h3');
  dialogTitle.style.cssText = 'font-size: 1.25rem; font-weight: 600; margin-bottom: 1rem; color: #111827;';
  dialogTitle.textContent = title;

  dialogContent.appendChild(dialogTitle);
  if (contentHTML) {
    const content = document.createElement('div');
    content.innerHTML = contentHTML;
    dialogContent.appendChild(content);
  }

  dialogElement.appendChild(dialogContent);

  dialogElement.addEventListener('click', (e) => {
    if (e.target === dialogElement) closeDialog({ element: dialogElement });
  });

  return { element: dialogElement, content: dialogContent };
}

function addDialogCloseButton(dialog) {
  const closeBtn = document.createElement('button');
  closeBtn.style.cssText = 'padding: 0.5rem 1rem; background: #6b7280; color: white; border: none; border-radius: 6px; cursor: pointer; width: 100%; margin-top: 1rem;';
  closeBtn.textContent = 'Cancel';
  closeBtn.addEventListener('click', () => closeDialog(dialog));
  dialog.content.appendChild(closeBtn);
}

function closeDialog(dialog) {
  if (dialog.element.parentNode) {
    document.body.removeChild(dialog.element);
  }
}

function showFullImage(imageUrl) {
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position: fixed; inset: 0; background: rgba(0,0,0,0.9); display: flex; align-items: center; justify-content: center; z-index: 2000; cursor: pointer;';

  const img = document.createElement('img');
  img.src = imageUrl;
  img.style.cssText = 'max-width: 90%; max-height: 90%; object-fit: contain;';

  overlay.appendChild(img);
  overlay.addEventListener('click', () => document.body.removeChild(overlay));

  document.body.appendChild(overlay);
}

function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  const colors = {
    success: '#10b981',
    error: '#ef4444',
    info: '#3b82f6'
  };
  toast.style.cssText = `position: fixed; bottom: 2rem; right: 2rem; padding: 1rem 1.5rem; background: ${colors[type]}; color: white; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); z-index: 1000; animation: slideIn 0.3s ease-out;`;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => {
    if (toast.parentNode) document.body.removeChild(toast);
  }, 3000);
}