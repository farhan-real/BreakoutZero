/* Ball force, paddle return, catch, and split perk handlers */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { SIM_LIMITS, clamp, spawnBurst } = BZ;

  function applyPlusBallForces(run, ball, dt, normalizeBallSpeed) {
    const p = run.perks;
    const bounds = BZ.getArenaBoundsX ? BZ.getArenaBoundsX(run) : { left: 0, right: 1 };

    if (ball.stickyTimer > 0) {
      ball.stickyTimer = Math.max(0, ball.stickyTimer - dt);
      ball.x = clamp(run.paddle.x + (ball.stickyOffset || 0), bounds.left + ball.r, bounds.right - ball.r);
      ball.y = run.paddle.y - run.paddle.h * 0.5 - ball.r - 0.002;
      if (ball.stickyTimer === 0) {
        const angle = clamp((ball.stickyOffset || 0) / Math.max(0.02, run.paddle.w * 0.5), -1, 1) * 1.05;
        ball.vx = Math.sin(angle) * ball.speed;
        ball.vy = -Math.cos(angle) * ball.speed;
      }
      return true;
    }

    if (ball.stickyCooldown > 0) ball.stickyCooldown = Math.max(0, ball.stickyCooldown - dt);
    if (ball.colliderGrace > 0) ball.colliderGrace = Math.max(0, ball.colliderGrace - dt);

    let changed = false;
    if (p.topgravity && ball.topGrav) {
      ball.vy += 0.9 * p.topgravity * dt;
      changed = true;
    }
    if (p.leftgravity && ball.leftGrav) {
      ball.vy += 0.9 * p.leftgravity * dt;
      changed = true;
    }
    if (p.rightgravity && ball.rightGrav) {
      ball.vy += 0.9 * p.rightgravity * dt;
      changed = true;
    }
    if (p.upperdrift && ball.y < 0.35 && ball.vy < 0) {
      const slow = Math.exp(-0.65 * p.upperdrift * dt);
      ball.vy *= slow;
      changed = true;
    }
    if (p.corepull) {
      const dx = 0.5 - ball.x;
      const dy = 0.45 - ball.y;
      const len = Math.hypot(dx, dy);
      if (len > 0.04) {
        const k = 0.32 * p.corepull * dt;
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
    ball.rightGrav = false;
    ball.volleyBreaks = 0;
    ball.sideWallHits = 0;
    ball.topOnlyHit = false;
    ball.airtimeSec = 0;
    ball.frostUsedVolley = false;
    run.chainBlastCount = 0;

    if (p.paddlekick && Math.abs(run.paddle.vx) > 0.04) {
      ball.vx = clamp(ball.vx + run.paddle.vx * 0.16 * p.paddlekick, -ball.speed * 0.94, ball.speed * 0.94);
    }

    if (p.edgeboost && Math.abs(offset) >= 0.8) {
      const boost = 1 + 0.15 * p.edgeboost;
      ball.speed = Math.min(run.maxBallSpeed * 1.15, ball.speed * boost);
      ball.vx *= boost;
      ball.vy *= boost;
      BZ.trackEvent?.(run, 'slingshot');
      spawnBurst(run, settings, ball.x, run.paddle.y - run.paddle.h * 0.5, '#ffd43b', 4, 0.36);
    }

    if (p.catchandaim && (ball.stickyCooldown || 0) <= 0 && run.aliveCount > 0) {
      ball.stickyTimer = 0.25 + (p.catchandaim - 1) * 0.2;
      ball.stickyCooldown = 1.6;
      ball.stickyOffset = clamp(ball.x - run.paddle.x, -run.paddle.w * 0.42, run.paddle.w * 0.42);
    }

    if (p.splitshot && (run.splitsUsed || 0) < p.splitshot && run.balls.length < SIM_LIMITS.maxBalls) {
      run.splitsUsed = (run.splitsUsed || 0) + 1;
      const bounds = BZ.getArenaBoundsX ? BZ.getArenaBoundsX(run) : { left: 0, right: 1 };
      const spread = 0.28 + (p.widespread || 0) * 0.14;
      const side = run.splitsUsed % 2 === 1 ? 1 : -1;
      const angle = Math.atan2(ball.vx, -ball.vy) + side * spread;
      run.balls.push({
        ...ball,
        uid: 0,
        x: clamp(ball.x + side * ball.r * 0.5, bounds.left + ball.r, bounds.right - ball.r),
        vx: Math.sin(angle) * ball.speed,
        vy: -Math.cos(angle) * ball.speed,
        stickyTimer: 0,
        stickyCooldown: 0.8,
        colliderGrace: 0.25,
        trail: [],
        trailDist: 0
      });
      spawnBurst(run, settings, ball.x, ball.y, '#9ee8ff', 6, 0.34);
    }

    if (BZ.firePlusMortar) BZ.firePlusMortar(run, settings, sound);
  }

  Object.assign(BZ, { applyPlusBallForces, onPlusPaddleBounce });
})();
