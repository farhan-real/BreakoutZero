/* Floating combo and status text renderer with sprite cache */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const CANVAS_MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
  const MAX_POPUP_CACHE = 180;
  const popupCache = new Map();
  let popupCacheStyle = '';

  function getPopupSprite(text, fontPx, color, outlineColor, bold) {
    const key = `${text}|${fontPx}|${color}`;
    let spr = popupCache.get(key);
    if (spr) return spr;

    if (popupCache.size >= MAX_POPUP_CACHE) popupCache.clear();

    const lw = bold ? Math.max(4, Math.round(fontPx * 0.28)) : Math.max(1.5, Math.round(fontPx * 0.1));
    const pad = Math.ceil(lw + 3);
    const w = Math.max(8, Math.ceil(text.length * fontPx * 0.72 + pad * 2));
    const h = Math.max(8, Math.ceil(fontPx * 1.25 + pad * 2));

    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.font = `800 ${fontPx}px ${CANVAS_MONO}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = lw;
    g.strokeStyle = outlineColor;
    g.strokeText(text, w * 0.5, h * 0.5);
    g.fillStyle = color;
    g.fillText(text, w * 0.5, h * 0.5);

    spr = { canvas: c, halfW: w * 0.5, halfH: h * 0.5 };
    popupCache.set(key, spr);
    return spr;
  }

  function drawPopups(ctx, rect, run, pal, settings) {
    const pops = run?.pools?.popups;
    if (!pops || pops.length === 0) return;
    const { x, y, s } = rect;
    const outlineColor = pal?.bg || '#000000';
    const bold = settings?.boldCallouts !== false;
    const styleKey = `${outlineColor}:${bold}`;
    if (styleKey !== popupCacheStyle) {
      popupCacheStyle = styleKey;
      popupCache.clear();
    }

    let lastAlpha = -1;
    for (let i = 0; i < pops.length; i++) {
      const pop = pops[i];
      const t = Math.min(1, pop.age / pop.dur);
      const alpha = t < 0.65 ? 1 : (1 - t) / 0.35;
      if (alpha <= 0) continue;
      const sc = pop.scale || 1;
      const fontPx = Math.max(16, Math.round(s * (pop.strong ? 0.056 : 0.044) * sc));
      const px = x + pop.x * s;
      const py = y + pop.y * s;
      const spr = getPopupSprite(pop.text, fontPx, pop.color, outlineColor, bold);
      if (alpha !== lastAlpha) {
        lastAlpha = alpha;
        ctx.globalAlpha = alpha;
      }
      ctx.drawImage(spr.canvas, px - spr.halfW, py - spr.halfH);
    }
    ctx.globalAlpha = 1;
  }

  Object.assign(BZ, { drawPopups });
})();
