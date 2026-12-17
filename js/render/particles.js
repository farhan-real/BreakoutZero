/* Crisp flat particle, ring, lightning, laser, and miss trail rendering */

export function drawEffects(ctx, rect, run) {
  if (!run) return;
  const { x, y, s } = rect;
  const pools = run.pools;

  for (let i = 0; i < pools.missTrails.length; i++) {
    const tr = pools.missTrails[i];
    const alpha = Math.max(0, 1 - tr.age / tr.dur) * 0.55;
    ctx.strokeStyle = `rgba(239, 51, 64, ${alpha.toFixed(2)})`;
    ctx.lineWidth = Math.max(2, s * 0.004);
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let k = 0; k < tr.points.length; k++) {
      const px = x + tr.points[k].x * s;
      const py = y + tr.points[k].y * s;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  if (pools.lasers.length > 0) {
    ctx.fillStyle = '#9ec5fe';
    const lw = Math.max(3, s * 0.007);
    const lh = Math.max(12, s * 0.028);
    for (let i = 0; i < pools.lasers.length; i++) {
      const l = pools.lasers[i];
      ctx.fillRect(x + l.x * s - lw * 0.5, y + l.y * s - lh * 0.5, lw, lh);
    }
  }

  for (let i = 0; i < pools.shockwaves.length; i++) {
    const sw = pools.shockwaves[i];
    const t = Math.min(1, sw.age / sw.dur);
    const ease = 1 - Math.pow(1 - t, 3);
    const rad = sw.maxRadius * s * ease;
    ctx.save();
    ctx.globalAlpha = (1 - t) * 0.78;
    ctx.strokeStyle = sw.color;
    ctx.lineWidth = Math.max(2, (1 - t) * s * 0.012);
    ctx.beginPath();
    ctx.arc(x + sw.x * s, y + sw.y * s, Math.max(2, rad), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  for (let i = 0; i < pools.beams.length; i++) {
    const b = pools.beams[i];
    const alpha = Math.max(0, 1 - b.age / b.dur);
    const x1 = x + b.x1 * s;
    const y1 = y + b.y1 * s;
    const x2 = x + b.x2 * s;
    const y2 = y + b.y2 * s;
    const mx = (x1 + x2) * 0.5 + (Math.random() - 0.5) * s * 0.025;
    const my = (y1 + y2) * 0.5 + (Math.random() - 0.5) * s * 0.025;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = b.color;
    ctx.lineWidth = Math.max(2, s * 0.005);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(mx, my);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  const p = pools.particles;
  for (let i = 0; i < p.count; i++) {
    const frac = Math.max(0, p.life[i] / p.maxLife[i]);
    const sz = Math.max(2, p.size[i] * s * (0.45 + frac * 0.7));
    ctx.globalAlpha = frac;
    ctx.fillStyle = p.color[i];
    ctx.fillRect(Math.round(x + p.x[i] * s - sz * 0.5), Math.round(y + p.y[i] * s - sz * 0.5), sz, sz);
  }
  ctx.globalAlpha = 1;
}
