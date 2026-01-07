// dashboard.js - Dashboard view with issue management
import { createStatCard } from '../components/statCard.js';
import { createAreaChart } from '../components/areaChart.js';
import { subscribeToIssues, updateIssue, subscribeToStats } from '../services/database.js';
import { showConnectionError } from '../services/connectionStatus.js';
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

export function loadDashboardView(container, isConnected = false, router) {
  console.log('Dashboard view loaded with isConnected:', isConnected);
  container.innerHTML = '';
  
  if (!isConnected) {
    console.log('isConnected is false - showing error');
    showConnectionError(container);
    return;
  }

  console.log('isConnected is true - loading dashboard');
  container.className = 'container dashboard animate-fade-in';

  try {
    // Stats grid
    const statsGrid = document.createElement('div');
    statsGrid.className = 'stats-grid';

    let liveStats = {
      citizens: 0,
      requests: 0,
      revenue: '₹0',
      resolution: '0h'
    };

    // Create stat cards
    const citizensCard = createStatCard({
      title: "Total Issues",
      value: liveStats.citizens.toLocaleString(),
      trend: "up",
      trendValue: "0%",
      icon: "users",
      color: "blue"
    });

    const requestsCard = createStatCard({
      title: "Pending Issues",
      value: liveStats.requests.toString(),
      trend: "down",
      trendValue: "0%",
      icon: "alert-circle",
      color: "orange"
    });

    const revenueCard = createStatCard({
      title: "Resolved Issues",
      value: liveStats.revenue,
      trend: "up",
      trendValue: "0%",
      icon: "check-circle",
      color: "emerald"
    });

    const resolutionCard = createStatCard({
      title: "Assigned Issues",
      value: liveStats.resolution,
      icon: "shield-check-alt",
      color: "teal"
    });

    statsGrid.appendChild(citizensCard);
    statsGrid.appendChild(requestsCard);
    statsGrid.appendChild(revenueCard);
    statsGrid.appendChild(resolutionCard);

    // Issues section (main content)
    const issuesSection = document.createElement('div');
    issuesSection.className = 'issues-section';
    issuesSection.style.cssText = 'margin-top: 2rem; background: white; border-radius: 12px; padding: 1.5rem; box-shadow: 0 1px 3px rgba(0,0,0,0.1);';

    const issuesHeader = document.createElement('div');
    issuesHeader.style.cssText = 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;';

    const issuesTitle = document.createElement('h3');
    issuesTitle.style.cssText = 'font-size: 1.25rem; font-weight: 600; color: #111827;';
    issuesTitle.textContent = 'Recent Issues';

    const filterBtns = document.createElement('div');
    filterBtns.style.cssText = 'display: flex; gap: 0.5rem;';

    ['All', 'Pending', 'Assigned', 'Resolved'].forEach(status => {
      const btn = document.createElement('button');
      btn.textContent = status;
      btn.className = 'filter-btn';
      btn.style.cssText = `padding: 0.5rem 1rem; border-radius: 6px; border: 1px solid #e5e7eb; background: ${status === 'All' ? '#3b82f6' : '#fff'}; color: ${status === 'All' ? '#fff' : '#6b7280'}; cursor: pointer; font-size: 0.875rem; transition: all 0.2s;`;
      btn.addEventListener('click', () => {
        filterBtns.querySelectorAll('button').forEach(b => {
          b.style.background = '#fff';
          b.style.color = '#6b7280';
        });
        btn.style.background = '#3b82f6';
        btn.style.color = '#fff';
        renderIssues(status === 'All' ? null : status);
      });
      filterBtns.appendChild(btn);
    });

    issuesHeader.appendChild(issuesTitle);
    issuesHeader.appendChild(filterBtns);

    const issuesList = document.createElement('div');
    issuesList.className = 'issues-list';
    issuesList.style.cssText = 'display: flex; flex-direction: column; gap: 1rem;';

    issuesSection.appendChild(issuesHeader);
    issuesSection.appendChild(issuesList);

    container.appendChild(statsGrid);
    container.appendChild(issuesSection);

    let allIssues = [];

    // Subscribe to issues
    const unsubscribeIssues = subscribeToIssues((issues) => {
      allIssues = issues.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
      renderIssues(null);
      updateStats(issues);
    });

    function updateStats(issues) {
      const pending = issues.filter(i => i.status === 'Pending' || i.status === 'pending').length;
      const assigned = issues.filter(i => i.status === 'Assigned' || i.status === 'assigned').length;
      const resolved = issues.filter(i => i.status === 'Resolved' || i.status === 'resolved').length;

      citizensCard.querySelector('.value').textContent = issues.length.toLocaleString();
      requestsCard.querySelector('.value').textContent = pending.toString();
      revenueCard.querySelector('.value').textContent = resolved.toString();
      resolutionCard.querySelector('.value').textContent = assigned.toString();
    }

    function renderIssues(filterStatus) {
      issuesList.innerHTML = '';
      
      const filtered = filterStatus 
        ? allIssues.filter(i => (i.status || '').toLowerCase() === filterStatus.toLowerCase())
        : allIssues;

      if (filtered.length === 0) {
        const empty = document.createElement('div');
        empty.style.cssText = 'padding: 3rem; text-align: center; color: #9ca3af;';
        empty.textContent = 'No issues found';
        issuesList.appendChild(empty);
        return;
      }

      filtered.forEach(issue => {
        const issueCard = createIssueCard(issue);
        issuesList.appendChild(issueCard);
      });
    }

    function createIssueCard(issue) {
      const card = document.createElement('div');
      card.style.cssText = 'border: 1px solid #e5e7eb; border-radius: 8px; padding: 1rem; transition: all 0.2s; cursor: pointer;';
      card.addEventListener('mouseenter', () => card.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)');
      card.addEventListener('mouseleave', () => card.style.boxShadow = 'none');
      
      // Add click handler to navigate to detail view
      card.addEventListener('click', (e) => {
        // Don't navigate if clicking on action buttons
        if (e.target.tagName === 'BUTTON') return;
        router.navigateTo(`issue/${issue.id || issue.issueId}`);
      });

      const header = document.createElement('div');
      header.style.cssText = 'display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.75rem;';

      const leftInfo = document.createElement('div');
      leftInfo.style.flex = '1';

      const type = document.createElement('h4');
      type.style.cssText = 'font-weight: 600; color: #111827; margin-bottom: 0.25rem;';
      type.textContent = issue.type || 'Unknown Issue';

      const description = document.createElement('p');
      description.style.cssText = 'color: #6b7280; font-size: 0.875rem; margin-bottom: 0.5rem;';
      description.textContent = issue.description || 'No description';

      const location = document.createElement('p');
      location.style.cssText = 'color: #9ca3af; font-size: 0.75rem;';
      location.innerHTML = `📍 ${issue.location || 'Unknown location'}`;

      leftInfo.appendChild(type);
      leftInfo.appendChild(description);
      leftInfo.appendChild(location);

      const rightInfo = document.createElement('div');
      rightInfo.style.cssText = 'display: flex; flex-direction: column; align-items: flex-end; gap: 0.5rem;';

      const statusBadge = document.createElement('span');
      const statusColors = {
        'Pending': '#f59e0b',
        'pending': '#f59e0b',
        'Assigned': '#3b82f6',
        'assigned': '#3b82f6',
        'Resolved': '#10b981',
        'resolved': '#10b981'
      };
      statusBadge.style.cssText = `padding: 0.25rem 0.75rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 500; background: ${statusColors[issue.status] || '#6b7280'}; color: white;`;
      statusBadge.textContent = issue.status || 'Pending';

      const timestamp = document.createElement('span');
      timestamp.style.cssText = 'font-size: 0.75rem; color: #9ca3af;';
      timestamp.textContent = issue.timestamp ? new Date(issue.timestamp).toLocaleString() : 'N/A';

      rightInfo.appendChild(statusBadge);
      rightInfo.appendChild(timestamp);

      header.appendChild(leftInfo);
      header.appendChild(rightInfo);

      card.appendChild(header);

      // Assign button for pending issues
      if (issue.status === 'Pending' || issue.status === 'pending') {
        const actions = document.createElement('div');
        actions.style.cssText = 'display: flex; gap: 0.5rem; margin-top: 1rem; border-top: 1px solid #e5e7eb; padding-top: 1rem;';

        const assignBtn = document.createElement('button');
        assignBtn.style.cssText = 'padding: 0.5rem 1rem; background: #3b82f6; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 0.875rem; font-weight: 500;';
        assignBtn.textContent = 'Assign to Department';
        assignBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          showAssignDialog(issue);
        });

        actions.appendChild(assignBtn);
        card.appendChild(actions);
      } else if (issue.assignedTo && issue.assignedTo !== 'None') {
        const assignedInfo = document.createElement('div');
        assignedInfo.style.cssText = 'margin-top: 0.75rem; padding-top: 0.75rem; border-top: 1px solid #e5e7eb; font-size: 0.875rem; color: #6b7280;';
        assignedInfo.innerHTML = `<strong>Assigned to:</strong> ${issue.assignedTo}`;
        card.appendChild(assignedInfo);
      }

      return card;
    }

    function showAssignDialog(issue) {
      const dialog = document.createElement('div');
      dialog.style.cssText = 'position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000;';

      const dialogContent = document.createElement('div');
      dialogContent.style.cssText = 'background: white; border-radius: 12px; padding: 2rem; max-width: 500px; width: 90%;';

      const dialogTitle = document.createElement('h3');
      dialogTitle.style.cssText = 'font-size: 1.25rem; font-weight: 600; margin-bottom: 1rem; color: #111827;';
      dialogTitle.textContent = 'Assign to Department';

      const issueInfo = document.createElement('div');
      issueInfo.style.cssText = 'margin-bottom: 1.5rem; padding: 1rem; background: #f9fafb; border-radius: 6px;';
      issueInfo.innerHTML = `<strong>${issue.type}</strong><br><span style="color: #6b7280; font-size: 0.875rem;">${issue.description}</span>`;

      const departmentList = document.createElement('div');
      departmentList.style.cssText = 'display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 1.5rem;';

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
          await assignIssue(issue, dept);
          document.body.removeChild(dialog);
        });
        departmentList.appendChild(deptBtn);
      });

      const closeBtn = document.createElement('button');
      closeBtn.style.cssText = 'padding: 0.5rem 1rem; background: #6b7280; color: white; border: none; border-radius: 6px; cursor: pointer; width: 100%;';
      closeBtn.textContent = 'Cancel';
      closeBtn.addEventListener('click', () => document.body.removeChild(dialog));

      dialogContent.appendChild(dialogTitle);
      dialogContent.appendChild(issueInfo);
      dialogContent.appendChild(departmentList);
      dialogContent.appendChild(closeBtn);
      dialog.appendChild(dialogContent);

      dialog.addEventListener('click', (e) => {
        if (e.target === dialog) document.body.removeChild(dialog);
      });

      document.body.appendChild(dialog);
    }

    async function assignIssue(issue, department) {
      try {
        await updateIssue(issue.id || issue.issueId, {
          status: 'Assigned',
          assignedTo: department
        });
        console.log(`✅ Issue assigned to ${department}`);
        showToast(`Issue forwarded to ${department}`, 'success');
      } catch (error) {
        console.error('Failed to assign issue:', error);
        showToast('Failed to assign issue', 'error');
      }
    }

    function showToast(message, type = 'info') {
      const toast = document.createElement('div');
      toast.style.cssText = `position: fixed; bottom: 2rem; right: 2rem; padding: 1rem 1.5rem; background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'}; color: white; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); z-index: 1000; animation: slideIn 0.3s ease-out;`;
      toast.textContent = message;
      document.body.appendChild(toast);
      setTimeout(() => document.body.removeChild(toast), 3000);
    }

    // Cleanup
    const cleanup = () => {
      if (unsubscribeIssues) unsubscribeIssues();
    };

    container._cleanup = cleanup;
    
    console.log('✅ Dashboard view rendered successfully');
  } catch (error) {
    console.error('❌ Error rendering dashboard:', error);
    container.innerHTML = '';
    const errorDiv = document.createElement('div');
    errorDiv.style.padding = '2rem';
    errorDiv.style.color = '#dc2626';
    errorDiv.innerHTML = `<h3>Error loading dashboard</h3><p>${error.message}</p>`;
    container.appendChild(errorDiv);
  }
}