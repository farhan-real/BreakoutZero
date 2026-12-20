/* Playfield background and side/top rail lines */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { getMinCombo, getArenaBoundsX } = BZ;

  function drawArenaBackground(ctx, rect, run, pal, settings) {
    const { x, y, w, h } = rect;
    const cw = ctx.canvas.width;
    const ch = ctx.canvas.height;

    /* Flat solid background */
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, cw, ch);

    /* Paddle column rails when Aura, Opportunity window, Gentle bounce, or Helium is active */
    if (run && settings.paddleRails && (run.perks.spotlight || run.perks.sweetspot || run.perks.gentlebounce || run.perks.helium)) {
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

    const comboActive = Boolean(run && run.combo > getMinCombo(run.perks));
    const dashOff = run ? -((run.levelTimeMs * 0.025) % 12) : 0;
    const leftDanger = comboActive && Boolean(run.perks.noleftwall || run.perks.paddlerhythm);
    const rightDanger = comboActive && Boolean(run.perks.norightwall || run.perks.paddlerhythm);
    const topDanger = comboActive && Boolean(run.perks.lowceiling || run.perks.paddlerhythm);
    const floorRisk = comboActive && Boolean(run.perks.zerowaste);
    const wrapSides = Boolean(run && run.perks.wrapsides);
    const wrapTop = Boolean(run && run.perks.wrapup);

    const railEndY = Math.max(y + h, ch);
    const bounds = run && getArenaBoundsX ? getArenaBoundsX(run) : { left: 0, right: 1 };
    const leftRailX = x + bounds.left * w;
    const rightRailX = x + bounds.right * w;
    if (run && bounds.left > 0) {
      ctx.fillStyle = pal.isLight ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.04)';
      ctx.fillRect(x, y, bounds.left * w, railEndY - y);
      ctx.fillRect(rightRailX, y, (1 - bounds.right) * w, railEndY - y);
    }

    const drawLeft = !run || (run.perks.noleftwall || 0) < 2;
    const drawRight = !run || (run.perks.norightwall || 0) < 2;
    const drawTop = !run || (run.perks.lowceiling || 0) < 2;

    const leftDash = leftDanger || wrapSides;
    const rightDash = rightDanger || wrapSides;
    const topDash = topDanger || wrapTop;

    /* Batch plain solid rails in one stroke call */
    let hasSolid = false;
    ctx.beginPath();
    if (drawLeft && !leftDash) { ctx.moveTo(leftRailX - 0.5, y); ctx.lineTo(leftRailX - 0.5, railEndY); hasSolid = true; }
    if (drawRight && !rightDash) { ctx.moveTo(rightRailX + 0.5, y); ctx.lineTo(rightRailX + 0.5, railEndY); hasSolid = true; }
    if (drawTop && !topDash) { ctx.moveTo(x, y - 0.5); ctx.lineTo(x + w, y - 0.5); hasSolid = true; }
    if (!floorRisk) { ctx.moveTo(x, y + h + 0.5); ctx.lineTo(x + w, y + h + 0.5); hasSolid = true; }
    if (hasSolid) {
      ctx.strokeStyle = pal.rail;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    /* Draw dashed danger/portal rails only when active */
    if (leftDash || rightDash || topDash || floorRisk) {
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = dashOff;
      const drawDash = (x1, y1, x2, y2, color) => {
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      };
      if (drawLeft && leftDash) drawDash(leftRailX - 0.5, y, leftRailX - 0.5, railEndY, leftDanger ? '#ef3340' : '#4d96ff');
      if (drawRight && rightDash) drawDash(rightRailX + 0.5, y, rightRailX + 0.5, railEndY, rightDanger ? '#ef3340' : '#4d96ff');
      if (drawTop && topDash) drawDash(x, y - 0.5, x + w, y - 0.5, topDanger ? '#ef3340' : '#38d9ff');
      if (floorRisk) drawDash(x, y + h + 0.5, x + w, y + h + 0.5, '#ef3340');
      ctx.setLineDash([]);
    }

    /* Launch hint before the first shot */
    if (run && !run.launched && settings.extraBottomSpace !== false && ch > y + h + 32) {
      const hintY = y + h + (ch - (y + h)) * 0.48;
      const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      const label = isTouch ? 'Hold & drag to launch' : 'Click or Space to launch';
      const fontPx = Math.max(14, Math.round(Math.min(21, w * 0.044)));
      ctx.fillStyle = pal.isLight ? 'rgba(0,0,0,0.52)' : 'rgba(255,255,255,0.52)';
      ctx.font = `700 ${fontPx}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x + w * 0.5, hintY);
    }
  }

  Object.assign(BZ, { drawArenaBackground });
})();
