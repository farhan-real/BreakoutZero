/* Brick damage, bomb blasts, Ottawa treaty, Fumes, Chain shock, and cleanup */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    RAINBOW_HEXES,
    resetCombo,
    getCoinMultiplier,
    applyBrickComboEffects,
    spawnBurst,
    spawnImplosionBurst,
    spawnBrickFlash,
    spawnShockwave,
    spawnBeam,
    addShake,
    triggerHaptic,
    spawnCoinsForBrick
  } = BZ;

  function triggerExplosion(run, cx, cy, gx, gy, settings, sound) {
    const p = run.perks;
    const radiusCells = 1 + (p.kaboom || 0) + Math.max(0, (p.implosion || 0) - 1);
    const worldR = (radiusCells + 0.65) * run.cellW;

    sound?.explosion(cx);
    addShake(run, settings, p.kaboom ? 0.022 : 0.014);
    triggerHaptic(settings, 24);
    spawnShockwave(run, cx, cy, worldR * 1.25, '#ff7b29', 0.34);
    if (p.implosion) {
      spawnImplosionBurst(run, settings, cx, cy, '#ffffff', p.kaboom ? 24 : 16);
    } else {
      spawnBurst(run, settings, cx, cy, '#ffffff', p.kaboom ? 24 : 16, 0.92);
    }
    if (p.zen) resetCombo(run, cx, cy, 'explosion', settings, sound);

    const forceSign = p.implosion ? -1 : 1;
    const blastForce = (p.kaboom ? 1.55 : 1.05) * forceSign;
    for (let i = 0; i < run.coins.length; i++) {
      const c = run.coins[i];
      c.stuckBrickId = -1;
      const dx = c.x - cx;
      const dy = c.y - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.001 && dist < worldR * 2.6) {
        const falloff = 1 - dist / (worldR * 2.6);
        c.vx += (dx / dist) * blastForce * falloff;
        c.vy += (dy / dist) * blastForce * falloff;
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
        if (nb.isBomb && !p.instantblast) {
          run.pendingBlasts.push({ brick: nb, delay: 0.08 });
        } else {
          damageBrick(run, nb, 99, null, 'blast', true, settings, sound);
        }
      }
    }
  }

  function damageBrick(run, brick, dmg, ball, hitSide, isExplosion, settings, sound) {
    if (!brick || !brick.alive) return false;
    const p = run.perks;
    const cx = brick.x + brick.w * 0.5;
    const cy = brick.y + brick.h * 0.5;

    /* Soft brush paints a mismatched brick instead of breaking it */
    if (ball && !isExplosion && !brick.isBomb && !brick.isSteel && ball.softBrushLeft > 0 && ball.color !== brick.color) {
      ball.softBrushLeft--;
      brick.color = ball.color;
      brick.hitFlash = 1;
      spawnBrickFlash(run, cx, cy, brick.w, ball.color, 0.14);
      sound?.colorChange(cx);
      return false;
    }

    /* Sapper turns first N bricks per volley into bombs (Lv 2 plants 2 bombs) */
    if (ball && p.sapper && (ball.sapperLeft || 0) > 0 && !brick.isBomb && !isExplosion) {
      ball.sapperLeft--;
      brick.isBomb = true;
      brick.color = '#141720';
      brick.hp = 1;
      brick.maxHp = 1;
      brick.hitFlash = 1;
      spawnBurst(run, settings, cx, cy, '#ff7b29', 7, 0.38);
      sound?.brickChip(cx);
      return false;
    }

    if (dmg <= 0) {
      sound?.brickChip(cx);
      return false;
    }

    brick.hp -= dmg;
    brick.hitFlash = 1;

    if (brick.hp > 0) {
      sound?.brickChip(cx);
      spawnBrickFlash(run, cx, cy, brick.w, brick.color === '#ffffff' ? '#999999' : '#ffffff', 0.14);
      spawnBurst(run, settings, cx, cy, brick.color, 5, 0.32);
      return false;
    }

    brick.alive = false;
    run.aliveCount--;
    run.stats.bricksBroken++;
    run.novaCounter++;

    const wasBomb = brick.isBomb;
    applyBrickComboEffects(run, brick, ball, hitSide, isExplosion, settings, sound);

    /* Ottawa treaty disarms adjacent bombs */
    if (p.ottawa && !wasBomb) {
      let disarms = p.ottawa;
      for (let dy = -1; dy <= 1 && disarms > 0; dy++) {
        for (let dx = -1; dx <= 1 && disarms > 0; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = brick.gx + dx;
          const ny = brick.gy + dy;
          if (nx < 0 || ny < 0 || nx >= run.gridSize || ny >= run.gridSize) continue;
          const nb = run.grid[ny * run.gridSize + nx];
          if (nb && nb.alive && nb.isBomb) {
            nb.isBomb = false;
            nb.color = brick.color;
            nb.hp = 1 + (p.sturdybricks || 0);
            nb.maxHp = nb.hp;
            sound?.colorChange(nb.x + nb.w * 0.5);
            disarms--;
          }
        }
      }
    }

    /* Fumes paints bricks above (and in row at lvl 2) */
    if (p.fumes && !wasBomb && !brick.isSteel) {
      for (let y = 0; y < brick.gy; y++) {
        const nb = run.grid[y * run.gridSize + brick.gx];
        if (nb && nb.alive && !nb.isBomb && !nb.isSteel) nb.color = brick.color;
      }
      if (p.fumes >= 2) {
        for (let x = 0; x < run.gridSize; x++) {
          const nb = run.grid[brick.gy * run.gridSize + x];
          if (nb && nb.alive && !nb.isBomb && !nb.isSteel) nb.color = brick.color;
        }
      }
    }

    if (ball && !wasBomb && !brick.isSteel && !p.discoball) {
      if (ball.color !== brick.color && (p.pickyeater || p.piercecolor || p.varieddiet)) {
        spawnBurst(run, settings, ball.x, ball.y, brick.color, 6, 0.34);
      }
      ball.color = brick.color;
    }

    const mult = getCoinMultiplier(run);
    const coinCount = Math.max(1, Math.round(run.combo * mult));
    spawnCoinsForBrick(run, brick, coinCount, settings, ball);

    const shardCount = wasBomb ? 14 : 6 + Math.min(run.combo, 26);
    spawnBurst(run, settings, cx, cy, brick.color, shardCount, wasBomb ? 0.68 : 0.52);
    spawnBrickFlash(run, cx, cy, brick.w, brick.color, 0.14);
    sound?.brickBreak(run.combo, cx);
    addShake(run, settings, 0.0024);

    if (wasBomb) {
      triggerExplosion(run, cx, cy, brick.gx, brick.gy, settings, sound);
    }

    if (p.lightning && !isExplosion) {
      let arcs = p.lightning;
      const hitList = [];
      for (let i = 0; i < run.bricks.length && arcs > 0; i++) {
        const nb = run.bricks[i];
        if (!nb.alive) continue;
        const dist = Math.hypot(nb.gx - brick.gx, nb.gy - brick.gy);
        if (dist > 0 && dist <= 2.3) {
          spawnBeam(run, cx, cy, nb.x + nb.w * 0.5, nb.y + nb.h * 0.5, '#9ec5fe');
          sound?.lightning(cx);
          hitList.push(nb);
          damageBrick(run, nb, 1, null, 'arc', true, settings, sound);
          arcs--;
        }
      }
      /* Lightning Lv 3+: forks to a second hop from the first hit brick */
      if (p.lightning >= 3 && hitList.length > 0) {
        const origin = hitList[0];
        for (let i = 0; i < run.bricks.length; i++) {
          const nb = run.bricks[i];
          if (!nb.alive) continue;
          const d2 = Math.hypot(nb.gx - origin.gx, nb.gy - origin.gy);
          if (d2 > 0 && d2 <= 2.3) {
            spawnBeam(run, origin.x + origin.w * 0.5, origin.y + origin.h * 0.5, nb.x + nb.w * 0.5, nb.y + nb.h * 0.5, '#9ec5fe');
            damageBrick(run, nb, 1, null, 'arc', true, settings, sound);
            break;
          }
        }
      }
    }

    const novaThresh = p.shockwave >= 2 ? 9 : 12;
    if (p.shockwave && run.novaCounter >= novaThresh) {
      run.novaCounter = 0;
      const novaR = 0.16 + p.shockwave * 0.05;
      spawnShockwave(run, cx, cy, novaR, '#9ec5fe', 0.34);
      for (let i = 0; i < run.bricks.length; i++) {
        const nb = run.bricks[i];
        if (!nb.alive) continue;
        const d = Math.hypot((nb.x + nb.w * 0.5) - cx, (nb.y + nb.h * 0.5) - cy);
        if (d <= novaR) damageBrick(run, nb, 1, null, 'nova', true, settings, sound);
      }
      if (p.shockwave >= 2) {
        for (let i = 0; i < run.coins.length; i++) {
          const c = run.coins[i];
          c.vx += (run.paddle.x - c.x) * 1.4;
          c.vy += 0.35;
        }
      }
    }

    if (p.respawn && !wasBomb && run.aliveCount > 2 && Math.random() < 0.15 * p.respawn) {
      run.respawnQueue.push({ brick, timer: 4.0 });
    }

    if (p.cleanup && run.aliveCount > 0 && run.aliveCount <= p.cleanup) {
      for (let i = 0; i < run.bricks.length; i++) {
        if (run.bricks[i].alive) {
          damageBrick(run, run.bricks[i], 99, null, 'cleanup', true, settings, sound);
        }
      }
    }

    return true;
  }

  function cycleRainbowColor(index) {
    return RAINBOW_HEXES[index % RAINBOW_HEXES.length];
  }

  Object.assign(BZ, { triggerExplosion, damageBrick, cycleRainbowColor });
})();
