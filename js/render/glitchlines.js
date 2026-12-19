/* Occasional, crisp scanout glitch helpers, striped micro-blocks, lines, and brick breaks */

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

  /* Crisp entity-tinted and neutral silver/white static (no cartoon neon chroma) */
  function glitchTone(seed, entityColor, pal) {
    const r = glitchHash(seed) % 100;
    if (r < 54) return entityColor;
    if (r < 86) return pal.isLight ? '#1c2230' : '#dce3f0';
    return pal.isLight ? '#3d4659' : '#9aa6ba';
  }

  /* Occasional gate using 3-tick buckets (~50ms) so blips are brief yet clearly readable */
  function glitchGate(tick, salt, chancePct) {
    const bucket = Math.floor(tick / 3);
    return (glitchHash((bucket * 2654435761) ^ salt) % 100) < chancePct;
  }

  /* Signature horizontal-striped static micro-block (2-4 stacked scanline bands) */
  function drawStripedPatch(ctx, x, y, w, h, color, pal, seed, u, alphaScale = 1) {
    const bands = 2 + (glitchHash(seed) % 3);
    const bandH = Math.max(1.2, Math.round(h / (bands * 1.55)));
    const pitch = Math.max(bandH + 1, Math.round(h / bands));
    for (let b = 0; b < bands; b++) {
      const sb = seed + b * 67;
      const bw = Math.max(3, Math.round(w * (0.58 + glitchRf(sb) * 0.42)));
      const bx = Math.round(x + (glitchRf(sb + 1) - 0.5) * 3.5 * u);
      const by = Math.round(y + b * pitch);
      ctx.fillStyle = glitchTone(sb + 2, color, pal);
      ctx.globalAlpha = Math.min(0.76, (0.36 + glitchRf(sb + 3) * 0.36) * alphaScale);
      ctx.fillRect(bx, by, bw, bandH);
    }
  }

  /* Crisp micro-static pixel cluster (3-5 digital specks with scanline gaps) */
  function drawStaticCluster(ctx, cx, cy, spreadX, spreadY, color, pal, seed, u, dots, alphaScale = 1) {
    const px = Math.max(1.5, Math.round(1.5 * u));
    for (let i = 0; i < dots; i++) {
      const s = seed + i * 47;
      const dx = (glitchRf(s) - 0.5) * spreadX;
      const dy = Math.round(((glitchRf(s + 1) - 0.5) * spreadY) / Math.max(1, px * 1.5)) * Math.max(1, px * 1.5);
      const w = (glitchHash(s + 2) % 3 === 0) ? Math.round(px * (2 + glitchRf(s + 3) * 1.8)) : px;
      ctx.fillStyle = glitchTone(s + 4, color, pal);
      ctx.globalAlpha = Math.min(0.74, (0.34 + glitchRf(s + 5) * 0.36) * alphaScale);
      ctx.fillRect(Math.round(cx + dx), Math.round(cy + dy), Math.max(1, w), px);
    }
  }

  function drawLineGlitch(ctx, x1, y1, x2, y2, color, pal, seedBase, u, count) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 8) return;
    const nx = -dy / len;
    const ny = dx / len;

    for (let i = 0; i < count; i++) {
      const s0 = seedBase + i * 313;
      const t = 0.06 + glitchRf(s0 + 1) * 0.88;
      const px = x1 + dx * t;
      const py = y1 + dy * t;
      const side = (glitchHash(s0 + 2) & 1) ? 1 : -1;
      const off = (2 + glitchRf(s0 + 3) * 5) * u * side;
      const form = glitchHash(s0 + 4) % 3;
      const ox = px + nx * off;
      const oy = py + ny * off;

      if (form === 2) {
        drawStripedPatch(ctx, ox - 4 * u, oy - 2.5 * u, (6 + glitchRf(s0 + 7) * 8) * u, (4.5 + glitchRf(s0 + 8) * 4) * u, color, pal, s0 + 9, u, 0.92);
        continue;
      }

      ctx.fillStyle = glitchTone(s0 + 5, color, pal);
      ctx.globalAlpha = 0.34 + glitchRf(s0 + 6) * 0.36;

      if (form === 0) {
        const sw = (4 + glitchRf(s0 + 7) * 9) * u;
        const sh = Math.max(1.2, Math.round(1.3 * u));
        ctx.fillRect(Math.round(ox - sw * 0.5), Math.round(oy), Math.max(3, Math.round(sw)), sh);
      } else {
        /* Repeating dash-smear segment parallel to the rail (matches top-rail video frame) */
        const dashes = 4 + (glitchHash(s0 + 7) % 5);
        const step = 6 * u;
        const thick = Math.max(1.2, Math.round(1.3 * u));
        const horiz = Math.abs(dx) >= Math.abs(dy);
        for (let d = 0; d < dashes; d++) {
          const offset = (d - dashes * 0.5) * step;
          if (horiz) ctx.fillRect(Math.round(ox + offset), Math.round(oy), Math.round(3.8 * u), thick);
          else ctx.fillRect(Math.round(ox), Math.round(oy + offset), thick, Math.round(3.8 * u));
        }
      }
    }
  }

  function drawArenaLineGlitches(ctx, rect, run, pal, settings, tick, u, pulse) {
    const { x, y, w, h, s } = rect;
    const p = run.perks;
    const railEndY = Math.max(y + h, ctx.canvas.height);
    const comboActive = run.combo > getMinCombo(p);
    const leftCol = comboActive && (p.leftlava || p.trampoline) ? '#ef3340' : p.wrapwalls ? '#4d96ff' : pal.rail;
    const rightCol = comboActive && (p.rightlava || p.trampoline) ? '#ef3340' : p.wrapwalls ? '#4d96ff' : pal.rail;
    const topCol = comboActive && (p.skylava || p.trampoline) ? '#ef3340' : p.wraptop ? '#38d9ff' : pal.rail;
    const floorCol = comboActive && p.compound ? '#ef3340' : pal.rail;
    const base = tick * 3571;
    const railChance = pulse ? 55 : 24;

    if ((p.leftlava || 0) < 2 && glitchGate(tick, 0x11a, railChance)) drawLineGlitch(ctx, x, y, x, railEndY, leftCol, pal, base + 11, u, pulse ? 3 : 2);
    if ((p.rightlava || 0) < 2 && glitchGate(tick, 0x22b, railChance)) drawLineGlitch(ctx, x + w, y, x + w, railEndY, rightCol, pal, base + 29, u, pulse ? 3 : 2);
    if ((p.skylava || 0) < 2 && glitchGate(tick, 0x33c, railChance)) drawLineGlitch(ctx, x, y, x + w, y, topCol, pal, base + 53, u, 2);
    if (glitchGate(tick, 0x44d, pulse ? 42 : 18)) drawLineGlitch(ctx, x, y + h, x + w, y + h, floorCol, pal, base + 71, u, 2);

    if (settings.paddleRails && (p.aura || p.opportunity || p.helium) && glitchGate(tick, 0x55e, 32)) {
      const px = x + (run.paddle.x - run.paddle.w * 0.5) * w;
      const pw = run.paddle.w * w;
      drawLineGlitch(ctx, px, y, px, y + h, pal.rail, pal, base + 97, u, 2);
      drawLineGlitch(ctx, px + pw, y, px + pw, y + h, pal.rail, pal, base + 113, u, 2);
    }

    if (!run.launched && p.clairvoyant >= 1 && run.balls.length > 0 && glitchGate(tick, 0x66f, 26)) {
      const b0 = run.balls[0];
      drawLineGlitch(ctx, x + b0.x * s, y + b0.y * s, x + b0.x * s, y + Math.max(0.08, b0.y - 0.42) * s, pal.paddle, pal, base + 139, u, 2);
    }

    const pools = run.pools;
    for (let i = 0; i < pools.lasers.length; i++) {
      if (!glitchGate(tick, 0x770 + i * 19, 45)) continue;
      const l = pools.lasers[i];
      drawLineGlitch(ctx, x + l.x * s, y + l.y * s - 10 * u, x + l.x * s, y + l.y * s + 10 * u, '#9ec5fe', pal, base + 211 + i * 37, u, 2);
    }
    for (let i = 0; i < pools.beams.length; i++) {
      const b = pools.beams[i];
      drawLineGlitch(ctx, x + b.x1 * s, y + b.y1 * s, x + b.x2 * s, y + b.y2 * s, b.color, pal, base + 307 + i * 43, u, 3);
    }

    /* Intermittent static micro-blocks beside missed-shot trails */
    const trails = pools.missTrails;
    if (trails && trails.length > 0 && glitchGate(tick, 0x881, pulse ? 88 : 58)) {
      for (let i = 0; i < trails.length; i++) {
        const tr = trails[i];
        const pts = tr.points;
        if (!pts || pts.length < 2) continue;
        const fade = Math.max(0, 1 - tr.age / tr.dur);
        const step = Math.max(2, Math.floor(pts.length / 8));
        for (let k = 0; k < pts.length; k += step) {
          const sk = base + 509 + i * 193 + k * 29;
          if ((glitchHash(sk) % 100) < 38) continue;
          const px = x + pts[k].x * s;
          const py = y + pts[k].y * s;
          const side = (glitchHash(sk + 1) & 1) ? 1 : -1;
          const ox = px + side * (2.5 + glitchRf(sk + 6) * 6) * u;
          const oy = py + (glitchRf(sk + 7) - 0.5) * 4 * u;
          drawStripedPatch(ctx, ox - 3.5 * u, oy - 2.5 * u, (5 + glitchRf(sk + 2) * 6.5) * u, 4.5 * u, tr.color || '#ff2b3a', pal, sk + 8, u, fade);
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
      if (t > 0.35 && ((glitchHash((g.seed ^ (tick * 4099)) >>> 0) % 100) < 22)) continue;

      const bx = x + g.x * s;
      const by = y + g.y * s;
      const bw = g.w * s;
      const bh = g.h * s;
      const seed = (g.seed ^ (Math.floor(tick / 2) * 8191)) >>> 0;

      /* Crisp horizontal-striped static patch across/flanking the broken brick cell */
      const patchW = bw * (0.42 + glitchRf(seed) * 0.34) * (1 - t * 0.25);
      const patchH = bh * (0.3 + glitchRf(seed + 1) * 0.32);
      const px = bx + (glitchRf(seed + 2) * 0.78 - 0.08) * bw;
      const py = by + (glitchRf(seed + 3) * 0.62) * bh;
      drawStripedPatch(ctx, px, py, patchW, patchH, g.color, pal, seed + 17, u, fade);

      /* 2-3 sheared horizontal slivers beside the broken brick footprint */
      const slivers = t < 0.5 ? 3 : 2;
      for (let k = 0; k < slivers; k++) {
        const sk = seed + 101 + k * 89;
        const oy = glitchRf(sk) * bh;
        const shift = (glitchRf(sk + 1) - 0.5) * bw * 0.65;
        const sw = bw * (0.24 + glitchRf(sk + 2) * 0.44) * (1 - t * 0.25);
        const sh = Math.max(1.2, (1.2 + glitchRf(sk + 3) * 1.4) * u);
        ctx.fillStyle = glitchTone(sk + 4, g.color, pal);
        ctx.globalAlpha = fade * (0.34 + glitchRf(sk + 5) * 0.36);
        ctx.fillRect(Math.round(bx + (bw - sw) * 0.5 + shift), Math.round(by + oy), Math.round(sw), Math.round(sh));
      }

      drawStaticCluster(ctx, bx + bw * 0.5, by + bh * 0.5, bw * 1.24, bh * 1.12, g.color, pal, seed + 401, u, t < 0.55 ? 5 : 3, fade * 0.9);
    }
  }

  function drawPopupGlitch(ctx, rect, run, pal, tick, u, pulse) {
    const pops = run.pools.popups;
    if (!pops || pops.length === 0) return;
    const { x, y, s } = rect;
    for (let i = 0; i < pops.length; i++) {
      if (!glitchGate(tick, 0x992 + i * 31, pulse ? 48 : 20)) continue;
      const pop = pops[i];
      const sp = (tick * 5233) ^ ((i + 3) * 16411);
      const fade = Math.max(0, 1 - pop.age / pop.dur);
      const px = x + pop.x * s;
      const py = y + pop.y * s;
      const side = (glitchHash(sp + 1) & 1) ? 1 : -1;
      drawStripedPatch(ctx, px + side * (11 + glitchRf(sp + 4) * 10) * u, py - 3.5 * u, (6 + glitchRf(sp + 2) * 7) * u, 5.5 * u, pop.color, pal, sp + 5, u, fade * 0.9);
    }
  }

  Object.assign(BZ, {
    glitchHash,
    glitchRf,
    glitchTone,
    glitchGate,
    drawStripedPatch,
    drawStaticCluster,
    drawLineGlitch,
    drawArenaLineGlitches,
    drawBrickBreakGlitches,
    drawPopupGlitch
  });
})();
