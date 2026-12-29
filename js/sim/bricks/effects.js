/* Bomb explosion, chain shock, shockwave, and rainbow helpers for bricks */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    RAINBOW_HEXES,
    resetCombo,
    spawnBurst,
    spawnImplosionBurst,
    spawnExplosionFx,
    spawnShockwave,
    spawnBeam,
    addShake,
    triggerHaptic,
    onPlusExplosion
  } = BZ;

  function triggerExplosion(run, cx, cy, gx, gy, ball, settings, sound) {
    const p = run.perks;
    const radiusCells = 1 + (p.blastradius || 0) + Math.max(0, (p.vacuumblast || 0) - 1);
    const worldR = (radiusCells + 0.5) * run.cellW;

    sound?.explosion(cx);
    addShake(run, settings, p.blastradius ? 0.012 : 0.008);
    triggerHaptic(settings, 18);

    if (spawnExplosionFx) {
      spawnExplosionFx(run, settings, cx, cy, worldR, Boolean(p.vacuumblast), Boolean(p.blastradius));
    } else if (p.vacuumblast) {
      spawnImplosionBurst(run, settings, cx, cy, '#ffffff', p.blastradius ? 18 : 12);
    } else {
      spawnBurst(run, settings, cx, cy, '#ffffff', p.blastradius ? 18 : 12, 0.72);
    }
    if (p.pacifist) {
      run.zenTimer = 0;
      resetCombo(run, cx, cy, 'explosion', settings, sound);
    }
    if (onPlusExplosion) onPlusExplosion(run, cx, cy, worldR, settings, sound);

    const forceSign = p.vacuumblast ? -1 : 1;
    const blastId = run.activeBlastId || BZ.startBlastGroup?.(run) || 0;
    BZ.trackEvent?.(run, 'bombDetonate');
    const blastForce = (p.blastradius ? 1.35 : 0.95) * forceSign;
    const coinBlastR = worldR * 2.4;
    const coinBlastR2 = coinBlastR * coinBlastR;
    const coins = run.coins;
    for (let i = 0; i < coins.length; i++) {
      const c = coins[i];
      c.stuckBrickId = -1;
      const dx = c.x - cx;
      const dy = c.y - cy;
      const d2 = dx * dx + dy * dy;
      if (d2 > 0.000001 && d2 < coinBlastR2) {
        const dist = Math.sqrt(d2);
        const falloff = (1 - dist / coinBlastR) * blastForce / dist;
        c.vx += dx * falloff;
        c.vy += dy * falloff;
      }
    }

    for (let dy = -radiusCells; dy <= radiusCells; dy++) {
      for (let dx = -radiusCells; dx <= radiusCells; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = gx + dx;
        const ny = gy + dy;
        if (nx < 0 || ny < 0 || nx >= run.gridSize || ny >= run.gridSize) continue;
        const nb = run.grid[ny * run.gridSize + nx];
        if (!nb || !nb.alive) continue;
        if (p.chainflash) {
          const prevBlast = run.activeBlastId;
          run.activeBlastId = blastId;
          BZ.damageBrick(run, nb, 1, ball, 'blast', true, settings, sound);
          run.activeBlastId = prevBlast;
        } else {
          run.pendingBlasts.push({ brick: nb, dmg: 1, ball, blastId, delay: 0.02 + Math.random() * 0.13 });
        }
      }
    }
  }

  function triggerBrickChainAndNova(run, brick, cx, cy, isExplosion, settings, sound) {
    const p = run.perks;
    const shockEvery = p.chainshock >= 2 ? 3 : 4;
    if (p.chainshock && !isExplosion && run.lightningCounter >= shockEvery) {
      run.lightningCounter = 0;
      const n = run.gridSize;
      let done = false;
      for (let dy = -1; dy <= 1 && !done; dy++) {
        for (let dx = -1; dx <= 1 && !done; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = brick.gx + dx;
          const ny = brick.gy + dy;
          if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue;
          const nb = run.grid[ny * n + nx];
          if (nb && nb.alive) {
            spawnBeam(run, cx, cy, nb.x + nb.w * 0.5, nb.y + nb.h * 0.5, '#9ec5fe');
            sound?.lightning(cx);
            BZ.damageBrick(run, nb, 1, null, 'arc', true, settings, sound);
            done = true;
          }
        }
      }
    }

    const novaThresh = p.shockwave >= 2 ? 16 : 20;
    if (p.shockwave && run.novaCounter >= novaThresh) {
      run.novaCounter = 0;
      const novaR = 0.11 + (p.shockwave - 1) * 0.02;
      const novaR2 = novaR * novaR;
      const span = Math.ceil(novaR / run.cellW) + 1;
      const n = run.gridSize;
      const minX = Math.max(0, brick.gx - span);
      const maxX = Math.min(n - 1, brick.gx + span);
      const minY = Math.max(0, brick.gy - span);
      const maxY = Math.min(n - 1, brick.gy + span);
      spawnShockwave(run, cx, cy, novaR, '#9ec5fe', 0.26);
      for (let gy = minY; gy <= maxY; gy++) {
        const rowOff = gy * n;
        for (let gx = minX; gx <= maxX; gx++) {
          const nb = run.grid[rowOff + gx];
          if (!nb || !nb.alive) continue;
          const dx = (nb.x + nb.w * 0.5) - cx;
          const dy = (nb.y + nb.h * 0.5) - cy;
          if (dx * dx + dy * dy <= novaR2) BZ.damageBrick(run, nb, 1, null, 'nova', true, settings, sound);
        }
      }
      if (p.shockwave >= 2) {
        const pullR2 = novaR2 * 3.24;
        const coins = run.coins;
        for (let i = 0; i < coins.length; i++) {
          const c = coins[i];
          const dx = c.x - cx;
          const dy = c.y - cy;
          if (dx * dx + dy * dy <= pullR2) {
            c.vx += (run.paddle.x - c.x) * 0.7;
            c.vy += 0.18;
          }
        }
      }
    }
  }

  function cycleRainbowColor(index) {
    return RAINBOW_HEXES[index % RAINBOW_HEXES.length];
  }

  Object.assign(BZ, { triggerExplosion, triggerBrickChainAndNova, cycleRainbowColor });
})();
