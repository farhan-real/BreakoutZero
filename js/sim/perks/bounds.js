/* Playfield boundary and paddle surface curve helpers */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  function getArenaBoundsX(run) {
    const m = Math.min(0.14, (run?.perks?.sidegutter || 0) * 0.06);
    return { left: m, right: 1 - m };
  }

  function getPaddleBounceAngle(offset, perks) {
    const c = perks?.concavepaddle || 0;
    const directed = c ? (-offset / (1 + c)) : offset;
    return Math.atan(directed);
  }

  function getPaddleTopMetrics(pad, perks) {
    const halfW = Math.max(0.02, pad.w * 0.5);
    const bot = pad.y + pad.h * 0.5;
    const c = perks?.concavepaddle || 0;
    let centerY;
    let edgeY;
    if (c > 0) {
      const edgeH = pad.h * 1.25;
      const dip = Math.min(pad.h * 0.55, pad.h * (0.125 * c + 0.0625));
      edgeY = bot - edgeH;
      centerY = bot - (edgeH - dip);
    } else {
      centerY = bot - pad.h * 1.125;
      edgeY = bot - pad.h * 0.75;
    }
    return { halfW, bot, centerY, edgeY, drop: edgeY - centerY };
  }

  function getPaddleSurfaceY(pad, perks, worldX) {
    const m = getPaddleTopMetrics(pad, perks);
    const t = Math.max(-1, Math.min(1, (worldX - pad.x) / m.halfW));
    return m.centerY + m.drop * t * t;
  }

  Object.assign(BZ, {
    getArenaBoundsX,
    getPaddleBounceAngle,
    getPaddleTopMetrics,
    getPaddleSurfaceY
  });
})();
