/* Draws balls, contrast disc, tether line, and launch aim */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  function drawBalls(ctx, rect, run, pal) {
    const { x, y, s } = rect;
    const p = run.perks;
    const pad = run.paddle;
    const showDirVec = run.launched && (p.steering >= 2 || p.foresight >= 3);
    const forcedAngle = !run.launched && BZ.getForcedLaunchAngle ? BZ.getForcedLaunchAngle(run) : null;
    const showLaunchLine = !run.launched && (p.foresight >= 1 || forcedAngle !== null);
    const padScreenX = x + pad.x * s;
    const padScreenY = y + pad.y * s;
    const coinCount = run.coins.length;
    const contrastAlpha = coinCount > 0 ? Math.min(0.76, coinCount / 22) : 0;
    const contrastPad = s * 0.045;
    const drawTether = run.launched && (p.updraftguide || p.returnpull);
    const fadeStart = p.phantomball ? (0.95 - p.phantomball * 0.16) : 0;
    const balls = run.balls;

    for (let i = 0; i < balls.length; i++) {
      const ball = balls[i];
      let alpha = 1;
      if (p.phantomball && ball.y < fadeStart) {
        alpha = Math.max(0.06, ball.y / Math.max(0.1, fadeStart));
      }
      if (p.gentlebounce && Math.abs(ball.x - pad.x) > ball.r + pad.w * 0.5) {
        alpha = Math.min(alpha, 0.45);
      }

      const r = Math.max(5, ball.r * s);
      const bx = x + ball.x * s;
      const by = y + ball.y * s;
      const hasCustomColor = Boolean(ball.color && ball.color !== '#ffffff');
      const fillCol = hasCustomColor ? ball.color : pal.ball;

      if (contrastAlpha > 0.02) {
        ctx.globalAlpha = contrastAlpha * alpha;
        ctx.fillStyle = pal.bg;
        ctx.beginPath();
        ctx.arc(bx, by, r + contrastPad, 0, Math.PI * 2);
        ctx.fill();
      }

      if (drawTether && ((p.updraftguide && ball.vy < 0) || (p.returnpull && ball.vy > 0))) {
        ctx.globalAlpha = alpha * 0.4;
        ctx.strokeStyle = pal.paddle;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.moveTo(padScreenX, padScreenY);
        ctx.bezierCurveTo(padScreenX, padScreenY, padScreenX, by, bx, by);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (showLaunchLine) {
        const spread = balls.length > 1 ? ((i / (balls.length - 1)) - 0.5) * 0.35 : 0;
        const baseA = forcedAngle !== null ? forcedAngle : 0;
        const ang = p.concavepaddle ? spread * 0.4 : Math.max(-0.95, Math.min(0.95, baseA + spread));
        const len = s * (p.foresight >= 1 ? 0.36 : 0.16);
        ctx.setLineDash([6, 6]);
        ctx.strokeStyle = fillCol;
        ctx.globalAlpha = alpha * 0.65;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.sin(ang) * len, by - Math.cos(ang) * len);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (showDirVec) {
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = fillCol;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + ball.vx * s * 0.16, by + ball.vy * s * 0.16);
        ctx.stroke();
      }

      ctx.globalAlpha = alpha;
      ctx.fillStyle = fillCol;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
      if (hasCustomColor) {
        ctx.strokeStyle = pal.paddle;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  Object.assign(BZ, { drawBalls });
})();
