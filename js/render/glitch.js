/* Cross-platform front-buffer scanout / TBDR static glitch renderer for entities */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    isPaddleImmaterial,
    glitchHash,
    glitchRf,
    glitchTone,
    drawStaticCluster,
    drawLineGlitch,
    drawArenaLineGlitches,
    drawBrickBreakGlitches,
    drawPopupGlitch
  } = BZ;

  function drawBallGlitch(ctx, rect, run, pal, tick, u) {
    const { x, y, s } = rect;
    const p = run.perks;
    const pad = run.paddle;

    for (let i = 0; i < run.balls.length; i++) {
      const ball = run.balls[i];
      let alpha = 1;
      if (p.transparency) {
        const fadeStart = 0.95 - p.transparency * 0.16;
        if (ball.y < fadeStart) alpha = Math.max(0.06, ball.y / Math.max(0.1, fadeStart));
      }
      const bx = x + ball.x * s;
      const by = y + ball.y * s;
      const r = Math.max(5, ball.r * s);
      const col = (ball.color && ball.color !== '#ffffff') ? ball.color : pal.ball;
      const sp = Math.hypot(ball.vx, ball.vy);
      const moving = run.launched && sp > 0.05;
      const dirX = moving ? ball.vx / sp : 0;
      const dirY = moving ? ball.vy / sp : -1;
      const seed = (tick * 7919) ^ ((i + 1) * 104729);
      const burst = (glitchHash(seed) % 100) < 26;
      const slivers = moving ? (burst ? 4 : 2) : (burst ? 2 : 1);

      /* Sheared horizontal scanline slivers & partial chord slices next to ball */
      for (let k = 0; k < slivers; k++) {
        const sk = seed + k * 97;
        const side = (glitchHash(sk) & 1) ? 1 : -1;
        const trailBias = moving ? (0.45 + glitchRf(sk + 1) * 1.15) * r : 0;
        const oy = (glitchRf(sk + 2) - 0.5) * r * 2.1 - dirY * trailBias;
        const ox = side * (r * (0.65 + glitchRf(sk + 3) * 1.05)) - dirX * trailBias;
        const sw = Math.max(3, r * (0.42 + glitchRf(sk + 4) * 1.2));
        const sh = Math.max(1.1, (1.05 + glitchRf(sk + 5) * 1.5) * u);
        ctx.fillStyle = glitchTone(sk + 6, col, pal);
        ctx.globalAlpha = (0.4 + glitchRf(sk + 7) * 0.5) * alpha;
        ctx.fillRect(Math.round(bx + ox - sw * 0.5), Math.round(by + oy), Math.round(sw), Math.round(sh));
      }

      /* Tight interlaced static micro-cluster beside/behind the ball */
      const side = (glitchHash(seed + 19) & 1) ? 1 : -1;
      const cx = bx + side * r * 1.18 - dirX * r * (moving ? 0.75 : 0);
      const cy = by + (glitchRf(seed + 23) - 0.5) * r * 1.2 - dirY * r * (moving ? 0.75 : 0);
      drawStaticCluster(ctx, cx, cy, r * 1.6, r * 1.4, col, pal, seed + 503, u, moving ? (burst ? 6 : 4) : 2, alpha);

      if (run.launched && ((p.telekinesis && ball.vy < 0) || (p.yoyo && ball.vy > 0))) {
        drawLineGlitch(ctx, x + pad.x * s, y + pad.y * s, bx, by, pal.paddle, pal, seed + 900, u, 4);
      }
    }

    if (p.orbitball && run.launched) {
      const orbitRx = pad.w * 0.54 + 0.02;
      for (let d = 0; d < p.orbitball; d++) {
        const a = run.orbitAngle + (Math.PI * 2 * d) / p.orbitball;
        const ox = x + (pad.x + Math.cos(a) * orbitRx) * s;
        const oy = y + (pad.y - 0.02 + Math.sin(a) * 0.044) * s;
        const sd = (tick * 6131) ^ (d * 3571);
        drawStaticCluster(ctx, ox + 5 * u, oy, 8 * u, 6 * u, pal.paddle, pal, sd, u, 2);
      }
    }
  }

  function drawPaddleGlitch(ctx, rect, run, pal, tick, u) {
    const { x, y, s } = rect;
    const pad = run.paddle;
    const px = x + (pad.x - pad.w * 0.5) * s;
    const bounceOff = (pad.hitBounce || 0) * Math.max(2, s * 0.008);
    const py = y + (pad.y - pad.h * 0.5) * s + bounceOff;
    const pw = pad.w * s;
    const ph = Math.max(12, pad.h * s);
    const col = (pad.catchFlash || 0) > 0.35 ? '#ffd43b' : pal.paddle;
    const padAlpha = (run.perks.passiveincome > 0 && isPaddleImmaterial && isPaddleImmaterial(run)) ? 0.35 : 1;
    const vx = pad.vx || 0;
    const moving = Math.abs(vx) > 0.08;
    const trailSide = vx > 0.08 ? -1 : vx < -0.08 ? 1 : 0;
    const seed = (tick * 9973) ^ 0x51a7;
    const burst = (glitchHash(seed) % 100) < 30;
    const slivers = moving ? (burst ? 6 : 4) : (burst ? 3 : 2);

    /* Sheared horizontal slivers flanking paddle ends */
    for (let k = 0; k < slivers; k++) {
      const sk = seed + k * 131;
      const pickRight = trailSide !== 0
        ? (glitchRf(sk) < 0.72 ? trailSide > 0 : trailSide < 0)
        : Boolean(glitchHash(sk) & 1);
      const edgeX = pickRight ? (px + pw) : px;
      const dir = pickRight ? 1 : -1;
      const offX = dir * (2 + glitchRf(sk + 1) * (moving ? 14 : 7)) * u;
      const oy = py + (glitchRf(sk + 2) * 1.3 - 0.15) * ph;
      const sw = (5 + glitchRf(sk + 3) * (moving ? 18 : 10)) * u;
      const sh = Math.max(1.1, (1.05 + glitchRf(sk + 4) * 1.5) * u);
      ctx.fillStyle = glitchTone(sk + 5, col, pal);
      ctx.globalAlpha = (0.35 + glitchRf(sk + 6) * 0.52) * padAlpha;
      ctx.fillRect(Math.round(edgeX + offX - (dir < 0 ? sw : 0)), Math.round(oy), Math.round(sw), Math.round(sh));
    }

    /* Interlaced micro-static clusters flanking left/right paddle ends & seam */
    const leftDots = moving && trailSide < 0 ? 5 : 2;
    const rightDots = moving && trailSide > 0 ? 5 : 2;
    drawStaticCluster(ctx, px - 6 * u, py + ph * 0.5, 10 * u, ph * 1.3, col, pal, seed + 701, u, leftDots, padAlpha);
    drawStaticCluster(ctx, px + pw + 6 * u, py + ph * 0.5, 10 * u, ph * 1.3, col, pal, seed + 911, u, rightDots, padAlpha);

    if (burst) {
      const topOrBot = (glitchHash(seed + 17) & 1) ? (py - 2.5 * u) : (py + ph + 2 * u);
      const gx = px + glitchRf(seed + 21) * pw * 0.7;
      ctx.fillStyle = glitchTone(seed + 25, col, pal);
      ctx.globalAlpha = 0.42 * padAlpha;
      ctx.fillRect(Math.round(gx), Math.round(topOrBot), Math.round((8 + glitchRf(seed + 29) * 16) * u), Math.max(1, Math.round(1.2 * u)));
    }
  }

  function drawCoinGlitch(ctx, rect, run, pal, tick, u) {
    const coins = run.coins;
    const n = coins.length;
    if (n === 0) return;
    const { x, y, s } = rect;
    const coinPx = Math.max(12, Math.round(s * 0.026));
    const maxSample = 140;
    const step = n > maxSample ? Math.ceil(n / maxSample) : 1;
    const offset = step > 1 ? (tick % step) : 0;

    for (let i = offset; i < n; i += step) {
      const c = coins[i];
      const sc = (tick * 4099) ^ ((i + 7) * 2654435761);
      if ((glitchHash(sc) % 100) < 34) continue;
      const cx = x + c.x * s;
      const cy = y + c.y * s;
      const side = (glitchHash(sc + 1) & 1) ? 1 : -1;
      const ox = side * (coinPx * 0.45 + glitchRf(sc + 2) * 6.5 * u);
      const oy = (glitchRf(sc + 3) - 0.65) * coinPx * 0.95;
      const form = glitchHash(sc + 4) % 3;

      ctx.fillStyle = glitchTone(sc + 5, c.color || '#ffd43b', pal);
      ctx.globalAlpha = 0.4 + glitchRf(sc + 6) * 0.48;
      if (form === 0) {
        const sw = Math.max(3, (2.8 + glitchRf(sc + 7) * 5.2) * u);
        const sh = Math.max(1, (1.05 + glitchRf(sc + 8) * 1.1) * u);
        ctx.fillRect(Math.round(cx + ox - sw * 0.5), Math.round(cy + oy), Math.round(sw), Math.round(sh));
      } else {
        const sz = Math.max(1.4, (1.3 + glitchRf(sc + 7) * 1.6) * u);
        ctx.fillRect(Math.round(cx + ox), Math.round(cy + oy), Math.round(sz), Math.round(sz));
        if (form === 2) {
          ctx.fillRect(Math.round(cx - ox * 0.7), Math.round(cy + oy + 2.5 * u), Math.round(sz * 1.6), Math.max(1, Math.round(u)));
        }
      }
    }
  }

  function drawGlitchLayer(ctx, rect, run, pal, settings, nowMs) {
    if (!run || settings?.cleanVisuals) return;
    const tick = Math.floor((nowMs || performance.now()) / 16.6667);
    const u = Math.max(1, rect.s / 520);

    ctx.save();
    drawArenaLineGlitches(ctx, rect, run, pal, settings, tick, u);
    drawBrickBreakGlitches(ctx, rect, run, pal, tick, u);
    drawCoinGlitch(ctx, rect, run, pal, tick, u);
    drawPaddleGlitch(ctx, rect, run, pal, tick, u);
    drawBallGlitch(ctx, rect, run, pal, tick, u);
    drawPopupGlitch(ctx, rect, run, pal, tick, u);
    ctx.restore();
  }

  Object.assign(BZ, { drawGlitchLayer });
})();
