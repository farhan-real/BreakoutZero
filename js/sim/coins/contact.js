/* Coin contact queries against bricks and nearest ball lookup */

(() => {
  const BZ = (window.BZ = window.BZ || {});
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

  function isCoinBrickAliveAt(grid, n, gx, gy) {
    if (gx < 0 || gx >= n || gy < 0 || gy >= n) return false;
    const br = grid[gy * n + gx];
    return Boolean(br && br.alive);
  }

  function axisExitDist(grid, n, gx, gy, dx, dy, x, y, r, cell, leftBound, rightBound, allowTopExit) {
    if (dy < 0 && !allowTopExit) return Infinity;
    for (let step = 1; step <= n; step++) {
      const tx = gx + dx * step;
      const ty = gy + dy * step;
      if (isCoinBrickAliveAt(grid, n, tx, ty)) continue;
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
    if ((nx > 0.7 && isCoinBrickAliveAt(grid, n, gx + 1, gy)) ||
        (nx < -0.7 && isCoinBrickAliveAt(grid, n, gx - 1, gy)) ||
        (ny > 0.7 && isCoinBrickAliveAt(grid, n, gx, gy + 1)) ||
        (ny < -0.7 && isCoinBrickAliveAt(grid, n, gx, gy - 1))) {
      return null;
    }
    return { br, nx, ny, pen: r - d };
  }

  function findDeepestCoinContact(grid, n, x, y, r, cell, roundMode, leftBound, rightBound, allowTopExit) {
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

  Object.assign(BZ, { findNearestBall, isCoinBrickAliveAt, findDeepestCoinContact });
})();
