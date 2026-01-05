// dashboard.js - Dashboard view
import { createStatCard } from '../components/statCard.js';
import { createAreaChart } from '../components/areaChart.js';
import { subscribeToStats, subscribeToAlerts } from '../services/database.js';
import { showConnectionError } from '../services/connectionStatus.js';

export function loadDashboardView(container, isConnected = false) {
  console.log('Dashboard view loaded with isConnected:', isConnected);
  container.innerHTML = '';
  
  // If not connected, show error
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

    // Live stats state
    let liveStats = {
      citizens: 0,
      requests: 0,
      revenue: '₹0',
      resolution: '0h'
    };

    console.log('Creating stat cards...');
    // Create stat cards
    const citizensCard = createStatCard({
      title: "Total Citizens",
      value: liveStats.citizens.toLocaleString(),
      trend: "up",
      trendValue: "0%",
      icon: "users",
      color: "blue"
    });

  const requestsCard = createStatCard({
    title: "Pending Requests",
    value: liveStats.requests.toString(),
    trend: "down",
    trendValue: "0%",
    icon: "alert-circle",
    color: "orange"
  });

  const revenueCard = createStatCard({
    title: "Revenue (Tax)",
    value: liveStats.revenue,
    trend: "up",
    trendValue: "0%",
    icon: "file-text-alt",
    color: "emerald"
  });

  const resolutionCard = createStatCard({
    title: "Avg Resolution Time",
    value: liveStats.resolution,
    icon: "shield-check-alt",
    color: "teal"
  });

  statsGrid.appendChild(citizensCard);
  statsGrid.appendChild(requestsCard);
  statsGrid.appendChild(revenueCard);
  statsGrid.appendChild(resolutionCard);

  // Main content split
  const mainSplit = document.createElement('div');
  mainSplit.className = 'main-split';

  // Chart section
  const chartSection = document.createElement('div');
  chartSection.className = 'chart-section';

  const chartHeader = document.createElement('div');
  chartHeader.className = 'flex justify-between items-center mb-6';

  const chartTitle = document.createElement('h3');
  chartTitle.className = 'text-lg font-bold text-gray-900';
  chartTitle.textContent = 'New Registrations';

  const chartSelect = document.createElement('select');
  chartSelect.className = 'bg-gray-50 border-none text-sm text-gray-500 rounded-lg px-3 py-1 cursor-pointer focus:ring-2 focus:ring-blue-500';
  ['This Week', 'This Month', 'This Year'].forEach(option => {
    const opt = document.createElement('option');
    opt.textContent = option;
    chartSelect.appendChild(opt);
  });

  chartHeader.appendChild(chartTitle);
  chartHeader.appendChild(chartSelect);

  const chart = createAreaChart([], "#1E90FF");

  chartSection.appendChild(chartHeader);
  chartSection.appendChild(chart);

  // Alerts section
  const alertsSection = document.createElement('div');
  alertsSection.className = 'alerts-section';

  const alertsHeader = document.createElement('div');
  alertsHeader.className = 'header';

  const alertsTitle = document.createElement('h3');
  alertsTitle.className = 'title';
  alertsTitle.textContent = 'Recent Alerts';

  alertsHeader.appendChild(alertsTitle);

  const alerts = document.createElement('div');
  alerts.className = 'alerts';

  const viewAllBtn = document.createElement('button');
  viewAllBtn.className = 'view-all-btn';
  viewAllBtn.textContent = 'View All Alerts';

  alertsSection.appendChild(alertsHeader);
  alertsSection.appendChild(alerts);
  alertsSection.appendChild(viewAllBtn);

  mainSplit.appendChild(chartSection);
  mainSplit.appendChild(alertsSection);

  container.appendChild(statsGrid);
  container.appendChild(mainSplit);

  // Subscribe to live data
  const unsubscribeStats = subscribeToStats((stats) => {
    liveStats = stats;
    updateStatCards();
  });

  const unsubscribeAlerts = subscribeToAlerts((alertsData) => {
    updateAlerts(alertsData);
  });

  // Update functions
  function updateStatCards() {
    citizensCard.querySelector('.value').textContent = liveStats.citizens.toLocaleString();
    requestsCard.querySelector('.value').textContent = liveStats.requests.toString();
    revenueCard.querySelector('.value').textContent = liveStats.revenue;
    resolutionCard.querySelector('.value').textContent = liveStats.resolution;
  }

  function updateAlerts(alertsData) {
    alerts.innerHTML = '';
    if (!alertsData || alertsData.length === 0) {
      const noAlerts = document.createElement('div');
      noAlerts.style.padding = '2rem';
      noAlerts.style.textAlign = 'center';
      noAlerts.style.color = '#9ca3af';
      noAlerts.textContent = 'No recent alerts';
      alerts.appendChild(noAlerts);
      return;
    }

    alertsData.forEach(alert => {
      const alertElement = document.createElement('div');
      alertElement.className = 'alert';

      const dot = document.createElement('div');
      dot.className = `dot ${alert.type}`;

      const content = document.createElement('div');
      content.className = 'content';

      const title = document.createElement('div');
      title.className = 'title';
      title.textContent = alert.title;

      const time = document.createElement('div');
      time.className = 'time';
      time.textContent = alert.time;

      content.appendChild(title);
      content.appendChild(time);

      alertElement.appendChild(dot);
      alertElement.appendChild(content);

      alerts.appendChild(alertElement);
    });
  }

  // Cleanup on view change
    const cleanup = () => {
      if (unsubscribeStats) unsubscribeStats();
      if (unsubscribeAlerts) unsubscribeAlerts();
    };

    // Store cleanup function for later use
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