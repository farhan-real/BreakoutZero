/* Tight, crisp thin/thick micro-line glitch renderer hugging balls, paddle, and coins */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    isPaddleImmaterial,
    glitchHash,
    glitchRf,
    glitchGate,
    drawGlitchBar,
    drawLineGlitch,
    drawDynamicLineGlitches,
    drawBrickBreakGlitches,
    drawPopupGlitch
  } = BZ;

  function drawBallGlitch(ctx, rect, run, pal, tick, u) {
    const { x, y, s } = rect;
    const p = run.perks;
    const pad = run.paddle;
    const bTick = tick >> 1;

    for (let i = 0; i < run.balls.length; i++) {
      const ball = run.balls[i];
      const sp = Math.hypot(ball.vx, ball.vy);
      const moving = run.launched && sp > 0.05;
      if (!glitchGate(tick, 0x101 + i * 73, moving ? 68 : 28)) continue;

      let alpha = 1;
      if (p.transparency) {
        const fadeStart = 0.95 - p.transparency * 0.16;
        if (ball.y < fadeStart) alpha = Math.max(0.06, ball.y / Math.max(0.1, fadeStart));
      }

      const bx = x + ball.x * s;
      const by = y + ball.y * s;
      const r = Math.max(5, ball.r * s);
      const col = (ball.color && ball.color !== '#ffffff') ? ball.color : pal.ball;
      const seed = (bTick * 7919) ^ ((i + 1) * 104729);
      const count = moving ? (3 + (glitchHash(seed) % 3)) : 2;
      const baseSide = (glitchHash(seed + 1) & 1) ? 1 : -1;

      /* Tight cluster of 3-5 thin/thick horizontal lines hugging the ball rim */
      for (let k = 0; k < count; k++) {
        const sk = seed + 23 + k * 59;
        const side = (k < count - 1) ? baseSide : -baseSide;
        const oy = (glitchRf(sk) - 0.5) * r * 1.75;
        const halfChord = Math.sqrt(Math.max(0, r * r - Math.min(r * r, oy * oy)));
        const sw = Math.max(3, r * (0.38 + glitchRf(sk + 1) * 0.42));
        const thick = (glitchHash(sk + 2) % 3) === 0;
        const gap = (glitchRf(sk + 3) * 2.2 - 0.8) * u;
        const gx = side > 0 ? (bx + halfChord + gap) : (bx - halfChord - gap - sw);
        drawGlitchBar(ctx, gx, by + oy, sw, thick, col, pal, sk + 4, u, alpha);
      }

      if (run.launched && ((p.telekinesis && ball.vy < 0) || (p.yoyo && ball.vy > 0))) {
        drawLineGlitch(ctx, x + pad.x * s, y + pad.y * s, bx, by, pal.paddle, pal, seed + 900, u, 3);
      }
    }

    if (p.orbitball && run.launched && glitchGate(tick, 0x209, 42)) {
      const orbitRx = pad.w * 0.54 + 0.02;
      const d = glitchHash(bTick) % p.orbitball;
      const a = run.orbitAngle + (Math.PI * 2 * d) / p.orbitball;
      const ox = x + (pad.x + Math.cos(a) * orbitRx) * s;
      const oy = y + (pad.y - 0.02 + Math.sin(a) * 0.044) * s;
      drawGlitchBar(ctx, ox + 1.5 * u, oy - u, 4 * u, false, pal.paddle, pal, (bTick * 6131) ^ d, u, 0.9);
      drawGlitchBar(ctx, ox + 1.5 * u, oy + u, 3 * u, true, pal.paddle, pal, (bTick * 6131) ^ (d + 7), u, 0.85);
    }
  }

  function drawPaddleGlitch(ctx, rect, run, pal, tick, u) {
    const pad = run.paddle;
    const vx = pad.vx || 0;
    const moving = Math.abs(vx) > 0.08;
    if (!glitchGate(tick, 0x303, moving ? 66 : 28)) return;

    const { x, y, s } = rect;
    const px = x + (pad.x - pad.w * 0.5) * s;
    const bounceOff = (pad.hitBounce || 0) * Math.max(2, s * 0.008);
    const py = y + (pad.y - pad.h * 0.5) * s + bounceOff;
    const pw = pad.w * s;
    const ph = Math.max(12, pad.h * s);
    const col = (pad.catchFlash || 0) > 0.35 ? '#ffd43b' : pal.paddle;
    const padAlpha = (run.perks.passiveincome > 0 && isPaddleImmaterial && isPaddleImmaterial(run)) ? 0.35 : 1;
    const trailSide = vx > 0.08 ? -1 : vx < -0.08 ? 1 : 0;
    const seed = ((tick >> 1) * 9973) ^ 0x51a7;

    const primaryRight = trailSide !== 0
      ? (glitchRf(seed + 1) < 0.72 ? trailSide > 0 : trailSide < 0)
      : Boolean(glitchHash(seed + 1) & 1);
    const count = moving ? (4 + (glitchHash(seed + 2) % 3)) : (2 + (glitchHash(seed + 2) % 2));

    /* Tight cluster of thin/thick lines hugging paddle ends and top/bottom edge */
    for (let k = 0; k < count; k++) {
      const sk = seed + 17 + k * 71;
      const thick = (glitchHash(sk) % 3) === 0;
      const sw = (4 + glitchRf(sk + 1) * 5.5) * u;
      if (k >= count - 2 && (glitchHash(sk + 2) & 1)) {
        const gx = px + glitchRf(sk + 3) * Math.max(4, pw - sw);
        const gy = (glitchHash(sk + 4) & 1) ? (py - 1.5 * u) : (py + ph - 0.5 * u);
        drawGlitchBar(ctx, gx, gy, sw * 1.15, thick, col, pal, sk + 5, u, padAlpha);
      } else {
        const isRight = k === count - 1 ? !primaryRight : primaryRight;
        const gap = (glitchRf(sk + 3) * 2.4 - 1.0) * u;
        const gx = isRight ? (px + pw + gap) : (px - gap - sw);
        const oy = py + (0.04 + glitchRf(sk + 4) * 0.9) * ph;
        drawGlitchBar(ctx, gx, oy, sw, thick, col, pal, sk + 5, u, padAlpha);
      }
    }
  }

  function drawCoinGlitch(ctx, rect, run, pal, tick, u) {
    const coins = run.coins;
    const n = coins.length;
    if (n === 0 || !glitchGate(tick, 0x404, 55)) return;

    const { x, y, s } = rect;
    const coinPx = Math.max(12, Math.round(s * 0.026));
    const maxSample = 80;
    const step = n > maxSample ? Math.ceil(n / maxSample) : 1;
    const bTick = tick >> 1;
    const offset = step > 1 ? (bTick % step) : 0;

    for (let i = offset; i < n; i += step) {
      const sc = (bTick * 4099) ^ ((i + 7) * 2654435761);
      if ((glitchHash(sc) % 100) >= 35) continue;
      const c = coins[i];
      const cx = x + c.x * s;
      const cy = y + c.y * s;
      const side = (glitchHash(sc + 1) & 1) ? 1 : -1;
      const count = 2 + (glitchHash(sc + 2) & 1);
      for (let k = 0; k < count; k++) {
        const sk = sc + 7 + k * 29;
        const sw = Math.max(3, (2.8 + glitchRf(sk) * 3.6) * u);
        const thick = k === 0 && (glitchHash(sk + 1) % 2) === 0;
        const gap = (glitchRf(sk + 2) * 1.8 - 0.6) * u;
        const gx = side > 0 ? (cx + coinPx * 0.34 + gap) : (cx - coinPx * 0.34 - gap - sw);
        const oy = (glitchRf(sk + 3) - 0.5) * coinPx * 0.72;
        drawGlitchBar(ctx, gx, cy + oy, sw, thick, c.color || '#ffd43b', pal, sk + 4, u, 0.96);
      }
    }
  }

  function drawGlitchLayer(ctx, rect, run, pal, settings, nowMs) {
    if (!run || settings?.cleanVisuals) return;
    const tick = Math.floor((nowMs || performance.now()) / 16.6667);
    const u = Math.max(1, rect.s / 520);

    ctx.save();
    if (run.pools.brickGlitches && run.pools.brickGlitches.length > 0) {
      drawBrickBreakGlitches(ctx, rect, run, pal, tick, u);
    }
    drawDynamicLineGlitches(ctx, rect, run, pal, settings, tick, u);
    drawCoinGlitch(ctx, rect, run, pal, tick, u);
    drawPaddleGlitch(ctx, rect, run, pal, tick, u);
    drawBallGlitch(ctx, rect, run, pal, tick, u);
    drawPopupGlitch(ctx, rect, run, pal, tick, u);
    ctx.restore();
  }

  Object.assign(BZ, { drawGlitchLayer });
})();
