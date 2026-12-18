/* Flat Material 3 arena background and crisp boundary rail indicators */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { getMinCombo } = BZ;

  function drawArenaBackground(ctx, rect, run, pal, settings) {
    const { x, y, w, h } = rect;

    /* Clean flat solid background (no grids, no glows, no gradients) */
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    /* Paddle column rails when Aura, Opportunity window, or Helium is active */
    if (run && settings.paddleRails && (run.perks.aura || run.perks.opportunity || run.perks.helium)) {
      const px = Math.round(x + (run.paddle.x - run.paddle.w * 0.5) * w);
      const pw = Math.round(run.paddle.w * w);
      ctx.fillStyle = pal.isLight ? 'rgba(0, 0, 0, 0.04)' : 'rgba(255, 255, 255, 0.035)';
      ctx.fillRect(px, y, pw, h);
      ctx.strokeStyle = pal.rail;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px + 0.5, y);
      ctx.lineTo(px + 0.5, y + h);
      ctx.moveTo(px + pw - 0.5, y);
      ctx.lineTo(px + pw - 0.5, y + h);
      ctx.stroke();
    }

    /* Crisp 1px vertical boundary rails with accurate danger threshold (> minCombo) */
    const comboActive = Boolean(run && run.combo > getMinCombo(run.perks));
    const dashOff = run ? (run.levelTimeMs * 0.025) % 12 : 0;
    const leftDanger = comboActive && Boolean(run.perks.leftlava || run.perks.trampoline);
    const rightDanger = comboActive && Boolean(run.perks.rightlava || run.perks.trampoline);
    const topDanger = comboActive && Boolean(run.perks.skylava || run.perks.trampoline);
    const floorRisk = comboActive && Boolean(run.perks.compound);
    const wrapSides = Boolean(run && run.perks.wrapwalls);
    const wrapTop = Boolean(run && run.perks.wraptop);

    const drawEdge = (x1, y1, x2, y2, color, dashed = false) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = dashed ? 2 : 1;
      if (dashed) {
        ctx.setLineDash([6, 6]);
        ctx.lineDashOffset = -dashOff;
      }
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    };

    /* Side rails extend down through the bottom drop zone; horizontal line marks paddle level */
    const railEndY = Math.max(y + h, ctx.canvas.height);
    if (!run || (run.perks.leftlava || 0) < 2) {
      drawEdge(x - 0.5, y, x - 0.5, railEndY, leftDanger ? '#ef3340' : wrapSides ? '#4d96ff' : pal.rail, leftDanger || wrapSides);
    }
    if (!run || (run.perks.rightlava || 0) < 2) {
      drawEdge(x + w + 0.5, y, x + w + 0.5, railEndY, rightDanger ? '#ef3340' : wrapSides ? '#4d96ff' : pal.rail, rightDanger || wrapSides);
    }
    if (!run || (run.perks.skylava || 0) < 2) {
      drawEdge(x, y - 0.5, x + w, y - 0.5, topDanger ? '#ef3340' : wrapTop ? '#38d9ff' : pal.rail, topDanger || wrapTop);
    }
    drawEdge(x, y + h + 0.5, x + w, y + h + 0.5, floorRisk ? '#ef3340' : pal.rail, floorRisk);
  }

  Object.assign(BZ, { drawArenaBackground });
})();
