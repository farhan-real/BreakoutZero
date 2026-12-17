/* Fast entity rendering for bricks, coins, paddle, drones, and balls */

export function drawEntities(ctx, rect, run, atlas, pal, settings) {
  if (!run) return;
  const { x, y, w, h } = rect;
  const p = run.perks;
  const brickStyle = settings.brickStyle || 'bevel';
  const sampleW = run.cellW * w;
  const sampleH = run.cellH * h;
  atlas.ensure(sampleW, sampleH, brickStyle, pal.isLight);

  /* 1. Bricks */
  for (let i = 0; i < run.bricks.length; i++) {
    const b = run.bricks[i];
    if (!b.alive) continue;
    const bx = x + b.x * w;
    const by = y + b.y * h;
    const bw = b.w * w;
    const bh = b.h * h;
    const scale = b.spawnAnim > 0 ? 1 - b.spawnAnim * 0.35 : 1;
    const dx = bx + bw * (1 - scale) * 0.5;
    const dy = by + bh * (1 - scale) * 0.5;
    const dw = bw * scale;
    const dh = bh * scale;

    const spr = atlas.getBrick(b.color, b.isBomb, b.isSteel, bw, bh, brickStyle, pal.isLight);
    ctx.drawImage(spr, dx, dy, dw, dh);

    if (b.hitFlash > 0.02) {
      ctx.fillStyle = `rgba(255,255,255,${(b.hitFlash * 0.65).toFixed(2)})`;
      ctx.beginPath();
      ctx.roundRect(dx, dy, dw, dh, Math.max(3, Math.min(dw, dh) * 0.24));
      ctx.fill();
    }

    if ((p.clairvoyant >= 2 || b.maxHp > 1) && b.hp > 1) {
      ctx.fillStyle = b.isSteel ? '#0d1322' : '#ffffff';
      ctx.font = `700 ${Math.max(10, Math.round(Math.min(dw, dh) * 0.48))}px var(--font-mono)`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(b.hp), dx + dw * 0.5, dy + dh * 0.52);
    }
  }

  /* 2. Coins */
  const coinBasePx = Math.max(10, Math.min(w, h) * 0.024);
  for (let i = 0; i < run.coins.length; i++) {
    const c = run.coins[i];
    const spr = atlas.getCoin(c.color, coinBasePx);
    const sz = coinBasePx * (c.value > 5 ? 1.25 : 1.0);
    ctx.drawImage(spr, x + c.x * w - sz * 0.5, y + c.y * h - sz * 0.5, sz, sz);
  }

  /* 3. Extra life shield ribbons under paddle */
  if (run.lives > 0) {
    const pad = run.paddle;
    const pw = pad.w * w;
    for (let l = 0; l < run.lives; l++) {
      const ly = y + (pad.y + 0.028 + l * 0.011) * h;
      ctx.strokeStyle = 'rgba(125, 227, 173, 0.72)';
      ctx.lineWidth = Math.max(2, h * 0.004);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + pad.x * w - pw * 0.42, ly);
      ctx.lineTo(x + pad.x * w + pw * 0.42, ly);
      ctx.stroke();
    }
  }

  /* 4. Paddle */
  const pad = run.paddle;
  const px = x + (pad.x - pad.w * 0.5) * w;
  const py = y + (pad.y - pad.h * 0.5) * h;
  const pw = pad.w * w;
  const ph = Math.max(10, pad.h * h);
  const passiveDim = p.passiveincome > 0 && Math.abs(pad.vx) > 0.32;

  ctx.save();
  if (passiveDim) ctx.globalAlpha = 0.42;
  const pGrad = ctx.createLinearGradient(px, py, px + pw, py);
  pGrad.addColorStop(0, pal.paddleEdge);
  pGrad.addColorStop(0.5, pal.paddle);
  pGrad.addColorStop(1, pal.paddleEdge);
  ctx.fillStyle = pGrad;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, ph * 0.5);
  ctx.fill();

  /* Specular highlight strip */
  ctx.fillStyle = 'rgba(255,255,255,0.34)';
  ctx.beginPath();
  ctx.roundRect(px + pw * 0.08, py + ph * 0.16, pw * 0.84, ph * 0.26, ph * 0.2);
  ctx.fill();
  ctx.restore();

  /* 5. Orbital Drones */
  if (p.orbitball && run.launched) {
    const orbitRx = pad.w * 0.62 + 0.03;
    const orbitRy = 0.055;
    for (let d = 0; d < p.orbitball; d++) {
      const a = run.orbitAngle + (Math.PI * 2 * d) / p.orbitball;
      const ox = x + (pad.x + Math.cos(a) * orbitRx) * w;
      const oy = y + (pad.y - 0.03 + Math.sin(a) * orbitRy) * h;
      ctx.fillStyle = pal.paddleEdge;
      ctx.beginPath();
      ctx.arc(ox, oy, Math.max(5, w * 0.011), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /* 6. Clairvoyant launch trajectory preview */
  if (!run.launched && p.clairvoyant >= 3 && run.balls.length > 0) {
    const b0 = run.balls[0];
    ctx.save();
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = pal.paddle;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + b0.x * w, y + b0.y * h);
    ctx.lineTo(x + b0.x * w, y + Math.max(0.12, b0.y - 0.34) * h);
    ctx.stroke();
    ctx.restore();
  }

  /* 7. Balls and ribbon trails */
  for (let i = 0; i < run.balls.length; i++) {
    const ball = run.balls[i];
    let alpha = 1;
    if (p.transparency) {
      const fadeStart = 0.72 - p.transparency * 0.12;
      if (ball.y < fadeStart) {
        alpha = Math.max(0.05, ball.y / Math.max(0.1, fadeStart));
      }
    }

    ctx.save();
    ctx.globalAlpha = alpha;
    const r = Math.max(4.5, ball.r * Math.min(w, h));
    const bx = x + ball.x * w;
    const by = y + ball.y * h;
    const ballColor = ball.color === '#ffffff' ? pal.ball : ball.color;

    /* Velocity ribbon */
    if (ball.trail.length > 2 && settings.graphicsPreset !== 'performance') {
      for (let t = 1; t < ball.trail.length; t++) {
        const pt = ball.trail[t];
        const frac = t / ball.trail.length;
        ctx.fillStyle = ballColor;
        ctx.globalAlpha = alpha * frac * 0.24;
        ctx.beginPath();
        ctx.arc(x + pt.x * w, y + pt.y * h, r * (0.35 + frac * 0.55), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = alpha;
    }

    /* Soft pre-baked glow halo */
    if (atlas.glowSprite && !pal.isLight) {
      ctx.globalAlpha = alpha * 0.45;
      ctx.drawImage(atlas.glowSprite, bx - r * 2.4, by - r * 2.4, r * 4.8, r * 4.8);
      ctx.globalAlpha = alpha;
    }

    ctx.fillStyle = ballColor;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fill();

    /* Pierce aura ring */
    if (ball.pierceLeft > 0 || ball.colorPierceLeft > 0) {
      ctx.strokeStyle = '#ffd43b';
      ctx.lineWidth = Math.max(1.5, r * 0.25);
      ctx.beginPath();
      ctx.arc(bx, by, r * 1.35, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }
}
