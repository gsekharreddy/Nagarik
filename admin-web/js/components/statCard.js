// statCard.js - Stat card component
import { createIcon } from '../utils/icons.js';

export function createStatCard({ title, value, trend, trendValue, icon, color }) {
  const card = document.createElement('div');
  card.className = 'stat-card';

  const header = document.createElement('div');
  header.className = 'header';

  const iconContainer = document.createElement('div');
  iconContainer.className = `icon-container ${color}`;
  const iconElement = document.createElement('div');
  iconElement.className = 'icon';
  iconElement.innerHTML = createIcon(icon);
  iconContainer.appendChild(iconElement);

  if (trend) {
    const trendElement = document.createElement('span');
    trendElement.className = `trend ${trend}`;
    const arrow = document.createElement('span');
    arrow.className = 'arrow';
    arrow.innerHTML = trend === 'up' ? createIcon('arrow-up-right') : createIcon('arrow-down-right');
    const trendText = document.createElement('span');
    trendText.textContent = trendValue;
    trendElement.appendChild(arrow);
    trendElement.appendChild(trendText);
    header.appendChild(trendElement);
  }

  header.appendChild(iconContainer);

  const titleElement = document.createElement('h3');
  titleElement.className = 'title';
  titleElement.textContent = title;

  const valueElement = document.createElement('p');
  valueElement.className = 'value';
  valueElement.textContent = value;

  card.appendChild(header);
  card.appendChild(titleElement);
  card.appendChild(valueElement);

  return card;
}