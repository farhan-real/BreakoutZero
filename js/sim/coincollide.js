/* Rigid-body coin vs wall and coin vs brick grid collision resolver */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { findCollidingBrick, getArenaBoundsX, onPlusCoinHitBrick } = BZ;

  function findNearestBall(run, x, y) {
    let best = null;
    let bestD = Infinity;
    for (let i = 0; i < run.balls.length; i++) {
      const b = run.balls[i];
      const d = (b.x - x) * (b.x - x) + (b.y - y) * (b.y - y);
      if (d < bestD) { bestD = d; best = b; }
    }
    return best;
  }

  function resolveCoinWalls(run, c, bounceDamp) {
    const p = run.perks;
    const pad = run.paddle;
    const { left: leftBound, right: rightBound } = getArenaBoundsX ? getArenaBoundsX(run) : { left: 0, right: 1 };
    let hitWall = false;

    if (c.x - c.r < leftBound && (p.leftlava || 0) < 2) {
      hitWall = true;
      if (p.wrapwalls >= 2) {
        c.x = rightBound - c.r - 0.002;
      } else {
        c.x = leftBound + c.r;
        c.vx = Math.abs(c.vx) * bounceDamp;
      }
    } else if (c.x + c.r > rightBound && (p.rightlava || 0) < 2) {
      hitWall = true;
      if (p.wrapwalls >= 2) {
        c.x = leftBound + c.r + 0.002;
      } else {
        c.x = rightBound - c.r;
        c.vx = -Math.abs(c.vx) * bounceDamp;
      }
    }

    if (c.y - c.r < 0 && (p.skylava || 0) < 2) {
      hitWall = true;
      if (p.wraptop >= 2) {
        c.x = pad.x;
        c.y = pad.y - pad.h - c.r;
        c.vy = -Math.abs(c.vy);
      } else {
        c.y = c.r;
        c.vy = Math.abs(c.vy) * bounceDamp;
      }
    }

    return hitWall;
  }

  function resolveCoinBricks(run, c, prevX, prevY, bounceDamp) {
    if (c.y - c.r >= 1.02) return null;
    const p = run.perks;
    const hitY = findCollidingBrick(run, prevX, c.y, c.r);
    const hitX = findCollidingBrick(run, c.x, prevY, c.r);
    const hitDiag = !hitY && !hitX ? findCollidingBrick(run, c.x, c.y, c.r) : null;
    const hitBrick = hitY || hitX || hitDiag;
    if (!hitBrick) return null;

    if (p.ghostcoins) {
      const slow = Math.max(0.4, 1 - (0.35 / p.ghostcoins));
      c.vx *= slow;
      c.vy *= slow;
    } else {
      if (hitY || hitDiag) {
        c.y = prevY;
        c.vy = -c.vy * bounceDamp;
        if (Math.abs(c.vy) < 0.06) c.vy = 0;

        /* Corner roll-off torque so coins tumble off brick ledges */
        const leftFoot = findCollidingBrick(run, c.x - c.r * 1.1, c.y + c.r * 1.25, 0.002);
        const rightFoot = findCollidingBrick(run, c.x + c.r * 1.1, c.y + c.r * 1.25, 0.002);
        if (leftFoot && !rightFoot) {
          c.vx += 0.24;
          c.sa += 6;
        } else if (!leftFoot && rightFoot) {
          c.vx -= 0.24;
          c.sa -= 6;
        }
      }
      if (hitX || hitDiag) {
        c.x = prevX;
        c.vx = -c.vx * bounceDamp;
      }
      c.vx *= 0.92;
      c.sa *= 0.9;
    }

    if (c.stainLeft > 0 && !hitBrick.isBomb && !hitBrick.isSteel && hitBrick.color !== c.color) {
      hitBrick.color = c.color;
      c.stainLeft--;
    }
    if (onPlusCoinHitBrick) onPlusCoinHitBrick(run, c, hitBrick);

    if (p.stickycoins && !hitBrick.isBomb && (p.stickycoins >= 2 || hitBrick.color === c.color)) {
      c.vx = 0;
      c.vy = 0;
      c.sa = 0;
      c.stuckBrickId = hitBrick.id;
    }

    return hitBrick;
  }

  Object.assign(BZ, { findNearestBall, resolveCoinWalls, resolveCoinBricks });
})();
