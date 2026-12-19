/* Rigid-body coin vs wall and coin vs brick grid collision resolver */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { findCollidingBrickFast, getArenaBoundsX, onPlusCoinHitBrick } = BZ;

  function findNearestBall(run, x, y) {
    const balls = run.balls;
    let best = null;
    let bestD = Infinity;
    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      const dx = b.x - x;
      const dy = b.y - y;
      const d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; best = b; }
    }
    return best;
  }

  function hitsBrick(br, x, y, r, cell, roundMode) {
    if (roundMode) {
      const half = cell * 0.5;
      const dx = x - (br.x + half);
      const dy = y - (br.y + half);
      const rad = cell * 0.42 + r;
      return dx * dx + dy * dy <= rad * rad;
    }
    const bx = br.x;
    const by = br.y;
    const clX = x < bx ? bx : x > bx + cell ? bx + cell : x;
    const clY = y < by ? by : y > by + cell ? by + cell : y;
    const dx = x - clX;
    const dy = y - clY;
    return dx * dx + dy * dy <= r * r;
  }

  function hasFootBrick(grid, n, cell, roundMode, x, y) {
    if (x < 0 || x >= 1 || y < 0 || y >= 1) return false;
    const br = grid[((y * n) | 0) * n + ((x * n) | 0)];
    return Boolean(br && br.alive && hitsBrick(br, x, y, 0.002, cell, roundMode));
  }

  function resolveCoinWalls(run, c, bounceDamp, leftBound, rightBound, wrapWalls, wrapTop, leftOpen, rightOpen, topOpen) {
    const r = c.r;
    let hitWall = false;

    if (c.x - r < leftBound && leftOpen) {
      hitWall = true;
      if (wrapWalls) {
        c.x = rightBound - r - 0.002;
      } else {
        c.x = leftBound + r;
        c.vx = Math.abs(c.vx) * bounceDamp;
      }
    } else if (c.x + r > rightBound && rightOpen) {
      hitWall = true;
      if (wrapWalls) {
        c.x = leftBound + r + 0.002;
      } else {
        c.x = rightBound - r;
        c.vx = -Math.abs(c.vx) * bounceDamp;
      }
    }

    if (c.y - r < 0 && topOpen) {
      hitWall = true;
      if (wrapTop) {
        const pad = run.paddle;
        c.x = pad.x;
        c.y = pad.y - pad.h - r;
        c.vy = -Math.abs(c.vy);
      } else {
        c.y = r;
        c.vy = Math.abs(c.vy) * bounceDamp;
      }
    }

    return hitWall;
  }

  function resolveCoinBricks(run, c, prevX, prevY, bounceDamp, grid, n, cell, roundMode, ghostSlow, stickyLvl, hasCoinHitBrick) {
    const r = c.r;
    if (c.y - r >= 1.0 && prevY - r >= 1.0) return null;

    const minXCoord = (prevX < c.x ? prevX : c.x) - r;
    const maxXCoord = (prevX > c.x ? prevX : c.x) + r;
    const minYCoord = (prevY < c.y ? prevY : c.y) - r;
    const maxYCoord = (prevY > c.y ? prevY : c.y) + r;

    let minX = (minXCoord * n) | 0;
    let maxX = (maxXCoord * n) | 0;
    let minY = (minYCoord * n) | 0;
    let maxY = (maxYCoord * n) | 0;
    if (minXCoord < 0) minX = 0;
    if (maxX >= n) maxX = n - 1;
    if (minYCoord < 0) minY = 0;
    if (maxY >= n) maxY = n - 1;

    let hitY = null;
    let hitX = null;
    let hitDiag = null;
    if (minX === maxX && minY === maxY) {
      const br = grid[minY * n + minX];
      if (!br || !br.alive) return null;
      if (hitsBrick(br, prevX, c.y, r, cell, roundMode)) hitY = br;
      if (hitsBrick(br, c.x, prevY, r, cell, roundMode)) hitX = br;
      if (!hitY && !hitX && hitsBrick(br, c.x, c.y, r, cell, roundMode)) hitDiag = br;
    } else {
      let anyAlive = false;
      for (let gy = minY; gy <= maxY && !anyAlive; gy++) {
        const rowOff = gy * n;
        for (let gx = minX; gx <= maxX; gx++) {
          const br = grid[rowOff + gx];
          if (br && br.alive) { anyAlive = true; break; }
        }
      }
      if (!anyAlive) return null;
      hitY = findCollidingBrickFast(grid, n, cell, n, roundMode, prevX, c.y, r);
      hitX = findCollidingBrickFast(grid, n, cell, n, roundMode, c.x, prevY, r);
      hitDiag = !hitY && !hitX ? findCollidingBrickFast(grid, n, cell, n, roundMode, c.x, c.y, r) : null;
    }

    const hitBrick = hitY || hitX || hitDiag;
    if (!hitBrick) return null;

    if (ghostSlow > 0) {
      c.vx *= ghostSlow;
      c.vy *= ghostSlow;
    } else {
      if (hitY || hitDiag) {
        c.y = prevY;
        c.vy = -c.vy * bounceDamp;
        if (Math.abs(c.vy) < 0.06) c.vy = 0;

        /* Corner roll-off torque so coins tumble off brick ledges */
        const footY = c.y + r * 1.25;
        const leftFoot = hasFootBrick(grid, n, cell, roundMode, c.x - r * 1.1, footY);
        const rightFoot = hasFootBrick(grid, n, cell, roundMode, c.x + r * 1.1, footY);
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
    if (hasCoinHitBrick && onPlusCoinHitBrick) onPlusCoinHitBrick(run, c, hitBrick);

    if (stickyLvl && !hitBrick.isBomb && (stickyLvl >= 2 || hitBrick.color === c.color)) {
      c.vx = 0;
      c.vy = 0;
      c.sa = 0;
      c.stuckBrickId = hitBrick.id;
    }

    return hitBrick;
  }

  /* Backward-compatible wrapper when called with legacy signature */
  function resolveCoinWallsLegacy(run, c, bounceDamp) {
    const p = run.perks;
    const { left, right } = getArenaBoundsX ? getArenaBoundsX(run) : { left: 0, right: 1 };
    return resolveCoinWalls(
      run, c, bounceDamp, left, right,
      p.wrapwalls >= 2, p.wraptop >= 2,
      (p.leftlava || 0) < 2, (p.rightlava || 0) < 2, (p.skylava || 0) < 2
    );
  }

  Object.assign(BZ, { findNearestBall, resolveCoinWalls, resolveCoinBricks, resolveCoinWallsLegacy });
})();
