/* Flat crisp offscreen sprite atlas with zero glows and zero gradients */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { PALETTE } = BZ;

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

  class SpriteAtlas {
    constructor() {
      this.brickCache = new Map();
      this.coinCache = new Map();
      this.lastKey = '';
    }

    ensure(brickPx, brickStyle, isLight, roundMode) {
      const px = Math.max(8, Math.round(brickPx));
      const key = `${px}:${brickStyle}:${isLight}:${roundMode}`;
      if (key === this.lastKey) return;
      this.lastKey = key;
      this.brickCache.clear();
      this.coinCache.clear();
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
        ctx.roundRect(pad, pad, size, size, rad);
      }

      if (isBomb) {
        ctx.fillStyle = isLight ? '#232733' : '#1b1f29';
        ctx.fill();
        ctx.lineWidth = Math.max(2, Math.round(px * 0.065));
        ctx.strokeStyle = '#ff6b35';
        ctx.stroke();

        /* Crisp solid bomb silhouette inside brick */
        const cx = px * 0.5;
        const cy = px * 0.54;
        const br = size * 0.24;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx, cy, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ff6b35';
        ctx.lineWidth = Math.max(2, px * 0.06);
        ctx.beginPath();
        ctx.moveTo(cx + br * 0.6, cy - br * 0.6);
        ctx.lineTo(cx + br * 1.15, cy - br * 1.15);
        ctx.stroke();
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
        ctx.font = `800 ${Math.round(px * 0.58)}px var(--font-mono)`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$', half, half + 0.5);
      }
      return c;
    }
  }

  Object.assign(BZ, { SpriteAtlas });
})();
