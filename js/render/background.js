/* Framed Material 3 arena backdrop, portal/lava wall indicators, and paddle rails */

export function drawArenaBackground(ctx, rect, run, pal, settings) {
  const { x, y, w, h } = rect;
  const rad = Math.max(14, Math.min(w, h) * 0.032);

  /* Outer canvas fill */
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  /* Arena tonal card surface */
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, rad);
  ctx.fillStyle = pal.arena;
  ctx.fill();
  ctx.clip();

  /* Subtle precision grid */
  if (settings.graphicsPreset !== 'performance') {
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    const step = w / 12;
    ctx.beginPath();
    for (let i = 1; i < 12; i++) {
      const gx = x + i * step;
      ctx.moveTo(gx, y);
      ctx.lineTo(gx, y + h);
    }
    const rows = Math.floor(h / step);
    for (let j = 1; j <= rows; j++) {
      const gy = y + j * step;
      ctx.moveTo(x, gy);
      ctx.lineTo(x + w, gy);
    }
    ctx.stroke();
  }

  /* Paddle vertical alignment rails for Aura or Opportunity Window */
  if (run && settings.paddleRails && (run.perks.aura || run.perks.opportunity || run.perks.helium)) {
    const px = x + (run.paddle.x - run.paddle.w * 0.5) * w;
    const pw = run.paddle.w * w;
    ctx.fillStyle = pal.isLight ? 'rgba(43, 89, 195, 0.06)' : 'rgba(168, 199, 250, 0.065)';
    ctx.fillRect(px, y, pw, h);
    ctx.strokeStyle = pal.isLight ? 'rgba(43, 89, 195, 0.2)' : 'rgba(168, 199, 250, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + h);
    ctx.moveTo(px + pw, y);
    ctx.lineTo(px + pw, y + h);
    ctx.stroke();
  }

  /* Hazard wall indicators for lava perks and portal perks */
  if (run) {
    const edgeThick = Math.max(3, w * 0.006);
    if (run.perks.skylava) {
      ctx.fillStyle = 'rgba(255, 100, 110, 0.78)';
      ctx.fillRect(x, y, w, edgeThick);
    } else if (run.perks.wraptop) {
      ctx.fillStyle = 'rgba(124, 227, 248, 0.72)';
      ctx.fillRect(x, y, w, edgeThick);
    }
    if (run.perks.leftlava) {
      ctx.fillStyle = 'rgba(255, 100, 110, 0.78)';
      ctx.fillRect(x, y, edgeThick, h);
    } else if (run.perks.wrapwalls) {
      ctx.fillStyle = 'rgba(180, 140, 255, 0.7)';
      ctx.fillRect(x, y, edgeThick, h);
    }
    if (run.perks.rightlava) {
      ctx.fillStyle = 'rgba(255, 100, 110, 0.78)';
      ctx.fillRect(x + w - edgeThick, y, edgeThick, h);
    } else if (run.perks.wrapwalls) {
      ctx.fillStyle = 'rgba(180, 140, 255, 0.7)';
      ctx.fillRect(x + w - edgeThick, y, edgeThick, h);
    }
  }

  ctx.restore();

  /* Crisp Material 3 outline stroke */
  ctx.strokeStyle = pal.border;
  ctx.lineWidth = Math.max(1.5, Math.min(w, h) * 0.0025);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, rad);
  ctx.stroke();
}
