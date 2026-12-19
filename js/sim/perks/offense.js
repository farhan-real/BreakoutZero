/* Offensive blast, mortar, aftershock, beam, and echo perk handlers */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { addCombo, spawnShockwave, spawnBeam } = BZ;

  function firePlusMortar(run, settings, sound) {
    const p = run.perks;
    if (!p.mortar || run.aliveCount <= 0) return;
    run.mortarBounces = (run.mortarBounces || 0) + 1;
    const every = Math.max(2, 6 - p.mortar);
    if (run.mortarBounces < every) return;
    run.mortarBounces = 0;

    let topRow = Infinity;
    for (let i = 0; i < run.bricks.length; i++) {
      const b = run.bricks[i];
      if (b.alive && b.gy < topRow) topRow = b.gy;
    }
    const rowBricks = run.bricks.filter((b) => b.alive && b.gy === topRow);
    if (rowBricks.length === 0) return;
    const target = rowBricks[Math.floor(Math.random() * rowBricks.length)];
    run.pools.lasers.push({ x: target.x + target.w * 0.5, y: run.paddle.y - 0.02, vy: -1.45, hp: 1 });
    spawnBeam(run, run.paddle.x, run.paddle.y - 0.02, target.x + target.w * 0.5, target.y + target.h * 0.5, '#ff7b29');
    sound?.laser(run.paddle.x);
  }

  function onPlusExplosion(run, cx, cy, worldR, settings, sound) {
    const p = run.perks;
    if (p.chainboost) {
      run.chainBlastCount = (run.chainBlastCount || 0) + 1;
      addCombo(run, 2 * run.chainBlastCount * p.chainboost, cx, cy, settings, sound);
    }
    if (p.aftershock) {
      if (!run.aftershocks) run.aftershocks = [];
      run.aftershocks.push({ x: cx, y: cy, r: worldR * 0.72, delay: 0.45, level: p.aftershock });
    }
    if (p.goldenbomb && run.bricks.length > 0) {
      const dummy = { x: cx - 0.02, y: cy - 0.02, w: 0.04, h: 0.04, color: '#ffd43b' };
      BZ.spawnCoinsForBrick?.(run, dummy, 4 * p.goldenbomb, settings, null);
    }
    if (p.novabomb && Math.random() < Math.min(0.65, 0.25 * p.novabomb)) {
      const candidates = run.bricks.filter((b) => b.alive && !b.isBomb && !b.isSteel && Math.hypot((b.x + b.w * 0.5) - cx, (b.y + b.h * 0.5) - cy) <= worldR * 2.1);
      if (candidates.length > 0) {
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        pick.isBomb = true;
        pick.color = '#141720';
        pick.hp = 1;
        pick.maxHp = 1;
        run.aliveCount = Math.max(0, run.aliveCount - 1);
      }
    }
  }

  function stepPlusSpecials(run, dt, settings, sound) {
    if (!run.aftershocks || run.aftershocks.length === 0) return;
    for (let i = run.aftershocks.length - 1; i >= 0; i--) {
      const a = run.aftershocks[i];
      a.delay -= dt;
      if (a.delay > 0) continue;
      run.aftershocks.splice(i, 1);
      spawnShockwave(run, a.x, a.y, a.r, '#ff7b29', 0.28);
      for (let k = 0; k < run.bricks.length; k++) {
        const nb = run.bricks[k];
        if (!nb.alive) continue;
        if (Math.hypot((nb.x + nb.w * 0.5) - a.x, (nb.y + nb.h * 0.5) - a.y) <= a.r) {
          BZ.damageBrick?.(run, nb, a.level >= 3 ? 2 : 1, null, 'blast', true, settings, sound);
        }
      }
      for (let c = 0; c < run.coins.length; c++) {
        const coin = run.coins[c];
        const dx = coin.x - a.x;
        const dy = coin.y - a.y;
        const d = Math.hypot(dx, dy);
        if (d > 0.001 && d < a.r * 1.6) {
          coin.vx += (dx / d) * 0.45;
          coin.vy += (dy / d) * 0.45;
        }
      }
    }
  }

  Object.assign(BZ, { firePlusMortar, onPlusExplosion, stepPlusSpecials });
})();
