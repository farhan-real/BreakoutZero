/* Master level registry aggregating built-in and custom levels */

import { ABSTRACT_LEVELS } from './levels/abstract.js';
import { ANIMAL_LEVELS } from './levels/animals.js';
import { SYMBOL_LEVELS } from './levels/symbols.js';
import { ARCADE_LEVELS } from './levels/arcade.js';
import { LANDSCAPE_LEVELS } from './levels/landscapes.js';
import { OBJECT_LEVELS } from './levels/objects.js';
import { FLAG_LEVELS } from './levels/flags.js';
import { SPACE_LEVELS } from './levels/space.js';
import { getSwatch } from './palette.js';

export function analyzeLevel(raw) {
  const rows = Array.isArray(raw.rows) ? raw.rows : [];
  const size = Math.max(rows.length, ...rows.map((r) => r.length), raw.size || 5);
  const normRows = [];
  let bricks = 0;
  let bombs = 0;
  let steel = 0;
  const colorSet = new Set();

  for (let y = 0; y < size; y++) {
    const src = rows[y] || '';
    let line = '';
    for (let x = 0; x < size; x++) {
      const ch = src[x] || '.';
      const sw = getSwatch(ch);
      if (!sw) {
        line += '.';
      } else {
        line += ch;
        bricks++;
        if (sw.special === 'bomb') bombs++;
        else if (sw.special === 'steel') steel++;
        else colorSet.add(ch);
      }
    }
    normRows.push(line);
  }

  return {
    id: raw.id || `lvl_${raw.name.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
    name: raw.name || 'Untitled Level',
    category: raw.category || 'abstract',
    author: raw.author || 'Breakout Zero',
    custom: Boolean(raw.custom),
    size,
    rows: normRows,
    stats: {
      bricks,
      bombs,
      steel,
      colors: colorSet.size
    }
  };
}

export const BUILTIN_LEVELS = [
  ...ABSTRACT_LEVELS,
  ...ANIMAL_LEVELS,
  ...SYMBOL_LEVELS,
  ...ARCADE_LEVELS,
  ...LANDSCAPE_LEVELS,
  ...OBJECT_LEVELS,
  ...FLAG_LEVELS,
  ...SPACE_LEVELS
].map(analyzeLevel);

export function getAllLevels(customLevels = []) {
  return [...BUILTIN_LEVELS, ...customLevels.map((l) => analyzeLevel({ ...l, custom: true }))];
}

export function getLevelById(id, customLevels = []) {
  return getAllLevels(customLevels).find((l) => l.id === id) || BUILTIN_LEVELS[0];
}
