/* Draws particles, bomb pops, shockwaves, lightning, and lasers */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  function drawEffects(ctx, rect, run) {
    if (!run) return;
    const { x, y, s } = rect;
    const cw = ctx.canvas.width;
    const ch = ctx.canvas.height;
    const pools = run.pools;

    /* Post-miss trajectory trails (splits across wrap portals) */
    const trails = pools.missTrails;
    if (trails && trails.length > 0) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 0; i < trails.length; i++) {
        const tr = trails[i];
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
            const dx = p0.x - prev.x;
            const dy = p0.y - prev.y;
            if (dx * dx + dy * dy > 0.0625) drawing = false;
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
      ctx.lineCap = 'butt';
      ctx.lineJoin = 'miter';
    }

    /* Flat blast pop (bombs only) */
    const blasts = pools.blasts;
    for (let i = 0; i < blasts.length; i++) {
      const bl = blasts[i];
      const t = Math.min(1, bl.age / bl.dur);
      const bx = x + bl.x * s;
      const by = y + bl.y * s;
      const inv = 1 - t;
      const rad = bl.implosion
        ? Math.max(2, bl.radius * s * inv)
        : Math.max(2, bl.radius * s * (0.4 + 0.6 * (1 - inv * inv)));
      ctx.globalAlpha = inv * inv * 0.36;
      ctx.fillStyle = bl.implosion ? '#8ea8ff' : '#ffd43b';
      ctx.beginPath();
      ctx.arc(bx, by, rad, 0, Math.PI * 2);
      ctx.fill();

      const coreAlpha = (1 - t * 1.8) * 0.65;
      if (coreAlpha > 0) {
        ctx.globalAlpha = coreAlpha;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(bx, by, rad * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const lasers = pools.lasers;
    if (lasers.length > 0) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#9ec5fe';
      const lw = Math.max(3, s * 0.008);
      const lh = Math.max(12, s * 0.03);
      const halfW = lw * 0.5;
      const halfH = lh * 0.5;
      for (let i = 0; i < lasers.length; i++) {
        const l = lasers[i];
        ctx.fillRect(x + l.x * s - halfW, y + l.y * s - halfH, lw, lh);
      }
    }

    const shockwaves = pools.shockwaves;
    for (let i = 0; i < shockwaves.length; i++) {
      const sw = shockwaves[i];
      const t = Math.min(1, sw.age / sw.dur);
      const inv = 1 - t;
      const ease = 1 - inv * inv * inv;
      const rad = sw.inward
        ? sw.maxRadius * s * (1 - ease * 0.85)
        : sw.maxRadius * s * (0.2 + ease * 0.8);
      ctx.globalAlpha = inv * 0.58;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = Math.max(1.5, inv * s * 0.009);
      ctx.beginPath();
      ctx.arc(x + sw.x * s, y + sw.y * s, Math.max(2, rad), 0, Math.PI * 2);
      ctx.stroke();
    }

    const beams = pools.beams;
    if (beams.length > 0) {
      ctx.lineWidth = Math.max(2, s * 0.005);
      const jitter = s * 0.025;
      for (let i = 0; i < beams.length; i++) {
        const b = beams[i];
        const alpha = 1 - b.age / b.dur;
        if (alpha <= 0) continue;
        const x1 = x + b.x1 * s;
        const y1 = y + b.y1 * s;
        const x2 = x + b.x2 * s;
        const y2 = y + b.y2 * s;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = b.color;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo((x1 + x2) * 0.5 + (Math.random() - 0.5) * jitter, (y1 + y2) * 0.5 + (Math.random() - 0.5) * jitter);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    }

    const p = pools.particles;
    const count = p.count;
    if (count > 0) {
      const pxArr = p.x;
      const pyArr = p.y;
      const lifeArr = p.life;
      const invMaxArr = p.invMaxLife;
      const maxLifeArr = p.maxLife;
      const sizeArr = p.size;
      const ethArr = p.ethereal;
      const colArr = p.color;

      let lastColor = '';
      let lastAlpha = -1;
      for (let i = 0; i < count; i++) {
        const life = lifeArr[i];
        if (life <= 0) continue;
        const px = x + pxArr[i] * s;
        const py = y + pyArr[i] * s;
        if (px < -16 || px > cw + 16 || py < -16 || py > ch + 16) continue;

        const inv = invMaxArr ? invMaxArr[i] : (1 / maxLifeArr[i]);
        const frac = life * inv;
        const alpha = frac * 1.6 >= 1 ? 1 : frac * 1.6;
        if (alpha !== lastAlpha) {
          ctx.globalAlpha = alpha;
          lastAlpha = alpha;
        }
        const col = colArr[i];
        if (col !== lastColor) {
          ctx.fillStyle = col;
          lastColor = col;
        }
        if (ethArr[i]) {
          const rad = sizeArr[i] * s * (0.4 + frac * 0.3);
          ctx.beginPath();
          ctx.arc(px, py, rad > 2 ? rad : 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const szRaw = sizeArr[i] * s * (0.45 + frac * 0.65);
          const sz = szRaw > 2.5 ? szRaw : 2.5;
          const half = sz * 0.5;
          ctx.fillRect((px - half + 0.5) | 0, (py - half + 0.5) | 0, sz, sz);
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  Object.assign(BZ, { drawEffects });
})();
