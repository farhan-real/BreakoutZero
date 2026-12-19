/* Floating combo text and level thumbnail renderer */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { getSwatch } = BZ;

  const CANVAS_MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

  function drawPopups(ctx, rect, run, pal, settings) {
    const pops = run?.pools?.popups;
    if (!pops || pops.length === 0) return;
    const { x, y, s } = rect;
    const outlineColor = pal?.bg || '#000000';
    const bold = settings?.boldCallouts !== false;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = outlineColor;

    let lastFontPx = -1;
    let lastColor = '';
    for (let i = 0; i < pops.length; i++) {
      const pop = pops[i];
      const t = Math.min(1, pop.age / pop.dur);
      const alpha = t < 0.65 ? 1 : (1 - t) / 0.35;
      if (alpha <= 0) continue;
      const sc = pop.scale || 1;
      const fontPx = Math.max(16, Math.round(s * (pop.strong ? 0.056 : 0.044) * sc));
      const px = Math.round(x + pop.x * s);
      const py = Math.round(y + pop.y * s);
      if (fontPx !== lastFontPx) {
        lastFontPx = fontPx;
        ctx.font = `800 ${fontPx}px ${CANVAS_MONO}`;
        ctx.lineWidth = bold ? Math.max(4, Math.round(fontPx * 0.28)) : Math.max(1.5, Math.round(fontPx * 0.1));
      }
      if (pop.color !== lastColor) {
        lastColor = pop.color;
        ctx.fillStyle = lastColor;
      }
      ctx.globalAlpha = alpha;
      ctx.strokeText(pop.text, px, py);
      ctx.fillText(pop.text, px, py);
    }
    ctx.globalAlpha = 1;
    ctx.lineJoin = 'miter';
  }

  function renderLevelThumb(canvas, level) {
    if (!canvas || !level) return;
    const size = level.size || 8;
    const px = 96;
    canvas.width = px;
    canvas.height = px;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, px, px);

    const pad = 6;
    const cell = (px - pad * 2) / size;
    const gap = Math.max(1, cell * 0.1);

    for (let gy = 0; gy < size; gy++) {
      const row = level.rows[gy] || '';
      for (let gx = 0; gx < size; gx++) {
        const ch = row[gx] || '.';
        const sw = getSwatch(ch);
        if (!sw) continue;
        const bx = pad + gx * cell + gap * 0.5;
        const by = pad + gy * cell + gap * 0.5;
        const bw = Math.max(2, cell - gap);

        if (sw.special === 'bomb') {
          ctx.fillStyle = '#14171f';
          ctx.fillRect(bx, by, bw, bw);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
          ctx.beginPath();
          ctx.arc(bx + bw * 0.46, by + bw * 0.58, Math.max(1.2, bw * 0.26), 0, Math.PI * 2);
          ctx.fill();
          ctx.fillRect(bx + bw * 0.62, by + bw * 0.22, Math.max(1, bw * 0.16), Math.max(1, bw * 0.16));
        } else {
          ctx.fillStyle = sw.hex;
          ctx.fillRect(bx, by, bw, bw);
        }
      }
    }
  }

  Object.assign(BZ, { drawPopups, renderLevelThumb });
})();
