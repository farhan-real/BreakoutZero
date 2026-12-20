/* Formatting utilities and external SVG icon element builder */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  function formatScore(value, shorten = true) {
    const n = Math.floor(Number(value) || 0);
    if (!shorten || Math.abs(n) < 10000) {
      return n.toLocaleString('en-US');
    }
    const units = [
      { v: 1e12, s: 'T' },
      { v: 1e9, s: 'B' },
      { v: 1e6, s: 'M' },
      { v: 1e3, s: 'k' }
    ];
    for (const u of units) {
      if (Math.abs(n) >= u.v) {
        const scaled = n / u.v;
        return `${scaled >= 100 ? Math.round(scaled) : scaled.toFixed(1)}${u.s}`;
      }
    }
    return String(n);
  }

  function formatSeconds(ms) {
    const sec = Math.max(0, ms / 1000);
    return sec < 10 ? `${sec.toFixed(1)}s` : `${Math.ceil(sec)}s`;
  }

  function formatHours(ms) {
    const hours = Math.max(0, (Number(ms) || 0) / 3600000);
    return `${hours.toFixed(1)}h`;
  }

  function formatDateShort(ts) {
    try {
      const d = new Date(ts);
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch (_) {
      return 'Recent';
    }
  }

  function clamp(val, min, max) {
    return val < min ? min : val > max ? max : val;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function createIcon(name, sizeClass = '') {
    const img = document.createElement('img');
    img.className = sizeClass ? `ico ${sizeClass}` : 'ico';
    img.src = `svg/${name}.svg`;
    img.alt = '';
    img.draggable = false;
    img.setAttribute('aria-hidden', 'true');
    return img;
  }

  function iconMarkup(name, sizeClass = '') {
    const cls = sizeClass ? `ico ${sizeClass}` : 'ico';
    return `<img class="${cls}" src="svg/${name}.svg" alt="" aria-hidden="true" draggable="false" decoding="sync">`;
  }

  function medalIconMarkup(tier = 'none') {
    if (tier === 'gold') {
      return '<svg class="medalsvg gold" viewBox="0 0 28 28" aria-hidden="true">'
        + '<path d="M9 2h4.2l1.8 6.5h-4z" fill="#d93848"/>'
        + '<path d="M19 2h-4.2L13 8.5h4z" fill="#b32436"/>'
        + '<circle cx="14" cy="17.5" r="8.5" fill="#f5b800" stroke="#ffe47a" stroke-width="1.6"/>'
        + '<circle cx="14" cy="17.5" r="6" fill="#d99a00"/>'
        + '<path d="M14 13.6l1.15 2.4 2.6.35-1.9 1.8.45 2.6-2.3-1.25-2.3 1.25.45-2.6-1.9-1.8 2.6-.35z" fill="#fff5cc"/>'
        + '</svg>';
    }
    if (tier === 'silver') {
      return '<svg class="medalsvg silver" viewBox="0 0 28 28" aria-hidden="true">'
        + '<path d="M9 2h4.2l1.8 6.5h-4z" fill="#3b82f6"/>'
        + '<path d="M19 2h-4.2L13 8.5h4z" fill="#1d4ed8"/>'
        + '<circle cx="14" cy="17.5" r="8.5" fill="#d6e4f5" stroke="#ffffff" stroke-width="1.6"/>'
        + '<circle cx="14" cy="17.5" r="6" fill="#9fb6d4"/>'
        + '<path d="M14 13.6l1.15 2.4 2.6.35-1.9 1.8.45 2.6-2.3-1.25-2.3 1.25.45-2.6-1.9-1.8 2.6-.35z" fill="#f8fbff"/>'
        + '</svg>';
    }
    return '<svg class="medalsvg none" viewBox="0 0 28 28" aria-hidden="true">'
      + '<circle cx="14" cy="15" r="8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 3" opacity="0.5"/>'
      + '<line x1="10.5" y1="15" x2="17.5" y2="15" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity="0.45"/>'
      + '</svg>';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  Object.assign(BZ, { formatScore, formatSeconds, formatHours, formatDateShort, clamp, lerp, createIcon, iconMarkup, medalIconMarkup, escapeHtml });
})();
