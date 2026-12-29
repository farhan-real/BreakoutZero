/* Draws bricks, coins, paddle, orbiters, and balls */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    getMinCombo,
    hasAliveColor,
    isBrickAbovePaddle,
    drawBalls,
    drawPaddleAndHelpers,
    traceBrickPath
  } = BZ;

  function drawEntities(ctx, rect, run, atlas, pal, settings, brickLayer = null, shakeX = 0, shakeY = 0, coinSprites = null) {
    if (!run) return;
    const { x, y, s } = rect;
    const cw = ctx.canvas.width;
    const ch = ctx.canvas.height;
    const p = run.perks;
    const brickStyle = p.foresight >= 2 ? 'outlined' : (settings.brickStyle || 'solid');
    const roundMode = Boolean(p.roundbricks);
    const brickPx = Math.round(run.cellW * s);

    atlas.ensure(brickPx, brickStyle, pal.isLight, roundMode);

    const comboActive = run.combo > getMinCombo(p);
    const ballColor = run.balls[0]?.color || '#ffffff';
    const pickyDanger = comboActive && Boolean(p.colormatch) && hasAliveColor(run, ballColor);
    const zenDanger = comboActive && Boolean(p.pacifist);
    const auraDanger = comboActive && Boolean(p.spotlight);
    const vibrantDanger = comboActive && Boolean(p.contrast);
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
      const ascDanger = comboActive && Boolean(p.coinallergy);
      const hasMeta = p.paintcoins > 0;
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

    /* 3. Extra life bars, paddle, and helper orbiters */
    drawPaddleAndHelpers(ctx, rect, run, pal, settings, comboActive, dashOffset);

    /* 4. Balls */
    drawBalls(ctx, rect, run, pal, settings);
  }

  Object.assign(BZ, { drawEntities });
})();
