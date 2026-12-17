/* Pre-baked offscreen sprite atlas for 200fps zero-shadowBlur rendering */

import { PALETTE } from '../data/palette.js';

function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export class SpriteAtlas {
  constructor() {
    this.brickSprites = new Map();
    this.coinSprites = new Map();
    this.glowSprite = null;
    this.lastKey = '';
  }

  ensure(brickPxW, brickPxH, brickStyle, isLight) {
    const bw = Math.max(8, Math.round(brickPxW));
    const bh = Math.max(8, Math.round(brickPxH));
    const key = `${bw}x${bh}:${brickStyle}:${isLight}`;
    if (key === this.lastKey) return;
    this.lastKey = key;
    this.brickSprites.clear();
    this.coinSprites.clear();

    for (const sw of PALETTE) {
      this.brickSprites.set(sw.hex, this.bakeBrick(bw, bh, sw.hex, sw.special, brickStyle, isLight));
      this.coinSprites.set(sw.hex, this.bakeCoin(Math.max(14, Math.round(Math.min(bw, bh) * 0.44)), sw.hex));
    }
    this.coinSprites.set('#ffd43b', this.bakeCoin(Math.max(14, Math.round(Math.min(bw, bh) * 0.44)), '#ffd43b'));
    this.glowSprite = this.bakeGlow(64);
  }

  getBrick(hex, isBomb, isSteel, bw, bh, style, isLight) {
    const key = isBomb ? 'bomb' : isSteel ? 'steel' : hex;
    let img = this.brickSprites.get(key);
    if (!img) {
      img = this.bakeBrick(
        Math.max(8, Math.round(bw)),
        Math.max(8, Math.round(bh)),
        hex,
        isBomb ? 'bomb' : isSteel ? 'steel' : false,
        style,
        isLight
      );
      this.brickSprites.set(key, img);
    }
    return img;
  }

  getCoin(hex, sizePx) {
    let img = this.coinSprites.get(hex);
    if (!img) {
      img = this.bakeCoin(Math.max(12, Math.round(sizePx)), hex);
      this.coinSprites.set(hex, img);
    }
    return img;
  }

  bakeBrick(w, h, hex, special, style, isLight) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    const r = Math.max(3, Math.min(w, h) * 0.24);

    if (special === 'bomb') {
      roundRectPath(ctx, 1, 1, w - 2, h - 2, r);
      ctx.fillStyle = '#181a24';
      ctx.fill();
      ctx.lineWidth = Math.max(1.5, Math.min(w, h) * 0.08);
      ctx.strokeStyle = '#ff6b35';
      ctx.stroke();

      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 1, w * 0.5, h * 0.5, Math.min(w, h) * 0.36);
      grad.addColorStop(0, '#fff3b0');
      grad.addColorStop(0.55, '#ff7b29');
      grad.addColorStop(1, 'rgba(255, 80, 30, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, Math.min(w, h) * 0.36, 0, Math.PI * 2);
      ctx.fill();
      return c;
    }

    if (special === 'steel') {
      roundRectPath(ctx, 1, 1, w - 2, h - 2, r);
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#dce4f2');
      grad.addColorStop(0.5, '#99a8c2');
      grad.addColorStop(1, '#6f7f99');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      return c;
    }

    roundRectPath(ctx, 1, 1, w - 2, h - 2, r);
    if (style === 'neon') {
      ctx.fillStyle = isLight ? 'rgba(255,255,255,0.65)' : 'rgba(10, 14, 24, 0.85)';
      ctx.fill();
      ctx.lineWidth = Math.max(2, Math.min(w, h) * 0.12);
      ctx.strokeStyle = hex;
      ctx.stroke();
      return c;
    }

    ctx.fillStyle = hex;
    ctx.fill();

    if (style === 'bevel' || style === 'glass') {
      const topGrad = ctx.createLinearGradient(0, 0, 0, h);
      topGrad.addColorStop(0, style === 'glass' ? 'rgba(255,255,255,0.44)' : 'rgba(255,255,255,0.28)');
      topGrad.addColorStop(0.42, 'rgba(255,255,255,0.03)');
      topGrad.addColorStop(1, 'rgba(0,0,0,0.26)');
      ctx.fillStyle = topGrad;
      ctx.fill();

      ctx.strokeStyle = style === 'glass' ? 'rgba(255,255,255,0.52)' : 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 1.25;
      ctx.stroke();
    }

    return c;
  }

  bakeCoin(size, hex) {
    const pad = Math.ceil(size * 0.35);
    const total = size + pad * 2;
    const c = document.createElement('canvas');
    c.width = total;
    c.height = total;
    const ctx = c.getContext('2d');
    const cx = total * 0.5;
    const r = size * 0.45;

    const halo = ctx.createRadialGradient(cx, cx, r * 0.3, cx, cx, cx);
    halo.addColorStop(0, hex);
    halo.addColorStop(0.55, `${hex}55`);
    halo.addColorStop(1, `${hex}00`);
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cx, cx, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = hex;
    ctx.beginPath();
    ctx.arc(cx, cx, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.beginPath();
    ctx.arc(cx - r * 0.25, cx - r * 0.25, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    return c;
  }

  bakeGlow(size) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const half = size * 0.5;
    const g = ctx.createRadialGradient(half, half, 0, half, half, half);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.35)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    return c;
  }
}
