/* Intermittent burst glitch renderer: brief localized side rectangles, quiet gaps between */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    isPaddleImmaterial,
    glitchHash,
    glitchRf,
    drawGlitchBar,
    drawOneDynamicLineGlitch,
    drawBrickBreakGlitches
  } = BZ;

  /* Natural horizontal scanline shear straddling the ball edge (excludes top/bottom poles) */
  function drawBallBurst(ctx, rect, run, pal, seed, u) {
    if (!run.balls || run.balls.length === 0) return false;
    const { x, y, s } = rect;
    const p = run.perks;
    const idx = glitchHash(seed) % run.balls.length;
    const ball = run.balls[idx];
    let alpha = 1;
    if (p.transparency) {
      const fadeStart = 0.95 - p.transparency * 0.16;
      if (ball.y < fadeStart) alpha = Math.max(0.06, ball.y / Math.max(0.1, fadeStart));
    }

    const bx = x + ball.x * s;
    const by = y + ball.y * s;
    const r = Math.max(5, ball.r * s);
    const side = (glitchHash(seed + 1) & 1) ? 1 : -1;
    const count = 3 + (glitchHash(seed + 2) % 2); /* 3-4 tight scanline tears */
    const bandHalf = r * 0.68; /* middle body only, excludes top & bottom poles */

    for (let k = 0; k < count; k++) {
      const sk = seed + 23 + k * 59;
      const oy = (glitchRf(sk) * 2 - 1) * bandHalf;
      const halfChord = Math.sqrt(Math.max(0, r * r - Math.min(r * r, oy * oy)));
      const mode = glitchHash(sk + 1) % 15; /* 1px thin & 2px medium only */
      const h = mode < 7 ? Math.max(1, Math.round(u)) : Math.max(2, Math.round(2 * Math.min(1.25, u)));
      const shift = (2 + glitchRf(sk + 2) * 5.2) * u;
      const inner = Math.min(halfChord * 0.72, (2 + glitchRf(sk + 3) * 3.8) * u);

      /* Slight physical shear notch on the trailing rim of the same row */
      if (k === 0) {
        ctx.fillStyle = pal.bg || '#000000';
        ctx.globalAlpha = 0.85 * alpha;
        const nx = side > 0 ? (bx - halfChord - 0.5) : (bx + halfChord - inner * 0.85);
        ctx.fillRect(Math.round(nx), Math.round(by + oy), Math.max(2, Math.round(inner * 0.85)), h);
      }

      /* Scanline sliver straddling from slightly inside the rim straight out past it */
      const sw = inner + shift;
      const gx = side > 0 ? (bx + halfChord - inner) : (bx - halfChord + inner - sw);
      drawGlitchBar(ctx, gx, by + oy, sw, mode, pal, sk + 4, u, alpha, 2);
    }
    return true;
  }

  /* Natural horizontal scanline shear straddling one paddle end */
  function drawPaddleBurst(ctx, rect, run, pal, seed, u) {
    const { x, y, s } = rect;
    const pad = run.paddle;
    const px = x + (pad.x - pad.w * 0.5) * s;
    const bounceOff = (pad.hitBounce || 0) * Math.max(2, s * 0.008);
    const py = y + (pad.y - pad.h * 0.5) * s + bounceOff;
    const pw = pad.w * s;
    const ph = Math.max(12, pad.h * s);
    const padAlpha = (run.perks.passiveincome > 0 && isPaddleImmaterial && isPaddleImmaterial(run)) ? 0.35 : 1;
    const isRight = (glitchHash(seed + 1) & 1) === 1;
    const count = 3 + (glitchHash(seed + 2) % 2); /* 3-4 crisp scanline tears */
    const bandHalf = ph * 0.36;
    const centerY = py + ph * 0.5;

    for (let k = 0; k < count; k++) {
      const sk = seed + 31 + k * 71;
      const oy = (glitchRf(sk) * 2 - 1) * bandHalf;
      const mode = glitchHash(sk + 1) % 15; /* 1px thin & 2px medium only */
      const h = mode < 7 ? Math.max(1, Math.round(u)) : Math.max(2, Math.round(2 * Math.min(1.25, u)));
      const inner = (3 + glitchRf(sk + 2) * 5.5) * u;
      const shift = (2.5 + glitchRf(sk + 3) * 5.5) * u;
      const sw = inner + shift;

      /* Tiny physical shear notch on the opposite end of the leading row */
      if (k === 0) {
        ctx.fillStyle = pal.bg || '#000000';
        ctx.globalAlpha = 0.85 * padAlpha;
        const nx = isRight ? (px - 0.5) : (px + pw - inner * 0.8);
        ctx.fillRect(Math.round(nx), Math.round(centerY + oy), Math.max(2, Math.round(inner * 0.8)), h);
      }

      /* Scanline sliver straddling from inside the paddle cap straight out past it */
      const gx = isRight ? (px + pw - inner) : (px + inner - sw);
      drawGlitchBar(ctx, gx, centerY + oy, sw, mode, pal, sk + 4, u, padAlpha, 2);
    }
    return true;
  }

  /* Natural horizontal scanline shear straddling coin rims (2-3 coins per burst) */
  function drawCoinBurst(ctx, rect, run, pal, seed, u) {
    const coins = run.coins;
    if (!coins || coins.length === 0) return false;
    const { x, y, s } = rect;
    const coinPx = Math.max(12, Math.round(s * 0.026));
    const r = coinPx * 0.5;
    const bandHalf = r * 0.68;
    const picks = Math.min(coins.length, coins.length >= 6 ? 3 : 2);

    for (let pIdx = 0; pIdx < picks; pIdx++) {
      const sc = seed + pIdx * 113;
      const c = coins[glitchHash(sc) % coins.length];
      const cx = x + c.x * s;
      const cy = y + c.y * s;
      const side = (glitchHash(sc + 1) & 1) ? 1 : -1;
      const count = 2 + (glitchHash(sc + 2) & 1); /* 2-3 tight scanline tears */

      for (let k = 0; k < count; k++) {
        const sk = sc + 7 + k * 29;
        const oy = (glitchRf(sk) * 2 - 1) * bandHalf;
        const halfChord = Math.sqrt(Math.max(0, r * r - Math.min(r * r, oy * oy)));
        const mode = glitchHash(sk + 1) % 15; /* 1px thin & 2px medium only */
        const h = mode < 7 ? Math.max(1, Math.round(u)) : Math.max(2, Math.round(2 * Math.min(1.25, u)));
        const inner = Math.min(halfChord * 0.72, (1.8 + glitchRf(sk + 2) * 2.8) * u);
        const shift = (1.8 + glitchRf(sk + 3) * 3.8) * u;
        const sw = inner + shift;

        if (k === 0) {
          ctx.fillStyle = pal.bg || '#000000';
          ctx.globalAlpha = 0.85;
          const nx = side > 0 ? (cx - halfChord - 0.5) : (cx + halfChord - inner * 0.8);
          ctx.fillRect(Math.round(nx), Math.round(cy + oy), Math.max(2, Math.round(inner * 0.8)), h);
        }

        const gx = side > 0 ? (cx + halfChord - inner) : (cx - halfChord + inner - sw);
        drawGlitchBar(ctx, gx, cy + oy, sw, mode, pal, sk + 4, u, 0.96, 2);
      }
    }
    return true;
  }

  /* Popup small side burst */
  function drawPopupBurst(ctx, rect, run, pal, seed, u) {
    const pops = run.pools.popups;
    if (!pops || pops.length === 0) return false;
    const { x, y, s } = rect;
    const pop = pops[glitchHash(seed) % pops.length];
    const fade = Math.max(0, 1 - pop.age / pop.dur);
    const side = (glitchHash(seed + 1) & 1) ? 1 : -1;
    for (let k = 0; k < 2; k++) {
      const sk = seed + 17 + k * 41;
      const sw = (3 + glitchRf(sk) * 4.5) * u;
      const gx = x + pop.x * s + side * (8 + glitchRf(sk + 1) * 3) * u - (side < 0 ? sw : 0);
      drawGlitchBar(ctx, gx, y + pop.y * s + (glitchRf(sk + 2) - 0.5) * 6 * u, sw, glitchHash(sk + 3) % 20, pal, sk + 4, u, fade * 0.9);
    }
    return true;
  }

  function drawGlitchLayer(ctx, rect, run, pal, settings, nowMs) {
    if (!run || settings?.cleanVisuals) return;
    const tick = Math.floor((nowMs || performance.now()) / 16.6667);
    const u = Math.max(1, rect.s / 520);

    const hasBrickFx = run.pools.brickGlitches && run.pools.brickGlitches.length > 0;
    /* Cycle ~16 ticks (~267ms): brief 3-5 tick (~50-83ms) burst, then clean quiet gap */
    const cycleLen = 16;
    const cycleIdx = Math.floor(tick / cycleLen);
    const phase = tick % cycleLen;
    const burstLen = 3 + (glitchHash(cycleIdx * 131 + 7) % 3);
    const inBurst = phase < burstLen;

    if (!hasBrickFx && !inBurst) return;

    ctx.save();
    if (hasBrickFx) drawBrickBreakGlitches(ctx, rect, run, pal, tick, u);

    if (inBurst) {
      /* Balanced localized bursts (ball, paddle, coins each appear naturally without starving) */
      const subTick = phase >> 1;
      const baseSeed = (cycleIdx * 7919) ^ 0x51a7;
      const animSeed = baseSeed ^ (subTick * 3571);
      const slot = glitchHash(baseSeed) % 3;

      if (slot === 0) {
        drawBallBurst(ctx, rect, run, pal, animSeed, u);
        if ((glitchHash(baseSeed + 7) % 100) < 42) drawCoinBurst(ctx, rect, run, pal, animSeed + 37, u);
      } else if (slot === 1) {
        drawPaddleBurst(ctx, rect, run, pal, animSeed, u);
        if ((glitchHash(baseSeed + 11) % 100) < 42) drawBallBurst(ctx, rect, run, pal, animSeed + 53, u);
      } else if (!drawCoinBurst(ctx, rect, run, pal, animSeed, u)) {
        drawPaddleBurst(ctx, rect, run, pal, animSeed + 29, u);
      }

      if ((glitchHash(baseSeed + 17) % 100) < 35) {
        if (!drawOneDynamicLineGlitch(ctx, rect, run, pal, settings, animSeed + 61, u)) {
          drawPopupBurst(ctx, rect, run, pal, animSeed + 71, u);
        }
      }
    }

    ctx.restore();
  }

  Object.assign(BZ, { drawGlitchLayer });
})();
