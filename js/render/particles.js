/* Crisp flat particle, brick flash, ring, lightning, and laser renderer */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  function drawEffects(ctx, rect, run) {
    if (!run) return;
    const { x, y, s } = rect;
    const pools = run.pools;

    for (let i = 0; i < pools.flashes.length; i++) {
      const fl = pools.flashes[i];
      const alpha = Math.max(0, 1 - fl.age / fl.dur) * 0.45;
      const sz = Math.round(fl.size * s);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fl.color;
      ctx.fillRect(Math.round(x + fl.x * s - sz * 0.5), Math.round(y + fl.y * s - sz * 0.5), sz, sz);
    }
    ctx.globalAlpha = 1;

    if (pools.lasers.length > 0) {
      ctx.fillStyle = '#9ec5fe';
      const lw = Math.max(3, s * 0.008);
      const lh = Math.max(12, s * 0.03);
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
      const px = x + p.x[i] * s;
      const py = y + p.y[i] * s;
      ctx.globalAlpha = Math.min(1, frac * 1.6);
      ctx.fillStyle = p.color[i];
      if (p.ethereal[i]) {
        const rad = Math.max(2.5, p.size[i] * s * 0.5);
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const sz = Math.max(3, p.size[i] * s * (0.5 + frac * 0.65));
        ctx.fillRect(Math.round(px - sz * 0.5), Math.round(py - sz * 0.5), sz, sz);
      }
    }
    ctx.globalAlpha = 1;
  }

  Object.assign(BZ, { drawEffects });
})();
