/* Main simulation tick with adaptive substepping in isotropic arena space */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    SIM_LIMITS,
    clamp,
    ARENA_H,
    stepEffectPools,
    stepCoins,
    collectCoin,
    stepSpecials,
    addCombo,
    resetCombo,
    spawnBurst,
    spawnShockwave,
    addShake,
    triggerHaptic,
    normalizeBallSpeed,
    resolveWallCollisions,
    resolvePaddleCollision,
    resolveBrickCollisions,
    resolveBallToBall,
    computeBotTargetX
  } = BZ;

  function applyBallFieldForces(run, ball, dt) {
    const p = run.perks;
    const pad = run.paddle;

    if (p.wind) {
      ball.vx += (pad.x - 0.5) * 0.75 * p.wind * dt;
      normalizeBallSpeed(ball, ball.speed);
    }

    if (p.telekinesis && ball.vy < 0) {
      const pull = (pad.x - ball.x) * (1.35 + p.telekinesis * 0.75);
      ball.vx += pull * dt;
      normalizeBallSpeed(ball, ball.speed);
    }

    if (p.yoyo && ball.vy > 0) {
      const pull = (pad.x - ball.x) * (1.45 + p.yoyo * 0.85);
      ball.vx += pull * dt;
      normalizeBallSpeed(ball, ball.speed);
    }

    if (p.steering && Math.abs(pad.vx) > 0.01) {
      ball.vx += pad.vx * (0.32 * p.steering) * dt;
      normalizeBallSpeed(ball, ball.speed);
    }

    if (p.softlanding && ball.vy > 0 && ball.y > ARENA_H * 0.72) {
      const damp = 1 - (0.35 * p.softlanding) * dt;
      ball.vy *= clamp(damp, 0.7, 1);
    }

    if (p.brickmagnet && ball.homingLeft > 0) {
      let best = null;
      let bestD = 0.28;
      for (let i = 0; i < run.bricks.length; i++) {
        const br = run.bricks[i];
        if (!br.alive) continue;
        const d = Math.hypot((br.x + br.w * 0.5) - ball.x, (br.y + br.h * 0.5) - ball.y);
        if (d < bestD) { bestD = d; best = br; }
      }
      if (best) {
        const tx = best.x + best.w * 0.5 - ball.x;
        const ty = best.y + best.h * 0.5 - ball.y;
        const len = Math.hypot(tx, ty) || 1;
        const k = (1.25 + p.brickmagnet * 0.6) * dt;
        ball.vx += (tx / len) * k;
        ball.vy += (ty / len) * k;
        normalizeBallSpeed(ball, ball.speed);
      }
    }
  }

  function stepSimulation(run, rawDt, inputX, settings, sound) {
    if (!run || run.status !== 'playing') return;

    const p = run.perks;
    const pad = run.paddle;

    const desired = settings.autoPlay ? computeBotTargetX(run) : inputX;
    const overhang = (p.cornershot || 0) * run.cellW;
    const minX = pad.w * 0.5 - overhang;
    const maxX = 1 - pad.w * 0.5 + overhang;
    const clampedTarget = clamp(desired, minX, maxX);

    const prevX = pad.x;
    const smooth = clamp((settings.paddleSmoothness ?? 20) / 100, 0, 0.92);
    if (smooth <= 0.05) {
      pad.x = clampedTarget;
    } else {
      const rate = 1 - Math.pow(smooth * 0.45, rawDt * 60);
      pad.x += (clampedTarget - pad.x) * clamp(rate, 0.18, 1);
    }
    pad.vx = (pad.x - prevX) / Math.max(0.001, rawDt);

    let simDt = rawDt;
    if (p.superhot && run.launched) {
      const moveFactor = clamp(Math.abs(pad.vx) * 2.4, 0.18, 1);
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
        b.y = pad.y - pad.h * 0.5 - b.r - 0.004;
      }
      stepEffectPools(run.pools, rawDt);
      return;
    }

    run.levelTimeMs += simDt * 1000;
    run.totalTimeMs += simDt * 1000;

    for (let bi = run.balls.length - 1; bi >= 0; bi--) {
      const ball = run.balls[bi];
      applyBallFieldForces(run, ball, simDt);

      const dist = Math.hypot(ball.vx, ball.vy) * simDt;
      const maxStep = Math.max(0.005, ball.r * SIM_LIMITS.maxStepDistRatio);
      const steps = Math.max(1, Math.min(SIM_LIMITS.maxSubsteps, Math.ceil(dist / maxStep)));
      const subDt = simDt / steps;

      for (let s = 0; s < steps; s++) {
        ball.x += ball.vx * subDt;
        ball.y += ball.vy * subDt;
        resolveWallCollisions(run, ball, settings, sound);
        resolvePaddleCollision(run, ball, settings, sound);
        resolveBrickCollisions(run, ball, settings, sound);
        if (run.status !== 'playing') return;
      }

      ball.trail.push({ x: ball.x, y: ball.y });
      if (ball.trail.length > 36) ball.trail.shift();

      const outBottom = ball.y - ball.r > ARENA_H + 0.02;
      const outVoid = ball.x < -0.14 || ball.x > 1.14 || ball.y < -0.14;
      if (outBottom || outVoid) {
        if (run.balls.length === 1 && run.lives > 0) {
          run.lives--;
          if (outVoid) {
            ball.x = pad.x;
            ball.y = pad.y - pad.h - ball.r - 0.01;
          } else {
            ball.y = ARENA_H - 0.04;
          }
          ball.vy = -Math.abs(ball.vy || ball.speed);
          normalizeBallSpeed(ball, ball.speed);
          sound?.lifeSave(ball.x);
          addShake(run, settings, 0.012);
          triggerHaptic(settings, 20);
          spawnShockwave(run, ball.x, ball.y, 0.22, '#7de3ad', 0.36);
          if (p.sacrifice) addCombo(run, 20 * p.sacrifice, ball.x, ARENA_H - 0.1, settings, sound);
        } else {
          run.balls.splice(bi, 1);
          run.stats.ballsLost++;
          spawnBurst(run, settings, clamp(ball.x, 0.04, 0.96), clamp(ball.y, 0.04, ARENA_H - 0.02), '#ff8a96', 10, 0.4);
          if (p.sacrifice && run.balls.length > 0) addCombo(run, 20 * p.sacrifice, pad.x, ARENA_H - 0.1, settings, sound);
          if (p.happyfamily && run.balls.length > 0) resetCombo(run, pad.x, ARENA_H - 0.1, 'ball lost', settings, sound);
        }
      }
    }

    resolveBallToBall(run, settings, sound);
    stepCoins(run, simDt, settings, sound);
    stepSpecials(run, simDt, settings, sound);
    stepEffectPools(run.pools, rawDt);

    if (run.balls.length === 0 && run.status === 'playing') {
      run.status = 'lost';
      run.gameOverReason = 'You dropped the ball.';
      return;
    }

    if (run.aliveCount <= 0 && run.status === 'playing') {
      run.clearGraceSec += rawDt;
      if (run.clearGraceSec >= 0.22) {
        for (let i = 0; i < run.coins.length; i++) {
          const c = run.coins[i];
          c.stuckBrickId = -1;
          c.vx += (pad.x - c.x) * 14 * rawDt;
          c.vy += (pad.y - c.y) * 14 * rawDt;
        }
      }
      if (run.coins.length === 0 || run.clearGraceSec >= 1.05) {
        while (run.coins.length > 0) {
          const c = run.coins.pop();
          collectCoin(run, c, settings, sound);
        }
        run.status = 'levelclear';
      }
    }
  }

  function launchBalls(run) {
    if (!run || run.launched) return;
    run.launched = true;
    run.countdownSec = 0;
    const p = run.perks;
    const spreadStep = p.concave ? 0.14 : 0.24;
    for (let i = 0; i < run.balls.length; i++) {
      const b = run.balls[i];
      const angle = run.balls.length === 1
        ? (p.concave ? (Math.random() - 0.5) * 0.14 : (Math.random() - 0.5) * 0.48)
        : ((i / (run.balls.length - 1)) - 0.5) * spreadStep * (run.balls.length - 1);
      b.vx = Math.sin(angle) * b.speed;
      b.vy = -Math.cos(angle) * b.speed;
    }
  }

  Object.assign(BZ, { stepSimulation, launchBalls });
})();
