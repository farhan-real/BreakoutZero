/* Toast notifications */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { iconMarkup, escapeHtml } = BZ;

  function mountToastRegion(region) {
    if (!region) return;
    const target = document.querySelector('dialog.m3dialog[open]') || document.body;
    if (region.parentElement !== target) {
      target.appendChild(region);
    }
  }

  function showToast(region, text, tone = 'info', icon = 'info') {
    if (!region) return;
    mountToastRegion(region);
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

  function showActionToast(region, text, actionLabel, onAction, icon = 'restart', tone = 'success') {
    if (!region) return null;
    mountToastRegion(region);
    const prev = region.querySelector('.toastitem.actionable');
    if (prev) prev.remove();

    const item = document.createElement('div');
    item.className = `toastitem actionable ${tone}`;
    item.innerHTML = `
      ${iconMarkup(icon, 'sm')}
      <span class="toasttext">${escapeHtml(text)}</span>
      <button type="button" class="toastaction">${escapeHtml(actionLabel)}</button>
      <button type="button" class="toastclose" aria-label="Dismiss">${iconMarkup('close', 'sm')}</button>
    `;

    item.querySelector('.toastaction')?.addEventListener('click', () => {
      onAction?.();
      item.remove();
    });
    item.querySelector('.toastclose')?.addEventListener('click', () => item.remove());
    region.appendChild(item);
    return item;
  }

  Object.assign(BZ, { mountToastRegion, showToast, showActionToast });
})();
