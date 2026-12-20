/* Coin, paint, steel-alchemy, and brick-break drop perk handlers */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { ARENA_H } = BZ;

  function onPlusBrickBreak(run, brick, origColor, wasBomb, ball, settings) {
    const p = run.perks;
    if (wasBomb) return;
    if (!run.brokenBricks) run.brokenBricks = [];
    run.brokenBricks.push(brick);
    run.totalDirectBreaks = (run.totalDirectBreaks || 0) + 1;

    if (p.warmcoin && !run.firstBreakDone) {
      run.firstBreakDone = true;
      BZ.spawnCoinsForBrick?.(run, brick, 3 * p.warmcoin, settings, ball);
    }

    if (p.splashcoat && Math.random() < Math.min(0.9, 0.3 * p.splashcoat)) {
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (let i = 0; i < dirs.length; i++) {
        const nx = brick.gx + dirs[i][0];
        const ny = brick.gy + dirs[i][1];
        if (nx < 0 || ny < 0 || nx >= run.gridSize || ny >= run.gridSize) continue;
        const nb = run.grid[ny * run.gridSize + nx];
        if (nb && nb.alive && !nb.isBomb && !nb.isSteel && nb.color !== origColor) {
          nb.color = origColor;
          BZ.trackEvent?.(run, 'paint');
        }
      }
    }

    if (p.steelbloom) {
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (let i = 0; i < dirs.length; i++) {
        const nx = brick.gx + dirs[i][0];
        const ny = brick.gy + dirs[i][1];
        if (nx < 0 || ny < 0 || nx >= run.gridSize || ny >= run.gridSize) continue;
        const nb = run.grid[ny * run.gridSize + nx];
        if (nb && nb.alive && nb.isSteel) {
          nb.isSteel = false;
          nb.hp = 1;
          nb.maxHp = 1;
          nb.color = '#ffd43b';
          BZ.trackEvent?.(run, 'steelTransmute');
        }
      }
    }

    if (p.prismburst && run.totalDirectBreaks % 10 === 0) {
      const alive = run.bricks.filter((b) => b.alive && !b.isBomb && !b.isSteel);
      for (let i = 0; i < Math.min(3, alive.length); i++) {
        const pick = alive[Math.floor(Math.random() * alive.length)];
        pick.color = origColor;
        BZ.trackEvent?.(run, 'paint');
      }
    }
  }

  function getPlusCoinValue(run, baseVal) {
    const p = run.perks;
    if (!p.twincoin) return { val: baseVal, isTwin: false };
    run.coinSpawnSeq = (run.coinSpawnSeq || 0) + 1;
    const every = Math.max(2, 6 - p.twincoin);
    if (run.coinSpawnSeq % every === 0) {
      BZ.trackEvent?.(run, 'doublemint');
      return { val: baseVal * 2, isTwin: true };
    }
    return { val: baseVal, isTwin: false };
  }

  function onPlusCoinHitBrick(run, coin, hitBrick) {
    const p = run.perks;
    if (p.steeltogold && hitBrick.isSteel) {
      hitBrick.isSteel = false;
      hitBrick.hp = 1;
      hitBrick.maxHp = 1;
      hitBrick.color = '#ffd43b';
      BZ.trackEvent?.(run, 'steelTransmute');
      if (p.steeltogold >= 2) coin.value += 1;
    }
  }

  function stepPlusCoinPulse(run, dt) {
    const p = run.perks;
    if (!p.magnetpulse || run.coins.length === 0) return;
    run.coinPulseTimer = (run.coinPulseTimer || 0) + dt;
    const every = Math.max(2.0, 4.5 - p.magnetpulse * 0.6);
    if (run.coinPulseTimer >= every) {
      run.coinPulseTimer = 0;
      for (let i = 0; i < run.coins.length; i++) {
        const c = run.coins[i];
        c.vx += (run.paddle.x - c.x) * 1.15;
      }
    }
  }

  function stepPlusCoinBrake(run, coin, dt) {
    const p = run.perks;
    if (p.coinbrake && coin.y >= ARENA_H * 0.75) {
      const f = Math.exp(-1.4 * p.coinbrake * dt);
      coin.vx *= f;
      coin.vy *= f;
    }
    if (p.ballsslowcoins && run.balls.length > 0) {
      for (let i = 0; i < run.balls.length; i++) {
        const b = run.balls[i];
        if (Math.hypot(b.x - coin.x, b.y - coin.y) < 0.16) {
          coin.vy -= 0.45 * p.ballsslowcoins * dt;
          break;
        }
      }
    }
  }

  Object.assign(BZ, { onPlusBrickBreak, getPlusCoinValue, onPlusCoinHitBrick, stepPlusCoinBrake, stepPlusCoinPulse });
})();
