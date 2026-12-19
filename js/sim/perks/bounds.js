/* Playfield boundary and horizontal margin perk helpers */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  function getArenaBoundsX(run) {
    const m = Math.min(0.14, (run?.perks?.sidemargin || 0) * 0.06);
    return { left: m, right: 1 - m };
  }

  Object.assign(BZ, { getArenaBoundsX });
})();
