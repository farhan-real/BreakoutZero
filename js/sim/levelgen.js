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
    if (avoidLevelId && shuffled.length > rampCount) {
      const idx = shuffled.findIndex((l, i) => i < rampCount && l.id === avoidLevelId);
      if (idx >= 0) {
        const swapIdx = rampCount + Math.floor(Math.random() * (shuffled.length - rampCount));
        [shuffled[idx], shuffled[swapIdx]] = [shuffled[swapIdx], shuffled[idx]];
      }
    }

    /* Ramp only the first 3 levels loosely by brick count; keep level 4+ pure random */
    const head = shuffled.slice(0, rampCount).map((lvl) => ({
      lvl,
      sortKey: ((Math.random() + 3) / 3.5) * (lvl.stats?.bricks || 0)
    }));
    head.sort((a, b) => a.sortKey - b.sortKey);
    const ordered = [...head.map((x) => x.lvl), ...shuffled.slice(rampCount)];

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

  function findCollidingBrick(run, x, y, r) {
    const n = run.gridSize;
    const cell = run.cellW;
    const minX = Math.max(0, Math.floor((x - r) / cell));
    const maxX = Math.min(n - 1, Math.floor((x + r) / cell));
    const minY = Math.max(0, Math.floor((y - r) / cell));
    const maxY = Math.min(n - 1, Math.floor((y + r) / cell));
    const roundMode = Boolean(run.perks.roundbricks);

    let hit = null;
    let bestDistSq = Infinity;

    for (let gy = minY; gy <= maxY; gy++) {
      for (let gx = minX; gx <= maxX; gx++) {
        const br = run.grid[gy * n + gx];
        if (!br || !br.alive) continue;

        if (roundMode) {
          const cx = br.x + cell * 0.5;
          const cy = br.y + cell * 0.5;
          const dx = x - cx;
          const dy = y - cy;
          const rad = cell * 0.42 + r;
          const d2 = dx * dx + dy * dy;
          if (d2 <= rad * rad && d2 < bestDistSq) {
            bestDistSq = d2;
            hit = br;
          }
        } else {
          const clX = x < br.x ? br.x : x > br.x + cell ? br.x + cell : x;
          const clY = y < br.y ? br.y : y > br.y + cell ? br.y + cell : y;
          const dx = x - clX;
          const dy = y - clY;
          const d2 = dx * dx + dy * dy;
          if (d2 <= r * r && d2 < bestDistSq) {
            bestDistSq = d2;
            hit = br;
          }
        }
      }
    }
    return hit;
  }

  Object.assign(BZ, { ARENA_H, buildRunQueue, instantiateBricks, getBrickAtCell, findCollidingBrick });
})();
