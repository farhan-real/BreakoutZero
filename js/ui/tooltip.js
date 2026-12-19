/* Floating hover tooltips (desktop) and tap-to-inspect help (touch) */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  function initTooltips() {
    let el = document.getElementById('bztooltip');
    if (!el) {
      el = document.createElement('div');
      el.id = 'bztooltip';
      el.className = 'bztooltip hidden';
      el.setAttribute('role', 'tooltip');
      document.body.appendChild(el);
    }

    let activeTarget = null;
    const hide = () => {
      el.classList.add('hidden');
      activeTarget = null;
    };

    const positionDesktop = (clientX, clientY) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const rect = el.getBoundingClientRect();
      const pad = 12;
      let tx = clientX + 12;
      let ty = clientY + 18;
      if (tx + rect.width + pad > vw) tx = Math.max(pad, clientX - rect.width - 12);
      if (ty + rect.height + pad > vh) ty = Math.max(pad, clientY - rect.height - 14);
      el.style.transform = `translate(${Math.round(tx)}px, ${Math.round(ty)}px)`;
    };

    const isTouchOnly = () => 'ontouchstart' in window && window.matchMedia?.('(hover: none)').matches;

    if (isTouchOnly()) {
      el.classList.add('mobile');
      document.body.addEventListener('click', (e) => {
        if (!el.classList.contains('hidden')) {
          hide();
          return;
        }
        const tipTarget = e.target?.closest?.('[data-help-tip]');
        const text = tipTarget?.getAttribute('data-help-tip')?.trim();
        if (!text) return;
        e.preventDefault();
        e.stopPropagation();
        el.textContent = text;
        el.classList.remove('hidden');
        activeTarget = tipTarget;
        const tr = tipTarget.getBoundingClientRect();
        const top = Math.max(12, tr.top - el.getBoundingClientRect().height - 8);
        el.style.transform = `translate(12px, ${Math.round(top)}px)`;
      }, true);
      document.addEventListener('scroll', hide, true);
      return { hide };
    }

    document.body.addEventListener('mouseenter', (e) => {
      const target = e.target?.closest?.('[data-tooltip]');
      const text = target?.getAttribute('data-tooltip')?.trim();
      if (!text) {
        if (activeTarget && !e.target?.closest?.('[data-tooltip]')) hide();
        return;
      }
      activeTarget = target;
      el.textContent = text;
      el.classList.remove('hidden');
      positionDesktop(e.clientX, e.clientY);
    }, true);

    document.body.addEventListener('mousemove', (e) => {
      if (!el.classList.contains('hidden')) positionDesktop(e.clientX, e.clientY);
    }, true);

    document.body.addEventListener('mouseleave', () => hide(), true);
    setInterval(() => {
      if (activeTarget && !document.body.contains(activeTarget)) hide();
    }, 300);

    return { hide };
  }

  Object.assign(BZ, { initTooltips });
})();
