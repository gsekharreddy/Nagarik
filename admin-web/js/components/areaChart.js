// areaChart.js - Area chart component
export function createAreaChart(data, color = "#1E90FF") {
  const chart = document.createElement('div');
  chart.className = 'area-chart';

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('preserveAspectRatio', 'none');

  // Gradient definition
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
  const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
  gradient.setAttribute('id', 'gradient');
  gradient.setAttribute('x1', '0');
  gradient.setAttribute('x2', '0');
  gradient.setAttribute('y1', '0');
  gradient.setAttribute('y2', '1');

  const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
  stop1.setAttribute('offset', '0%');
  stop1.setAttribute('stop-color', color);
  stop1.setAttribute('stop-opacity', '0.2');

  const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
  stop2.setAttribute('offset', '100%');
  stop2.setAttribute('stop-color', color);
  stop2.setAttribute('stop-opacity', '0');

  gradient.appendChild(stop1);
  gradient.appendChild(stop2);
  defs.appendChild(gradient);
  svg.appendChild(defs);

  // Calculate points
  const height = 100;
  const maxVal = Math.max(...data) * 1.2;
  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * 100;
    const y = 100 - (val / maxVal) * 100;
    return `${x},${y}`;
  }).join(' ');

  // Area path
  const areaPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  areaPath.setAttribute('d', `M0,100 ${points} 100,100`);
  areaPath.setAttribute('fill', 'url(#gradient)');
  svg.appendChild(areaPath);

  // Line path
  const linePath = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
  linePath.setAttribute('points', points);
  linePath.setAttribute('fill', 'none');
  linePath.setAttribute('stroke', color);
  linePath.setAttribute('stroke-width', '2');
  linePath.setAttribute('vector-effect', 'non-scaling-stroke');
  svg.appendChild(linePath);

  chart.appendChild(svg);

  // Labels
  const labels = document.createElement('div');
  labels.className = 'labels';
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  days.forEach(day => {
    const label = document.createElement('span');
    label.textContent = day;
    labels.appendChild(label);
  });
  chart.appendChild(labels);

  return chart;
}