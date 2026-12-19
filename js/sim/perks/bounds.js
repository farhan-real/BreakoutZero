/* Playfield boundary and paddle surface curve helpers */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  /* Max bounce angle from vertical (radians). A mirror tilted at angle/2
     reflects a straight-falling ball along angle. */
  const PADDLE_MAX_BOUNCE_RAD = 1.12;

  function getArenaBoundsX(run) {
    const m = Math.min(0.14, (run?.perks?.sidemargin || 0) * 0.06);
    return { left: m, right: 1 - m };
  }

  function getPaddleCurveK(perks) {
    const c = perks?.concave || 0;
    const halfMax = PADDLE_MAX_BOUNCE_RAD * 0.5;
    return c ? (-halfMax / (1 + c)) : halfMax;
  }

  function paddleCurveOffset(t, halfW, k) {
    if (Math.abs(k) < 1e-6) return 0;
    return -(halfW / k) * Math.log(Math.cos(k * t));
  }

  function getPaddleTopMetrics(pad, perks) {
    const halfW = Math.max(0.02, pad.w * 0.5);
    const bot = pad.y + pad.h * 0.5;
    const k = getPaddleCurveK(perks);
    const edgeOffset = paddleCurveOffset(1, halfW, k);
    let centerY;
    if (k >= 0) {
      const edgeRim = Math.min(pad.h * 0.28, 0.008);
      centerY = bot - Math.max(pad.h, edgeOffset + edgeRim);
    } else {
      centerY = bot - Math.max(pad.h * 0.72, 0.024);
    }
    return { halfW, bot, k, centerY, edgeY: centerY + edgeOffset };
  }

  function getPaddleSurfaceY(pad, perks, worldX) {
    const m = getPaddleTopMetrics(pad, perks);
    const t = Math.max(-1, Math.min(1, (worldX - pad.x) / m.halfW));
    return m.centerY + paddleCurveOffset(t, m.halfW, m.k);
  }

  Object.assign(BZ, {
    PADDLE_MAX_BOUNCE_RAD,
    getArenaBoundsX,
    getPaddleCurveK,
    paddleCurveOffset,
    getPaddleTopMetrics,
    getPaddleSurfaceY
  });
})();
