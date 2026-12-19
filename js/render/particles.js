/* Crisp flat particle, blast core, shockwave ring, lightning, and laser renderer */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  function drawEffects(ctx, rect, run) {
    if (!run) return;
    const { x, y, s } = rect;
    const pools = run.pools;

    /* Crisp post-miss trajectory trails (breaks cleanly across wrap-portal jumps) */
    if (pools.missTrails && pools.missTrails.length > 0) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 0; i < pools.missTrails.length; i++) {
        const tr = pools.missTrails[i];
        const pts = tr.points;
        if (!pts || pts.length < 2) continue;
        const t = Math.min(1, tr.age / tr.dur);
        const fade = (1 - t) * (1 - t * 0.35);
        ctx.globalAlpha = Math.max(0, fade * 0.88);
        ctx.strokeStyle = tr.color || '#ff2b3a';
        ctx.lineWidth = Math.max(2.5, s * 0.006 * (0.65 + (1 - t) * 0.45));
        ctx.beginPath();
        let drawing = false;
        for (let k = 0; k < pts.length; k++) {
          const p0 = pts[k];
          if (k > 0) {
            const prev = pts[k - 1];
            if (Math.hypot(p0.x - prev.x, p0.y - prev.y) > 0.25) drawing = false;
          }
          const px = x + p0.x * s;
          const py = y + p0.y * s;
          if (!drawing) {
            ctx.moveTo(px, py);
            drawing = true;
          } else {
            ctx.lineTo(px, py);
          }
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    /* Brief crisp flat blast pop (only for bomb explosions, never bricks) */
    for (let i = 0; i < pools.blasts.length; i++) {
      const bl = pools.blasts[i];
      const t = Math.min(1, bl.age / bl.dur);
      const bx = x + bl.x * s;
      const by = y + bl.y * s;
      const rad = bl.implosion
        ? Math.max(2, bl.radius * s * (1 - t))
        : Math.max(2, bl.radius * s * (0.4 + 0.6 * (1 - Math.pow(1 - t, 2))));
      ctx.save();
      ctx.globalAlpha = (1 - t) * (1 - t) * 0.36;
      ctx.fillStyle = bl.implosion ? '#8ea8ff' : '#ffd43b';
      ctx.beginPath();
      ctx.arc(bx, by, rad, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = Math.max(0, 1 - t * 1.8) * 0.65;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(bx, by, rad * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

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
      const rad = sw.inward
        ? sw.maxRadius * s * (1 - ease * 0.85)
        : sw.maxRadius * s * (0.2 + ease * 0.8);
      ctx.save();
      ctx.globalAlpha = (1 - t) * 0.58;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = Math.max(1.5, (1 - t) * s * 0.009);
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
        const rad = Math.max(2, p.size[i] * s * (0.4 + frac * 0.3));
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const sz = Math.max(2.5, p.size[i] * s * (0.45 + frac * 0.65));
        ctx.fillRect(Math.round(px - sz * 0.5), Math.round(py - sz * 0.5), sz, sz);
      }
    }
    ctx.globalAlpha = 1;
  }

  Object.assign(BZ, { drawEffects });
})();
