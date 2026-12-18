/* Clean solid ball renderer with tether and direction cues */

(() => {
  const BZ = (window.BZ = window.BZ || {});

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

      if (showDirVec) {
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
