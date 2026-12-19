/* Subtle occasional thin/thick micro-line glitch helpers for trails, beams, and brick breaks */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  function glitchHash(n) {
    let x = n | 0;
    x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
    x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
    return (x ^ (x >>> 16)) >>> 0;
  }

  function glitchRf(seed) {
    return (glitchHash(seed) & 0xffff) / 65536;
  }

  /* Entity color + muted neutral static + slight glitch red/blue accent */
  function glitchTone(seed, entityColor, pal) {
    const r = glitchHash(seed) % 100;
    if (r < 50) return entityColor;
    if (r < 86) return pal.isLight ? '#252c3b' : '#cbd4e3';
    if (r < 93) return pal.isLight ? '#c92a3e' : '#ef4452';
    return pal.isLight ? '#2563eb' : '#4d96ff';
  }

  /* Occasional gate using 2-tick (~33ms) buckets */
  function glitchGate(tick, salt, chancePct) {
    const bucket = tick >> 1;
    return (glitchHash((bucket * 2654435761) ^ salt) % 100) < chancePct;
  }

  /* Draws a single compact thin (1px) or thick (2-3px) horizontal glitch line */
  function drawGlitchBar(ctx, x, y, len, thick, color, pal, seed, u, alphaScale = 1) {
    const h = thick
      ? Math.max(2, Math.round((2 + glitchRf(seed) * 1.1) * u))
      : Math.max(1, Math.round(1.05 * u));
    ctx.fillStyle = glitchTone(seed + 1, color, pal);
    ctx.globalAlpha = Math.min(0.48, (0.2 + glitchRf(seed + 2) * 0.24) * alphaScale);
    ctx.fillRect(Math.round(x), Math.round(y), Math.max(2, Math.round(len)), h);
  }

  /* Subtle thin/thick micro-lines next to a dynamic gameplay line (never arena borders) */
  function drawLineGlitch(ctx, x1, y1, x2, y2, color, pal, seedBase, u, count) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 8) return;
    const nx = -dy / len;
    const ny = dx / len;

    for (let i = 0; i < count; i++) {
      const s0 = seedBase + i * 257;
      const t = 0.08 + glitchRf(s0 + 1) * 0.84;
      const side = (glitchHash(s0 + 2) & 1) ? 1 : -1;
      const off = (1.5 + glitchRf(s0 + 3) * 3.8) * u * side;
      const ox = x1 + dx * t + nx * off;
      const oy = y1 + dy * t + ny * off;
      const thick = (glitchHash(s0 + 4) % 3) === 0;
      const sw = (3 + glitchRf(s0 + 5) * 6.5) * u;
      drawGlitchBar(ctx, ox - sw * 0.5, oy, sw, thick, color, pal, s0 + 6, u, 0.95);
    }
  }

  function drawDynamicLineGlitches(ctx, rect, run, pal, settings, tick, u, pulse) {
    const { x, y, w, h, s } = rect;
    const p = run.perks;
    const base = (tick >> 1) * 3571;

    if (settings.paddleRails && (p.aura || p.opportunity || p.helium) && glitchGate(tick, 0x55e, pulse ? 40 : 18)) {
      const px = x + (run.paddle.x - run.paddle.w * 0.5) * w;
      const pw = run.paddle.w * w;
      drawLineGlitch(ctx, px, y, px, y + h, pal.rail, pal, base + 97, u, 1);
      drawLineGlitch(ctx, px + pw, y, px + pw, y + h, pal.rail, pal, base + 113, u, 1);
    }

    if (!run.launched && p.clairvoyant >= 1 && run.balls.length > 0 && glitchGate(tick, 0x66f, 22)) {
      const b0 = run.balls[0];
      drawLineGlitch(ctx, x + b0.x * s, y + b0.y * s, x + b0.x * s, y + Math.max(0.08, b0.y - 0.42) * s, pal.paddle, pal, base + 139, u, 1);
    }

    const pools = run.pools;
    for (let i = 0; i < pools.lasers.length; i++) {
      if (!glitchGate(tick, 0x770 + i * 19, 36)) continue;
      const l = pools.lasers[i];
      drawGlitchBar(ctx, x + l.x * s + (((glitchHash(base + i) & 1) ? 1 : -1) * 3 * u), y + l.y * s, (3 + glitchRf(base + i + 3) * 4) * u, false, '#9ec5fe', pal, base + 211 + i * 37, u);
    }
    for (let i = 0; i < pools.beams.length; i++) {
      const b = pools.beams[i];
      drawLineGlitch(ctx, x + b.x1 * s, y + b.y1 * s, x + b.x2 * s, y + b.y2 * s, b.color, pal, base + 307 + i * 43, u, 2);
    }

    /* Subtle compact thin/thick lines beside missed-shot trails */
    const trails = pools.missTrails;
    if (trails && trails.length > 0 && glitchGate(tick, 0x881, pulse ? 75 : 44)) {
      for (let i = 0; i < trails.length; i++) {
        const tr = trails[i];
        const pts = tr.points;
        if (!pts || pts.length < 2) continue;
        const fade = Math.max(0, 1 - tr.age / tr.dur);
        const step = Math.max(3, Math.floor(pts.length / 6));
        for (let k = 0; k < pts.length; k += step) {
          const sk = base + 509 + i * 193 + k * 29;
          if ((glitchHash(sk) % 100) < 48) continue;
          const px = x + pts[k].x * s;
          const py = y + pts[k].y * s;
          const side = (glitchHash(sk + 1) & 1) ? 1 : -1;
          const sw = (3.5 + glitchRf(sk + 2) * 5.5) * u;
          const thick = (glitchHash(sk + 3) % 3) === 0;
          drawGlitchBar(ctx, px + side * (2 + glitchRf(sk + 4) * 4) * u - sw * 0.5, py + (glitchRf(sk + 5) - 0.5) * 3 * u, sw, thick, tr.color || '#ff2b3a', pal, sk + 6, u, fade);
        }
      }
    }
  }

  function drawBrickBreakGlitches(ctx, rect, run, pal, tick, u) {
    const list = run.pools.brickGlitches;
    if (!list || list.length === 0) return;
    const { x, y, s } = rect;

    for (let i = 0; i < list.length; i++) {
      const g = list[i];
      const t = Math.min(1, g.age / g.dur);
      const fade = (1 - t) * (1 - t * 0.3);
      if (fade <= 0.04) continue;
      if (t > 0.3 && ((glitchHash((g.seed ^ (tick * 4099)) >>> 0) % 100) < 28)) continue;

      const bx = x + g.x * s;
      const by = y + g.y * s;
      const bw = g.w * s;
      const bh = g.h * s;
      const seed = (g.seed ^ ((tick >> 1) * 8191)) >>> 0;

      /* 2-3 compact thin & thick horizontal micro-lines across/beside the broken brick */
      const lines = t < 0.45 ? 3 : 2;
      for (let k = 0; k < lines; k++) {
        const sk = seed + k * 89;
        const oy = glitchRf(sk) * bh;
        const shift = (glitchRf(sk + 1) - 0.5) * bw * 0.5;
        const sw = bw * (0.18 + glitchRf(sk + 2) * 0.34) * (1 - t * 0.25);
        const thick = k === 0 && (glitchHash(sk + 3) % 2 === 0);
        drawGlitchBar(ctx, bx + (bw - sw) * 0.5 + shift, by + oy, sw, thick, g.color, pal, sk + 4, u, fade);
      }
    }
  }

  function drawPopupGlitch(ctx, rect, run, pal, tick, u, pulse) {
    const pops = run.pools.popups;
    if (!pops || pops.length === 0) return;
    const { x, y, s } = rect;
    for (let i = 0; i < pops.length; i++) {
      if (!glitchGate(tick, 0x992 + i * 31, pulse ? 34 : 14)) continue;
      const pop = pops[i];
      const sp = ((tick >> 1) * 5233) ^ ((i + 3) * 16411);
      const fade = Math.max(0, 1 - pop.age / pop.dur);
      const side = (glitchHash(sp + 1) & 1) ? 1 : -1;
      const sw = (4 + glitchRf(sp + 2) * 5.5) * u;
      drawGlitchBar(ctx, x + pop.x * s + side * (10 + glitchRf(sp + 3) * 8) * u, y + pop.y * s + (glitchRf(sp + 4) - 0.5) * 6 * u, sw, (glitchHash(sp + 5) % 3) === 0, pop.color, pal, sp + 6, u, fade * 0.9);
    }
  }

  Object.assign(BZ, {
    glitchHash,
    glitchRf,
    glitchTone,
    glitchGate,
    drawGlitchBar,
    drawLineGlitch,
    drawDynamicLineGlitches,
    drawBrickBreakGlitches,
    drawPopupGlitch
  });
})();
