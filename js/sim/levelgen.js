/* Isotropic square-grid brick field builder (1.0 wide x 1.38 tall playfield) */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { getAllLevels, getSwatch } = BZ;

  const ARENA_H = 1.38;

  function buildRunQueue(customLevels, excludedIds, count = 24, avoidLevelId = '') {
    const excluded = new Set(excludedIds || []);
    const all = getAllLevels(customLevels);
    let pool = all.filter((l) => !excluded.has(l.id) && l.stats.bricks > 0);
    if (pool.length === 0) pool = all.filter((l) => l.stats.bricks > 0);

    /* Fisher-Yates shuffle so every enabled level has an equal chance */
    const shuffled = [...pool];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const rampCount = Math.min(3, shuffled.length);
    const sampleSize = Math.min(12, shuffled.length);
    const isLight = (l) => (l.stats.bricks / Math.max(1, l.size * l.size)) < 0.85;

    /* Pick a random sample of up to 12 open levels, keep the 3 lightest (jittered) for stages 1-3, then shuffle the rest */
    const openPool = shuffled.filter((l) => l.id !== avoidLevelId && isLight(l));
    const fallbackPool = shuffled.filter((l) => l.id !== avoidLevelId);
    const candidateSource = openPool.length >= sampleSize ? openPool : (fallbackPool.length >= sampleSize ? fallbackPool : shuffled);

    const candShuffled = [...candidateSource];
    for (let i = candShuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candShuffled[i], candShuffled[j]] = [candShuffled[j], candShuffled[i]];
    }

    const head = candShuffled.slice(0, sampleSize).map((lvl) => ({
      lvl,
      sortKey: ((Math.random() + 3) / 3.5) * (lvl.stats?.bricks || 0)
    }));
    head.sort((a, b) => a.sortKey - b.sortKey);

    const opening = head.slice(0, rampCount).map((x) => x.lvl);
    const openingIds = new Set(opening.map((l) => l.id));
    const rest = shuffled.filter((l) => !openingIds.has(l.id));
    const ordered = [...opening, ...rest];

    if (avoidLevelId && ordered.length > 1 && ordered[0].id === avoidLevelId) {
      [ordered[0], ordered[1]] = [ordered[1], ordered[0]];
    }

    const queue = [];
    for (let i = 0; i < count; i++) {
      queue.push(ordered[i % ordered.length]);
    }
    return queue;
  }

  function instantiateBricks(level, perks) {
    const size = level.size;
    const cell = 1 / size;
    const extraHp = perks.sturdybricks || 0;

    const bricks = [];
    const grid = new Array(size * size).fill(null);
    let aliveCount = 0;

    for (let gy = 0; gy < size; gy++) {
      const row = level.rows[gy] || '';
      for (let gx = 0; gx < size; gx++) {
        const ch = row[gx] || '.';
        const sw = getSwatch(ch);
        if (!sw) continue;
        const isBomb = sw.special === 'bomb';
        const isSteel = sw.special === 'steel';
        const baseHp = isBomb ? 1 : (isSteel ? 2 : 1) + extraHp;

        const brick = {
          id: gy * size + gx,
          gx,
          gy,
          x: gx * cell,
          y: gy * cell,
          w: cell,
          h: cell,
          code: ch,
          color: sw.hex,
          isBomb,
          isSteel,
          hp: baseHp,
          maxHp: baseHp,
          alive: true,
          hitFlash: 0
        };
        bricks.push(brick);
        grid[gy * size + gx] = brick;
        if (!isBomb) aliveCount++;
      }
    }

    return {
      bricks,
      grid,
      size,
      cellW: cell,
      cellH: cell,
      aliveCount
    };
  }

  function getBrickAtCell(run, gx, gy) {
    if (gx < 0 || gy < 0 || gx >= run.gridSize || gy >= run.gridSize) return null;
    const b = run.grid[gy * run.gridSize + gx];
    return b && b.alive ? b : null;
  }

  function findCollidingBrickFast(grid, n, cell, invCell, roundMode, x, y, r) {
    let minX = Math.floor((x - r) * invCell);
    let maxX = Math.floor((x + r) * invCell);
    let minY = Math.floor((y - r) * invCell);
    let maxY = Math.floor((y + r) * invCell);
    if (minX < 0) minX = 0;
    if (maxX >= n) maxX = n - 1;
    if (minY < 0) minY = 0;
    if (maxY >= n) maxY = n - 1;

    let hit = null;
    let bestDistSq = Infinity;
    const r2 = r * r;
    const halfCell = cell * 0.5;
    const roundRad = cell * 0.42 + r;
    const roundRad2 = roundRad * roundRad;

    for (let gy = minY; gy <= maxY; gy++) {
      const rowOff = gy * n;
      for (let gx = minX; gx <= maxX; gx++) {
        const br = grid[rowOff + gx];
        if (!br || !br.alive) continue;

        if (roundMode) {
          const dx = x - (br.x + halfCell);
          const dy = y - (br.y + halfCell);
          const d2 = dx * dx + dy * dy;
          if (d2 <= roundRad2 && d2 < bestDistSq) {
            bestDistSq = d2;
            hit = br;
          }
        } else {
          const bx = br.x;
          const by = br.y;
          const clX = x < bx ? bx : x > bx + cell ? bx + cell : x;
          const clY = y < by ? by : y > by + cell ? by + cell : y;
          const dx = x - clX;
          const dy = y - clY;
          const d2 = dx * dx + dy * dy;
          if (d2 <= r2 && d2 < bestDistSq) {
            bestDistSq = d2;
            hit = br;
          }
        }
      }
    }
    return hit;
  }

  function findCollidingBrick(run, x, y, r) {
    const n = run.gridSize;
    const cell = run.cellW;
    return findCollidingBrickFast(run.grid, n, cell, n, Boolean(run.perks.roundbricks), x, y, r);
  }

  Object.assign(BZ, { ARENA_H, buildRunQueue, instantiateBricks, getBrickAtCell, findCollidingBrick, findCollidingBrickFast });
})();
