/* Ball speed targeting, field forces, and launch helpers */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { RAINBOW_HEXES, clamp, ARENA_H, pushParticle, normalizeBallSpeed } = BZ;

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

  Object.assign(BZ, { computeTargetBallSpeed, applyBallFieldForces, getForcedLaunchAngle, launchBalls });
})();
