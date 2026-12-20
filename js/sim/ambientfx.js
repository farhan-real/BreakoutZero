/* Ambient hazard embers, portal motes, and directional cue sparks */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { ARENA_H, getMinCombo, getArenaBoundsX, pushParticle } = BZ;

  function stepAmbientFx(run, dt, settings) {
    const density = (settings?.particleDensity ?? 100) / 100;
    if (density <= 0 || !run.launched || run.aliveCount <= 0) return;

    const p = run.perks;
    const minC = getMinCombo(p);
    const comboGain = Math.max(0, run.combo - minC);
    const bounds = getArenaBoundsX ? getArenaBoundsX(run) : { left: 0, right: 1 };
    const spanX = Math.max(0.2, bounds.right - bounds.left);
    const emberChance = comboGain > 0 ? Math.min(0.85, comboGain * dt * 1.4 * density) : 0;

    if (emberChance > 0) {
      if ((p.lowceiling || 0) === 1 && Math.random() < emberChance) {
        pushParticle(run.pools, bounds.left + Math.random() * spanX, 0.008, (Math.random() - 0.5) * 0.16, 0.18, 0.0055, 0.18 + Math.random() * 0.12, '#ff3b3b', true);
      }
      if ((p.noleftwall || 0) === 1 && Math.random() < emberChance) {
        pushParticle(run.pools, bounds.left + 0.008, Math.random() * ARENA_H, 0.18, (Math.random() - 0.5) * 0.16, 0.0055, 0.18 + Math.random() * 0.12, '#ff3b3b', true);
      }
      if ((p.norightwall || 0) === 1 && Math.random() < emberChance) {
        pushParticle(run.pools, bounds.right - 0.008, Math.random() * ARENA_H, -0.18, (Math.random() - 0.5) * 0.16, 0.0055, 0.18 + Math.random() * 0.12, '#ff3b3b', true);
      }
      if (p.zerowaste && Math.random() < emberChance) {
        const ex = bounds.left + Math.random() * spanX;
        if (Math.abs(ex - run.paddle.x) > run.paddle.w * 0.5) {
          pushParticle(run.pools, ex, ARENA_H - 0.008, (Math.random() - 0.5) * 0.14, -0.16, 0.0055, 0.2, '#ff3b3b', true);
        }
      }
      if (p.notouch && Math.random() < emberChance * 0.9) {
        const ox = (Math.random() - 0.5) * run.paddle.w;
        pushParticle(run.pools, run.paddle.x + ox, run.paddle.y - run.paddle.h * 0.5, ox * 0.6, -0.16, 0.005, 0.16, '#ff3b3b', true);
      }
      /* Exposed forbidden brick-side sparks for directional combo perks */
      if ((p.leftflank || p.rightflank) && Math.random() < emberChance * 0.6 && run.bricks.length > 0) {
        const br = run.bricks[Math.floor(Math.random() * run.bricks.length)];
        if (br.alive && !br.isBomb) {
          const dir = p.leftflank ? 1 : -1;
          const nx = br.gx + dir;
          const occupied = nx >= 0 && nx < run.gridSize && run.grid[br.gy * run.gridSize + nx]?.alive;
          if (!occupied) {
            const sx = dir > 0 ? br.x + br.w + 0.006 : br.x - 0.006;
            const sy = br.y + Math.random() * br.h;
            pushParticle(run.pools, sx, sy, dir * 0.14, 0, 0.0045, 0.16, '#ff3b3b', true);
          }
        }
      }
    }

    /* Portal edge motes */
    const portalChance = Math.min(0.6, dt * 6 * density);
    if (p.wrapsides && (p.noleftwall || 0) < 2 && Math.random() < portalChance) {
      pushParticle(run.pools, bounds.left + 0.006, Math.random() * ARENA_H, 0.15, (Math.random() - 0.5) * 0.08, 0.005, 0.22, '#6262ea', true);
      pushParticle(run.pools, bounds.right - 0.006, Math.random() * ARENA_H, -0.15, (Math.random() - 0.5) * 0.08, 0.005, 0.22, '#6262ea', true);
    }
    if (p.wrapup && (p.lowceiling || 0) < 2 && Math.random() < portalChance * 0.7) {
      pushParticle(run.pools, bounds.left + Math.random() * spanX, 0.006, (Math.random() - 0.5) * 0.08, 0.14, 0.005, 0.2, '#38d9ff', true);
    }

    /* Gravity cue gold motes */
    if ((p.topgravity || p.leftgravity || p.rightgravity) && Math.random() < dt * 4 * density) {
      const gx = p.leftgravity ? bounds.left + 0.015 : p.rightgravity ? bounds.right - 0.015 : bounds.left + Math.random() * spanX;
      pushParticle(run.pools, gx, 0.02 + (p.topgravity ? 0 : Math.random() * 0.35), 0, 0.18, 0.005, 0.25, '#ffe02e', true);
    }
  }

  Object.assign(BZ, { stepAmbientFx });
})();
