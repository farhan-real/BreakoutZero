/* Smart Auto-Play bot paddle controller that aims at remaining bricks and scoops coins */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  function pickTargetBrick(run) {
    let best = null;
    let bestY = -1;
    for (let i = 0; i < run.bricks.length; i++) {
      const br = run.bricks[i];
      if (!br.alive) continue;
      const cy = br.y + br.h * 0.5;
      if (cy > bestY) {
        bestY = cy;
        best = br;
      }
    }
    return best;
  }

  function computeBotTargetX(run) {
    if (!run) return 0.5;
    if (!run.launched) return 0.5;

    let dangerBall = null;
    let minEta = Infinity;

    for (let i = 0; i < run.balls.length; i++) {
      const b = run.balls[i];
      if (b.vy <= 0) continue;
      const eta = Math.max(0, (run.paddle.y - b.y) / Math.max(0.08, b.vy));
      if (eta < minEta) {
        minEta = eta;
        dangerBall = b;
      }
    }

    /* Intercept descending ball when arriving soon and aim bounce toward an intact brick */
    if (dangerBall && minEta < 0.52) {
      let predX = dangerBall.x + dangerBall.vx * minEta;
      while (predX < 0 || predX > 1) {
        if (predX < 0) predX = -predX;
        if (predX > 1) predX = 2 - predX;
      }
      const target = pickTargetBrick(run);
      if (target) {
        const tx = target.x + target.w * 0.5;
        const ty = target.y + target.h * 0.5;
        const desiredAngle = Math.atan2(tx - predX, Math.max(0.2, run.paddle.y - ty));
        const normOffset = Math.max(-0.72, Math.min(0.72, desiredAngle / 1.16));
        const sign = run.perks.concave ? -1 : 1;
        return predX - normOffset * sign * run.paddle.w * 0.45;
      }
      return predX;
    }

    /* Otherwise scoop the lowest falling coin */
    let bestCoin = null;
    let bestY = -1;
    for (let i = 0; i < run.coins.length; i++) {
      const c = run.coins[i];
      if (c.y > bestY && c.y < run.arenaH - 0.015) {
        bestY = c.y;
        bestCoin = c;
      }
    }
    if (bestCoin) return bestCoin.x;
    return dangerBall ? dangerBall.x : (run.balls[0]?.x ?? 0.5);
  }

  Object.assign(BZ, { computeBotTargetX });
})();
