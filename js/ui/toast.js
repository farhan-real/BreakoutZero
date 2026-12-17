/* Non-blocking Material 3 toast notifications */

import { iconMarkup, escapeHtml } from '../engine/format.js';

export function showToast(region, text, tone = 'info', icon = 'info') {
  if (!region) return;
  const item = document.createElement('div');
  item.className = `toastitem ${tone}`;
  item.innerHTML = `${iconMarkup(icon, 'sm')}<span>${escapeHtml(text)}</span>`;
  region.appendChild(item);

  setTimeout(() => {
    item.style.opacity = '0';
    item.style.transform = 'translateY(-6px) scale(0.95)';
    item.style.transition = 'opacity 160ms ease, transform 160ms ease';
    setTimeout(() => item.remove(), 180);
  }, 2400);
}
