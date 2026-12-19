/* Draws bricks, coins, paddle, orbiters, and balls */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    formatScore,
    getMinCombo,
    hasAliveColor,
    isBrickAbovePaddle,
    isPaddleImmaterial,
    drawBalls,
    getPaddleTopMetrics,
    paddleCurveOffset,
    traceBrickPath
  } = BZ;

  const CANVAS_MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

  function drawEntities(ctx, rect, run, atlas, pal, settings, brickLayer = null, shakeX = 0, shakeY = 0, coinSprites = null) {
    if (!run) return;
    const { x, y, s } = rect;
    const cw = ctx.canvas.width;
    const ch = ctx.canvas.height;
    const p = run.perks;
    const brickStyle = p.clairvoyant >= 2 ? 'outlined' : (settings.brickStyle || 'solid');
    const roundMode = Boolean(p.roundbricks);
    const brickPx = Math.round(run.cellW * s);

    atlas.ensure(brickPx, brickStyle, pal.isLight, roundMode);

    const comboActive = run.combo > getMinCombo(p);
    const ballColor = run.balls[0]?.color || '#ffffff';
    const pickyDanger = comboActive && Boolean(p.pickyeater) && hasAliveColor(run, ballColor);
    const zenDanger = comboActive && Boolean(p.zen);
    const auraDanger = comboActive && Boolean(p.aura);
    const vibrantDanger = comboActive && Boolean(p.vibrant);
    const dashOffset = -((run.levelTimeMs * 0.03) % 12);

    /* 1. Cached static brick layer blit + flash & danger overlays */
    const bricks = run.bricks;
    if (brickLayer) {
      brickLayer.syncAndDraw(ctx, x, y, run, atlas, brickPx, brickStyle, pal, roundMode, p);
    } else {
      for (let i = 0; i < bricks.length; i++) {
        const b = bricks[i];
        if (!b.alive) continue;
        const bx = Math.round(x + b.gx * brickPx);
        const by = Math.round(y + b.gy * brickPx);
        const dmgSteps = Math.max(0, Math.round(b.maxHp - b.hp));
        const spr = atlas.getBrick(b.color, b.isBomb, b.isSteel, brickPx, brickStyle, pal.isLight, roundMode, dmgSteps);
        ctx.drawImage(spr, bx, by, brickPx, brickPx);
      }
    }

    const dangerRow = (comboActive && brickLayer) ? brickLayer.dangerRow : -1;
    const vibrantBad = (vibrantDanger && brickLayer) ? brickLayer.vibrantBad : null;
    const anyDangerRule = pickyDanger || dangerRow >= 0 || zenDanger || auraDanger || vibrantDanger;

    const dangerList = anyDangerRule ? [] : null;
    for (let i = 0; i < bricks.length; i++) {
      const b = bricks[i];
      if (!b.alive) continue;
      if (b.hitFlash > 0.04 && b.hp > 0) {
        const bx = Math.round(x + b.gx * brickPx);
        const by = Math.round(y + b.gy * brickPx);
        ctx.fillStyle = `rgba(255,255,255,${(b.hitFlash * 0.35).toFixed(2)})`;
        traceBrickPath(ctx, bx, by, brickPx, brickStyle, roundMode);
        ctx.fill();
      }
      if (dangerList) {
        const isDanger = (pickyDanger && !b.isBomb && !b.isSteel && b.color !== ballColor)
          || (dangerRow >= 0 && b.gy === dangerRow)
          || (zenDanger && b.isBomb)
          || (auraDanger && !isBrickAbovePaddle(run, b))
          || Boolean(vibrantBad && vibrantBad[i]);
        if (isDanger) dangerList.push(b);
      }
    }

    if (dangerList && dangerList.length > 0) {
      const lw = Math.max(1.5, Math.round(brickPx * 0.06));
      ctx.strokeStyle = pal.isLight ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.75)';
      ctx.lineWidth = lw + 1.5;
      for (let i = 0; i < dangerList.length; i++) {
        const b = dangerList[i];
        traceBrickPath(ctx, Math.round(x + b.gx * brickPx), Math.round(y + b.gy * brickPx), brickPx, brickStyle, roundMode);
        ctx.stroke();
      }
      ctx.strokeStyle = '#ef3340';
      ctx.lineWidth = lw;
      ctx.setLineDash([5, 4]);
      ctx.lineDashOffset = dashOffset;
      for (let i = 0; i < dangerList.length; i++) {
        const b = dangerList[i];
        traceBrickPath(ctx, Math.round(x + b.gx * brickPx), Math.round(y + b.gy * brickPx), brickPx, brickStyle, roundMode);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    /* 2. Rotating coins (sub-pixel blits from pre-baked 128-angle 2D sprite grid) */
    const coins = run.coins;
    if (coins.length > 0) {
      const coinPx = Math.max(12, Math.round(s * 0.026));
      const halfCoin = coinPx * 0.5;
      const ascDanger = comboActive && Boolean(p.asceticism);
      const hasMeta = p.metamorphosis > 0;
      const cullMinX = -coinPx - shakeX;
      const cullMaxX = cw + coinPx - shakeX;
      const cullMinY = -coinPx - shakeY;
      const cullMaxY = ch + coinPx - shakeY;
      const isLight = pal.isLight;

      if (coinSprites) {
        coinSprites.ensure(coinPx, isLight, ascDanger);
        let lastColor = '';
        let lastGrid = null;
        let lastHollowCol = '';
        let lastHollowSpr = null;

        for (let i = 0; i < coins.length; i++) {
          const c = coins[i];
          const cx = x + c.x * s;
          const cy = y + c.y * s;
          if (cx < cullMinX || cx > cullMaxX || cy < cullMinY || cy > cullMaxY) continue;

          const dx = cx - halfCoin;
          const dy = cy - halfCoin;
          if (hasMeta && c.stainLeft <= 0) {
            if (c.color !== lastHollowCol) {
              lastHollowCol = c.color;
              lastHollowSpr = coinSprites.getHollow(c.color);
            }
            ctx.drawImage(lastHollowSpr, dx - 1, dy - 1);
            continue;
          }

          if (c.color !== lastColor) {
            lastColor = c.color;
            lastGrid = coinSprites.getGrid(c.color);
          }
          if (lastGrid.steps === 1) {
            ctx.drawImage(lastGrid.canvas, 1, 1, coinPx, coinPx, dx, dy, coinPx, coinPx);
          } else {
            const slot = coinSprites.slotForAngle(c.a);
            const sx = (slot & 15) * lastGrid.cell + 1;
            const sy = (slot >> 4) * lastGrid.cell + 1;
            ctx.drawImage(lastGrid.canvas, sx, sy, coinPx, coinPx, dx, dy, coinPx, coinPx);
          }
        }
      } else {
        const coinSprPx = atlas.ensureCoin(coinPx, isLight);
        let lastColor = '';
        let lastSpr = null;
        let didTransform = false;
        for (let i = 0; i < coins.length; i++) {
          const c = coins[i];
          const cx = x + c.x * s;
          const cy = y + c.y * s;
          if (cx < cullMinX || cx > cullMaxX || cy < cullMinY || cy > cullMaxY) continue;
          if (c.color !== lastColor) {
            lastColor = c.color;
            lastSpr = atlas.getCoinDirect(c.color, coinSprPx, isLight);
          }
          const cos = Math.cos(c.a);
          const sin = Math.sin(c.a);
          ctx.setTransform(cos, sin, -sin, cos, cx + shakeX, cy + shakeY);
          ctx.drawImage(lastSpr, -halfCoin, -halfCoin, coinPx, coinPx);
          didTransform = true;
        }
        if (didTransform) ctx.setTransform(1, 0, 0, 1, shakeX, shakeY);
      }
    }

    /* 3. Extra life bars under paddle (dimmed during multiball) */
    const pad = run.paddle;
    if (run.lives > 0) {
      const pw = pad.w * s;
      const barW = Math.round(pw * 0.9);
      const barH = Math.max(2, Math.round(s * 0.004));
      const barX = Math.round(x + pad.x * s - pw * 0.45);
      ctx.globalAlpha = run.balls.length > 1 ? 0.25 : 1;
      ctx.fillStyle = pal.paddle;
      for (let l = 0; l < run.lives; l++) {
        ctx.fillRect(barX, Math.round(y + (pad.y + pad.h * 0.5 + 0.01 + l * 0.01) * s), barW, barH);
      }
      ctx.globalAlpha = 1;
    }

    /* 4. Paddle curved to match reflection angle */
    const px = x + (pad.x - pad.w * 0.5) * s;
    const bounceOff = (pad.hitBounce || 0) * Math.max(2, s * 0.008);
    const pw = pad.w * s;
    const ph = Math.max(12, pad.h * s);
    const pm = getPaddleTopMetrics(pad, p);
    const centerTopPx = y + pm.centerY * s + bounceOff;
    const edgeTopPx = y + pm.edgeY * s + bounceOff;
    const botPx = y + pm.bot * s + bounceOff;
    const centerH = Math.max(12, botPx - centerTopPx);
    const br = Math.max(1, Math.min(4, (botPx - edgeTopPx) * 0.45));
    const passiveDim = p.passiveincome > 0 && isPaddleImmaterial(run);

    if (passiveDim) ctx.globalAlpha = 0.35;
    ctx.fillStyle = (pad.catchFlash || 0) > 0.35 ? '#ffd43b' : pal.paddle;
    ctx.beginPath();
    const segs = 28;
    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const sx = px + f * pw;
      const sy = centerTopPx + paddleCurveOffset(f * 2 - 1, pm.halfW, pm.k) * s;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.lineTo(px + pw, botPx - br);
    ctx.quadraticCurveTo(px + pw, botPx, px + pw - br, botPx);
    ctx.lineTo(px + br, botPx);
    ctx.quadraticCurveTo(px, botPx, px, botPx - br);
    ctx.closePath();
    ctx.fill();

    if (comboActive && p.hitstreak) {
      ctx.strokeStyle = '#ef3340';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 5]);
      ctx.lineDashOffset = dashOffset;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (run.combo > 1 && !passiveDim) {
      const label = `x${formatScore(run.combo, settings.shortNumbers)}`;
      const fontPx = Math.max(12, Math.min(Math.round(ph * 0.85), Math.round(centerH * 0.72)));
      const coinDotR = Math.max(3, Math.round(fontPx * 0.28));
      const approxTextW = label.length * fontPx * 0.6;
      const fitsDot = (approxTextW + coinDotR * 3.2) < pw;
      const centerX = px + pw * 0.5;
      const centerY = (centerTopPx + botPx) * 0.5 + 1;
      ctx.globalAlpha = comboActive ? 1 : 0.38;
      ctx.font = `800 ${fontPx}px ${CANVAS_MONO}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (fitsDot) {
        ctx.fillStyle = '#ffd43b';
        ctx.beginPath();
        ctx.arc(centerX - approxTextW * 0.5 - coinDotR * 0.9, centerY - 0.5, coinDotR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = (pad.catchFlash || 0) > 0.35 ? '#10141c' : pal.paddleText;
        ctx.fillText(label, centerX + coinDotR * 0.85, centerY);
      } else {
        ctx.fillStyle = (pad.catchFlash || 0) > 0.35 ? '#10141c' : pal.paddleText;
        ctx.fillText(label, centerX, centerY);
      }
    }
    ctx.globalAlpha = 1;

    /* 5. Paddle helper orbiters */
    if (p.orbitball && run.launched) {
      const orbitRx = pad.w * 0.54 + 0.02;
      const orbR = Math.max(4, s * 0.01);
      ctx.fillStyle = pal.paddle;
      ctx.beginPath();
      for (let d = 0; d < p.orbitball; d++) {
        const a = run.orbitAngle + (Math.PI * 2 * d) / p.orbitball;
        const ox = x + (pad.x + Math.cos(a) * orbitRx) * s;
        const oy = y + (pad.y - 0.02 + Math.sin(a) * 0.044) * s;
        ctx.moveTo(ox + orbR, oy);
        ctx.arc(ox, oy, orbR, 0, Math.PI * 2);
      }
      ctx.fill();
    }

    /* 6. Balls */
    drawBalls(ctx, rect, run, pal, settings);
  }

  Object.assign(BZ, { drawEntities });
})();
