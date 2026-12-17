/* Zero-GC particle, shockwave, lightning arc, laser, and miss trail rendering */

export function drawEffects(ctx, rect, run) {
  if (!run) return;
  const { x, y, w, h } = rect;
  const pools = run.pools;
  const scaleMin = Math.min(w, h);

  /* Missed shot trails */
  for (let i = 0; i < pools.missTrails.length; i++) {
    const tr = pools.missTrails[i];
    const alpha = Math.max(0, 1 - tr.age / tr.dur) * 0.55;
    ctx.strokeStyle = `rgba(255, 110, 125, ${alpha.toFixed(2)})`;
    ctx.lineWidth = Math.max(2, scaleMin * 0.004);
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let k = 0; k < tr.points.length; k++) {
      const px = x + tr.points[k].x * w;
      const py = y + tr.points[k].y * h;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  /* Laser bolts */
  if (pools.lasers.length > 0) {
    ctx.fillStyle = '#7ce3f8';
    const lw = Math.max(3, w * 0.006);
    const lh = Math.max(12, h * 0.025);
    for (let i = 0; i < pools.lasers.length; i++) {
      const l = pools.lasers[i];
      ctx.fillRect(x + l.x * w - lw * 0.5, y + l.y * h - lh * 0.5, lw, lh);
    }
  }

  /* Shockwave rings */
  for (let i = 0; i < pools.shockwaves.length; i++) {
    const sw = pools.shockwaves[i];
    const t = Math.min(1, sw.age / sw.dur);
    const ease = 1 - Math.pow(1 - t, 3);
    const rad = sw.maxRadius * scaleMin * ease;
    ctx.save();
    ctx.globalAlpha = (1 - t) * 0.85;
    ctx.strokeStyle = sw.color;
    ctx.lineWidth = Math.max(2, (1 - t) * scaleMin * 0.014);
    ctx.beginPath();
    ctx.arc(x + sw.x * w, y + sw.y * h, Math.max(2, rad), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  /* Chain Lightning arcs */
  for (let i = 0; i < pools.beams.length; i++) {
    const b = pools.beams[i];
    const alpha = Math.max(0, 1 - b.age / b.dur);
    const x1 = x + b.x1 * w;
    const y1 = y + b.y1 * h;
    const x2 = x + b.x2 * w;
    const y2 = y + b.y2 * h;
    const mx = (x1 + x2) * 0.5 + (Math.random() - 0.5) * scaleMin * 0.03;
    const my = (y1 + y2) * 0.5 + (Math.random() - 0.5) * scaleMin * 0.03;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = b.color;
    ctx.lineWidth = Math.max(2, scaleMin * 0.005);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(mx, my);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  /* Shatter particles (flat-array hot loop, zero allocation) */
  const p = pools.particles;
  for (let i = 0; i < p.count; i++) {
    const frac = Math.max(0, p.life[i] / p.maxLife[i]);
    const sz = Math.max(2, p.size[i] * scaleMin * (0.4 + frac * 0.8));
    ctx.globalAlpha = frac;
    ctx.fillStyle = p.color[i];
    ctx.fillRect(x + p.x[i] * w - sz * 0.5, y + p.y[i] * h - sz * 0.5, sz, sz);
  }
  ctx.globalAlpha = 1;
}
