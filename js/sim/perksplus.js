/* Runtime helpers for expanded upgrades (physics, combos, blasts, and coins) */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { SIM_LIMITS, ARENA_H, clamp, addCombo, spawnBurst, spawnShockwave, spawnBeam } = BZ;

  function getArenaBoundsX(run) {
    const m = Math.min(0.14, (run?.perks?.sidemargin || 0) * 0.06);
    return { left: m, right: 1 - m };
  }

  function applyPlusBallForces(run, ball, dt, normalizeBallSpeed) {
    const p = run.perks;
    if (ball.stickyTimer > 0) {
      ball.stickyTimer = Math.max(0, ball.stickyTimer - dt);
      ball.x = clamp(run.paddle.x + (ball.stickyOffset || 0), getArenaBoundsX(run).left + ball.r, getArenaBoundsX(run).right - ball.r);
      ball.y = run.paddle.y - run.paddle.h * 0.5 - ball.r - 0.002;
      if (ball.stickyTimer === 0) {
        const angle = clamp((ball.stickyOffset || 0) / Math.max(0.02, run.paddle.w * 0.5), -1, 1) * 1.05;
        ball.vx = Math.sin(angle) * ball.speed;
        ball.vy = -Math.cos(angle) * ball.speed;
      }
      return true;
    }

    if (ball.stickyCooldown > 0) ball.stickyCooldown = Math.max(0, ball.stickyCooldown - dt);

    let changed = false;
    if (p.topgravity && ball.topGrav) {
      ball.vy += 0.9 * p.topgravity * dt;
      changed = true;
    }
    if (p.leftgravity && ball.leftGrav) {
      ball.vy += 0.9 * p.leftgravity * dt;
      changed = true;
    }
    if (p.gravitywell) {
      const dx = 0.5 - ball.x;
      const dy = 0.45 - ball.y;
      const len = Math.hypot(dx, dy);
      if (len > 0.04) {
        const k = 0.32 * p.gravitywell * dt;
        ball.vx += (dx / len) * k;
        ball.vy += (dy / len) * k;
        changed = true;
      }
    }
    if (changed && normalizeBallSpeed) normalizeBallSpeed(ball, ball.speed);
    return false;
  }

  function onPlusPaddleBounce(run, ball, offset, settings, sound) {
    const p = run.perks;
    ball.topGrav = false;
    ball.leftGrav = false;
    ball.volleyBreaks = 0;
    ball.sideWallHits = 0;
    ball.topOnlyHit = false;
    run.chainBlastCount = 0;

    if (p.slingshot && Math.abs(offset) >= 0.8) {
      const boost = 1 + 0.15 * p.slingshot;
      ball.speed = Math.min(run.maxBallSpeed * 1.15, ball.speed * boost);
      ball.vx *= boost;
      ball.vy *= boost;
      spawnBurst(run, settings, ball.x, run.paddle.y - run.paddle.h * 0.5, '#ffd43b', 4, 0.36);
    }

    if (p.stickycatch && (ball.stickyCooldown || 0) <= 0 && run.aliveCount > 0) {
      ball.stickyTimer = 0.25 + (p.stickycatch - 1) * 0.2;
      ball.stickyCooldown = 1.6;
      ball.stickyOffset = clamp(ball.x - run.paddle.x, -run.paddle.w * 0.42, run.paddle.w * 0.42);
    }

    if (p.splitter && (run.splitsUsed || 0) < p.splitter && run.balls.length < SIM_LIMITS.maxBalls) {
      run.splitsUsed = (run.splitsUsed || 0) + 1;
      const angle = Math.atan2(ball.vx, -ball.vy) + (run.splitsUsed % 2 === 1 ? 0.28 : -0.28);
      run.balls.push({
        ...ball,
        vx: Math.sin(angle) * ball.speed,
        vy: -Math.cos(angle) * ball.speed,
        stickyTimer: 0,
        stickyCooldown: 0.8,
        trail: [],
        trailDist: 0
      });
      spawnBurst(run, settings, ball.x, ball.y, '#9ee8ff', 6, 0.34);
    }

    if (p.mortar && run.aliveCount > 0) {
      run.mortarBounces = (run.mortarBounces || 0) + 1;
      const every = Math.max(2, 6 - p.mortar);
      if (run.mortarBounces >= every) {
        run.mortarBounces = 0;
        let topRow = Infinity;
        for (let i = 0; i < run.bricks.length; i++) {
          const b = run.bricks[i];
          if (b.alive && b.gy < topRow) topRow = b.gy;
        }
        const rowBricks = run.bricks.filter((b) => b.alive && b.gy === topRow);
        if (rowBricks.length > 0) {
          const target = rowBricks[Math.floor(Math.random() * rowBricks.length)];
          run.pools.lasers.push({ x: target.x + target.w * 0.5, y: run.paddle.y - 0.02, vy: -1.45, hp: 1 });
          spawnBeam(run, run.paddle.x, run.paddle.y - 0.02, target.x + target.w * 0.5, target.y + target.h * 0.5, '#ff7b29');
          sound?.laser(run.paddle.x);
        }
      }
    }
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
  }

  function onPlusBrickBreak(run, brick, origColor, wasBomb, ball, settings) {
    const p = run.perks;
    if (!wasBomb) {
      if (!run.brokenBricks) run.brokenBricks = [];
      run.brokenBricks.push(brick);
      if (p.goldstart && !run.firstBreakDone) {
        run.firstBreakDone = true;
        BZ.spawnCoinsForBrick?.(run, brick, 3 * p.goldstart, settings, ball);
      }
      if (p.painter && Math.random() < Math.min(0.9, 0.3 * p.painter)) {
        const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        for (let i = 0; i < dirs.length; i++) {
          const nx = brick.gx + dirs[i][0];
          const ny = brick.gy + dirs[i][1];
          if (nx < 0 || ny < 0 || nx >= run.gridSize || ny >= run.gridSize) continue;
          const nb = run.grid[ny * run.gridSize + nx];
          if (nb && nb.alive && !nb.isBomb && !nb.isSteel) nb.color = origColor;
        }
      }
    }
  }

  function onPlusBallLost(run, pad, settings, sound) {
    const p = run.perks;
    if (!p.resurrect || !run.brokenBricks || run.brokenBricks.length === 0) return;
    const count = Math.max(1, Math.ceil(run.brokenBricks.length * 0.5));
    let revived = 0;
    for (let i = run.brokenBricks.length - 1; i >= 0 && revived < count; i--) {
      const br = run.brokenBricks.splice(i, 1)[0];
      if (br && !br.alive) {
        br.alive = true;
        br.hp = br.maxHp;
        if (!br.isBomb) run.aliveCount++;
        spawnBurst(run, settings, br.x + br.w * 0.5, br.y + br.h * 0.5, br.color, 4, 0.24);
        revived++;
      }
    }
    if (revived > 0) addCombo(run, 10 * p.resurrect, pad.x, ARENA_H - 0.14, settings, sound);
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

  function getPlusCoinValue(run, baseVal) {
    const p = run.perks;
    if (!p.doublemint) return { val: baseVal, isTwin: false };
    run.coinSpawnSeq = (run.coinSpawnSeq || 0) + 1;
    const every = Math.max(2, 6 - p.doublemint);
    if (run.coinSpawnSeq % every === 0) return { val: baseVal * 2, isTwin: true };
    return { val: baseVal, isTwin: false };
  }

  function onPlusCoinHitBrick(run, coin, hitBrick) {
    const p = run.perks;
    if (p.midastouch && hitBrick.isSteel) {
      hitBrick.isSteel = false;
      hitBrick.hp = 1;
      hitBrick.maxHp = 1;
      hitBrick.color = '#ffd43b';
      if (p.midastouch >= 2) coin.value += 1;
    }
  }

  function stepPlusCoinBrake(run, coin, dt) {
    const p = run.perks;
    if (p.slowcoins && coin.y >= ARENA_H * 0.75) {
      const f = Math.exp(-1.4 * p.slowcoins * dt);
      coin.vx *= f;
      coin.vy *= f;
    }
  }

  Object.assign(BZ, {
    getArenaBoundsX,
    applyPlusBallForces,
    onPlusPaddleBounce,
    onPlusExplosion,
    onPlusBrickBreak,
    onPlusBallLost,
    stepPlusSpecials,
    getPlusCoinValue,
    onPlusCoinHitBrick,
    stepPlusCoinBrake
  });
})();
