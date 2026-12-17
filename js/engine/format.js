/* Formatting utilities and external SVG icon element builder */

export function formatScore(value, shorten = true) {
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

export function formatSeconds(ms) {
  const sec = Math.max(0, ms / 1000);
  return sec < 10 ? `${sec.toFixed(1)}s` : `${Math.ceil(sec)}s`;
}

export function formatDateShort(ts) {
  try {
    const d = new Date(ts);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch (_) {
    return 'Recent';
  }
}

export function clamp(val, min, max) {
  return val < min ? min : val > max ? max : val;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function createIcon(name, sizeClass = '') {
  const span = document.createElement('span');
  span.className = sizeClass ? `ico ${sizeClass}` : 'ico';
  const url = `url("svg/${name}.svg")`;
  span.style.maskImage = url;
  span.style.webkitMaskImage = url;
  span.setAttribute('aria-hidden', 'true');
  return span;
}

export function iconMarkup(name, sizeClass = '') {
  const cls = sizeClass ? `ico ${sizeClass}` : 'ico';
  return `<span class="${cls}" style="mask-image:url('svg/${name}.svg');-webkit-mask-image:url('svg/${name}.svg')" aria-hidden="true"></span>`;
}

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
