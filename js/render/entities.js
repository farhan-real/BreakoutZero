/* Crisp pixel-snapped square bricks, rotating coins, solid paddle, and intuitive B71 balls */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    formatScore,
    getMinCombo,
    hasAliveColor,
    getDangerLowRow,
    isBrickAbovePaddle,
    isPaddleImmaterial
  } = BZ;

  const CANVAS_MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

  function drawEntities(ctx, rect, run, atlas, pal, settings) {
    if (!run) return;
    const { x, y, s } = rect;
    const p = run.perks;
    const brickStyle = p.clairvoyant >= 2 ? 'outlined' : (settings.brickStyle || 'solid');
    const roundMode = Boolean(p.roundbricks);
    const brickPx = Math.round(run.cellW * s);

    atlas.ensure(brickPx, brickStyle, pal.isLight, roundMode);

    /* Precompute intuitive B71 danger-outline rules when combo > minimum */
    const comboActive = run.combo > getMinCombo(p);
    const ballColor = run.balls[0]?.color || '#ffffff';
    const pickyDanger = comboActive && Boolean(p.pickyeater) && hasAliveColor(run, ballColor);
    const dangerRow = comboActive ? getDangerLowRow(run) : -1;
    const zenDanger = comboActive && Boolean(p.zen);
    const auraDanger = comboActive && Boolean(p.aura);
    const dashOffset = (run.levelTimeMs * 0.03) % 12;

    /* 1. Full-size square grid bricks (exact pixel-aligned cells from frame 0) */
    for (let i = 0; i < run.bricks.length; i++) {
      const b = run.bricks[i];
      if (!b.alive) continue;
      const bx = Math.round(x + b.gx * brickPx);
      const by = Math.round(y + b.gy * brickPx);
      const dmgSteps = Math.max(0, Math.round(b.maxHp - b.hp));

      const spr = atlas.getBrick(b.color, b.isBomb, b.isSteel, brickPx, brickStyle, pal.isLight, roundMode, dmgSteps);
      ctx.drawImage(spr, bx, by, brickPx, brickPx);

      if (b.hitFlash > 0.04) {
        ctx.fillStyle = `rgba(255,255,255,${(b.hitFlash * 0.45).toFixed(2)})`;
        ctx.fillRect(bx + 2, by + 2, brickPx - 4, brickPx - 4);
      }

      /* Intuitive B71 dashed red warning border on combo-resetting bricks */
      const isDanger = (pickyDanger && !b.isBomb && !b.isSteel && b.color !== ballColor)
        || (dangerRow >= 0 && b.gy === dangerRow)
        || (zenDanger && b.isBomb)
        || (auraDanger && !isBrickAbovePaddle(run, b));
      if (isDanger) {
        ctx.save();
        ctx.strokeStyle = '#ef3340';
        ctx.lineWidth = Math.max(1.5, Math.round(brickPx * 0.06));
        ctx.setLineDash([5, 4]);
        ctx.lineDashOffset = -dashOffset;
        ctx.strokeRect(bx + 2, by + 2, brickPx - 4, brickPx - 4);
        ctx.restore();
      }

      if ((p.clairvoyant >= 1 || b.maxHp > 1) && b.hp > 1) {
        ctx.fillStyle = (p.clairvoyant >= 2 || b.isSteel) ? b.color : '#ffffff';
        ctx.font = `800 ${Math.max(11, Math.round(brickPx * 0.48))}px ${CANVAS_MONO}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(Math.ceil(b.hp)), bx + brickPx * 0.5, by + brickPx * 0.52);
      }
    }

    /* 2. Rotating solid coins */
    const coinPx = Math.max(12, Math.round(s * 0.026));
    const halfCoin = coinPx * 0.5;
    for (let i = 0; i < run.coins.length; i++) {
      const c = run.coins[i];
      const spr = atlas.getCoin(c.color, coinPx, pal.isLight);
      const cx = x + c.x * s;
      const cy = y + c.y * s;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(c.a);
      ctx.drawImage(spr, -halfCoin, -halfCoin, coinPx, coinPx);
      ctx.restore();
    }

    /* 3. Extra life bars under paddle */
    const pad = run.paddle;
    if (run.lives > 0) {
      const pw = pad.w * s;
      for (let l = 0; l < run.lives; l++) {
        const ly = Math.round(y + (pad.y + pad.h * 0.5 + 0.01 + l * 0.01) * s);
        ctx.fillStyle = pal.paddle;
        ctx.fillRect(Math.round(x + pad.x * s - pw * 0.45), ly, Math.round(pw * 0.9), Math.max(2, Math.round(s * 0.004)));
      }
    }

    /* 4. Crisp solid paddle with tactile bounce, catch flash, Hit Streak edge, and live combo */
    const px = x + (pad.x - pad.w * 0.5) * s;
    const bounceOff = (pad.hitBounce || 0) * Math.max(2, s * 0.008);
    const py = y + (pad.y - pad.h * 0.5) * s + bounceOff;
    const pw = pad.w * s;
    const ph = Math.max(12, pad.h * s);
    const passiveDim = p.passiveincome > 0 && isPaddleImmaterial(run);

    ctx.save();
    if (passiveDim) ctx.globalAlpha = 0.35;
    ctx.fillStyle = (pad.catchFlash || 0) > 0.35 ? '#ffd43b' : pal.paddle;
    ctx.beginPath();
    if (p.concave) {
      ctx.moveTo(px, py + ph);
      ctx.lineTo(px, py);
      ctx.quadraticCurveTo(px + pw * 0.5, py + ph * 0.42, px + pw, py);
      ctx.lineTo(px + pw, py + ph);
      ctx.closePath();
    } else {
      ctx.roundRect(px, py, pw, ph, ph * 0.48);
    }
    ctx.fill();

    if (comboActive && p.hitstreak) {
      ctx.strokeStyle = '#ef3340';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    if (run.combo > 1 && !passiveDim) {
      const label = `x${formatScore(run.combo, settings.shortNumbers)}`;
      ctx.fillStyle = (pad.catchFlash || 0) > 0.35 ? '#10141c' : pal.paddleText;
      ctx.font = `800 ${Math.max(13, Math.round(ph * 0.78))}px ${CANVAS_MONO}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, px + pw * 0.5, py + ph * 0.53);
    }
    ctx.restore();

    /* 5. Paddle helper orbiters */
    if (p.orbitball && run.launched) {
      const orbitRx = pad.w * 0.56 + 0.025 + (p.orbitball >= 2 ? 0.018 : 0);
      const orbitRy = 0.048;
      for (let d = 0; d < p.orbitball; d++) {
        const a = run.orbitAngle + (Math.PI * 2 * d) / p.orbitball;
        const ox = x + (pad.x + Math.cos(a) * orbitRx) * s;
        const oy = y + (pad.y - 0.025 + Math.sin(a) * orbitRy) * s;
        ctx.fillStyle = pal.paddle;
        ctx.beginPath();
        ctx.arc(ox, oy, Math.max(4, s * 0.01), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    /* 6. Clairvoyant aim line */
    if (!run.launched && p.clairvoyant >= 1 && run.balls.length > 0) {
      const b0 = run.balls[0];
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = pal.paddle;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + b0.x * s, y + b0.y * s);
      ctx.lineTo(x + b0.x * s, y + Math.max(0.08, b0.y - 0.42) * s);
      ctx.stroke();
      ctx.restore();
    }

    /* 7. Clean intuitive B71 balls (no unexplained outline on default balls) */
    const showDirVec = run.launched && (p.steering >= 2 || p.clairvoyant >= 3);
    const padScreenX = x + pad.x * s;
    const padScreenY = y + pad.y * s;

    for (let i = 0; i < run.balls.length; i++) {
      const ball = run.balls[i];
      let alpha = 1;
      if (p.transparency) {
        const fadeStart = 0.95 - p.transparency * 0.16;
        if (ball.y < fadeStart) alpha = Math.max(0.06, ball.y / Math.max(0.1, fadeStart));
      }
      if (p.softtouch && Math.abs(ball.x - pad.x) > pad.w * 0.5 + ball.r) {
        alpha = Math.min(alpha, 0.45);
      }

      const r = Math.max(5, ball.r * s);
      const bx = x + ball.x * s;
      const by = y + ball.y * s;
      const hasCustomColor = ball.color && ball.color !== '#ffffff';
      const fillCol = hasCustomColor ? ball.color : pal.ball;

      ctx.save();
      ctx.globalAlpha = alpha;

      /* Intuitive curved tether when Telekinesis or Yo-yo is actively pulling the ball */
      const pulling = run.launched && ((p.telekinesis && ball.vy < 0) || (p.yoyo && ball.vy > 0));
      if (pulling) {
        ctx.save();
        ctx.globalAlpha = alpha * 0.4;
        ctx.strokeStyle = pal.paddle;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.moveTo(padScreenX, padScreenY);
        ctx.bezierCurveTo(padScreenX, padScreenY, padScreenX, by, bx, by);
        ctx.stroke();
        ctx.restore();
      }

      /* Subtle directional streak behind ball when pierce charge is armed */
      const isPiercing = run.launched && (ball.pierceLeft > 0 || ball.colorPierceLeft > 0);
      if (isPiercing) {
        const sp = Math.hypot(ball.vx, ball.vy) || 1;
        const nx = ball.vx / sp;
        const ny = ball.vy / sp;
        ctx.save();
        ctx.globalAlpha = alpha * 0.55;
        ctx.strokeStyle = fillCol;
        ctx.lineWidth = Math.max(2, r * 0.55);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx - nx * r * 0.6, by - ny * r * 0.6);
        ctx.lineTo(bx - nx * r * 2.4, by - ny * r * 2.4);
        ctx.stroke();
        ctx.restore();
      }

      if (showDirVec) {
        ctx.strokeStyle = fillCol;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + ball.vx * s * 0.16, by + ball.vy * s * 0.16);
        ctx.stroke();
      }

      ctx.fillStyle = fillCol;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();

      /* Only draw a thin high-contrast rim when the ball has taken a brick color */
      if (hasCustomColor) {
        ctx.strokeStyle = pal.paddle;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      /* Subtle golden core pinpoint when pierce is armed */
      if (isPiercing) {
        ctx.fillStyle = '#ffd43b';
        ctx.beginPath();
        ctx.arc(bx, by, Math.max(2, r * 0.34), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  Object.assign(BZ, { drawEntities });
})();
