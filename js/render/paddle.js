/* Draws extra life bars, curved paddle with combo label, and orbiters */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { formatScore, isPaddleImmaterial, getPaddleTopMetrics } = BZ;
  const CANVAS_MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

  function drawPaddleAndHelpers(ctx, rect, run, pal, settings, comboActive, dashOffset) {
    const { x, y, s } = rect;
    const p = run.perks;
    const pad = run.paddle;

    if (run.lives > 0) {
      const pw = pad.w * s;
      const barW = Math.round(pw * 0.9);
      const barH = Math.max(2, Math.round(s * 0.004));
      const barX = Math.round(x + pad.x * s - pw * 0.45);
      ctx.globalAlpha = run.balls.length > 1 ? 0.25 : 1;
      ctx.fillStyle = pal.paddle;
      for (let l = 0; l < run.lives; l++) {
        ctx.fillRect(barX, Math.round(y + (pad.y + pad.h * 0.5 + 0.01 + l * 0.01) * s), barW, barH);
      }
      ctx.globalAlpha = 1;
    }

    const px = x + (pad.x - pad.w * 0.5) * s;
    const bounceOff = (pad.hitBounce || 0) * Math.max(2, s * 0.008);
    const pw = pad.w * s;
    const ph = Math.max(12, pad.h * s);
    const pm = getPaddleTopMetrics(pad, p);
    const centerTopPx = y + pm.centerY * s + bounceOff;
    const edgeTopPx = y + pm.edgeY * s + bounceOff;
    const ctrlTopPx = centerTopPx - pm.drop * s;
    const botPx = y + pm.bot * s + bounceOff;
    const centerH = Math.max(12, botPx - centerTopPx);
    const br = Math.max(1, Math.min(3, (botPx - edgeTopPx) * 0.25));
    const passiveDim = p.stillhands > 0 && isPaddleImmaterial(run);

    if (passiveDim) ctx.globalAlpha = 0.35;
    ctx.fillStyle = (pad.catchFlash || 0) > 0.35 ? '#ffd43b' : pal.paddle;
    ctx.beginPath();
    ctx.moveTo(px, edgeTopPx);
    ctx.quadraticCurveTo(px + pw * 0.5, ctrlTopPx, px + pw, edgeTopPx);
    ctx.lineTo(px + pw, botPx - br);
    ctx.quadraticCurveTo(px + pw, botPx, px + pw - br, botPx);
    ctx.lineTo(px + br, botPx);
    ctx.quadraticCurveTo(px, botPx, px, botPx - br);
    ctx.closePath();
    ctx.fill();

    if (comboActive && p.notouch) {
      ctx.strokeStyle = '#ef3340';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 5]);
      ctx.lineDashOffset = dashOffset;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (run.combo > 1 && !passiveDim) {
      const label = `x${formatScore(run.combo, settings.shortNumbers)}`;
      const fontPx = Math.max(12, Math.min(Math.round(ph * 0.85), Math.round(centerH * 0.72)));
      const coinDotR = Math.max(3, Math.round(fontPx * 0.28));
      const approxTextW = label.length * fontPx * 0.6;
      const fitsDot = (approxTextW + coinDotR * 3.2) < pw;
      const centerX = px + pw * 0.5;
      const centerY = (centerTopPx + botPx) * 0.5 + 1;
      ctx.globalAlpha = comboActive ? 1 : 0.38;
      ctx.font = `800 ${fontPx}px ${CANVAS_MONO}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (fitsDot) {
        ctx.fillStyle = '#ffd43b';
        ctx.beginPath();
        ctx.arc(centerX - approxTextW * 0.5 - coinDotR * 0.9, centerY - 0.5, coinDotR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = (pad.catchFlash || 0) > 0.35 ? '#10141c' : pal.paddleText;
        ctx.fillText(label, centerX + coinDotR * 0.85, centerY);
      } else {
        ctx.fillStyle = (pad.catchFlash || 0) > 0.35 ? '#10141c' : pal.paddleText;
        ctx.fillText(label, centerX, centerY);
      }
    }
    ctx.globalAlpha = 1;

    if (p.paddlehelper && run.launched) {
      const orbitRx = pad.w * 0.54 + 0.02;
      const orbR = Math.max(4, s * 0.01);
      ctx.fillStyle = pal.paddle;
      ctx.beginPath();
      for (let d = 0; d < p.paddlehelper; d++) {
        const a = run.orbitAngle + (Math.PI * 2 * d) / p.paddlehelper;
        const ox = x + (pad.x + Math.cos(a) * orbitRx) * s;
        const oy = y + (pad.y - 0.02 + Math.sin(a) * 0.044) * s;
        ctx.moveTo(ox + orbR, oy);
        ctx.arc(ox, oy, orbR, 0, Math.PI * 2);
      }
      ctx.fill();
    }
  }

  Object.assign(BZ, { drawPaddleAndHelpers });
})();
