/* Occasional, compact thin/thick line glitch renderer for balls, paddle, and coins */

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

  function drawBallGlitch(ctx, rect, run, pal, tick, u, pulse) {
    const { x, y, s } = rect;
    const p = run.perks;
    const pad = run.paddle;
    const bTick = tick >> 1;

    for (let i = 0; i < run.balls.length; i++) {
      const ball = run.balls[i];
      const sp = Math.hypot(ball.vx, ball.vy);
      const moving = run.launched && sp > 0.05;
      const chance = moving ? (pulse ? 72 : 42) : (pulse ? 26 : 10);
      if (!glitchGate(tick, 0x101 + i * 73, chance)) continue;

      let alpha = 1;
      if (p.transparency) {
        const fadeStart = 0.95 - p.transparency * 0.16;
        if (ball.y < fadeStart) alpha = Math.max(0.06, ball.y / Math.max(0.1, fadeStart));
      }

      const bx = x + ball.x * s;
      const by = y + ball.y * s;
      const r = Math.max(5, ball.r * s);
      const col = (ball.color && ball.color !== '#ffffff') ? ball.color : pal.ball;
      const dirX = moving ? ball.vx / sp : 0;
      const dirY = moving ? ball.vy / sp : -1;
      const seed = (bTick * 7919) ^ ((i + 1) * 104729);
      const side = (glitchHash(seed) & 1) ? 1 : -1;
      const count = pulse ? 2 : (glitchHash(seed + 1) % 3 === 0 ? 2 : 1);

      /* 1-2 compact thin or thick horizontal lines just beside the ball */
      for (let k = 0; k < count; k++) {
        const sk = seed + 23 + k * 59;
        const sSide = k === 1 && (glitchHash(sk) & 1) ? -side : side;
        const ox = sSide * r * (0.78 + glitchRf(sk + 1) * 0.6) - dirX * r * (moving ? 0.35 : 0);
        const oy = (glitchRf(sk + 2) - 0.5) * r * 1.45 - dirY * r * (moving ? 0.3 : 0);
        const sw = Math.max(3, r * (0.45 + glitchRf(sk + 3) * 0.65));
        const thick = (glitchHash(sk + 4) % 3) === 0;
        drawGlitchBar(ctx, bx + ox - (sSide < 0 ? sw : 0), by + oy, sw, thick, col, pal, sk + 5, u, alpha);
      }

      if (run.launched && ((p.telekinesis && ball.vy < 0) || (p.yoyo && ball.vy > 0))) {
        drawLineGlitch(ctx, x + pad.x * s, y + pad.y * s, bx, by, pal.paddle, pal, seed + 900, u, 2);
      }
    }

    if (p.orbitball && run.launched && glitchGate(tick, 0x209, pulse ? 34 : 14)) {
      const orbitRx = pad.w * 0.54 + 0.02;
      const d = glitchHash(tick) % p.orbitball;
      const a = run.orbitAngle + (Math.PI * 2 * d) / p.orbitball;
      const ox = x + (pad.x + Math.cos(a) * orbitRx) * s;
      const oy = y + (pad.y - 0.02 + Math.sin(a) * 0.044) * s;
      drawGlitchBar(ctx, ox + 3 * u, oy, 4.5 * u, false, pal.paddle, pal, (bTick * 6131) ^ d, u, 0.85);
    }
  }

  function drawPaddleGlitch(ctx, rect, run, pal, tick, u, pulse) {
    const pad = run.paddle;
    const vx = pad.vx || 0;
    const moving = Math.abs(vx) > 0.08;
    const chance = moving ? (pulse ? 70 : 40) : (pulse ? 24 : 10);
    if (!glitchGate(tick, 0x303, chance)) return;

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

    const pickRight = trailSide !== 0
      ? (glitchRf(seed + 1) < 0.72 ? trailSide > 0 : trailSide < 0)
      : Boolean(glitchHash(seed + 1) & 1);
    const edgeX = pickRight ? (px + pw) : px;
    const dir = pickRight ? 1 : -1;
    const count = pulse ? 2 : 1;

    /* 1-2 compact thin or thick lines off the paddle cap or horizontal seam */
    for (let k = 0; k < count; k++) {
      const sk = seed + 17 + k * 71;
      const thick = (glitchHash(sk) % 3) === 0;
      if (k === 1 && (glitchHash(sk + 1) % 3) === 0) {
        const sw = (6 + glitchRf(sk + 2) * 10) * u;
        const gx = px + glitchRf(sk + 3) * Math.max(4, pw - sw);
        const gy = (glitchHash(sk + 4) & 1) ? (py - 2 * u) : (py + ph + 1.5 * u);
        drawGlitchBar(ctx, gx, gy, sw, thick, col, pal, sk + 5, u, padAlpha);
      } else {
        const sw = (5 + glitchRf(sk + 2) * (moving ? 9 : 5)) * u;
        const offX = dir * (2 + glitchRf(sk + 3) * (moving ? 7 : 3.5)) * u;
        const oy = py + (glitchRf(sk + 4) * 1.1 - 0.05) * ph;
        drawGlitchBar(ctx, edgeX + offX - (dir < 0 ? sw : 0), oy, sw, thick, col, pal, sk + 5, u, padAlpha);
      }
    }
  }

  function drawCoinGlitch(ctx, rect, run, pal, tick, u, pulse) {
    const coins = run.coins;
    const n = coins.length;
    if (n === 0) return;
    if (!glitchGate(tick, 0x404, pulse ? 66 : 30)) return;

    const { x, y, s } = rect;
    const coinPx = Math.max(12, Math.round(s * 0.026));
    const maxSample = 80;
    const step = n > maxSample ? Math.ceil(n / maxSample) : 1;
    const bTick = tick >> 1;
    const offset = step > 1 ? (bTick % step) : 0;
    const perCoinChance = pulse ? 26 : 14;

    for (let i = offset; i < n; i += step) {
      const sc = (bTick * 4099) ^ ((i + 7) * 2654435761);
      if ((glitchHash(sc) % 100) >= perCoinChance) continue;
      const c = coins[i];
      const cx = x + c.x * s;
      const cy = y + c.y * s;
      const side = (glitchHash(sc + 1) & 1) ? 1 : -1;
      const sw = Math.max(3, (3 + glitchRf(sc + 2) * 4.5) * u);
      const thick = (glitchHash(sc + 3) % 3) === 0;
      const ox = side * (coinPx * 0.42 + glitchRf(sc + 4) * 3 * u);
      const oy = (glitchRf(sc + 5) - 0.5) * coinPx * 0.65;
      drawGlitchBar(ctx, cx + ox - (side < 0 ? sw : 0), cy + oy, sw, thick, c.color || '#ffd43b', pal, sc + 6, u, 0.95);
      /* Occasional thin companion line stacked 2px below for subtle scanline feel */
      if (thick && (glitchHash(sc + 9) & 1)) {
        drawGlitchBar(ctx, cx + ox - (side < 0 ? sw * 0.8 : 0), cy + oy + Math.max(2, Math.round(3 * u)), sw * 0.72, false, c.color || '#ffd43b', pal, sc + 11, u, 0.8);
      }
    }
  }

  function drawGlitchLayer(ctx, rect, run, pal, settings, nowMs) {
    if (!run || settings?.cleanVisuals) return;
    const tick = Math.floor((nowMs || performance.now()) / 16.6667);
    const u = Math.max(1, rect.s / 520);
    /* Occasional windows: ~66% completely clean, ~25% light blip, ~9% small pulse */
    const active = glitchGate(tick, 0x7a1d, 34);
    const pulse = active && glitchGate(tick, 0x9f3b, 26);
    const hasBrickFx = run.pools.brickGlitches && run.pools.brickGlitches.length > 0;
    const hasTrails = run.pools.missTrails && run.pools.missTrails.length > 0;
    if (!active && !hasBrickFx && !hasTrails) return;

    ctx.save();
    if (hasBrickFx) drawBrickBreakGlitches(ctx, rect, run, pal, tick, u);
    if (active || hasTrails) drawDynamicLineGlitches(ctx, rect, run, pal, settings, tick, u, pulse);
    if (active) {
      drawCoinGlitch(ctx, rect, run, pal, tick, u, pulse);
      drawPaddleGlitch(ctx, rect, run, pal, tick, u, pulse);
      drawBallGlitch(ctx, rect, run, pal, tick, u, pulse);
      drawPopupGlitch(ctx, rect, run, pal, tick, u, pulse);
    }
    ctx.restore();
  }

  Object.assign(BZ, { drawGlitchLayer });
})();
