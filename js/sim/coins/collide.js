/* Circle-vs-wall and circle-vs-brick coin collision solver with normal separation */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { getArenaBoundsX, onPlusCoinHitBrick } = BZ;

  const SEP_EPS = 0.0001;
  const MAX_SPIN = 18;
  const CARDINALS = [[-1, 0], [1, 0], [0, -1], [0, 1]];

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

  function isAliveAt(grid, n, gx, gy) {
    if (gx < 0 || gx >= n || gy < 0 || gy >= n) return false;
    const br = grid[gy * n + gx];
    return Boolean(br && br.alive);
  }

  function axisExitDist(grid, n, gx, gy, dx, dy, x, y, r, cell, leftBound, rightBound, allowTopExit) {
    if (dy < 0 && !allowTopExit) return Infinity;
    for (let step = 1; step <= n; step++) {
      const tx = gx + dx * step;
      const ty = gy + dy * step;
      if (isAliveAt(grid, n, tx, ty)) continue;
      if (dx < 0) {
        const edge = tx < 0 ? 0 : (tx + 1) * cell;
        return edge - r >= leftBound ? x - edge : Infinity;
      }
      if (dx > 0) {
        const edge = tx >= n ? 1 : tx * cell;
        return edge + r <= rightBound ? edge - x : Infinity;
      }
      if (dy < 0) return y - (ty < 0 ? 0 : (ty + 1) * cell);
      return (ty >= n ? 1 : ty * cell) - y;
    }
    return Infinity;
  }

  function findOpenExit(grid, n, br, x, y, r, cell, leftBound, rightBound, allowTopExit) {
    let bestDist = Infinity;
    let nx = 0;
    let ny = 1;
    let pen = br.y + cell - y + r;
    for (let i = 0; i < 4; i++) {
      const dx = CARDINALS[i][0];
      const dy = CARDINALS[i][1];
      const dist = axisExitDist(grid, n, br.gx, br.gy, dx, dy, x, y, r, cell, leftBound, rightBound, allowTopExit);
      if (dist < bestDist) {
        bestDist = dist;
        nx = dx;
        ny = dy;
        pen = dist + r;
      }
    }
    return { nx, ny, pen };
  }

  function brickContact(grid, n, br, x, y, r, cell, roundMode, leftBound, rightBound, allowTopExit) {
    if (roundMode) {
      const half = cell * 0.5;
      const dx = x - (br.x + half);
      const dy = y - (br.y + half);
      const rad = cell * 0.42 + r;
      const d2 = dx * dx + dy * dy;
      if (d2 >= rad * rad) return null;
      if (d2 > 1e-10) {
        const d = Math.sqrt(d2);
        return { br, nx: dx / d, ny: dy / d, pen: rad - d };
      }
      return { br, nx: 0, ny: 1, pen: rad };
    }

    const bx = br.x;
    const by = br.y;
    const clX = x < bx ? bx : x > bx + cell ? bx + cell : x;
    const clY = y < by ? by : y > by + cell ? by + cell : y;
    const dx = x - clX;
    const dy = y - clY;
    const d2 = dx * dx + dy * dy;
    if (d2 >= r * r) return null;

    if (d2 <= 1e-10) {
      const exit = findOpenExit(grid, n, br, x, y, r, cell, leftBound, rightBound, allowTopExit);
      return { br, nx: exit.nx, ny: exit.ny, pen: exit.pen };
    }

    const d = Math.sqrt(d2);
    const nx = dx / d;
    const ny = dy / d;
    const gx = br.gx;
    const gy = br.gy;
    /* Ignore internal seams shared with an alive neighbor brick */
    if ((nx > 0.7 && isAliveAt(grid, n, gx + 1, gy)) ||
        (nx < -0.7 && isAliveAt(grid, n, gx - 1, gy)) ||
        (ny > 0.7 && isAliveAt(grid, n, gx, gy + 1)) ||
        (ny < -0.7 && isAliveAt(grid, n, gx, gy - 1))) {
      return null;
    }
    return { br, nx, ny, pen: r - d };
  }

  function resolveCoinWalls(run, c, bounceDamp, leftBound, rightBound, wrapWalls, wrapTop, leftOpen, rightOpen, topOpen) {
    const r = c.r;
    let hitWall = false;

    if (c.x - r < leftBound && leftOpen) {
      hitWall = true;
      if (wrapWalls) c.x = rightBound - r - 0.002;
      else {
        c.x = leftBound + r;
        if (c.vx < 0) c.vx = -c.vx * bounceDamp;
      }
    } else if (c.x + r > rightBound && rightOpen) {
      hitWall = true;
      if (wrapWalls) c.x = leftBound + r + 0.002;
      else {
        c.x = rightBound - r;
        if (c.vx > 0) c.vx = -c.vx * bounceDamp;
      }
    }

    if (c.y - r < 0 && topOpen) {
      if (wrapTop) {
        hitWall = true;
        const pad = run.paddle;
        c.x = pad.x;
        c.y = pad.y - pad.h - r;
        c.vy = -Math.abs(c.vy);
      } else if (c.y >= 0) {
        hitWall = true;
        c.y = r;
        if (c.vy < 0) c.vy = -c.vy * bounceDamp;
      } else if (c.vy < 0) {
        hitWall = true;
        c.vy = -c.vy * bounceDamp;
      }
    }
    return hitWall;
  }

  function findDeepestContact(grid, n, x, y, r, cell, roundMode, leftBound, rightBound, allowTopExit) {
    let minX = Math.floor((x - r) * n);
    let maxX = Math.floor((x + r) * n);
    let minY = Math.floor((y - r) * n);
    let maxY = Math.floor((y + r) * n);
    if (maxX < 0 || minX >= n || maxY < 0 || minY >= n) return null;
    if (minX < 0) minX = 0;
    if (maxX >= n) maxX = n - 1;
    if (minY < 0) minY = 0;
    if (maxY >= n) maxY = n - 1;

    if (minX === maxX && minY === maxY) {
      const br = grid[minY * n + minX];
      return br && br.alive ? brickContact(grid, n, br, x, y, r, cell, roundMode, leftBound, rightBound, allowTopExit) : null;
    }

    let best = null;
    for (let gy = minY; gy <= maxY; gy++) {
      const rowOff = gy * n;
      for (let gx = minX; gx <= maxX; gx++) {
        const br = grid[rowOff + gx];
        if (!br || !br.alive) continue;
        const contact = brickContact(grid, n, br, x, y, r, cell, roundMode, leftBound, rightBound, allowTopExit);
        if (contact && (!best || contact.pen > best.pen)) best = contact;
      }
    }
    return best;
  }

  function applyBrickEffects(run, c, hitBrick, stickyLvl, hasCoinHitBrick) {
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
      return true;
    }
    return false;
  }

  function resolveCoinBricks(run, c, dt, bounceDamp, spaceCoins, grid, n, cell, roundMode, ghostDrag, stickyLvl, hasCoinHitBrick, leftBound, rightBound, wallClamp, allowTopExit) {
    const r = c.r;
    if (c.y - r >= 1.0) return null;

    let firstHit = null;
    const maxIters = ghostDrag < 1 ? 1 : 3;
    for (let iter = 0; iter < maxIters; iter++) {
      const contact = findDeepestContact(grid, n, c.x, c.y, r, cell, roundMode, leftBound, rightBound, allowTopExit);
      if (!contact) break;

      const hitBrick = contact.br;
      if (!firstHit) firstHit = hitBrick;
      if (ghostDrag < 1) {
        c.vx *= ghostDrag;
        c.vy *= ghostDrag;
        applyBrickEffects(run, c, hitBrick, stickyLvl, hasCoinHitBrick);
        break;
      }

      let nx = contact.nx;
      let ny = contact.ny;
      c.x += nx * (contact.pen + SEP_EPS);
      c.y += ny * (contact.pen + SEP_EPS);
      if (wallClamp) {
        if (c.x - r < leftBound) { c.x = leftBound + r; if (nx < 0) nx = 0; }
        else if (c.x + r > rightBound) { c.x = rightBound - r; if (nx > 0) nx = 0; }
      }

      const vn = c.vx * nx + c.vy * ny;
      if (vn < 0) {
        const resting = vn > -0.14 && ny < -0.5;
        const restit = resting ? 0 : bounceDamp;
        c.vx -= (1 + restit) * vn * nx;
        c.vy -= (1 + restit) * vn * ny;

        const tx = -ny;
        const ty = nx;
        const vt = c.vx * tx + c.vy * ty;
        const tanKeep = resting ? (spaceCoins ? 1 : Math.exp(-0.9 * dt)) : (spaceCoins ? 0.99 : 0.92);
        const dv = vt * (tanKeep - 1);
        c.vx += dv * tx;
        c.vy += dv * ty;
        const spin = resting ? c.vx / Math.max(0.015, r * 1.4) : c.sa * 0.55 + (vt / r) * 0.22;
        c.sa = spin > MAX_SPIN ? MAX_SPIN : spin < -MAX_SPIN ? -MAX_SPIN : spin;
      }

      /* Gentle dt-scaled ledge tilt only when resting on top of a brick next to an open edge */
      if (!spaceCoins && ny < -0.55 && Math.abs(c.vx) < 0.16 && c.y < hitBrick.y) {
        const leftSolid = isAliveAt(grid, n, hitBrick.gx - 1, hitBrick.gy);
        const rightSolid = isAliveAt(grid, n, hitBrick.gx + 1, hitBrick.gy);
        if (leftSolid && !rightSolid) c.vx += 0.55 * dt;
        else if (!leftSolid && rightSolid) c.vx -= 0.55 * dt;
        else if (!leftSolid && !rightSolid) c.vx += (c.x >= hitBrick.x + cell * 0.5 ? 0.45 : -0.45) * dt;
      }

      if (applyBrickEffects(run, c, hitBrick, stickyLvl, hasCoinHitBrick)) break;
    }
    return firstHit;
  }

  /* Backward-compatible wrapper when called with legacy signature */
  function resolveCoinWallsLegacy(run, c, bounceDamp) {
    const p = run.perks;
    const { left, right } = getArenaBoundsX ? getArenaBoundsX(run) : { left: 0, right: 1 };
    return resolveCoinWalls(
      run, c, bounceDamp, left, right,
      p.wrapsides >= 2, p.wrapup >= 2,
      (p.noleftwall || 0) < 2, (p.norightwall || 0) < 2, (p.lowceiling || 0) < 2
    );
  }

  Object.assign(BZ, { findNearestBall, resolveCoinWalls, resolveCoinBricks, resolveCoinWallsLegacy });
})();
