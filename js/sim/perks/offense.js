/* Offensive blast, mortar, aftershock, beam, and echo perk handlers */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { addCombo, spawnShockwave, spawnBeam } = BZ;

  function firePlusMortar(run, settings, sound) {
    const p = run.perks;
    if (!p.topmortar || run.aliveCount <= 0) return;
    run.mortarBounces = (run.mortarBounces || 0) + 1;
    const every = Math.max(2, 6 - p.topmortar);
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
    BZ.trackEvent?.(run, 'mortarShot');
    sound?.laser(run.paddle.x);
  }

  function onPlusExplosion(run, cx, cy, worldR, settings, sound) {
    const p = run.perks;
    if (p.chainreaction) {
      run.chainBlastCount = (run.chainBlastCount || 0) + 1;
      addCombo(run, 2 * run.chainBlastCount * p.chainreaction, cx, cy, settings, sound);
    }
    if (p.aftershock) {
      if (!run.aftershocks) run.aftershocks = [];
      run.aftershocks.push({ x: cx, y: cy, r: worldR * 0.72, delay: 0.45, level: p.aftershock });
    }
    if (p.gildedblast && run.bricks.length > 0) {
      const dummy = { x: cx - 0.02, y: cy - 0.02, w: 0.04, h: 0.04, color: '#ffd43b' };
      BZ.spawnCoinsForBrick?.(run, dummy, 4 * p.gildedblast, settings, null);
    }
    if (p.clusterbomb && Math.random() < Math.min(0.65, 0.25 * p.clusterbomb)) {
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

  function firePhoenixSweep(run, settings, sound) {
    const p = run.perks;
    if (!p.foundationsacrifice) return;
    let botRow = -1;
    for (let i = 0; i < run.bricks.length; i++) {
      if (run.bricks[i].alive && run.bricks[i].gy > botRow) botRow = run.bricks[i].gy;
    }
    if (botRow < 0) return;
    for (let i = 0; i < run.bricks.length; i++) {
      const b = run.bricks[i];
      if (b.alive && b.gy === botRow) {
        BZ.damageBrick?.(run, b, 99, null, 'phoenix', true, settings, sound);
      }
    }
    spawnShockwave(run, 0.5, (botRow + 0.5) * run.cellH, 0.55, '#ff7b29', 0.36);
    BZ.trackEvent?.(run, 'phoenixSweep');
  }

  function onPlusDirectBreakOffense(run, brick, isExplosion, settings, sound) {
    const p = run.perks;
    if (p.crossblast && !isExplosion) {
      run.crossCounter = (run.crossCounter || 0) + 1;
      const every = Math.max(3, 8 - p.crossblast);
      if (run.crossCounter >= every) {
        run.crossCounter = 0;
        const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        for (let i = 0; i < dirs.length; i++) {
          const nx = brick.gx + dirs[i][0];
          const ny = brick.gy + dirs[i][1];
          if (nx < 0 || ny < 0 || nx >= run.gridSize || ny >= run.gridSize) continue;
          const nb = run.grid[ny * run.gridSize + nx];
          if (nb && nb.alive) BZ.damageBrick?.(run, nb, 1, null, 'cross', true, settings, sound);
        }
      }
    }
    if (p.rowsweep && !isExplosion) {
      let anyLeft = false;
      for (let x = 0; x < run.gridSize; x++) {
        const nb = run.grid[brick.gy * run.gridSize + x];
        if (nb && nb.alive && !nb.isBomb) { anyLeft = true; break; }
      }
      if (!anyLeft) {
        const dummy = { x: 0.45, y: brick.y, w: 0.1, h: brick.h, color: '#38d9ff' };
        BZ.spawnCoinsForBrick?.(run, dummy, 4 * p.rowsweep, settings, null);
        spawnBeam(run, 0, brick.y + brick.h * 0.5, 1, brick.y + brick.h * 0.5, '#38d9ff');
      }
    }
  }

  function onPlusWallOffense(run, settings, sound) {
    const p = run.perks;
    if (!p.echoshot || run.aliveCount <= 0) return;
    run.echoWalls = (run.echoWalls || 0) + 1;
    const every = Math.max(2, 5 - p.echoshot);
    if (run.echoWalls >= every) {
      run.echoWalls = 0;
      run.pools.lasers.push({ x: run.paddle.x, y: run.paddle.y - 0.02, vy: -1.35, hp: 1 });
      BZ.trackEvent?.(run, 'echoShot');
      sound?.laser(run.paddle.x);
    }
  }

  Object.assign(BZ, { firePlusMortar, onPlusExplosion, stepPlusSpecials, firePhoenixSweep, onPlusDirectBreakOffense, onPlusWallOffense });
})();
