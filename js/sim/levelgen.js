/* Run level sequence generator and brick field builder */

import { getAllLevels } from '../data/levels.js';
import { getSwatch } from '../data/palette.js';

export function buildRunQueue(customLevels, excludedIds, count = 24) {
  const excluded = new Set(excludedIds || []);
  const all = getAllLevels(customLevels);
  let pool = all.filter((l) => !excluded.has(l.id) && l.stats.bricks > 0);
  if (pool.length === 0) pool = all.filter((l) => l.stats.bricks > 0);

  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const queue = [];
  for (let i = 0; i < count; i++) {
    queue.push(shuffled[i % shuffled.length]);
  }
  return queue;
}

export function instantiateBricks(level, perks) {
  const size = level.size;
  const marginX = 0.04;
  const topY = 0.075;
  const fieldW = 1 - marginX * 2;
  const fieldH = 0.56;
  const cellW = fieldW / size;
  const cellH = Math.min(cellW, fieldH / size);
  const offsetX = (1 - cellW * size) * 0.5;
  const gap = Math.min(cellW, cellH) * 0.075;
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
        x: offsetX + gx * cellW + gap * 0.5,
        y: topY + gy * cellH + gap * 0.5,
        w: cellW - gap,
        h: cellH - gap,
        code: ch,
        color: sw.hex,
        isBomb,
        isSteel,
        hp: baseHp,
        maxHp: baseHp,
        alive: true,
        hitFlash: 0,
        spawnAnim: 1
      };
      bricks.push(brick);
      grid[gy * size + gx] = brick;
      aliveCount++;
    }
  }

  return {
    bricks,
    grid,
    size,
    cellW,
    cellH,
    aliveCount
  };
}
