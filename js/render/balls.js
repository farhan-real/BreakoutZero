/* Intuitive yellow-center ball renderer and live in-flight potential-miss trail */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  function isYellowish(hex) {
    return typeof hex === 'string' && /^#(ffd|ffe|ffdc|f5d|f4d|ecc)/i.test(hex);
  }

  function drawBalls(ctx, rect, run, pal, settings) {
    const { x, y, s } = rect;
    const p = run.perks;
    const pad = run.paddle;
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

      const r = Math.max(5, ball.r * s);
      const bx = x + ball.x * s;
      const by = y + ball.y * s;
      const hasCustomColor = ball.color && ball.color !== '#ffffff';
      const fillCol = hasCustomColor ? ball.color : pal.ball;

      ctx.save();
      ctx.globalAlpha = alpha;

      /* Live red (or cyan if Forgiving) trail while ball falls after top hit with no brick hit */
      if (ball.missTrail && ball.missTrail.length >= 2 && settings.missedTrail !== false) {
        const tr = ball.missTrail;
        ctx.save();
        ctx.lineCap = 'round';
        for (let t = 1; t < tr.length; t++) {
          const frac = t / tr.length;
          ctx.globalAlpha = alpha * frac * 0.78;
          ctx.strokeStyle = tr[t].color || '#ef3340';
          ctx.lineWidth = Math.max(2, r * (0.28 + frac * 0.72));
          ctx.beginPath();
          ctx.moveTo(x + tr[t - 1].x * s, y + tr[t - 1].y * s);
          ctx.lineTo(x + tr[t].x * s, y + tr[t].y * s);
          ctx.stroke();
        }
        ctx.restore();
      }

      /* Curved tether when Telekinesis or Yo-yo actively pulls the ball */
      if (run.launched && ((p.telekinesis && ball.vy < 0) || (p.yoyo && ball.vy > 0))) {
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

      /* Directional speed streak when pierce is armed */
      const isPiercing = run.launched && (ball.pierceLeft > 0 || ball.colorPierceLeft > 0);
      if (isPiercing) {
        const sp = Math.hypot(ball.vx, ball.vy) || 1;
        ctx.save();
        ctx.globalAlpha = alpha * 0.55;
        ctx.strokeStyle = fillCol;
        ctx.lineWidth = Math.max(2, r * 0.55);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx - (ball.vx / sp) * r * 0.6, by - (ball.vy / sp) * r * 0.6);
        ctx.lineTo(bx - (ball.vx / sp) * r * 2.3, by - (ball.vy / sp) * r * 2.3);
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

      /* Crisp ball body + yellow center core (thin contrast rim only on colored balls) */
      ctx.fillStyle = fillCol;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
      if (hasCustomColor) {
        ctx.strokeStyle = pal.paddle;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      const coreR = Math.max(2.2, r * 0.4);
      if (isYellowish(fillCol)) {
        ctx.fillStyle = '#141720';
        ctx.beginPath();
        ctx.arc(bx, by, coreR + 1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd43b';
      ctx.beginPath();
      ctx.arc(bx, by, coreR, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  Object.assign(BZ, { drawBalls });
})();
