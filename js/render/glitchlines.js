/* Crisp varied 1-3px glitch bar helpers, localized dynamic-line & brick-break bursts */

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

  /* Neutral white/silver/gray static + very subtle red/blue (no entity color) */
  function glitchTone(seed, pal) {
    const r = glitchHash(seed) % 100;
    if (r < 56) return pal.isLight ? '#1c2230' : '#f1f5fb';
    if (r < 86) return pal.isLight ? '#4b5568' : '#a8b3c7';
    if (r < 93) return pal.isLight ? '#d92638' : '#ff3548';
    return pal.isLight ? '#2563eb' : '#3898ff';
  }

  /* Crisp varied horizontal line: 35% 1px thin, 40% 2px medium, 25% 3px thick (clamped by maxPx) */
  function drawGlitchBar(ctx, x, y, len, mode, pal, seed, u, alphaScale = 1, maxPx = 4) {
    const pick = typeof mode === 'number' ? mode : (glitchHash(seed) % 20);
    const hPx = pick < 7 ? 1 : pick < 15 ? 2 : 3;
    const h = Math.max(1, Math.min(maxPx, Math.round(hPx * Math.min(1.35, u))));
    ctx.fillStyle = glitchTone(seed + 1, pal);
    ctx.globalAlpha = Math.min(0.88, (0.56 + glitchRf(seed + 2) * 0.3) * alphaScale);
    ctx.fillRect(Math.round(x), Math.round(y), Math.max(2, Math.round(len)), h);
  }

  /* Small localized cluster of 2-3 varied horizontal bars along one short span of a line */
  function drawLineSpotGlitch(ctx, x1, y1, x2, y2, pal, seedBase, u, alphaScale = 1) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 8) return;
    const nx = -dy / len;
    const ny = dx / len;
    const anchor = 0.14 + glitchRf(seedBase) * 0.72;
    const side = (glitchHash(seedBase + 1) & 1) ? 1 : -1;
    const count = 2 + (glitchHash(seedBase + 2) & 1);

    for (let i = 0; i < count; i++) {
      const s0 = seedBase + 11 + i * 73;
      const t = Math.max(0.05, Math.min(0.95, anchor + (glitchRf(s0) - 0.5) * 0.08));
      const off = (0.8 + glitchRf(s0 + 1) * 2.0) * u * side;
      const sw = (2.5 + glitchRf(s0 + 2) * 6) * u;
      drawGlitchBar(ctx, x1 + dx * t + nx * off - sw * 0.5, y1 + dy * t + ny * off, sw, glitchHash(s0 + 3) % 20, pal, s0 + 4, u, alphaScale);
    }
  }

  function drawOneDynamicLineGlitch(ctx, rect, run, pal, settings, seed, u) {
    const { x, y, w, h, s } = rect;
    const p = run.perks;
    const pools = run.pools;
    const targets = [];

    if (pools.missTrails && pools.missTrails.length > 0) targets.push('trail');
    if (pools.beams && pools.beams.length > 0) targets.push('beam');
    if (pools.lasers && pools.lasers.length > 0) targets.push('laser');
    if (settings.paddleRails && (p.aura || p.opportunity || p.helium)) targets.push('rail');
    if (!run.launched && p.clairvoyant >= 1 && run.balls.length > 0) targets.push('aim');
    if (targets.length === 0) return false;

    const kind = targets[glitchHash(seed) % targets.length];
    if (kind === 'trail') {
      const tr = pools.missTrails[glitchHash(seed + 3) % pools.missTrails.length];
      if (!tr.points || tr.points.length < 2) return false;
      const fade = Math.max(0, 1 - tr.age / tr.dur);
      const idx = Math.floor(glitchRf(seed + 5) * (tr.points.length - 1));
      const px = x + tr.points[idx].x * s;
      const py = y + tr.points[idx].y * s;
      const side = (glitchHash(seed + 7) & 1) ? 1 : -1;
      for (let k = 0; k < 3; k++) {
        const sk = seed + 19 + k * 41;
        const sw = (2.5 + glitchRf(sk) * 5.5) * u;
        drawGlitchBar(ctx, px + side * (1 + glitchRf(sk + 1) * 2) * u - (side < 0 ? sw : 0), py + (glitchRf(sk + 2) - 0.5) * 8 * u, sw, glitchHash(sk + 3) % 20, pal, sk + 4, u, fade);
      }
      return true;
    }
    if (kind === 'beam') {
      const b = pools.beams[glitchHash(seed + 3) % pools.beams.length];
      drawLineSpotGlitch(ctx, x + b.x1 * s, y + b.y1 * s, x + b.x2 * s, y + b.y2 * s, pal, seed + 11, u);
      return true;
    }
    if (kind === 'laser') {
      const l = pools.lasers[glitchHash(seed + 3) % pools.lasers.length];
      const side = (glitchHash(seed + 7) & 1) ? 1 : -1;
      drawGlitchBar(ctx, x + l.x * s + side * 1.5 * u, y + l.y * s - 2 * u, (3 + glitchRf(seed + 9) * 3.5) * u, glitchHash(seed + 11) % 20, pal, seed + 13, u);
      drawGlitchBar(ctx, x + l.x * s + side * 1.5 * u, y + l.y * s + 2 * u, (2.5 + glitchRf(seed + 17) * 4) * u, glitchHash(seed + 19) % 20, pal, seed + 23, u);
      return true;
    }
    if (kind === 'rail') {
      const px = x + (run.paddle.x - run.paddle.w * 0.5) * w;
      const rx = (glitchHash(seed + 3) & 1) ? px : (px + run.paddle.w * w);
      drawLineSpotGlitch(ctx, rx, y, rx, y + h, pal, seed + 11, u);
      return true;
    }
    const b0 = run.balls[0];
    drawLineSpotGlitch(ctx, x + b0.x * s, y + b0.y * s, x + b0.x * s, y + Math.max(0.08, b0.y - 0.42) * s, pal, seed + 11, u);
    return true;
  }

  /* Sparse localized brick-break glitch: only 2-3 crisp lines in one small sub-area */
  function drawBrickBreakGlitches(ctx, rect, run, pal, tick, u) {
    const list = run.pools.brickGlitches;
    if (!list || list.length === 0) return;
    const { x, y, s } = rect;

    for (let i = 0; i < list.length; i++) {
      const g = list[i];
      const t = Math.min(1, g.age / g.dur);
      const fade = (1 - t) * (1 - t * 0.3);
      if (fade <= 0.05) continue;
      /* Brief single flicker rather than holding solid across the whole lifetime */
      if (t > 0.3 && ((glitchHash((g.seed ^ (tick >> 1) * 4099) >>> 0) % 100) < 42)) continue;

      const bx = x + g.x * s;
      const by = y + g.y * s;
      const bw = g.w * s;
      const bh = g.h * s;
      const seed = (g.seed ^ ((tick >> 1) * 8191)) >>> 0;

      /* Pick one small localized rectangle inside the brick (does not fill the cell) */
      const anchorX = bx + (0.1 + glitchRf(seed) * 0.56) * bw;
      const anchorY = by + (0.14 + glitchRf(seed + 1) * 0.56) * bh;
      const boxH = bh * 0.32;
      const lines = t < 0.5 ? 3 : 2;

      for (let k = 0; k < lines; k++) {
        const sk = seed + 17 + k * 79;
        const oy = glitchRf(sk) * boxH;
        const shift = (glitchRf(sk + 1) - 0.5) * bw * 0.16;
        const sw = bw * (0.16 + glitchRf(sk + 2) * 0.24) * (1 - t * 0.2);
        const x0 = Math.max(bx - 2 * u, Math.min(bx + bw - sw + 2 * u, anchorX + shift));
        drawGlitchBar(ctx, x0, anchorY + oy, sw, glitchHash(sk + 3) % 20, pal, sk + 4, u, fade);
      }
    }
  }

  Object.assign(BZ, {
    glitchHash,
    glitchRf,
    glitchTone,
    drawGlitchBar,
    drawLineSpotGlitch,
    drawOneDynamicLineGlitch,
    drawBrickBreakGlitches
  });
})();
