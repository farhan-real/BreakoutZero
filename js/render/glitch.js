/* Occasional, clearly visible scanout glitch renderer for balls, paddle, and coins */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    isPaddleImmaterial,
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
  } = BZ;

  function drawBallGlitch(ctx, rect, run, pal, tick, u, pulse) {
    const { x, y, s } = rect;
    const p = run.perks;
    const pad = run.paddle;
    const bTick = Math.floor(tick / 3);

    for (let i = 0; i < run.balls.length; i++) {
      const ball = run.balls[i];
      const sp = Math.hypot(ball.vx, ball.vy);
      const moving = run.launched && sp > 0.05;
      const chance = moving ? (pulse ? 86 : 58) : (pulse ? 42 : 20);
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
      const form = glitchHash(seed) % 3;
      const side = (glitchHash(seed + 3) & 1) ? 1 : -1;

      if (form === 0 || pulse) {
        /* Signature horizontal-striped static micro-block tucked right beside the ball */
        const pw = r * (1.15 + glitchRf(seed + 5) * 0.85);
        const ph = r * (0.85 + glitchRf(seed + 7) * 0.65);
        const px = bx + side * (r * 0.88) - (side < 0 ? pw : 0) - dirX * r * (moving ? 0.45 : 0);
        const py = by + (glitchRf(seed + 9) - 0.5) * r * 1.15 - ph * 0.5 - dirY * r * (moving ? 0.45 : 0);
        drawStripedPatch(ctx, px, py, pw, ph, col, pal, seed + 11, u, alpha);
      }

      if (form === 1 || pulse) {
        /* 2 crisp horizontal scanline slivers beside/behind the ball */
        const count = pulse ? 3 : 2;
        for (let k = 0; k < count; k++) {
          const sk = seed + 31 + k * 53;
          const sSide = (k === 1 && !pulse) ? -side : side;
          const ox = sSide * r * (0.85 + glitchRf(sk) * 0.85) - dirX * r * (moving ? 0.5 : 0);
          const oy = (glitchRf(sk + 1) - 0.5) * r * 1.8 - dirY * r * (moving ? 0.35 : 0);
          const sw = Math.max(4, r * (0.65 + glitchRf(sk + 2) * 0.95));
          const sh = Math.max(1.3, (1.2 + glitchRf(sk + 3) * 1.4) * u);
          ctx.fillStyle = glitchTone(sk + 4, col, pal);
          ctx.globalAlpha = (0.36 + glitchRf(sk + 5) * 0.36) * alpha;
          ctx.fillRect(Math.round(bx + ox - sw * 0.5), Math.round(by + oy), Math.round(sw), Math.round(sh));
        }
      }

      if (form === 2) {
        const cx = bx + side * r * 1.15 - dirX * r * (moving ? 0.55 : 0);
        const cy = by + (glitchRf(seed + 13) - 0.5) * r - dirY * r * (moving ? 0.55 : 0);
        drawStaticCluster(ctx, cx, cy, r * 1.5, r * 1.3, col, pal, seed + 503, u, 4, alpha);
      }

      if (run.launched && ((p.telekinesis && ball.vy < 0) || (p.yoyo && ball.vy > 0))) {
        drawLineGlitch(ctx, x + pad.x * s, y + pad.y * s, bx, by, pal.paddle, pal, seed + 900, u, 3);
      }
    }

    if (p.orbitball && run.launched && glitchGate(tick, 0x209, pulse ? 48 : 22)) {
      const orbitRx = pad.w * 0.54 + 0.02;
      const d = glitchHash(tick) % p.orbitball;
      const a = run.orbitAngle + (Math.PI * 2 * d) / p.orbitball;
      const ox = x + (pad.x + Math.cos(a) * orbitRx) * s;
      const oy = y + (pad.y - 0.02 + Math.sin(a) * 0.044) * s;
      drawStripedPatch(ctx, ox + 3.5 * u, oy - 2.5 * u, 7 * u, 5 * u, pal.paddle, pal, (tick * 6131) ^ d, u, 0.9);
    }
  }

  function drawPaddleGlitch(ctx, rect, run, pal, tick, u, pulse) {
    const pad = run.paddle;
    const vx = pad.vx || 0;
    const moving = Math.abs(vx) > 0.08;
    const chance = moving ? (pulse ? 84 : 56) : (pulse ? 40 : 20);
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
    const seed = (Math.floor(tick / 3) * 9973) ^ 0x51a7;
    const form = glitchHash(seed) % 3;

    const pickRight = trailSide !== 0
      ? (glitchRf(seed + 1) < 0.72 ? trailSide > 0 : trailSide < 0)
      : Boolean(glitchHash(seed + 1) & 1);
    const edgeX = pickRight ? (px + pw) : px;
    const dir = pickRight ? 1 : -1;

    if (form === 0 || pulse) {
      /* Crisp horizontal slivers off the paddle end */
      const count = pulse ? 3 : 2;
      for (let k = 0; k < count; k++) {
        const sk = seed + k * 71;
        const sw = (8 + glitchRf(sk + 3) * (moving ? 16 : 10)) * u;
        const sh = Math.max(1.3, (1.2 + glitchRf(sk + 4) * 1.4) * u);
        const offX = dir * (2 + glitchRf(sk + 5) * (moving ? 12 : 6)) * u;
        const oy = py + (glitchRf(sk + 6) * 1.2 - 0.1) * ph;
        ctx.fillStyle = glitchTone(sk + 7, col, pal);
        ctx.globalAlpha = (0.36 + glitchRf(sk + 8) * 0.36) * padAlpha;
        ctx.fillRect(Math.round(edgeX + offX - (dir < 0 ? sw : 0)), Math.round(oy), Math.round(sw), Math.round(sh));
      }
    }

    if (form === 1 || pulse) {
      /* Horizontal-striped static micro-block tucked right beside paddle cap */
      const bw = (9 + glitchRf(seed + 3) * 10) * u;
      const bh = ph * (0.65 + glitchRf(seed + 4) * 0.45);
      const bx = pickRight ? (px + pw + 2 * u) : (px - bw - 2 * u);
      const by = py + (ph - bh) * glitchRf(seed + 5);
      drawStripedPatch(ctx, bx, by, bw, bh, col, pal, seed + 11, u, padAlpha);
    }

    if (form === 2) {
      /* Static bar echo + micro-cluster along paddle edge */
      const sw = (10 + glitchRf(seed + 3) * 18) * u;
      const sh = Math.max(1.2, (1.2 + glitchRf(seed + 4) * 1.3) * u);
      const gx = px + glitchRf(seed + 5) * Math.max(4, pw - sw);
      const gy = (glitchHash(seed + 6) & 1) ? (py - 2.5 * u) : (py + ph + 2 * u);
      ctx.fillStyle = glitchTone(seed + 7, col, pal);
      ctx.globalAlpha = (0.36 + glitchRf(seed + 8) * 0.32) * padAlpha;
      ctx.fillRect(Math.round(gx), Math.round(gy), Math.round(sw), Math.round(sh));
      drawStaticCluster(ctx, edgeX + dir * 6 * u, py + ph * 0.5, 10 * u, ph * 1.2, col, pal, seed + 701, u, 3, padAlpha);
    }
  }

  function drawCoinGlitch(ctx, rect, run, pal, tick, u, pulse) {
    const coins = run.coins;
    const n = coins.length;
    if (n === 0) return;
    if (!glitchGate(tick, 0x404, pulse ? 84 : 46)) return;

    const { x, y, s } = rect;
    const coinPx = Math.max(12, Math.round(s * 0.026));
    const maxSample = 100;
    const step = n > maxSample ? Math.ceil(n / maxSample) : 1;
    const bTick = Math.floor(tick / 3);
    const offset = step > 1 ? (bTick % step) : 0;
    const perCoinChance = pulse ? 42 : 24;

    for (let i = offset; i < n; i += step) {
      const sc = (bTick * 4099) ^ ((i + 7) * 2654435761);
      if ((glitchHash(sc) % 100) >= perCoinChance) continue;
      const c = coins[i];
      const cx = x + c.x * s;
      const cy = y + c.y * s;
      const side = (glitchHash(sc + 1) & 1) ? 1 : -1;

      if ((glitchHash(sc + 2) % 100) < 65) {
        /* Signature horizontal-striped static patch tucked right beside the coin */
        const pw = coinPx * (0.72 + glitchRf(sc + 3) * 0.55);
        const ph = coinPx * (0.62 + glitchRf(sc + 4) * 0.42);
        const px = side > 0 ? (cx + coinPx * 0.38) : (cx - coinPx * 0.38 - pw);
        const py = cy - ph * 0.5 + (glitchRf(sc + 5) - 0.5) * coinPx * 0.4;
        drawStripedPatch(ctx, px, py, pw, ph, c.color || '#ffd43b', pal, sc + 7, u, 0.95);
      } else {
        const sw = Math.max(4, (4 + glitchRf(sc + 3) * 6) * u);
        const sh = Math.max(1.2, Math.round(1.3 * u));
        const ox = side * (coinPx * 0.48 + glitchRf(sc + 4) * 4.5 * u);
        const oy = (glitchRf(sc + 5) - 0.5) * coinPx * 0.75;
        ctx.fillStyle = glitchTone(sc + 6, c.color || '#ffd43b', pal);
        ctx.globalAlpha = 0.36 + glitchRf(sc + 7) * 0.34;
        ctx.fillRect(Math.round(cx + ox - sw * 0.5), Math.round(cy + oy), Math.round(sw), sh);
      }
    }
  }

  function drawGlitchLayer(ctx, rect, run, pal, settings, nowMs) {
    if (!run || settings?.cleanVisuals) return;
    const tick = Math.floor((nowMs || performance.now()) / 16.6667);
    const u = Math.max(1, rect.s / 520);
    /* Occasional scanout windows: ~55% completely clean, ~31% clear blip, ~14% multi-entity pulse */
    const active = glitchGate(tick, 0x7a1d, 45);
    const pulse = active && glitchGate(tick, 0x9f3b, 32);
    const hasBrickFx = run.pools.brickGlitches && run.pools.brickGlitches.length > 0;
    const hasTrails = run.pools.missTrails && run.pools.missTrails.length > 0;
    if (!active && !hasBrickFx && !hasTrails) return;

    ctx.save();
    if (hasBrickFx) drawBrickBreakGlitches(ctx, rect, run, pal, tick, u);
    if (active || hasTrails) drawArenaLineGlitches(ctx, rect, run, pal, settings, tick, u, pulse);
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
