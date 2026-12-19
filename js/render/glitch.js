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

  /* Ball side-flank rectangle ONLY (explicitly excludes top and bottom of ball) */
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
    const count = 3 + (glitchHash(seed + 2) % 3); /* 3-5 thinner crisp lines */

    /* Clearly visible side rectangle outside ball edge (still excludes top & bottom poles) */
    const bandHalf = r * 0.72;
    const anchorX = side > 0 ? (bx + r + 2 * u) : (bx - r - 2 * u);

    for (let k = 0; k < count; k++) {
      const sk = seed + 23 + k * 59;
      const oy = (glitchRf(sk) * 2 - 1) * bandHalf;
      const mode = glitchHash(sk + 1) % 15; /* 1px thin & 2px medium only */
      const sw = mode < 7
        ? Math.max(5, r * (0.62 + glitchRf(sk + 2) * 0.7))
        : Math.max(4, r * (0.42 + glitchRf(sk + 2) * 0.52));
      const gap = glitchRf(sk + 3) * 4 * u;
      const gx = side > 0 ? (anchorX + gap) : (anchorX - gap - sw);
      drawGlitchBar(ctx, gx, by + oy, sw, mode, pal, sk + 4, u, alpha, 2);
    }
    return true;
  }

  /* Paddle end-cap small rectangle burst */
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
    const count = 3 + (glitchHash(seed + 2) % 3); /* 3-5 crisp varied lines */

    /* Clearly visible rectangle just outside one paddle end (middle 78% height) */
    const edgeX = isRight ? (px + pw + 1.5 * u) : (px - 1.5 * u);
    const centerY = py + ph * (0.28 + glitchRf(seed + 3) * 0.44);
    const bandHalf = ph * 0.39;

    for (let k = 0; k < count; k++) {
      const sk = seed + 31 + k * 71;
      const mode = glitchHash(sk) % 20;
      const sw = mode < 7
        ? (5 + glitchRf(sk + 1) * 8.5) * u
        : (3.5 + glitchRf(sk + 1) * 6) * u;
      const gap = glitchRf(sk + 2) * 3.2 * u;
      const gx = isRight ? (edgeX + gap) : (edgeX - gap - sw);
      const oy = centerY + (glitchRf(sk + 3) * 2 - 1) * bandHalf;
      drawGlitchBar(ctx, gx, oy, sw, mode, pal, sk + 4, u, padAlpha);
    }
    return true;
  }

  /* Coin side-flank small rectangle burst (1-2 coins max per burst) */
  function drawCoinBurst(ctx, rect, run, pal, seed, u) {
    const coins = run.coins;
    if (!coins || coins.length === 0) return false;
    const { x, y, s } = rect;
    const coinPx = Math.max(12, Math.round(s * 0.026));
    const picks = coins.length > 3 && (glitchHash(seed + 5) & 1) ? 2 : 1;

    for (let pIdx = 0; pIdx < picks; pIdx++) {
      const sc = seed + pIdx * 113;
      const c = coins[glitchHash(sc) % coins.length];
      const cx = x + c.x * s;
      const cy = y + c.y * s;
      const side = (glitchHash(sc + 1) & 1) ? 1 : -1;
      const count = 3 + (glitchHash(sc + 2) & 1);
      const bandHalf = coinPx * 0.36; /* side band, outside coin rim */

      for (let k = 0; k < count; k++) {
        const sk = sc + 7 + k * 29;
        const mode = glitchHash(sk + 1) % 20;
        const sw = Math.max(3.5, (3 + glitchRf(sk) * 5.2) * u);
        const gap = (1 + glitchRf(sk + 2) * 2.6) * u;
        const gx = side > 0 ? (cx + coinPx * 0.5 + gap) : (cx - coinPx * 0.5 - gap - sw);
        const oy = cy + (glitchRf(sk + 3) * 2 - 1) * bandHalf;
        drawGlitchBar(ctx, gx, oy, sw, mode, pal, sk + 4, u, 0.96);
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
    /* Cycle ~24 ticks (~400ms): brief 4-6 tick (~66-100ms) burst in ONE area, then quiet gap */
    const cycleLen = 24;
    const cycleIdx = Math.floor(tick / cycleLen);
    const phase = tick % cycleLen;
    const burstLen = 4 + (glitchHash(cycleIdx * 131 + 7) % 3);
    const inBurst = phase < burstLen;

    if (!hasBrickFx && !inBurst) return;

    ctx.save();
    if (hasBrickFx) drawBrickBreakGlitches(ctx, rect, run, pal, tick, u);

    if (inBurst) {
      /* Pick a different localized entity area each cycle; flicker once per 2 ticks within burst */
      const subTick = phase >> 1;
      const baseSeed = (cycleIdx * 7919) ^ 0x51a7;
      const animSeed = baseSeed ^ (subTick * 3571);
      const choice = glitchHash(baseSeed) % 4;

      if (choice === 0) {
        drawBallBurst(ctx, rect, run, pal, animSeed, u);
      } else if (choice === 1) {
        drawPaddleBurst(ctx, rect, run, pal, animSeed, u);
      } else if (choice === 2) {
        if (!drawCoinBurst(ctx, rect, run, pal, animSeed, u)) {
          drawPaddleBurst(ctx, rect, run, pal, animSeed + 19, u);
        }
      } else if (!drawOneDynamicLineGlitch(ctx, rect, run, pal, settings, animSeed, u)) {
        if (!drawPopupBurst(ctx, rect, run, pal, animSeed, u)) {
          drawPaddleBurst(ctx, rect, run, pal, animSeed + 29, u);
        }
      }
    }

    ctx.restore();
  }

  Object.assign(BZ, { drawGlitchLayer });
})();
