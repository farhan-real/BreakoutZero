/* Clean solid ball renderer with coin-storm contrast disc, tether, and launch cues */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  function drawBalls(ctx, rect, run, pal, settings) {
    const { x, y, s } = rect;
    const p = run.perks;
    const pad = run.paddle;
    const showDirVec = run.launched && (p.steering >= 2 || p.clairvoyant >= 3);
    const forcedAngle = !run.launched && BZ.getForcedLaunchAngle ? BZ.getForcedLaunchAngle(run) : null;
    const showLaunchLine = !run.launched && (p.clairvoyant >= 1 || forcedAngle !== null);
    const padScreenX = x + pad.x * s;
    const padScreenY = y + pad.y * s;
    const coinCount = run.coins.length;
    const contrastAlpha = coinCount > 0 ? Math.min(0.76, coinCount / 22) : 0;

    for (let i = 0; i < run.balls.length; i++) {
      const ball = run.balls[i];
      let alpha = 1;
      if (p.transparency) {
        const fadeStart = 0.95 - p.transparency * 0.16;
        if (ball.y < fadeStart) alpha = Math.max(0.06, ball.y / Math.max(0.1, fadeStart));
      }
      if (p.softtouch && Math.abs(ball.x - pad.x) > ball.r + pad.w * 0.5) {
        alpha = Math.min(alpha, 0.45);
      }

      const r = Math.max(5, ball.r * s);
      const bx = x + ball.x * s;
      const by = y + ball.y * s;
      const hasCustomColor = ball.color && ball.color !== '#ffffff';
      const fillCol = hasCustomColor ? ball.color : pal.ball;

      ctx.save();

      /* Flat background-colored contrast disc so ball stays readable inside heavy coin storms */
      if (contrastAlpha > 0.02) {
        ctx.globalAlpha = contrastAlpha * alpha;
        ctx.fillStyle = pal.bg;
        ctx.beginPath();
        ctx.arc(bx, by, r + s * 0.045, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = alpha;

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

      if (showLaunchLine) {
        const spread = run.balls.length > 1 ? ((i / (run.balls.length - 1)) - 0.5) * 0.35 : 0;
        const baseA = forcedAngle !== null ? forcedAngle : 0;
        const ang = p.concave ? spread * 0.4 : Math.max(-0.95, Math.min(0.95, baseA + spread));
        const len = s * (p.clairvoyant >= 1 ? 0.36 : 0.16);
        ctx.save();
        ctx.setLineDash([6, 6]);
        ctx.strokeStyle = fillCol;
        ctx.globalAlpha = alpha * 0.65;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.sin(ang) * len, by - Math.cos(ang) * len);
        ctx.stroke();
        ctx.restore();
      } else if (showDirVec) {
        ctx.strokeStyle = fillCol;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + ball.vx * s * 0.16, by + ball.vy * s * 0.16);
        ctx.stroke();
      }

      /* Crisp solid ball body (thin contrast rim only on custom-colored balls) */
      ctx.fillStyle = fillCol;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
      if (hasCustomColor) {
        ctx.strokeStyle = pal.paddle;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  Object.assign(BZ, { drawBalls });
})();
