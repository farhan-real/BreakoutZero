/* Ball speed normalization, wall bounce recharge, and wall collision solver */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    clamp,
    addCombo,
    resetCombo,
    cycleRainbowColor,
    spawnBurst,
    spawnImplosionBurst,
    spawnPopup,
    getArenaBoundsX
  } = BZ;

  function normalizeBallSpeed(ball, targetSpeed) {
    const cur = Math.hypot(ball.vx, ball.vy) || 0.001;
    let vx = (ball.vx / cur) * targetSpeed;
    let vy = (ball.vy / cur) * targetSpeed;
    const minVy = targetSpeed * 0.2;
    if (Math.abs(vy) < minVy) {
      const signY = vy >= 0 ? 1 : -1;
      vy = signY * minVy;
      const remX = Math.sqrt(Math.max(0.0001, targetSpeed * targetSpeed - vy * vy));
      vx = (vx >= 0 ? 1 : -1) * remX;
    }
    ball.vx = vx;
    ball.vy = vy;
  }

  function rechargeBallOnWall(run, ball, settings, sound) {
    const p = run.perks;
    run.stats.wallBounces++;
    ball.wallBouncesSinceHit++;
    ball.bricksSinceBounce = 0;
    if (p.wallreload) {
      const maxPierce = (p.piercing || 0) * 2 + p.wallreload;
      const wasSpent = (ball.pierceLeft || 0) < maxPierce;
      ball.pierceLeft = maxPierce;
      ball.colorPierceLeft = (p.colorpierce || 0) * 3;
      ball.oppPierceLeft = (p.sweetspot || 0) * 2;
      if (wasSpent && settings?.comboPopups) {
        spawnPopup(run, ball.x, ball.y, 'Refill', ball.color || '#ffffff', false, -0.08, 0.82, 0.45);
      }
    }
    if (p.turbowalls) {
      ball.speed = Math.min(run.maxBallSpeed * 1.15, ball.speed * (1 + 0.12 * p.turbowalls));
    }
    if (BZ.onPlusWallOffense) BZ.onPlusWallOffense(run, settings, sound);
    if (p.discoball) {
      ball.discoIdx = (ball.discoIdx + 1) % 8;
      ball.color = cycleRainbowColor(ball.discoIdx);
    }
  }

  function pushTrailPoint(ball, settings, x, y) {
    if (settings?.missedTrail === false || ball.hitBrickThisVolley) return;
    ball.trail.push({ x, y, vx: ball.vx, vy: ball.vy });
    ball.trailDist = 0;
  }

  function resolveWallCollisions(run, ball, settings, sound) {
    const p = run.perks;
    const r = ball.r;
    const { left: leftBound, right: rightBound } = getArenaBoundsX ? getArenaBoundsX(run) : { left: 0, right: 1 };

    if (ball.x - r <= leftBound && (p.noleftwall || 0) < 2) {
      if (p.wrapsides) {
        pushTrailPoint(ball, settings, leftBound + r, ball.y);
        spawnImplosionBurst(run, settings, leftBound + r, ball.y, '#6262ea', 6);
        ball.x = rightBound - r - 0.002;
        BZ.trackEvent?.(run, 'wrap');
        pushTrailPoint(ball, settings, ball.x, ball.y);
        spawnBurst(run, settings, ball.x, ball.y, '#6262ea', 6, 0.34);
        rechargeBallOnWall(run, ball, settings, sound);
        sound?.wallHit(ball.x);
      } else {
        ball.x = leftBound + r;
        ball.vx = Math.abs(ball.vx);
        ball.leftGrav = true;
        ball.sideWallHits = (ball.sideWallHits || 0) + 1;
        ball.topOnlyHit = false;
        pushTrailPoint(ball, settings, ball.x, ball.y);
        rechargeBallOnWall(run, ball, settings, sound);
        sound?.wallHit(0.05);
        if (p.noleftwall) resetCombo(run, leftBound + 0.06, ball.y, 'left wall', settings, sound);
        if (p.paddlerhythm) addCombo(run, -p.paddlerhythm, leftBound + 0.06, ball.y, settings, sound);
      }
    } else if (ball.x + r >= rightBound && (p.norightwall || 0) < 2) {
      if (p.wrapsides) {
        pushTrailPoint(ball, settings, rightBound - r, ball.y);
        spawnImplosionBurst(run, settings, rightBound - r, ball.y, '#6262ea', 6);
        ball.x = leftBound + r + 0.002;
        BZ.trackEvent?.(run, 'wrap');
        pushTrailPoint(ball, settings, ball.x, ball.y);
        spawnBurst(run, settings, ball.x, ball.y, '#6262ea', 6, 0.34);
        rechargeBallOnWall(run, ball, settings, sound);
        sound?.wallHit(ball.x);
      } else {
        ball.x = rightBound - r;
        ball.vx = -Math.abs(ball.vx);
        ball.rightGrav = true;
        ball.sideWallHits = (ball.sideWallHits || 0) + 1;
        ball.topOnlyHit = false;
        pushTrailPoint(ball, settings, ball.x, ball.y);
        rechargeBallOnWall(run, ball, settings, sound);
        sound?.wallHit(0.95);
        if (p.norightwall) resetCombo(run, rightBound - 0.06, ball.y, 'right wall', settings, sound);
        if (p.paddlerhythm) addCombo(run, -p.paddlerhythm, rightBound - 0.06, ball.y, settings, sound);
      }
    }

    if (ball.y - r <= 0 && (p.lowceiling || 0) < 2) {
      ball.hitTopThisVolley = true;
      ball.topGrav = true;
      if (p.cornerkick && (ball.x < 0.16 || ball.x > 0.84)) {
        ball.vy = Math.max(Math.abs(ball.vy), ball.speed * 0.45);
      }
      if (!ball.sideWallHits) ball.topOnlyHit = true;
      if (p.wrapup) {
        pushTrailPoint(ball, settings, ball.x, r);
        spawnImplosionBurst(run, settings, ball.x, r, '#6262ea', 6);
        ball.y = run.paddle.y - run.paddle.h - r - 0.015;
        BZ.trackEvent?.(run, 'wrap');
        ball.x = clamp(run.paddle.x, r + 0.02, 1 - r - 0.02);
        ball.vy = -Math.abs(ball.vy);
        pushTrailPoint(ball, settings, ball.x, ball.y);
        rechargeBallOnWall(run, ball, settings, sound);
        spawnBurst(run, settings, ball.x, ball.y, '#6262ea', 7, 0.36);
        sound?.wallHit(ball.x);
      } else {
        ball.y = r;
        ball.vy = Math.abs(ball.vy);
        pushTrailPoint(ball, settings, ball.x, ball.y);
        rechargeBallOnWall(run, ball, settings, sound);
        sound?.wallHit(ball.x);
        if (p.lowceiling) resetCombo(run, ball.x, 0.06, 'top wall', settings, sound);
        if (p.paddlerhythm) addCombo(run, -p.paddlerhythm, ball.x, 0.06, settings, sound);
      }
    }
  }

  Object.assign(BZ, { normalizeBallSpeed, pushTrailPoint, resolveWallCollisions });
})();
