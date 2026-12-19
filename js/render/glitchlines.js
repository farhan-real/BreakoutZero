/* Tight, crisp thin/thick micro-line glitch helpers for trails, beams, and brick breaks */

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

  /* Entity color + neutral white + noticeable glitch red/blue chromatic split */
  function glitchTone(seed, entityColor, pal) {
    const r = glitchHash(seed) % 100;
    if (r < 42) return entityColor;
    if (r < 64) return pal.isLight ? '#1c2230' : '#f1f5fb';
    if (r < 83) return pal.isLight ? '#d92638' : '#ff3548';
    return pal.isLight ? '#2563eb' : '#3898ff';
  }

  /* Per-entity 2-tick (~33ms) flicker gate */
  function glitchGate(tick, salt, chancePct) {
    const bucket = tick >> 1;
    return (glitchHash((bucket * 2654435761) ^ salt) % 100) < chancePct;
  }

  /* Draws a crisp, high-readability thin (1px) or thick (2-3px) horizontal micro-line */
  function drawGlitchBar(ctx, x, y, len, thick, color, pal, seed, u, alphaScale = 1) {
    const h = thick
      ? Math.max(2, Math.round((2 + glitchRf(seed) * 1.1) * u))
      : Math.max(1, Math.round(1.0 * u));
    ctx.fillStyle = glitchTone(seed + 1, color, pal);
    ctx.globalAlpha = Math.min(0.86, (0.54 + glitchRf(seed + 2) * 0.3) * alphaScale);
    ctx.fillRect(Math.round(x), Math.round(y), Math.max(2, Math.round(len)), h);
  }

  /* Tight thin/thick micro-lines hugging a dynamic line (never arena borders) */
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
      const off = (0.8 + glitchRf(s0 + 3) * 2.2) * u * side;
      const ox = x1 + dx * t + nx * off;
      const oy = y1 + dy * t + ny * off;
      const thick = (glitchHash(s0 + 4) % 3) === 0;
      const sw = (3 + glitchRf(s0 + 5) * 4.2) * u;
      drawGlitchBar(ctx, ox - sw * 0.5, oy, sw, thick, color, pal, s0 + 6, u, 0.96);
    }
  }

  function drawDynamicLineGlitches(ctx, rect, run, pal, settings, tick, u) {
    const { x, y, w, h, s } = rect;
    const p = run.perks;
    const base = (tick >> 1) * 3571;

    if (settings.paddleRails && (p.aura || p.opportunity || p.helium) && glitchGate(tick, 0x55e, 48)) {
      const px = x + (run.paddle.x - run.paddle.w * 0.5) * w;
      const pw = run.paddle.w * w;
      drawLineGlitch(ctx, px, y, px, y + h, pal.rail, pal, base + 97, u, 2);
      drawLineGlitch(ctx, px + pw, y, px + pw, y + h, pal.rail, pal, base + 113, u, 2);
    }

    if (!run.launched && p.clairvoyant >= 1 && run.balls.length > 0 && glitchGate(tick, 0x66f, 44)) {
      const b0 = run.balls[0];
      drawLineGlitch(ctx, x + b0.x * s, y + b0.y * s, x + b0.x * s, y + Math.max(0.08, b0.y - 0.42) * s, pal.paddle, pal, base + 139, u, 3);
    }

    const pools = run.pools;
    for (let i = 0; i < pools.lasers.length; i++) {
      if (!glitchGate(tick, 0x770 + i * 19, 60)) continue;
      const l = pools.lasers[i];
      const side = (glitchHash(base + i) & 1) ? 1 : -1;
      drawGlitchBar(ctx, x + l.x * s + side * 1.5 * u, y + l.y * s, (3 + glitchRf(base + i + 3) * 3.5) * u, (i % 2) === 0, '#9ec5fe', pal, base + 211 + i * 37, u);
    }
    for (let i = 0; i < pools.beams.length; i++) {
      const b = pools.beams[i];
      drawLineGlitch(ctx, x + b.x1 * s, y + b.y1 * s, x + b.x2 * s, y + b.y2 * s, b.color, pal, base + 307 + i * 43, u, 3);
    }

    /* Tight thin/thick lines hugging missed-shot trajectories */
    const trails = pools.missTrails;
    if (trails && trails.length > 0 && glitchGate(tick, 0x881, 70)) {
      for (let i = 0; i < trails.length; i++) {
        const tr = trails[i];
        const pts = tr.points;
        if (!pts || pts.length < 2) continue;
        const fade = Math.max(0, 1 - tr.age / tr.dur);
        const step = Math.max(2, Math.floor(pts.length / 9));
        for (let k = 0; k < pts.length; k += step) {
          const sk = base + 509 + i * 193 + k * 29;
          if ((glitchHash(sk) % 100) < 35) continue;
          const px = x + pts[k].x * s;
          const py = y + pts[k].y * s;
          const side = (glitchHash(sk + 1) & 1) ? 1 : -1;
          const sw = (3 + glitchRf(sk + 2) * 4.5) * u;
          const thick = (glitchHash(sk + 3) % 3) === 0;
          drawGlitchBar(ctx, px + side * (1 + glitchRf(sk + 4) * 2.2) * u - sw * 0.5, py + (glitchRf(sk + 5) - 0.5) * 2 * u, sw, thick, tr.color || '#ff2b3a', pal, sk + 6, u, fade);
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
      const fade = (1 - t) * (1 - t * 0.25);
      if (fade <= 0.04) continue;

      const bx = x + g.x * s;
      const by = y + g.y * s;
      const bw = g.w * s;
      const bh = g.h * s;
      const seed = (g.seed ^ ((tick >> 1) * 8191)) >>> 0;

      /* 4-6 crisp thin & thick horizontal lines kept tightly inside/at the brick edge */
      const lines = t < 0.5 ? 6 : 4;
      for (let k = 0; k < lines; k++) {
        const sk = seed + k * 89;
        const oy = (0.08 + glitchRf(sk) * 0.84) * bh;
        const shift = (glitchRf(sk + 1) - 0.5) * bw * 0.28;
        const sw = bw * (0.2 + glitchRf(sk + 2) * 0.34) * (1 - t * 0.2);
        const thick = (k % 3) === 0;
        const x0 = Math.max(bx - 2.5 * u, Math.min(bx + bw - sw + 2.5 * u, bx + (bw - sw) * 0.5 + shift));
        drawGlitchBar(ctx, x0, by + oy, sw, thick, g.color, pal, sk + 4, u, fade);
      }
    }
  }

  function drawPopupGlitch(ctx, rect, run, pal, tick, u) {
    const pops = run.pools.popups;
    if (!pops || pops.length === 0) return;
    const { x, y, s } = rect;
    for (let i = 0; i < pops.length; i++) {
      if (!glitchGate(tick, 0x992 + i * 31, 32)) continue;
      const pop = pops[i];
      const sp = ((tick >> 1) * 5233) ^ ((i + 3) * 16411);
      const fade = Math.max(0, 1 - pop.age / pop.dur);
      const side = (glitchHash(sp + 1) & 1) ? 1 : -1;
      for (let k = 0; k < 2; k++) {
        const sk = sp + k * 41;
        const sw = (3.5 + glitchRf(sk + 2) * 4) * u;
        drawGlitchBar(ctx, x + pop.x * s + side * (7 + glitchRf(sk + 3) * 4) * u - (side < 0 ? sw : 0), y + pop.y * s + (glitchRf(sk + 4) - 0.5) * 8 * u, sw, k === 0, pop.color, pal, sk + 5, u, fade * 0.9);
      }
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
