/* Pure grid editing operations for the Level Creator */

import { isColorBrick, MAX_EDITOR_COLORS } from '../../data/palette.js';

export function createBlankGrid(size) {
  return Array.from({ length: size }, () => Array(size).fill('.'));
}

export function rowsToMatrix(rows, size) {
  const m = createBlankGrid(size);
  for (let y = 0; y < size; y++) {
    const r = rows[y] || '';
    for (let x = 0; x < size; x++) {
      m[y][x] = r[x] || '.';
    }
  }
  return m;
}

export function matrixToRows(matrix) {
  return matrix.map((r) => r.join(''));
}

export function cloneMatrix(matrix) {
  return matrix.map((r) => [...r]);
}

export function countUsedColors(matrix) {
  const set = new Set();
  for (const row of matrix) {
    for (const ch of row) {
      if (isColorBrick(ch)) set.add(ch);
    }
  }
  return set;
}

export function canPlaceCode(matrix, code) {
  if (code === '.' || !isColorBrick(code)) return true;
  const used = countUsedColors(matrix);
  return used.has(code) || used.size < MAX_EDITOR_COLORS;
}

export function paintCell(matrix, x, y, code, mirrorX, mirrorY) {
  const size = matrix.length;
  const coords = [[x, y]];
  if (mirrorX) coords.push([size - 1 - x, y]);
  if (mirrorY) coords.push([x, size - 1 - y]);
  if (mirrorX && mirrorY) coords.push([size - 1 - x, size - 1 - y]);

  let changed = false;
  for (const [cx, cy] of coords) {
    if (cx < 0 || cy < 0 || cx >= size || cy >= size) continue;
    if (matrix[cy][cx] !== code) {
      if (!canPlaceCode(matrix, code)) return changed;
      matrix[cy][cx] = code;
      changed = true;
    }
  }
  return changed;
}

export function floodFill(matrix, startX, startY, nextCode) {
  const size = matrix.length;
  const target = matrix[startY]?.[startX];
  if (target === undefined || target === nextCode) return false;
  if (!canPlaceCode(matrix, nextCode)) return false;

  const stack = [[startX, startY]];
  const visited = new Set();
  let changed = false;

  while (stack.length > 0) {
    const [x, y] = stack.pop();
    const key = y * size + x;
    if (visited.has(key)) continue;
    visited.add(key);
    if (x < 0 || y < 0 || x >= size || y >= size) continue;
    if (matrix[y][x] !== target) continue;
    matrix[y][x] = nextCode;
    changed = true;
    stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  return changed;
}

export function shiftMatrix(matrix, dx, dy) {
  const size = matrix.length;
  const out = createBlankGrid(size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < size && ny < size) {
        out[ny][nx] = matrix[y][x];
      }
    }
  }
  return out;
}

export function resizeMatrix(matrix, nextSize) {
  const clamped = Math.max(5, Math.min(16, nextSize));
  const out = createBlankGrid(clamped);
  const lim = Math.min(matrix.length, clamped);
  for (let y = 0; y < lim; y++) {
    for (let x = 0; x < lim; x++) {
      out[y][x] = matrix[y][x];
    }
  }
  return out;
}
