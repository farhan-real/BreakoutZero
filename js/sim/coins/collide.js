/* Circle-vs-wall and circle-vs-brick coin collision solver with normal separation */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { getArenaBoundsX, onPlusCoinHitBrick, isCoinBrickAliveAt, findDeepestCoinContact } = BZ;

  const SEP_EPS = 0.0001;
  const MAX_SPIN = 18;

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
      const contact = findDeepestCoinContact(grid, n, c.x, c.y, r, cell, roundMode, leftBound, rightBound, allowTopExit);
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
        const leftSolid = isCoinBrickAliveAt(grid, n, hitBrick.gx - 1, hitBrick.gy);
        const rightSolid = isCoinBrickAliveAt(grid, n, hitBrick.gx + 1, hitBrick.gy);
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

  Object.assign(BZ, { resolveCoinWalls, resolveCoinBricks, resolveCoinWallsLegacy });
})();
