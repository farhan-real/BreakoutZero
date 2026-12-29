/* Offscreen brick, bomb, and steel sprite cache */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { PALETTE } = BZ;

  function traceRoundedRect(ctx, x, y, w, h, r) {
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, w, h, r);
      return;
    }
    const rad = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawCracks(ctx, w, h, damageLevel, seed) {
    if (damageLevel <= 0) return;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.lineWidth = Math.max(1.5, Math.min(w, h) * 0.05);
    ctx.lineCap = 'round';
    let s = seed * 9301 + 49297;
    const rand = () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
    for (let i = 0; i < Math.min(5, damageLevel); i++) {
      const cx = w * (0.25 + rand() * 0.5);
      const cy = h * (0.25 + rand() * 0.5);
      const a1 = rand() * Math.PI * 2;
      const a2 = a1 + Math.PI + (rand() - 0.5) * 0.8;
      const len = w * 0.42;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a1) * len, cy + Math.sin(a1) * len);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a2) * len, cy + Math.sin(a2) * len);
      ctx.stroke();
    }
  }

  /* Flat single-color bomb icon */
  function drawBombGlyph(ctx, px, size, isLight) {
    const tone = isLight ? 'rgba(255, 255, 255, 0.85)' : 'rgba(255, 255, 255, 0.44)';
    const cx = px * 0.44;
    const cy = px * 0.58;
    const br = size * 0.24;
    const strokeW = Math.max(1.3, px * 0.055);

    ctx.fillStyle = tone;
    ctx.strokeStyle = tone;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    /* Flat circular body */
    ctx.beginPath();
    ctx.arc(cx, cy, br, 0, Math.PI * 2);
    ctx.fill();

    /* Flat fuse cap neck */
    ctx.save();
    ctx.translate(cx + br * 0.72, cy - br * 0.72);
    ctx.rotate(Math.PI * 0.25);
    const cw = br * 0.54;
    const ch = br * 0.28;
    ctx.fillRect(-cw * 0.5, -ch * 0.5, cw, ch);
    ctx.restore();

    /* Simple flat curved fuse */
    const fx0 = cx + br * 0.86;
    const fy0 = cy - br * 0.86;
    const fx1 = px * 0.74;
    const fy1 = px * 0.28;
    ctx.lineWidth = strokeW;
    ctx.beginPath();
    ctx.moveTo(fx0, fy0);
    ctx.quadraticCurveTo(fx0 + br * 0.24, fy0 - br * 0.56, fx1, fy1);
    ctx.stroke();

    /* Three minimal flat spark ticks at fuse tip */
    const tIn = size * 0.06;
    const tOut = size * 0.13;
    const angles = [-Math.PI * 0.45, -Math.PI * 0.08, Math.PI * 0.3];
    ctx.lineWidth = Math.max(1.1, px * 0.042);
    for (let i = 0; i < angles.length; i++) {
      const a = angles[i];
      ctx.beginPath();
      ctx.moveTo(fx1 + Math.cos(a) * tIn, fy1 + Math.sin(a) * tIn);
      ctx.lineTo(fx1 + Math.cos(a) * tOut, fy1 + Math.sin(a) * tOut);
      ctx.stroke();
    }
  }

  class SpriteAtlas {
    constructor() {
      this.brickCache = new Map();
      this.coinCache = new Map();
      this.coinColorCache = new Map();
      this.lastKey = '';
      this.lastCoinKey = '';
      this.version = 0;
    }

    ensure(brickPx, brickStyle, isLight, roundMode) {
      const px = Math.max(8, Math.round(brickPx));
      const key = `${px}:${brickStyle}:${isLight}:${roundMode}`;
      if (key === this.lastKey) return;
      this.lastKey = key;
      this.brickCache.clear();
      this.coinCache.clear();
      this.coinColorCache.clear();
      this.lastCoinKey = '';
      this.version++;
    }

    ensureCoin(sizePx, isLight) {
      const px = Math.max(10, Math.round(sizePx));
      const key = `${px}:${isLight}`;
      if (key === this.lastCoinKey) return px;
      this.lastCoinKey = key;
      this.coinColorCache.clear();
      return px;
    }

    getCoinDirect(hex, px, isLight) {
      let img = this.coinColorCache.get(hex);
      if (!img) {
        img = this.bakeCoin(px, hex, isLight);
        this.coinColorCache.set(hex, img);
      }
      return img;
    }

    getCoinFast(hex, sizePx, isLight) {
      const px = this.ensureCoin(sizePx, isLight);
      return this.getCoinDirect(hex, px, isLight);
    }

    getBrick(hex, isBomb, isSteel, px, style, isLight, roundMode, dmgSteps) {
      const key = `${isBomb ? 'B' : isSteel ? 'S' : hex}_${dmgSteps}`;
      let img = this.brickCache.get(key);
      if (!img) {
        img = this.bakeBrick(Math.max(8, Math.round(px)), hex, isBomb, isSteel, style, isLight, roundMode, dmgSteps);
        this.brickCache.set(key, img);
      }
      return img;
    }

    getCoin(hex, sizePx, isLight) {
      const key = `${hex}_${Math.round(sizePx)}_${isLight}`;
      let img = this.coinCache.get(key);
      if (!img) {
        img = this.bakeCoin(Math.max(10, Math.round(sizePx)), hex, isLight);
        this.coinCache.set(key, img);
      }
      return img;
    }

    bakeBrick(px, hex, isBomb, isSteel, style, isLight, roundMode, dmgSteps) {
      const c = document.createElement('canvas');
      c.width = px;
      c.height = px;
      const ctx = c.getContext('2d');
      const pad = Math.max(1, Math.round(px * 0.045));
      const size = px - pad * 2;
      const rad = style === 'rounded' ? Math.round(size * 0.24) : Math.max(2, Math.round(size * 0.1));

      ctx.beginPath();
      if (roundMode) {
        ctx.arc(px * 0.5, px * 0.5, size * 0.46, 0, Math.PI * 2);
      } else {
        traceRoundedRect(ctx, pad, pad, size, size, rad);
      }

      if (isBomb) {
        ctx.fillStyle = isLight ? '#242936' : '#14171f';
        ctx.fill();
        ctx.lineWidth = Math.max(1.2, Math.round(px * 0.035));
        ctx.strokeStyle = isLight ? '#3a4152' : 'rgba(255, 255, 255, 0.16)';
        ctx.stroke();
        drawBombGlyph(ctx, px, size, isLight);
        return c;
      }

      if (isSteel) {
        ctx.fillStyle = '#9aa8be';
        ctx.fill();
        ctx.lineWidth = Math.max(2, Math.round(px * 0.06));
        ctx.strokeStyle = '#d8e0ed';
        ctx.stroke();
        drawCracks(ctx, px, px, dmgSteps, 17);
        return c;
      }

      if (style === 'outlined') {
        ctx.fillStyle = isLight ? '#ffffff' : '#0a0c10';
        ctx.fill();
        ctx.lineWidth = Math.max(2, Math.round(px * 0.09));
        ctx.strokeStyle = hex;
        ctx.stroke();
      } else {
        ctx.fillStyle = hex;
        ctx.fill();
      }

      if (dmgSteps > 0) {
        const seed = PALETTE.findIndex((p) => p.hex === hex) + 3;
        drawCracks(ctx, px, px, dmgSteps, seed);
      }
      return c;
    }

    bakeCoin(px, hex, isLight) {
      const c = document.createElement('canvas');
      c.width = px;
      c.height = px;
      const ctx = c.getContext('2d');
      const half = px * 0.5;
      const r = Math.max(3, half - 1);

      ctx.fillStyle = hex;
      ctx.beginPath();
      ctx.arc(half, half, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isLight ? 'rgba(0,0,0,0.45)' : 'rgba(0,0,0,0.65)';
      ctx.lineWidth = Math.max(1.25, px * 0.08);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.48)';
      ctx.lineWidth = Math.max(1, px * 0.06);
      ctx.beginPath();
      ctx.arc(half, half, r * 0.66, 0, Math.PI * 2);
      ctx.stroke();

      if (px >= 14) {
        ctx.fillStyle = '#141720';
        ctx.font = `800 ${Math.round(px * 0.58)}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$', half, half + 0.5);
      }
      return c;
    }
  }

  Object.assign(BZ, { SpriteAtlas, traceRoundedRect });
})();
