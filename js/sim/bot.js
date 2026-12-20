/* Perk-aware Auto-Play bot paddle controller */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  function pickTargetBrick(run) {
    let best = null;
    let bestY = -1;
    for (let i = 0; i < run.bricks.length; i++) {
      const br = run.bricks[i];
      if (!br.alive || br.isBomb) continue;
      const cy = br.y + br.h * 0.5;
      if (cy > bestY) {
        bestY = cy;
        best = br;
      }
    }
    return best;
  }

  function computeBotTargetX(run) {
    if (!run || !run.launched) return 0.5;
    const p = run.perks || {};
    const dodgeCoins = Boolean(p.coinallergy || p.wishingwell || p.floaters);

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

    /* Intercept descending ball and choose bounce angle aware of active perks */
    if (dangerBall && (minEta < 0.56 || p.bullettime || p.spotlight)) {
      let predX = dangerBall.x + dangerBall.vx * minEta;
      while (predX < 0 || predX > 1) {
        if (predX < 0) predX = -predX;
        if (predX > 1) predX = 2 - predX;
      }
      const sign = p.concavepaddle ? -1 : 1;
      let offset = 0;
      if (p.noleftwall || p.rightflank || p.rightedge) {
        offset = -0.78;
      } else if (p.norightwall || p.leftflank || p.leftedge) {
        offset = 0.78;
      } else if (p.bankshot) {
        offset = ((Math.floor(run.stats.paddleBounces || 0) % 2) === 0 ? 0.8 : -0.8);
      } else {
        const target = pickTargetBrick(run);
        if (target) {
          const tx = target.x + target.w * 0.5;
          const ty = target.y + target.h * 0.5;
          const desiredAngle = Math.atan2(tx - predX, Math.max(0.2, run.paddle.y - ty));
          offset = Math.max(-0.92, Math.min(0.92, Math.tan(Math.max(-0.78, Math.min(0.78, desiredAngle)))));
        }
      }
      let aimX = predX - offset * sign * run.paddle.w * 0.45;
      if (p.bullettime) {
        aimX += Math.sin((run.levelTimeMs || 0) * 0.012) * 0.05;
      }
      return Math.max(0.06, Math.min(0.94, aimX));
    }

    /* Collect lowest coin, or steer away from coins under Asceticism / Fountain Toss / Buoy */
    let bestCoin = null;
    let bestY = -1;
    for (let i = 0; i < run.coins.length; i++) {
      const c = run.coins[i];
      if (c.y > bestY && c.y < run.arenaH - 0.015) {
        bestY = c.y;
        bestCoin = c;
      }
    }
    if (bestCoin) {
      if (dodgeCoins) {
        return bestCoin.x < 0.5 ? 0.85 : 0.15;
      }
      return bestCoin.x;
    }

    const idleX = dangerBall ? dangerBall.x : (run.balls[0]?.x ?? 0.5);
    return p.bullettime ? Math.max(0.1, Math.min(0.9, idleX + Math.sin(performance.now() * 0.008) * 0.08)) : idleX;
  }

  Object.assign(BZ, { computeBotTargetX });
})();
