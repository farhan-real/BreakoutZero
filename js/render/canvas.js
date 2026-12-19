/* HiDPI square-grid viewport and draw order */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    getCanvasPalette,
    ARENA_H,
    SpriteAtlas,
    drawArenaBackground,
    drawEntities,
    drawEffects,
    drawPopups,
    drawGlitchLayer
  } = BZ;

  class StageRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      /* Avoid desynchronized front-buffer races so Clean visuals stays tear-free on mobile */
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.atlas = new SpriteAtlas();
      this.dpr = 1;
      this.cssWidth = 1;
      this.cssHeight = 1;
      this.hostLeft = 0;
      this.hostTop = 0;
      this.gridSize = 9;
      this.extraBottomNorm = 0.28;
      this.playRect = { x: 0, y: 0, w: 1, h: 1, s: 1 };
      this.clientPlayRect = { left: 0, top: 0, width: 1, height: 1 };
    }

    resolveDpr(settings) {
      const native = window.devicePixelRatio || 1;
      const mode = settings.resolutionScale || 'auto';
      if (mode === '1x') return 1;
      if (mode === '1.5x') return Math.min(native, 1.5);
      if (mode === '2x') return Math.min(native, 2);
      if (mode === 'max') return Math.min(native, 4);
      return Math.min(native, 2.5);
    }

    resize(settings, gridSize = this.gridSize) {
      this.gridSize = Math.max(4, gridSize || 9);
      const host = this.canvas.parentElement || this.canvas;
      const rect = host.getBoundingClientRect();
      this.cssWidth = Math.max(1, rect.width);
      this.cssHeight = Math.max(1, rect.height);
      this.hostLeft = rect.left;
      this.hostTop = rect.top;
      this.dpr = this.resolveDpr(settings);

      const backingW = Math.round(this.cssWidth * this.dpr);
      const backingH = Math.round(this.cssHeight * this.dpr);
      if (this.canvas.width !== backingW || this.canvas.height !== backingH) {
        this.canvas.width = backingW;
        this.canvas.height = backingH;
      }

      /* Room for top pills and the drop zone below the paddle */
      const isCoarse = Boolean(window.matchMedia?.('(pointer: coarse)').matches);
      const minTop = isCoarse ? 52 : 44;
      const topReserve = Math.round(Math.min(60, Math.max(minTop, this.cssHeight * 0.085)) * this.dpr);
      const isPortrait = this.cssHeight > this.cssWidth * 1.15;
      const wantBottomSpace = settings.extraBottomSpace !== false;
      const bottomThumb = wantBottomSpace
        ? (isPortrait
          ? Math.round(Math.min(200, Math.max(96, this.cssHeight * 0.2)) * this.dpr)
          : Math.round(Math.min(130, Math.max(58, this.cssHeight * 0.13)) * this.dpr))
        : Math.round(Math.max(10, this.cssHeight * 0.015) * this.dpr);
      const padX = Math.round(Math.max(6, this.cssWidth * 0.015) * this.dpr);
      const availW = Math.max(80, backingW - padX * 2);
      const availH = Math.max(80, backingH - topReserve - bottomThumb);

      const maxZoneW = Math.min(availW, availH / ARENA_H);
      const brickPx = Math.max(6, Math.floor(maxZoneW / this.gridSize));
      const zoneW = brickPx * this.gridSize;
      const zoneH = Math.round(zoneW * ARENA_H);

      const zoneX = Math.floor((backingW - zoneW) * 0.5);
      const extraY = Math.max(0, availH - zoneH);
      const zoneY = wantBottomSpace
        ? topReserve + Math.min(Math.round(10 * this.dpr), Math.floor(extraY * 0.12))
        : topReserve + Math.floor(extraY * 0.5);

      const extraBottomPx = Math.max(0, backingH - (zoneY + zoneH));
      this.extraBottomNorm = extraBottomPx / Math.max(1, zoneW);
      this.playRect = { x: zoneX, y: zoneY, w: zoneW, h: zoneH, s: zoneW };
      const cssZoneW = Math.round(zoneW / this.dpr);
      const cssZoneY = Math.round(zoneY / this.dpr);
      host.style.setProperty('--stage-width', `${cssZoneW}px`);
      host.style.setProperty('--stage-top', `${cssZoneY}px`);
      this.clientPlayRect = {
        left: rect.left + zoneX / this.dpr,
        top: rect.top + zoneY / this.dpr,
        width: zoneW / this.dpr,
        height: zoneH / this.dpr
      };
    }

    render(run, settings, nowMs = performance.now()) {
      const host = this.canvas.parentElement || this.canvas;
      const box = host.getBoundingClientRect();
      const targetDpr = this.resolveDpr(settings);
      const sizeDrift = Math.abs(box.width - this.cssWidth) > 1
        || Math.abs(box.height - this.cssHeight) > 1
        || Math.abs(box.left - this.hostLeft) > 1
        || Math.abs(box.top - this.hostTop) > 1
        || Math.abs(targetDpr - this.dpr) > 0.01;
      if (sizeDrift || (run && run.gridSize !== this.gridSize)) {
        this.resize(settings, run?.gridSize || this.gridSize);
      }
      if (run) {
        run.bottomLimitY = ARENA_H + this.extraBottomNorm + 0.08;
      }
      const ctx = this.ctx;
      const pal = getCanvasPalette(settings);
      const rect = this.playRect;

      ctx.save();
      if (run && run.shake > 0.0005) {
        const mag = run.shake * rect.s;
        ctx.translate(Math.round((Math.random() - 0.5) * mag * 2), Math.round((Math.random() - 0.5) * mag * 2));
      }

      drawArenaBackground(ctx, rect, run, pal, settings);
      drawEntities(ctx, rect, run, this.atlas, pal, settings);
      drawEffects(ctx, rect, run);
      if (drawGlitchLayer && !settings.cleanVisuals) {
        drawGlitchLayer(ctx, rect, run, pal, settings, nowMs);
      }
      drawPopups(ctx, rect, run, pal, settings);

      ctx.restore();
    }
  }

  Object.assign(BZ, { StageRenderer });
})();
