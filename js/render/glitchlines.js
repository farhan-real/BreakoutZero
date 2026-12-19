/* Static-noise helpers, line glitches, trail glitches, and brick-break glitches */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { getMinCombo } = BZ;

  function glitchHash(n) {
    let x = n | 0;
    x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
    x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
    return (x ^ (x >>> 16)) >>> 0;
  }

  function glitchRf(seed) {
    return (glitchHash(seed) & 0xffff) / 65536;
  }

  function glitchTone(seed, entityColor, pal, allowChroma = true) {
    const r = glitchHash(seed) % 100;
    if (r < 74) return entityColor;
    if (!allowChroma || r < 94) return pal.isLight ? '#161b26' : '#eef3fc';
    return r < 97
      ? (pal.isLight ? '#2a6bb5' : '#9be8ff')
      : (pal.isLight ? '#b8253c' : '#ff7b8a');
  }

  /* Tight interlaced static micro-cluster (tiny crisp 1-2px pixels with scanline gaps) */
  function drawStaticCluster(ctx, cx, cy, spreadX, spreadY, color, pal, seed, u, dots, alphaScale = 1, allowChroma = true) {
    const px = Math.max(1, Math.round(1.3 * u));
    for (let i = 0; i < dots; i++) {
      const s = seed + i * 47;
      const dx = (glitchRf(s) - 0.5) * spreadX;
      const dy = Math.round(((glitchRf(s + 1) - 0.5) * spreadY) / Math.max(1, px * 1.4)) * Math.max(1, px * 1.4);
      const w = (glitchHash(s + 2) % 3 === 0) ? Math.round(px * (1.8 + glitchRf(s + 3) * 1.4)) : px;
      ctx.fillStyle = glitchTone(s + 4, color, pal, allowChroma);
      ctx.globalAlpha = Math.min(0.92, (0.34 + glitchRf(s + 5) * 0.52) * alphaScale);
      ctx.fillRect(Math.round(cx + dx), Math.round(cy + dy), Math.max(1, w), px);
    }
  }

  function drawLineGlitch(ctx, x1, y1, x2, y2, color, pal, seedBase, u, count, allowChroma = false) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 6) return;
    const nx = -dy / len;
    const ny = dx / len;

    for (let i = 0; i < count; i++) {
      const s0 = seedBase + i * 313;
      if ((glitchHash(s0) % 100) < 28) continue;
      const t = 0.04 + glitchRf(s0 + 1) * 0.92;
      const px = x1 + dx * t;
      const py = y1 + dy * t;
      const side = (glitchHash(s0 + 2) & 1) ? 1 : -1;
      const off = (1.5 + glitchRf(s0 + 3) * 5.2) * u * side;
      const form = glitchHash(s0 + 4) % 4;
      const ox = px + nx * off;
      const oy = py + ny * off;

      if (form === 3) {
        drawStaticCluster(ctx, ox, oy, 5 * u, 5 * u, color, pal, s0 + 9, u, 3, 1, allowChroma);
        continue;
      }

      ctx.fillStyle = glitchTone(s0 + 5, color, pal, allowChroma);
      ctx.globalAlpha = 0.36 + glitchRf(s0 + 6) * 0.48;

      if (form === 0) {
        const sw = (2.5 + glitchRf(s0 + 7) * 6.5) * u;
        const sh = Math.max(1, (1 + glitchRf(s0 + 8) * 1.2) * u);
        ctx.fillRect(Math.round(ox - sw * 0.5), Math.round(oy), Math.max(2, Math.round(sw)), Math.round(sh));
      } else if (form === 1) {
        const seg = (5 + glitchRf(s0 + 7) * 14) * u;
        const thick = Math.max(1, Math.round(u));
        if (Math.abs(dx) >= Math.abs(dy)) {
          ctx.fillRect(Math.round(ox - seg * 0.5), Math.round(oy), Math.round(seg), thick);
        } else {
          ctx.fillRect(Math.round(ox), Math.round(oy - seg * 0.5), thick, Math.round(seg));
        }
      } else {
        const sz = Math.max(1.4, (1.3 + glitchRf(s0 + 7) * 1.7) * u);
        ctx.fillRect(Math.round(ox), Math.round(oy), Math.round(sz), Math.round(sz));
      }
    }
  }

  function drawArenaLineGlitches(ctx, rect, run, pal, settings, tick, u) {
    const { x, y, w, h, s } = rect;
    const p = run.perks;
    const railEndY = Math.max(y + h, ctx.canvas.height);
    const comboActive = run.combo > getMinCombo(p);
    const leftCol = comboActive && (p.leftlava || p.trampoline) ? '#ef3340' : p.wrapwalls ? '#4d96ff' : pal.rail;
    const rightCol = comboActive && (p.rightlava || p.trampoline) ? '#ef3340' : p.wrapwalls ? '#4d96ff' : pal.rail;
    const topCol = comboActive && (p.skylava || p.trampoline) ? '#ef3340' : p.wraptop ? '#38d9ff' : pal.rail;
    const floorCol = comboActive && p.compound ? '#ef3340' : pal.rail;
    const base = tick * 3571;

    if ((p.leftlava || 0) < 2) drawLineGlitch(ctx, x, y, x, railEndY, leftCol, pal, base + 11, u, 5);
    if ((p.rightlava || 0) < 2) drawLineGlitch(ctx, x + w, y, x + w, railEndY, rightCol, pal, base + 29, u, 5);
    if ((p.skylava || 0) < 2) drawLineGlitch(ctx, x, y, x + w, y, topCol, pal, base + 53, u, 4);
    drawLineGlitch(ctx, x, y + h, x + w, y + h, floorCol, pal, base + 71, u, 4);

    if (settings.paddleRails && (p.aura || p.opportunity || p.helium)) {
      const px = x + (run.paddle.x - run.paddle.w * 0.5) * w;
      const pw = run.paddle.w * w;
      drawLineGlitch(ctx, px, y, px, y + h, pal.rail, pal, base + 97, u, 3);
      drawLineGlitch(ctx, px + pw, y, px + pw, y + h, pal.rail, pal, base + 113, u, 3);
    }

    if (!run.launched && p.clairvoyant >= 1 && run.balls.length > 0) {
      const b0 = run.balls[0];
      drawLineGlitch(ctx, x + b0.x * s, y + b0.y * s, x + b0.x * s, y + Math.max(0.08, b0.y - 0.42) * s, pal.paddle, pal, base + 139, u, 3);
    }

    const pools = run.pools;
    for (let i = 0; i < pools.lasers.length; i++) {
      const l = pools.lasers[i];
      drawLineGlitch(ctx, x + l.x * s, y + l.y * s - 10 * u, x + l.x * s, y + l.y * s + 10 * u, '#9ec5fe', pal, base + 211 + i * 37, u, 2);
    }
    for (let i = 0; i < pools.beams.length; i++) {
      const b = pools.beams[i];
      drawLineGlitch(ctx, x + b.x1 * s, y + b.y1 * s, x + b.x2 * s, y + b.y2 * s, b.color, pal, base + 307 + i * 43, u, 4);
    }

    /* Missed shot trail static ticks right next to the red/cyan trajectory line */
    const trails = pools.missTrails;
    if (trails && trails.length > 0) {
      for (let i = 0; i < trails.length; i++) {
        const tr = trails[i];
        const pts = tr.points;
        if (!pts || pts.length < 2) continue;
        const fade = Math.max(0, 1 - tr.age / tr.dur);
        const step = Math.max(1, Math.floor(pts.length / 11));
        for (let k = 0; k < pts.length; k += step) {
          const sk = base + 509 + i * 193 + k * 29;
          if ((glitchHash(sk) % 100) < 30) continue;
          const px = x + pts[k].x * s;
          const py = y + pts[k].y * s;
          const side = (glitchHash(sk + 1) & 1) ? 1 : -1;
          const ox = px + side * (2 + glitchRf(sk + 6) * 6.5) * u;
          const oy = py + (glitchRf(sk + 7) - 0.5) * 4 * u;
          if (glitchHash(sk + 2) % 3 === 0) {
            drawStaticCluster(ctx, ox, oy, 5 * u, 4 * u, tr.color || '#ff2b3a', pal, sk + 8, u, 3, fade);
          } else {
            const sw = (3 + glitchRf(sk + 2) * 8) * u;
            const sh = Math.max(1, (1 + glitchRf(sk + 3) * 1.4) * u);
            ctx.fillStyle = glitchTone(sk + 4, tr.color || '#ff2b3a', pal);
            ctx.globalAlpha = fade * (0.4 + glitchRf(sk + 5) * 0.48);
            ctx.fillRect(Math.round(ox - sw * 0.5), Math.round(oy), Math.round(sw), Math.round(sh));
          }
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
      if (fade <= 0.02) continue;

      const bx = x + g.x * s;
      const by = y + g.y * s;
      const bw = g.w * s;
      const bh = g.h * s;
      const seed = (g.seed ^ (tick * 8191)) >>> 0;

      /* Horizontal scanline slivers sheared slightly past the vacated tile edges */
      const slivers = t < 0.5 ? 4 : 2;
      for (let k = 0; k < slivers; k++) {
        const sk = seed + k * 89;
        const oy = glitchRf(sk) * bh;
        const shift = (glitchRf(sk + 1) - 0.5) * bw * 0.68;
        const sw = bw * (0.22 + glitchRf(sk + 2) * 0.5) * (1 - t * 0.35);
        const sh = Math.max(1.2, (1.1 + glitchRf(sk + 3) * 1.5) * u);
        ctx.fillStyle = glitchTone(sk + 4, g.color, pal);
        ctx.globalAlpha = fade * (0.34 + glitchRf(sk + 5) * 0.42);
        ctx.fillRect(Math.round(bx + (bw - sw) * 0.5 + shift), Math.round(by + oy), Math.round(sw), Math.round(sh));
      }

      /* Tight static micro-stipple right across & flanking the broken brick cell */
      drawStaticCluster(ctx, bx + bw * 0.5, by + bh * 0.5, bw * 1.32, bh * 1.2, g.color, pal, seed + 401, u, t < 0.55 ? 6 : 3, fade);
    }
  }

  function drawPopupGlitch(ctx, rect, run, pal, tick, u) {
    const pops = run.pools.popups;
    if (!pops || pops.length === 0) return;
    const { x, y, s } = rect;
    for (let i = 0; i < pops.length; i++) {
      const pop = pops[i];
      const sp = (tick * 5233) ^ ((i + 3) * 16411);
      if ((glitchHash(sp) % 100) < 42) continue;
      const fade = Math.max(0, 1 - pop.age / pop.dur);
      const px = x + pop.x * s;
      const py = y + pop.y * s;
      const side = (glitchHash(sp + 1) & 1) ? 1 : -1;
      const sw = (4 + glitchRf(sp + 2) * 9) * u;
      ctx.fillStyle = glitchTone(sp + 3, pop.color, pal);
      ctx.globalAlpha = fade * 0.45;
      ctx.fillRect(Math.round(px + side * (12 + glitchRf(sp + 4) * 12) * u), Math.round(py + (glitchRf(sp + 5) - 0.5) * 10 * u), Math.round(sw), Math.max(1, Math.round(1.2 * u)));
    }
  }

  Object.assign(BZ, {
    glitchHash,
    glitchRf,
    glitchTone,
    drawStaticCluster,
    drawLineGlitch,
    drawArenaLineGlitches,
    drawBrickBreakGlitches,
    drawPopupGlitch
  });
})();
