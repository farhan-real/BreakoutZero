/* Offscreen brick grid cache with automatic diffing and cached danger flags */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    countDistinctColors,
    getDangerLowRow,
    evalVibrantNeighbors,
    traceRoundedRect
  } = BZ;

  const CANVAS_MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

  function traceBrickPath(ctx, bx, by, px, style, roundMode) {
    const pad = Math.max(1, Math.round(px * 0.045));
    const size = px - pad * 2;
    const rad = style === 'rounded' ? Math.round(size * 0.24) : Math.max(2, Math.round(size * 0.1));
    ctx.beginPath();
    if (roundMode) ctx.arc(bx + px * 0.5, by + px * 0.5, size * 0.46, 0, Math.PI * 2);
    else traceRoundedRect(ctx, bx + pad, by + pad, size, size, rad);
  }

  class BrickLayerCache {
    constructor() {
      this.canvas = null;
      this.ctx = null;
      this.metaKey = '';
      this.snapLen = 0;
      this.snapState = [];
      this.snapColor = [];
      this.snapHp = [];
      this.dangerRow = -1;
      this.distinctColors = 0;
      this.vibrantBad = [];
      this.dirtyBoard = true;
    }

    ensureCanvas(w, h) {
      if (!this.canvas) {
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
      }
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
        this.metaKey = '';
        return true;
      }
      return false;
    }

    hasChanged(run, metaKey) {
      if (metaKey !== this.metaKey) return true;
      const bricks = run.bricks;
      const len = bricks.length;
      if (len !== this.snapLen) return true;
      const st = this.snapState;
      const col = this.snapColor;
      const hpArr = this.snapHp;
      for (let i = 0; i < len; i++) {
        const b = bricks[i];
        const packed = b.alive ? (1 | (b.isBomb ? 2 : 0) | (b.isSteel ? 4 : 0) | (Math.max(0, Math.round(b.maxHp - b.hp)) << 3)) : 0;
        if (packed !== st[i] || col[i] !== b.color || hpArr[i] !== b.hp) return true;
      }
      return false;
    }

    syncAndDraw(ctx, x, y, run, atlas, brickPx, brickStyle, pal, roundMode, p) {
      const layerPx = brickPx * run.gridSize;
      const showHpAll = p.foresight >= 1;
      const hpTextStyle = p.foresight >= 2 ? 2 : 0;
      const metaKey = `${run.gridSize}:${brickPx}:${brickStyle}:${pal.isLight}:${roundMode}:${showHpAll}:${hpTextStyle}:${atlas.version}`;

      this.ensureCanvas(layerPx, layerPx);
      const changed = this.hasChanged(run, metaKey);
      this.dirtyBoard = changed;

      if (changed) {
        const bricks = run.bricks;
        const len = bricks.length;
        this.metaKey = metaKey;
        this.snapLen = len;
        if (this.snapState.length < len) {
          this.snapState.length = len;
          this.snapColor.length = len;
          this.snapHp.length = len;
          this.vibrantBad.length = len;
        }

        const lctx = this.ctx;
        lctx.clearRect(0, 0, layerPx, layerPx);
        lctx.font = `800 ${Math.max(11, Math.round(brickPx * 0.48))}px ${CANVAS_MONO}`;
        lctx.textAlign = 'center';
        lctx.textBaseline = 'middle';

        let lastFill = '';
        for (let i = 0; i < len; i++) {
          const b = bricks[i];
          const dmgSteps = Math.max(0, Math.round(b.maxHp - b.hp));
          const packed = b.alive ? (1 | (b.isBomb ? 2 : 0) | (b.isSteel ? 4 : 0) | (dmgSteps << 3)) : 0;
          this.snapState[i] = packed;
          this.snapColor[i] = b.color;
          this.snapHp[i] = b.hp;
          if (!b.alive) continue;

          const bx = b.gx * brickPx;
          const by = b.gy * brickPx;
          const spr = atlas.getBrick(b.color, b.isBomb, b.isSteel, brickPx, brickStyle, pal.isLight, roundMode, dmgSteps);
          lctx.drawImage(spr, bx, by, brickPx, brickPx);

          if ((showHpAll || b.maxHp > 1) && b.hp > 1) {
            const fill = (hpTextStyle === 2 || b.isSteel) ? b.color : '#ffffff';
            if (fill !== lastFill) {
              lctx.fillStyle = fill;
              lastFill = fill;
            }
            lctx.fillText(String(Math.ceil(b.hp)), bx + brickPx * 0.5, by + brickPx * 0.52);
          }
        }

        /* Cache board-derived danger stats only when bricks actually change */
        this.dangerRow = p.highground ? getDangerLowRow(run) : -1;
        this.distinctColors = p.contrast ? countDistinctColors(run) : 0;
        if (p.contrast) {
          for (let i = 0; i < len; i++) {
            const b = bricks[i];
            this.vibrantBad[i] = b.alive && !b.isBomb && !b.isSteel && evalVibrantNeighbors(run, b, this.distinctColors) < 0;
          }
        }
      }

      ctx.drawImage(this.canvas, Math.round(x), Math.round(y));
    }
  }

  Object.assign(BZ, { BrickLayerCache, traceBrickPath });
})();
