/* Simulation tick with substeps and smooth ball speed ramping */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    SIM_LIMITS,
    RAINBOW_HEXES,
    clamp,
    ARENA_H,
    stepEffectPools,
    stepCoins,
    stepSpecials,
    addCombo,
    resetCombo,
    spawnBurst,
    spawnShockwave,
    pushParticle,
    addShake,
    triggerHaptic,
    normalizeBallSpeed,
    isMissedShot,
    resolveWallCollisions,
    resolvePaddleCollision,
    resolveBrickCollisions,
    resolveBallToBall,
    computeBotTargetX,
    getArenaBoundsX,
    applyPlusBallForces,
    onPlusBallLost
  } = BZ;

  /* Target ball speed normalized to arena-widths per second */
  function computeTargetBallSpeed(run) {
    const p = run.perks;
    const chillScale = 1 + 10 * (p.endlesszen || 0);
    const levelRamp = (run.levelIndex * 0.038) / chillScale;
    const timeRamp = ((run.levelTimeMs / 30000) * 0.115) / (1 + 4 * (p.endlesszen || 0));
    const slowReduction = (p.slowerball || 0) * 0.13;
    const demonBoost = (p.speeddemon || 0) * 0.08;
    const greedBoost = (p.highstakes || 0) * 0.085;
    const headCalm = p.gentlelaunch && run.levelTimeMs < (p.gentlelaunch >= 2 ? 7000 : 4000) ? 0.11 : 0;
    const base = 0.71 + levelRamp + timeRamp + demonBoost + greedBoost - slowReduction - headCalm;
    return Math.max(0.36, Math.min(1.42, base));
  }

  function applyBallFieldForces(run, ball, dt, settings) {
    const p = run.perks;
    const pad = run.paddle;
    const density = (settings?.particleDensity ?? 100) / 100;
    let changed = false;

    if (p.wind) {
      ball.vx += (pad.x - 0.5) * 0.65 * p.wind * dt;
      changed = true;
    }

    if (p.updraftguide && ball.vy < 0) {
      const pull = (pad.x - ball.x) * (1.2 + p.updraftguide * 0.65);
      ball.vx += pull * dt;
      changed = true;
    }

    if (p.returnpull && ball.vy > 0) {
      const pull = (pad.x - ball.x) * (1.25 + p.returnpull * 0.7);
      ball.vx += pull * dt;
      changed = true;
    }

    if (p.steering && Math.abs(pad.vx) > 0.01) {
      ball.vx += pad.vx * (0.28 * p.steering) * dt;
      changed = true;
      if (density > 0 && Math.random() < Math.min(1, dt * 14 * density)) {
        pushParticle(run.pools, ball.x, ball.y, -ball.vx * 0.22, -ball.vy * 0.22, 0.007, 0.36, '#6262ea', true);
      }
    }

    if (p.airbrake && ball.vy > 0 && ball.y > ARENA_H * 0.72) {
      const damp = 1 - (0.35 * p.airbrake) * dt;
      ball.vy *= clamp(damp, 0.72, 1);
    }

    if (p.bricksattractballs && ball.homingLeft > 0) {
      let best = null;
      let bestD2 = 0.0784;
      const bx = ball.x;
      const by = ball.y;
      const bricks = run.bricks;
      for (let i = 0; i < bricks.length; i++) {
        const br = bricks[i];
        if (!br.alive) continue;
        const dx = (br.x + br.w * 0.5) - bx;
        const dy = (br.y + br.h * 0.5) - by;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD2) { bestD2 = d2; best = br; }
      }
      if (best) {
        const tx = best.x + best.w * 0.5 - bx;
        const ty = best.y + best.h * 0.5 - by;
        const invLen = 1 / (Math.sqrt(bestD2) || 1);
        const k = (1.1 + p.bricksattractballs * 0.5) * dt;
        ball.vx += tx * invLen * k;
        ball.vy += ty * invLen * k;
        changed = true;
        if (density > 0 && Math.random() < Math.min(1, dt * 28 * density)) {
          const col = RAINBOW_HEXES[Math.floor((run.levelTimeMs || 0) / 50) % RAINBOW_HEXES.length];
          pushParticle(run.pools, bx, by, -tx * invLen * 0.55, -ty * invLen * 0.55, 0.007, 0.14, col, true);
        }
      }
    }

    if (changed) normalizeBallSpeed(ball, ball.speed);
  }

  function stepSimulation(run, rawDt, inputX, settings, sound) {
    if (!run || run.status !== 'playing') return;

    const p = run.perks;
    const pad = run.paddle;

    const desired = settings.autoPlay ? computeBotTargetX(run) : inputX;
    if (settings.autoPlay && BZ.markBotUsed) BZ.markBotUsed(run);
    const overhang = (p.cornershot || 0) * run.cellW;
    const { left: leftBound, right: rightBound } = getArenaBoundsX ? getArenaBoundsX(run) : { left: 0, right: 1 };
    const minX = leftBound + pad.w * 0.5 - overhang;
    const maxX = rightBound - pad.w * 0.5 + overhang;
    const clampedTarget = clamp(desired, minX, maxX);

    const prevX = pad.x;
    const smooth = clamp((settings.paddleSmoothness ?? 0) / 100, 0, 0.92);
    if (smooth <= 0.05) {
      pad.x = clampedTarget;
    } else {
      const rate = 1 - Math.pow(smooth * 0.45, rawDt * 60);
      pad.x += (clampedTarget - pad.x) * clamp(rate, 0.18, 1);
    }
    pad.vx = (pad.x - prevX) / Math.max(0.001, rawDt);
    if (Math.abs(pad.x - prevX) > 0.0015 && run.launched) {
      run.lastPaddleMoveMs = run.levelTimeMs;
    }

    let simDt = rawDt;
    if (p.bullettime && run.launched) {
      const minSpeed = Math.max(0.06, 0.22 / p.bullettime);
      const moveFactor = clamp(Math.abs(pad.vx) * 2.4, minSpeed, 1);
      simDt = rawDt * moveFactor;
    }

    if (run.shake > 0) run.shake = Math.max(0, run.shake - rawDt * 0.065);
    if (pad.catchFlash > 0) pad.catchFlash = Math.max(0, pad.catchFlash - rawDt * 7.5);
    if (pad.hitBounce > 0) pad.hitBounce = Math.max(0, pad.hitBounce - rawDt * 9);

    if (run.countdownSec > 0) {
      run.countdownSec = Math.max(0, run.countdownSec - rawDt);
      if (run.countdownSec === 0) launchBalls(run);
    }

    if (!run.launched) {
      for (let i = 0; i < run.balls.length; i++) {
        const b = run.balls[i];
        const spread = run.balls.length > 1 ? ((i / (run.balls.length - 1)) - 0.5) * pad.w * 0.5 : 0;
        b.x = pad.x + spread;
        const surfY = BZ.getPaddleSurfaceY ? BZ.getPaddleSurfaceY(pad, run.perks, b.x) : (pad.y - pad.h * 0.5);
        b.y = surfY - b.r - 0.004;
      }
      stepEffectPools(run.pools, rawDt);
      return;
    }

    run.levelTimeMs += simDt * 1000;
    run.totalTimeMs += simDt * 1000;

    /* Smooth speed convergence toward level+time target */
    const targetSpeed = computeTargetBallSpeed(run);
    run.maxBallSpeed = Math.min(1.42, targetSpeed + 0.35);
    BZ.trackBallPeak?.(run);

    for (let bi = run.balls.length - 1; bi >= 0; bi--) {
      const ball = run.balls[bi];
      ball.airtimeSec = (ball.airtimeSec || 0) + simDt;
      ball.speed += (targetSpeed - ball.speed) * Math.min(1, simDt * 1.4);
      normalizeBallSpeed(ball, ball.speed);
      applyBallFieldForces(run, ball, simDt, settings);
      if (applyPlusBallForces && applyPlusBallForces(run, ball, simDt, normalizeBallSpeed)) continue;

      const dist = Math.hypot(ball.vx, ball.vy) * simDt;
      const maxStep = Math.max(0.005, ball.r * SIM_LIMITS.maxStepDistRatio);
      const steps = Math.max(1, Math.min(SIM_LIMITS.maxSubsteps, Math.ceil(dist / maxStep)));
      const subDt = simDt / steps;

      const canRecordTrail = settings?.missedTrail !== false;
      const stepDist = dist / steps;
      for (let s = 0; s < steps; s++) {
        ball.x += ball.vx * subDt;
        ball.y += ball.vy * subDt;
        if (canRecordTrail && !ball.hitBrickThisVolley) {
          ball.trailDist = (ball.trailDist || 0) + stepDist;
          if (ball.trail.length === 0 || ball.trailDist >= 0.014) {
            ball.trailDist = 0;
            if (ball.trail.length >= 260) {
              let w = 0;
              for (let k = 0; k < ball.trail.length; k += 2) ball.trail[w++] = ball.trail[k];
              ball.trail.length = w;
            }
            ball.trail.push({ x: ball.x, y: ball.y, vx: ball.vx, vy: ball.vy });
          }
        }
        resolveWallCollisions(run, ball, settings, sound);
        resolvePaddleCollision(run, ball, settings, sound);
        resolveBrickCollisions(run, ball, settings, sound);
        if (run.status !== 'playing') return;
      }

      /* Sparks when pierce/sapper is armed, or falling miss warning */
      const density = (settings?.particleDensity ?? 100) / 100;
      const hasSapper = (ball.sapperLeft || 0) > 0;
      const hasPierce = (ball.pierceLeft || 0) > 0 || (ball.colorPierceLeft || 0) > 0;
      const isMissWarn = ball.vy > 0 && isMissedShot(run, ball);
      if ((isMissWarn || hasSapper || hasPierce) && density > 0 && Math.random() < Math.min(1, simDt * (isMissWarn ? 42 : 32) * density)) {
        const sparkCol = isMissWarn
          ? (run.levelMisses < (p.forgiving || 0) ? '#00b2ff' : '#ff2b3a')
          : hasSapper
            ? (Math.random() > 0.5 ? '#ffb92a' : '#ff2b3a')
            : (ball.color && ball.color !== '#ffffff' ? ball.color : '#ffffff');
        const jitter = ball.speed * 0.22;
        pushParticle(
          run.pools,
          ball.x,
          ball.y,
          -ball.vx * 0.25 + (Math.random() - 0.5) * jitter,
          -ball.vy * 0.25 + (Math.random() - 0.5) * jitter,
          0.0065,
          0.11,
          sparkCol,
          true
        );
      }

      const outBottom = ball.y - ball.r > ARENA_H + 0.02;
      const outVoid = ball.x < -0.14 || ball.x > 1.14 || ball.y < -0.14;
      if (outBottom || outVoid) {
        const savedFloor = outBottom && !outVoid && (run.safeFloorsLeft || 0) > 0;
        const savedLife = !savedFloor && run.balls.length === 1 && run.lives > 0;
        if (savedFloor) {
          run.safeFloorsLeft--;
          BZ.trackEvent?.(run, 'save');
          ball.y = ARENA_H - ball.r - 0.004;
          ball.vy = -Math.abs(ball.vy || ball.speed);
          normalizeBallSpeed(ball, ball.speed);
          ball.hitBrickThisVolley = false;
          ball.hitTopThisVolley = false;
          ball.bouncedToEmptyLevel = run.aliveCount <= 0;
          ball.trail.length = 0;
          ball.trailDist = 0;
          spawnShockwave(run, ball.x, ARENA_H, 0.18, '#38d9ff', 0.28);
          sound?.lifeSave(ball.x);
        } else if (savedLife) {
          run.lives--;
          BZ.trackEvent?.(run, 'save');
          if (outVoid) {
            ball.x = pad.x;
            ball.y = pad.y - pad.h - ball.r - 0.01;
          } else {
            ball.y = ARENA_H - 0.04;
          }
          ball.vy = -Math.abs(ball.vy || ball.speed);
          normalizeBallSpeed(ball, ball.speed);
          ball.hitBrickThisVolley = false;
          ball.hitTopThisVolley = false;
          ball.bouncedToEmptyLevel = run.aliveCount <= 0;
          ball.trail.length = 0;
          ball.trailDist = 0;
          sound?.lifeSave(ball.x);
          addShake(run, settings, 0.01);
          triggerHaptic(settings, 18);
          spawnShockwave(run, ball.x, ball.y, 0.2, '#7de3ad', 0.32);
          if (p.martyr) addCombo(run, 25 * p.martyr, ball.x, ARENA_H - 0.1, settings, sound);
          if (BZ.firePhoenixSweep) BZ.firePhoenixSweep(run, settings, sound);
        } else {
          if (outVoid) BZ.trackEvent?.(run, 'voidLoss');
          run.balls.splice(bi, 1);
          run.stats.ballsLost++;
          sound?.lifeLost?.(clamp(ball.x, 0.05, 0.95));
          spawnBurst(run, settings, clamp(ball.x, 0.04, 0.96), clamp(ball.y, 0.04, ARENA_H - 0.02), '#ff8a96', 10, 0.4);
          if (p.martyr && run.balls.length > 0) addCombo(run, 25 * p.martyr, pad.x, ARENA_H - 0.1, settings, sound);
          if (p.fullhouse && run.balls.length > 0) resetCombo(run, pad.x, ARENA_H - 0.1, 'ball lost', settings, sound);
          if (onPlusBallLost) onPlusBallLost(run, pad, settings, sound);
        }
      }
    }

    resolveBallToBall(run, settings, sound, simDt);
    stepCoins(run, simDt, settings, sound);
    stepSpecials(run, simDt, settings, sound);
    stepEffectPools(run.pools, rawDt);

    /* 5s natural countdown after clearing bricks to catch remaining coins */
    const bricksCleared = run.aliveCount <= 0 && run.respawnQueue.length === 0;
    if (!bricksCleared) {
      run.winCountdownSec = 0;
    } else if (run.winCountdownSec <= 0) {
      run.winCountdownSec = 5.0;
    } else {
      run.winCountdownSec = Math.max(0, run.winCountdownSec - simDt);
      if (!p.floaters && !p.coinmagnet && run.winCountdownSec > 0.9) {
        let allLow = true;
        const coins = run.coins;
        for (let ci = 0; ci < coins.length; ci++) {
          if (coins[ci].y <= ARENA_H + 0.04) { allLow = false; break; }
        }
        if (allLow) run.winCountdownSec = 0.9;
      }
    }

    if (bricksCleared && (run.coins.length === 0 || run.winCountdownSec <= 0 || run.balls.length === 0)) {
      if (run.winCountdownSec <= 0 && run.coins.length > 0) BZ.trackEvent?.(run, 'timerExpiredWithCoins');
      run.coins.length = 0;
      run.winCountdownSec = 0;
      run.status = 'levelclear';
      return;
    }

    if (run.balls.length === 0 && run.status === 'playing') {
      run.status = 'lost';
      run.gameOverReason = 'You dropped the ball.';
    }
  }

  function getForcedLaunchAngle(run) {
    const p = run?.perks || {};
    if (p.concavepaddle) return 0;
    if (p.noleftwall || p.rightflank || p.rightedge) return 0.72;
    if (p.norightwall || p.leftflank || p.leftedge) return -0.72;
    return null;
  }

  function launchBalls(run) {
    if (!run || run.launched) return;
    run.launched = true;
    run.countdownSec = 0;
    const p = run.perks;
    const forced = getForcedLaunchAngle(run);
    const baseDir = forced !== null ? forced : (Math.random() > 0.5 ? 0.65 : -0.65);

    for (let i = 0; i < run.balls.length; i++) {
      const b = run.balls[i];
      const spread = run.balls.length > 1 ? ((i / (run.balls.length - 1)) - 0.5) * 0.35 : 0;
      const angle = p.concavepaddle ? spread * 0.4 : clamp(baseDir + spread, -0.95, 0.95);
      b.vx = Math.sin(angle) * b.speed;
      b.vy = -Math.cos(angle) * b.speed;
      b.bouncedToEmptyLevel = run.aliveCount <= 0;
      b.trail.length = 0;
      b.trailDist = 0;
      b.trail.push({ x: b.x, y: b.y, vx: b.vx, vy: b.vy });
    }
  }

  Object.assign(BZ, { computeTargetBallSpeed, getForcedLaunchAngle, stepSimulation, launchBalls });
})();
