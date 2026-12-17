/* Smart Auto-Play bot paddle controller */

export function computeBotTargetX(run) {
  if (!run) return 0.5;
  if (!run.launched) return 0.5;

  let dangerBall = null;
  let highestUrgency = -Infinity;

  for (let i = 0; i < run.balls.length; i++) {
    const b = run.balls[i];
    const urgency = b.vy > 0 ? b.y * 2.2 : b.y * 0.4;
    if (urgency > highestUrgency) {
      highestUrgency = urgency;
      dangerBall = b;
    }
  }

  if (dangerBall && dangerBall.vy > 0 && dangerBall.y > run.arenaH * 0.45) {
    const timeToPad = Math.max(0, (run.paddle.y - dangerBall.y) / Math.max(0.05, dangerBall.vy));
    let predX = dangerBall.x + dangerBall.vx * timeToPad;
    while (predX < 0 || predX > 1) {
      if (predX < 0) predX = -predX;
      if (predX > 1) predX = 2 - predX;
    }
    const aimBias = Math.sin(run.levelTimeMs * 0.002) * run.paddle.w * 0.22;
    return predX + aimBias;
  }

  /* Otherwise scoop the lowest falling coin */
  let bestCoin = null;
  let bestY = -1;
  for (let i = 0; i < run.coins.length; i++) {
    const c = run.coins[i];
    if (c.y > bestY && c.y < run.arenaH - 0.02) {
      bestY = c.y;
      bestCoin = c;
    }
  }
  if (bestCoin) return bestCoin.x;
  return dangerBall ? dangerBall.x : 0.5;
}
