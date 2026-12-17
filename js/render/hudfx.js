/* Floating combo popups and crisp level thumbnail renderer */

import { getSwatch } from '../data/palette.js';

export function drawPopups(ctx, rect, run) {
  if (!run || run.pools.popups.length === 0) return;
  const { x, y, w, h } = rect;
  const scaleMin = Math.min(w, h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < run.pools.popups.length; i++) {
    const pop = run.pools.popups[i];
    const t = Math.min(1, pop.age / pop.dur);
    const alpha = t < 0.7 ? 1 : (1 - t) / 0.3;
    const fontPx = Math.max(12, Math.round(scaleMin * (pop.strong ? 0.038 : 0.028)));
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.font = `800 ${fontPx}px var(--font-display)`;
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, x + pop.x * w, y + pop.y * h);
    ctx.restore();
  }
}

export function renderLevelThumb(canvas, level) {
  if (!canvas || !level) return;
  const size = level.size || 8;
  const px = 96;
  canvas.width = px;
  canvas.height = px;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, px, px);

  const pad = 6;
  const cell = (px - pad * 2) / size;
  const gap = Math.max(1, cell * 0.12);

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
        ctx.fillStyle = '#ff6b35';
        ctx.fillRect(bx, by, bw, bw);
        ctx.fillStyle = '#141720';
        ctx.fillRect(bx + 1.5, by + 1.5, Math.max(1, bw - 3), Math.max(1, bw - 3));
      } else {
        ctx.fillStyle = sw.hex;
        ctx.fillRect(bx, by, bw, bw);
      }
    }
  }
}
