/* Draws bricks, coins, paddle, orbiters, and balls */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    formatScore,
    getMinCombo,
    countDistinctColors,
    hasAliveColor,
    getDangerLowRow,
    isBrickAbovePaddle,
    evalVibrantNeighbors,
    isPaddleImmaterial,
    drawBalls,
    traceRoundedRect
  } = BZ;

  const CANVAS_MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

  function traceBrickPath(ctx, bx, by, px, style, roundMode) {
    const pad = Math.max(1, Math.round(px * 0.045));
    const size = px - pad * 2;
    const rad = style === 'rounded' ? Math.round(size * 0.24) : Math.max(2, Math.round(size * 0.1));
    ctx.beginPath();
    if (roundMode) ctx.arc(bx + px * 0.5, by + px * 0.5, size * 0.46, 0, Math.PI * 2);
    else traceRoundedRect(ctx, bx + pad, by + pad, size, size, rad);
  }

  function drawEntities(ctx, rect, run, atlas, pal, settings) {
    if (!run) return;
    const { x, y, s } = rect;
    const p = run.perks;
    const brickStyle = p.clairvoyant >= 2 ? 'outlined' : (settings.brickStyle || 'solid');
    const roundMode = Boolean(p.roundbricks);
    const brickPx = Math.round(run.cellW * s);

    atlas.ensure(brickPx, brickStyle, pal.isLight, roundMode);

    const comboActive = run.combo > getMinCombo(p);
    const ballColor = run.balls[0]?.color || '#ffffff';
    const pickyDanger = comboActive && Boolean(p.pickyeater) && hasAliveColor(run, ballColor);
    const dangerRow = comboActive ? getDangerLowRow(run) : -1;
    const zenDanger = comboActive && Boolean(p.zen);
    const auraDanger = comboActive && Boolean(p.aura);
    const vibrantDanger = comboActive && Boolean(p.vibrant);
    const distinctColors = vibrantDanger ? countDistinctColors(run) : 0;
    const dashOffset = (run.levelTimeMs * 0.03) % 12;

    /* 1. Full-size square grid bricks */
    for (let i = 0; i < run.bricks.length; i++) {
      const b = run.bricks[i];
      if (!b.alive) continue;
      const bx = Math.round(x + b.gx * brickPx);
      const by = Math.round(y + b.gy * brickPx);
      const dmgSteps = Math.max(0, Math.round(b.maxHp - b.hp));

      const spr = atlas.getBrick(b.color, b.isBomb, b.isSteel, brickPx, brickStyle, pal.isLight, roundMode, dmgSteps);
      ctx.drawImage(spr, bx, by, brickPx, brickPx);

      /* Soft shape-matched highlight only when a multi-HP brick is chipped */
      if (b.hitFlash > 0.04 && b.hp > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(255,255,255,${(b.hitFlash * 0.35).toFixed(2)})`;
        traceBrickPath(ctx, bx, by, brickPx, brickStyle, roundMode);
        ctx.fill();
        ctx.restore();
      }

      /* Animated dashed red border on bricks that reset combo */
      const isDanger = (pickyDanger && !b.isBomb && !b.isSteel && b.color !== ballColor)
        || (dangerRow >= 0 && b.gy === dangerRow)
        || (zenDanger && b.isBomb)
        || (auraDanger && !isBrickAbovePaddle(run, b))
        || (vibrantDanger && !b.isBomb && !b.isSteel && evalVibrantNeighbors(run, b, distinctColors) < 0);
      if (isDanger) {
        ctx.save();
        const lw = Math.max(1.5, Math.round(brickPx * 0.06));
        ctx.strokeStyle = pal.isLight ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.75)';
        ctx.lineWidth = lw + 1.5;
        traceBrickPath(ctx, bx, by, brickPx, brickStyle, roundMode);
        ctx.stroke();
        ctx.strokeStyle = '#ef3340';
        ctx.lineWidth = lw;
        ctx.setLineDash([5, 4]);
        ctx.lineDashOffset = -dashOffset;
        traceBrickPath(ctx, bx, by, brickPx, brickStyle, roundMode);
        ctx.stroke();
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

    /* 2. Rotating coins (hollow when Metamorphosis spent; red rim when Asceticism active) */
    const coinPx = Math.max(12, Math.round(s * 0.026));
    const halfCoin = coinPx * 0.5;
    const ascDanger = comboActive && Boolean(p.asceticism);
    for (let i = 0; i < run.coins.length; i++) {
      const c = run.coins[i];
      const cx = x + c.x * s;
      const cy = y + c.y * s;
      const spentMeta = p.metamorphosis > 0 && c.stainLeft <= 0;
      if (spentMeta) {
        ctx.save();
        ctx.strokeStyle = ascDanger ? '#ef3340' : c.color;
        ctx.lineWidth = Math.max(1.8, coinPx * 0.14);
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(3, halfCoin - 1.5), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else {
        const spr = atlas.getCoin(c.color, coinPx, pal.isLight);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(c.a);
        ctx.drawImage(spr, -halfCoin, -halfCoin, coinPx, coinPx);
        ctx.restore();
        if (ascDanger) {
          ctx.save();
          ctx.strokeStyle = '#ef3340';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.arc(cx, cy, halfCoin, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    /* 3. Extra life bars under paddle (dimmed during multiball since only last ball saves) */
    const pad = run.paddle;
    if (run.lives > 0) {
      const pw = pad.w * s;
      ctx.save();
      ctx.globalAlpha = run.balls.length > 1 ? 0.25 : 1;
      ctx.fillStyle = pal.paddle;
      for (let l = 0; l < run.lives; l++) {
        const ly = Math.round(y + (pad.y + pad.h * 0.5 + 0.01 + l * 0.01) * s);
        ctx.fillRect(Math.round(x + pad.x * s - pw * 0.45), ly, Math.round(pw * 0.9), Math.max(2, Math.round(s * 0.004)));
      }
      ctx.restore();
    }

    /* 4. Paddle */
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
      traceRoundedRect(ctx, px, py, pw, ph, ph * 0.48);
    }
    ctx.fill();

    if (comboActive && p.hitstreak) {
      ctx.strokeStyle = '#ef3340';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 5]);
      ctx.lineDashOffset = -dashOffset;
      ctx.stroke();
    }

    if (run.combo > 1 && !passiveDim) {
      const label = `x${formatScore(run.combo, settings.shortNumbers)}`;
      const fontPx = Math.max(13, Math.round(ph * 0.78));
      const coinDotR = Math.max(3, Math.round(ph * 0.24));
      const approxTextW = label.length * fontPx * 0.6;
      const fitsDot = (approxTextW + coinDotR * 3.2) < pw;
      const centerX = px + pw * 0.5;
      const centerY = py + ph * 0.53;
      ctx.globalAlpha = comboActive ? 1 : 0.38;
      ctx.font = `800 ${fontPx}px ${CANVAS_MONO}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (fitsDot) {
        ctx.fillStyle = '#ffd43b';
        ctx.beginPath();
        ctx.arc(centerX - approxTextW * 0.5 - coinDotR * 0.9, py + ph * 0.5, coinDotR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = (pad.catchFlash || 0) > 0.35 ? '#10141c' : pal.paddleText;
        ctx.fillText(label, centerX + coinDotR * 0.85, centerY);
      } else {
        ctx.fillStyle = (pad.catchFlash || 0) > 0.35 ? '#10141c' : pal.paddleText;
        ctx.fillText(label, centerX, centerY);
      }
    }
    ctx.restore();

    /* 5. Paddle helper orbiters */
    if (p.orbitball && run.launched) {
      const orbitRx = pad.w * 0.54 + 0.02;
      for (let d = 0; d < p.orbitball; d++) {
        const a = run.orbitAngle + (Math.PI * 2 * d) / p.orbitball;
        ctx.fillStyle = pal.paddle;
        ctx.beginPath();
        ctx.arc(x + (pad.x + Math.cos(a) * orbitRx) * s, y + (pad.y - 0.02 + Math.sin(a) * 0.044) * s, Math.max(4, s * 0.01), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    /* 6. Balls */
    drawBalls(ctx, rect, run, pal, settings);
  }

  Object.assign(BZ, { drawEntities });
})();
