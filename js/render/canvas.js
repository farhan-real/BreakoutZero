/* HiDPI 1440p+ responsive canvas viewport and master render pipeline */

import { getCanvasPalette } from '../engine/themeengine.js';
import { SpriteAtlas } from './atlas.js';
import { DynamicLightmap } from './lightmap.js';
import { drawArenaBackground } from './background.js';
import { drawEntities } from './entities.js';
import { drawEffects } from './particles.js';
import { drawPopups } from './hudfx.js';

export class StageRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
    this.atlas = new SpriteAtlas();
    this.lightmap = new DynamicLightmap();
    this.dpr = 1;
    this.cssWidth = 1;
    this.cssHeight = 1;
    this.playRect = { x: 0, y: 0, w: 1, h: 1 };
    this.clientPlayRect = { left: 0, top: 0, width: 1, height: 1 };
  }

  resolveDpr(settings) {
    const native = window.devicePixelRatio || 1;
    const mode = settings.resolutionScale || 'auto';
    if (mode === '1x') return 1;
    if (mode === '1.5x') return Math.min(native, 1.5);
    if (mode === '2x') return Math.min(native, 2);
    if (mode === 'max') return Math.min(native, 4);
    /* Auto balances 1440p sharpness with 200fps+ throughput */
    return Math.min(native, 2.5);
  }

  resize(settings) {
    const rect = this.canvas.getBoundingClientRect();
    this.cssWidth = Math.max(1, rect.width);
    this.cssHeight = Math.max(1, rect.height);
    this.dpr = this.resolveDpr(settings);

    const backingW = Math.round(this.cssWidth * this.dpr);
    const backingH = Math.round(this.cssHeight * this.dpr);
    if (this.canvas.width !== backingW || this.canvas.height !== backingH) {
      this.canvas.width = backingW;
      this.canvas.height = backingH;
    }

    /* Compute ideal centered playfield aspect ratio for portrait and landscape */
    const padX = Math.max(10, this.cssWidth * 0.025);
    const padY = Math.max(10, this.cssHeight * 0.025);
    const availW = Math.max(100, this.cssWidth - padX * 2);
    const availH = Math.max(100, this.cssHeight - padY * 2);
    const targetAspect = this.cssWidth >= this.cssHeight ? 0.88 : 0.78;

    let pw = availW;
    let ph = pw / targetAspect;
    if (ph > availH) {
      ph = availH;
      pw = ph * targetAspect;
    }
    const px = (this.cssWidth - pw) * 0.5;
    const py = (this.cssHeight - ph) * 0.5;

    this.playRect = {
      x: px * this.dpr,
      y: py * this.dpr,
      w: pw * this.dpr,
      h: ph * this.dpr
    };

    this.clientPlayRect = {
      left: rect.left + px,
      top: rect.top + py,
      width: pw,
      height: ph
    };
  }

  render(run, settings) {
    const ctx = this.ctx;
    const pal = getCanvasPalette(settings);
    const rect = this.playRect;

    ctx.save();
    if (run && run.shake > 0.0005) {
      const mag = run.shake * Math.min(rect.w, rect.h);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    drawArenaBackground(ctx, rect, run, pal, settings);
    this.lightmap.render(ctx, rect, run, settings, pal.isLight);
    drawEntities(ctx, rect, run, this.atlas, pal, settings);
    drawEffects(ctx, rect, run);
    drawPopups(ctx, rect, run);

    ctx.restore();
  }
}
