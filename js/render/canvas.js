/* HiDPI square-grid viewport and draw order */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    getCanvasPalette,
    ARENA_H,
    SpriteAtlas,
    CoinSpriteCache,
    BrickLayerCache,
    drawArenaBackground,
    drawEntities,
    drawEffects,
    drawPopups,
    drawGlitchLayer
  } = BZ;

  class StageRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.atlas = new SpriteAtlas();
      this.coinSprites = CoinSpriteCache ? new CoinSpriteCache() : null;
      this.brickLayer = BrickLayerCache ? new BrickLayerCache() : null;
      this.dpr = 1;
      this.cssWidth = 1;
      this.cssHeight = 1;
      this.hostLeft = 0;
      this.hostTop = 0;
      this.gridSize = 9;
      this.extraBottomNorm = 0.28;
      this.playRect = { x: 0, y: 0, w: 1, h: 1, s: 1 };
      this.clientPlayRect = { left: 0, top: 0, width: 1, height: 1 };
      this.safeProbe = null;
      this.paletteKey = '';
      this.cachedPal = null;
    }

    getPalette(settings) {
      const key = `${settings.surfaceMode || 'amoled'}:${settings.customHue || 218}`;
      if (key !== this.paletteKey || !this.cachedPal) {
        this.paletteKey = key;
        this.cachedPal = getCanvasPalette(settings);
      }
      return this.cachedPal;
    }

    readSafeInsets() {
      if (typeof document === 'undefined' || !document.body) {
        return { top: 0, right: 0, bottom: 0, left: 0 };
      }
      if (!this.safeProbe) {
        const el = document.createElement('div');
        el.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;top:0;left:0;width:0;height:0;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);';
        document.body.appendChild(el);
        this.safeProbe = el;
      }
      const cs = getComputedStyle(this.safeProbe);
      return {
        top: parseFloat(cs.paddingTop) || 0,
        right: parseFloat(cs.paddingRight) || 0,
        bottom: parseFloat(cs.paddingBottom) || 0,
        left: parseFloat(cs.paddingLeft) || 0
      };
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

      /* Room for top pills, safe-area insets, and the drop zone below the paddle */
      const safe = this.readSafeInsets();
      const isCoarse = Boolean(window.matchMedia?.('(pointer: coarse)').matches);
      const minTop = isCoarse ? 52 : 44;
      const topReserve = Math.round((Math.min(60, Math.max(minTop, this.cssHeight * 0.085)) + safe.top) * this.dpr);
      const isPortrait = this.cssHeight > this.cssWidth * 1.15;
      const wantBottomSpace = settings.extraBottomSpace !== false;
      const bottomBase = wantBottomSpace
        ? (isPortrait
          ? Math.min(148, Math.max(66, this.cssHeight * 0.14))
          : isCoarse
            ? Math.min(96, Math.max(46, this.cssHeight * 0.1))
            : Math.min(130, Math.max(58, this.cssHeight * 0.13)))
        : Math.max(10, this.cssHeight * 0.015);
      const bottomThumb = Math.round((bottomBase + safe.bottom) * this.dpr);
      const padSide = Math.max(safe.left, safe.right);
      const padX = Math.round((Math.max(6, this.cssWidth * 0.015) + padSide) * this.dpr);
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
      const targetDpr = this.resolveDpr(settings);
      if (Math.abs(targetDpr - this.dpr) > 0.01 || (run && run.gridSize !== this.gridSize)) {
        this.resize(settings, run?.gridSize || this.gridSize);
      }
      if (run) {
        run.bottomLimitY = ARENA_H + this.extraBottomNorm + 0.08;
      }
      const ctx = this.ctx;
      const pal = this.getPalette(settings);
      const rect = this.playRect;

      let shakeX = 0;
      let shakeY = 0;
      const hasShake = Boolean(run && run.shake > 0.0005);
      if (hasShake) {
        const mag = run.shake * rect.s;
        shakeX = Math.round((Math.random() - 0.5) * mag * 2);
        shakeY = Math.round((Math.random() - 0.5) * mag * 2);
        ctx.setTransform(1, 0, 0, 1, shakeX, shakeY);
      }

      drawArenaBackground(ctx, rect, run, pal, settings);
      drawEntities(ctx, rect, run, this.atlas, pal, settings, this.brickLayer, shakeX, shakeY, this.coinSprites);
      drawEffects(ctx, rect, run);
      if (drawGlitchLayer && !settings.cleanVisuals) {
        drawGlitchLayer(ctx, rect, run, pal, settings, nowMs);
      }
      drawPopups(ctx, rect, run, pal, settings);

      if (hasShake) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      }
    }
  }

  Object.assign(BZ, { StageRenderer });
})();
