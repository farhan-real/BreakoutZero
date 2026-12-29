/* Brick damage, bomb blasts, Ottawa treaty, Fumes, Chain shock, and cleanup */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    getSoftFactor,
    getCoinMultiplier,
    capturePreBreakState,
    applyBrickComboEffects,
    spawnBurst,
    spawnBrickGlitch,
    addShake,
    spawnCoinsForBrick,
    triggerExplosion,
    triggerBrickChainAndNova,
    onPlusBrickBreak
  } = BZ;

  function damageBrick(run, brick, dmg, ball, hitSide, isExplosion, settings, sound) {
    if (!brick || !brick.alive) return false;
    const p = run.perks;
    const cx = brick.x + brick.w * 0.5;
    const cy = brick.y + brick.h * 0.5;

    /* Color coat paints a mismatched brick without breaking it */
    if (ball && !isExplosion && !brick.isBomb && !brick.isSteel && ball.softBrushLeft > 0 && ball.color !== brick.color) {
      ball.softBrushLeft--;
      brick.color = ball.color;
      brick.hitFlash = 1;
      BZ.trackEvent?.(run, 'paint');
      spawnBurst(run, settings, cx, cy, ball.color, 5, 0.28);
      if (settings?.comboPopups && BZ.spawnPopup) {
        BZ.spawnPopup(run, cx, cy, 'Painted', ball.color, false, -0.08, 0.78, 0.45);
      }
      sound?.colorChange(cx);
      return false;
    }

    if (dmg <= 0) {
      sound?.brickChip(cx);
      return false;
    }

    const firstBlood = p.openingstrike && (run.totalDirectBreaks || 0) < 3 && !isExplosion;
    const effDmg = (brick.isSteel && p.armorbreaker ? dmg + p.armorbreaker : dmg) + (firstBlood ? p.openingstrike : 0);
    const overkillAmt = Math.max(0, effDmg - brick.hp);
    brick.hp -= effDmg;

    if (brick.hp > 0) {
      brick.hitFlash = 1;
      if (ball && p.brittlehits && !ball.frostUsedVolley && !isExplosion) {
        ball.frostUsedVolley = true;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = brick.gx + dx;
            const ny = brick.gy + dy;
            if (nx < 0 || ny < 0 || nx >= run.gridSize || ny >= run.gridSize) continue;
            const nb = run.grid[ny * run.gridSize + nx];
            if (nb && nb.alive && nb.hp > 1 && !nb.isBomb) nb.hp = Math.max(1, nb.hp - 1);
          }
        }
      }
      sound?.brickChip(cx);
      spawnBurst(run, settings, cx, cy, brick.color, 5, 0.3);
      return false;
    }

    /* Capture pre-break board state BEFORE marking brick dead */
    const pre = capturePreBreakState(run, brick, ball);
    const wasBomb = brick.isBomb;
    const origColor = brick.color;

    brick.alive = false;
    brick.hitFlash = 0;
    if (!wasBomb) run.aliveCount--;
    run.stats.bricksBroken++;
    const blastChain = (isExplosion && run.activeBlastId)
      ? (BZ.recordBlastGroupHit?.(run, run.activeBlastId) || 0)
      : 0;
    BZ.trackBreak?.(run, hitSide, brick, ball, blastChain);
    run.novaCounter++;
    run.lightningCounter = (run.lightningCounter || 0) + 1;

    /* Coins spawn using current combo before combo increments */
    const mult = getCoinMultiplier(run);
    const steelMult = brick.isSteel && p.armorbreaker ? 2 * p.armorbreaker : 1;
    const coinCount = wasBomb ? 0 : Math.max(1, Math.round(run.combo * mult * steelMult));

    if (!wasBomb) {
      applyBrickComboEffects(run, brick, ball, hitSide, isExplosion, pre, settings, sound);
    }

    /* Ottawa treaty disarms 1 adjacent bomb per stack into a normal brick */
    if (p.bombsquad && !wasBomb && (!ball || ball.sapperLeft === (p.bombplanter || 0))) {
      let disarms = p.bombsquad;
      for (let dy = -1; dy <= 1 && disarms > 0; dy++) {
        for (let dx = -1; dx <= 1 && disarms > 0; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = brick.gx + dx;
          const ny = brick.gy + dy;
          if (nx < 0 || ny < 0 || nx >= run.gridSize || ny >= run.gridSize) continue;
          const nb = run.grid[ny * run.gridSize + nx];
          if (nb && nb.alive && nb.isBomb) {
            nb.isBomb = false;
            nb.color = origColor;
            nb.hp = 1 + (p.sturdybricks || 0);
            nb.maxHp = nb.hp;
            run.aliveCount++;
            BZ.trackEvent?.(run, 'bombDisarm');
            if (ball) ball.sapperLeft = 0;
            sound?.colorChange(nb.x + nb.w * 0.5);
            disarms--;
          }
        }
      }
    }

    /* Sapper replaces first N broken bricks per volley with live bombs */
    if (ball && p.bombplanter && (ball.sapperLeft || 0) > 0 && !wasBomb && !isExplosion) {
      ball.sapperLeft--;
      brick.alive = true;
      brick.isBomb = true;
      brick.isSteel = false;
      brick.color = '#141720';
      brick.hp = 1;
      brick.maxHp = 1;
      BZ.trackEvent?.(run, 'bombPlant');
    }

    /* Fumes paints bricks above (and in row at Lv 2+) */
    if (p.risingtint && !wasBomb && !brick.isSteel) {
      let paintedAny = false;
      for (let y = 0; y < brick.gy; y++) {
        const nb = run.grid[y * run.gridSize + brick.gx];
        if (nb && nb.alive && !nb.isBomb && !nb.isSteel && nb.color !== brick.color) {
          nb.color = brick.color;
          paintedAny = true;
        }
      }
      if (p.risingtint >= 2) {
        for (let x = 0; x < run.gridSize; x++) {
          const nb = run.grid[brick.gy * run.gridSize + x];
          if (nb && nb.alive && !nb.isBomb && !nb.isSteel && nb.color !== brick.color) {
            nb.color = brick.color;
            paintedAny = true;
          }
        }
      }
      if (paintedAny && settings?.comboPopups && BZ.spawnPopup) {
        BZ.spawnPopup(run, cx, cy, 'Painted', brick.color, false, -0.08, 0.78, 0.45);
      }
      if (paintedAny) BZ.trackEvent?.(run, 'paint');
    }

    /* Color sync across all balls when color perks are active */
    if (ball && !wasBomb && !brick.isSteel && !p.discoball) {
      if (p.colormatch || p.colorpierce || p.colorswap) {
        if (ball.color !== brick.color) {
          sound?.colorChange(ball.x);
          for (let i = 0; i < run.balls.length; i++) {
            run.balls[i].color = brick.color;
            spawnBurst(run, settings, run.balls[i].x, run.balls[i].y, brick.color, 5, 0.3);
          }
        }
      }
    }

    if (coinCount > 0) {
      spawnCoinsForBrick(run, brick, coinCount, settings, ball);
    }
    if (onPlusBrickBreak) onPlusBrickBreak(run, brick, origColor, wasBomb, ball, settings);
    if (BZ.onPlusDirectBreakOffense && !wasBomb) BZ.onPlusDirectBreakOffense(run, brick, isExplosion, settings, sound);
    if (!wasBomb && p.overkill && overkillAmt > 0 && BZ.addCombo) BZ.addCombo(run, overkillAmt * p.overkill, cx, cy, settings, sound);
    if (!wasBomb && firstBlood && BZ.addCombo) BZ.addCombo(run, 3 * p.openingstrike, cx, cy, settings, sound);
    if (!wasBomb && brick.isSteel && p.steelbounty && BZ.addCombo) BZ.addCombo(run, 5 * p.steelbounty, cx, cy, settings, sound);

    if (wasBomb) {
      triggerExplosion(run, cx, cy, brick.gx, brick.gy, ball, settings, sound);
      spawnBrickGlitch(run, brick, '#ffd43b');
    } else {
      const shardCount = 5 + Math.min(run.combo, 22);
      spawnBurst(run, settings, cx, cy, origColor, shardCount, 0.48);
      spawnBrickGlitch(run, brick, origColor);
      sound?.brickBreak(run.combo, cx);
      addShake(run, settings, 0.002);
    }

    triggerBrickChainAndNova(run, brick, cx, cy, isExplosion, settings, sound);

    /* Respawn diminishing probability (25% / 50% / 62.5% / 70%) with 3s / level delay */
    if (p.respawn && !wasBomb && !brick.alive && run.aliveCount > 0 && Math.random() < getSoftFactor(p.respawn)) {
      run.respawnQueue.push({ brick, timer: 3.0 / p.respawn });
    }

    if (p.autofinish && run.aliveCount > 0 && run.aliveCount <= p.autofinish) {
      for (let i = 0; i < run.bricks.length; i++) {
        const nb = run.bricks[i];
        if (nb.alive && !nb.isBomb) {
          damageBrick(run, nb, 99, null, 'cleanup', true, settings, sound);
        }
      }
    }

    return true;
  }

  Object.assign(BZ, { damageBrick });
})();
