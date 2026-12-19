/* Pre-baked rotated coin sprite grids (128 angles, unrotated crisp rings + vector $) */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const COIN_ROT_STEPS = 128;
  const GRID_COLS = 16;
  const TWO_PI = Math.PI * 2;
  const INV_STEP = COIN_ROT_STEPS / TWO_PI;

  /* Draws the unrotated circle body, border, and inner highlight once */
  function bakeCoinBody(px, hex, isLight, ascDanger) {
    const c = document.createElement('canvas');
    c.width = px;
    c.height = px;
    const ctx = c.getContext('2d');
    const half = px * 0.5;
    const r = Math.max(3, half - 1);

    ctx.fillStyle = hex;
    ctx.beginPath();
    ctx.arc(half, half, r, 0, TWO_PI);
    ctx.fill();

    ctx.strokeStyle = isLight ? 'rgba(0,0,0,0.45)' : 'rgba(0,0,0,0.65)';
    ctx.lineWidth = Math.max(1.25, px * 0.08);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.48)';
    ctx.lineWidth = Math.max(1, px * 0.06);
    ctx.beginPath();
    ctx.arc(half, half, r * 0.66, 0, TWO_PI);
    ctx.stroke();

    if (ascDanger) {
      ctx.strokeStyle = '#ef3340';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(half, half, Math.max(2, half - 0.8), 0, TWO_PI);
      ctx.stroke();
    }
    return c;
  }

  /* Builds a compact 2D grid with 1px transparent padding to prevent sub-pixel bleed */
  function bakeCoinGrid(px, hex, isLight, ascDanger) {
    const hasGlyph = px >= 14;
    const steps = hasGlyph ? COIN_ROT_STEPS : 1;
    const cols = hasGlyph ? GRID_COLS : 1;
    const rows = Math.ceil(steps / cols);
    const cell = px + 2;

    const sheet = document.createElement('canvas');
    sheet.width = cols * cell;
    sheet.height = rows * cell;
    const ctx = sheet.getContext('2d');
    const body = bakeCoinBody(px, hex, isLight, ascDanger);
    const half = px * 0.5;
    const angleStep = TWO_PI / steps;

    if (hasGlyph) {
      ctx.fillStyle = '#141720';
      ctx.font = `800 ${Math.round(px * 0.58)}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
    }

    for (let i = 0; i < steps; i++) {
      const col = i % cols;
      const row = (i / cols) | 0;
      const ox = col * cell + 1;
      const oy = row * cell + 1;
      ctx.drawImage(body, ox, oy);

      if (hasGlyph) {
        ctx.save();
        ctx.translate(ox + half, oy + half);
        ctx.rotate(i * angleStep);
        ctx.fillText('$', 0, 0.5);
        ctx.restore();
      }
    }
    return { canvas: sheet, steps, cols, cell };
  }

  function bakeHollowCoin(px, strokeColor) {
    const c = document.createElement('canvas');
    c.width = px + 2;
    c.height = px + 2;
    const ctx = c.getContext('2d');
    const half = px * 0.5 + 1;
    const r = Math.max(3, px * 0.5 - 1.5);
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = Math.max(1.8, px * 0.14);
    ctx.beginPath();
    ctx.arc(half, half, r, 0, TWO_PI);
    ctx.stroke();
    return c;
  }

  class CoinSpriteCache {
    constructor() {
      this.gridCache = new Map();
      this.hollowCache = new Map();
      this.lastKey = '';
      this.px = 16;
      this.cell = 18;
      this.isLight = false;
      this.ascDanger = false;
    }

    ensure(sizePx, isLight, ascDanger) {
      const px = Math.max(10, Math.round(sizePx));
      const key = `${px}:${isLight}:${ascDanger}`;
      if (key !== this.lastKey) {
        this.lastKey = key;
        this.px = px;
        this.cell = px + 2;
        this.isLight = Boolean(isLight);
        this.ascDanger = Boolean(ascDanger);
        this.gridCache.clear();
        this.hollowCache.clear();
      }
      return px;
    }

    getGrid(hex) {
      let grid = this.gridCache.get(hex);
      if (!grid) {
        grid = bakeCoinGrid(this.px, hex, this.isLight, this.ascDanger);
        this.gridCache.set(hex, grid);
      }
      return grid;
    }

    getHollow(hex) {
      const stroke = this.ascDanger ? '#ef3340' : hex;
      let spr = this.hollowCache.get(stroke);
      if (!spr) {
        spr = bakeHollowCoin(this.px, stroke);
        this.hollowCache.set(stroke, spr);
      }
      return spr;
    }

    slotForAngle(angle) {
      return ((Math.round(angle * INV_STEP) % COIN_ROT_STEPS) + COIN_ROT_STEPS) % COIN_ROT_STEPS;
    }
  }

  Object.assign(BZ, { CoinSpriteCache, COIN_ROT_STEPS });
})();
