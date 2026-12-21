/* Swept ball collisions in isotropic square-grid space (1.0 x ARENA_H) */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    clamp,
    findCollidingBrick,
    isBrickAbovePaddle,
    isPaddleImmaterial,
    addCombo,
    resetCombo,
    damageBrick,
    cycleRainbowColor,
    spawnBurst,
    spawnImplosionBurst,
    spawnMissTrail,
    spawnPopup,
    triggerHaptic,
    getArenaBoundsX,
    getPaddleSurfaceY,
    getPaddleBounceAngle,
    onPlusPaddleBounce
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

  function isMissedShot(run, ball) {
    return !ball.hitBrickThisVolley && !ball.bouncedToEmptyLevel && ball.hitTopThisVolley && run.aliveCount > 0;
  }

  function registerMissedShot(run, ball, x, y, settings, sound, doReset = true) {
    if (!isMissedShot(run, ball)) return false;
    const p = run.perks;
    pushTrailPoint(ball, settings, x, y);
    run.levelMisses++;
    if (run.levelMisses <= (p.forgiving || 0)) {
      spawnMissTrail(run, settings, ball.trail, '#00b2ff');
      if (settings.comboPopups) spawnPopup(run, x, y - 0.06, 'Forgiven', '#00b2ff', false, -0.09);
    } else {
      run.stats.totalMisses++;
      spawnMissTrail(run, settings, ball.trail, '#ff2b3a');
      const lost = doReset ? resetCombo(run, x, y - 0.06, 'missed shot', settings, sound) : 0;
      if (!lost && settings.comboPopups) {
        spawnPopup(run, x, y - 0.06, 'Missed', '#ff2b3a', true, 0.04);
      }
    }
    return true;
  }

  function resolvePaddleCollision(run, ball, settings, sound) {
    const pad = run.paddle;
    const p = run.perks;
    if (ball.vy <= 0) return;
    /* Passive income Lv 2+: moving makes the paddle immaterial to balls too */
    if (p.stillhands >= 2 && isPaddleImmaterial(run)) return;

    const bot = pad.y + pad.h * 0.5;
    const left = pad.x - pad.w * 0.5;
    const right = pad.x + pad.w * 0.5;
    if (ball.x + ball.r < left || ball.x - ball.r > right) return;

    const top = getPaddleSurfaceY(pad, p, clamp(ball.x, left, right));
    if (ball.y + ball.r < top || ball.y - ball.r > bot) return;

    /* Missed shot rule: hit top without touching brick while bricks remain */
    registerMissedShot(run, ball, ball.x, top, settings, sound, true);

    const offset = clamp((ball.x - pad.x) / Math.max(0.02, pad.w * 0.5), -1, 1);
    const angle = getPaddleBounceAngle(offset, p);

    const curSpeed = Math.hypot(ball.vx, ball.vy) || ball.speed;
    ball.vx = Math.sin(angle) * curSpeed;
    ball.vy = -Math.cos(angle) * curSpeed;
    ball.y = top - ball.r - 0.001;

    run.stats.paddleBounces++;
    BZ.trackPaddleHit?.(run, offset);
    ball.hitBrickThisVolley = false;
    ball.hitTopThisVolley = false;
    ball.bouncedToEmptyLevel = run.aliveCount <= 0;
    ball.bricksSinceBounce = 0;
    ball.wallBouncesSinceHit = 0;
    ball.trail.length = 0;
    ball.trailDist = 0;
    pushTrailPoint(ball, settings, ball.x, ball.y);
    ball.pierceLeft = (p.piercing || 0) * 2 + (p.wallreload || 0);
    ball.colorPierceLeft = (p.colorpierce || 0) * 3;
    ball.oppPierceLeft = (p.sweetspot || 0) * 2;
    ball.homingLeft = (p.bricksattractballs || 0) * 3;
    ball.softBrushLeft = p.colorcoat || 0;
    ball.sapperLeft = p.bombplanter || 0;

    pad.hitBounce = 1;
    sound?.paddleHit(ball.x);
    triggerHaptic(settings, 8);
    spawnBurst(run, settings, ball.x, top, ball.color, 5, 0.28);

    if (p.notouch) resetCombo(run, ball.x, top - 0.04, 'paddle hit', settings, sound);
    if (p.paddlerhythm) addCombo(run, p.paddlerhythm, ball.x, top - 0.05, settings, sound);
    if (p.fullhouse && run.balls.length > 1) {
      addCombo(run, (run.balls.length - 1) * p.fullhouse, ball.x, top - 0.05, settings, sound);
    }
    if (onPlusPaddleBounce) onPlusPaddleBounce(run, ball, offset, settings, sound);
  }

  function resolveBrickCollisions(run, ball, settings, sound) {
    const p = run.perks;
    const br = findCollidingBrick(run, ball.x, ball.y, ball.r);
    if (!br) return;

    const cx = br.x + br.w * 0.5;
    const cy = br.y + br.h * 0.5;
    const dx = ball.x - cx;
    const dy = ball.y - cy;
    const horizontal = Math.abs(dx) > Math.abs(dy);
    const hitSide = horizontal ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'top' : 'bottom');

    const abovePaddle = isBrickAbovePaddle(run, br);

    let dmg = 1;
    if (p.gentlebounce && !abovePaddle && !br.isBomb) dmg = 0;
    if (p.sweetspot && abovePaddle) dmg += p.sweetspot;
    if (p.topslam && hitSide === 'top') {
      dmg += p.topslam;
      ball.speed = Math.min(run.maxBallSpeed, ball.speed + 0.03);
    }
    if (p.leftedge && hitSide === 'left') dmg += p.leftedge;
    if (p.rightedge && hitSide === 'right') dmg += p.rightedge;
    if (p.bottomdrill && hitSide === 'bottom') dmg += p.bottomdrill;
    if (p.armoredtops && hitSide === 'top' && !br.isBomb) {
      dmg /= Math.pow(2, p.armoredtops);
    }

    let shouldPierce = false;
    if (p.leftedge && hitSide === 'left' && dmg > 0) {
      shouldPierce = true;
    } else if (p.rightedge && hitSide === 'right' && dmg > 0) {
      shouldPierce = true;
    } else if (p.bottomdrill && hitSide === 'bottom' && dmg > 0) {
      shouldPierce = true;
    } else if (ball.pierceLeft > 0) {
      ball.pierceLeft--;
      shouldPierce = true;
    } else if (ball.colorPierceLeft > 0 && ball.color === br.color && !br.isBomb) {
      ball.colorPierceLeft--;
      shouldPierce = true;
    } else if (p.sweetspot && abovePaddle && (ball.oppPierceLeft || 0) > 0 && br.hp <= dmg) {
      ball.oppPierceLeft--;
      shouldPierce = true;
    }

    ball.hitBrickThisVolley = true;
    ball.trail.length = 0;
    ball.trailDist = 0;
    if (ball.homingLeft > 0) ball.homingLeft--;

    damageBrick(run, br, dmg, ball, hitSide, false, settings, sound);

    if (!shouldPierce) {
      if (p.roundbricks) {
        const len = Math.hypot(dx, dy) || 1;
        const nx = dx / len;
        const ny = dy / len;
        const dot = ball.vx * nx + ball.vy * ny;
        ball.vx -= 2 * dot * nx;
        ball.vy -= 2 * dot * ny;
      } else if (horizontal) {
        ball.vx = dx < 0 ? -Math.abs(ball.vx) : Math.abs(ball.vx);
      } else {
        ball.vy = dy < 0 ? -Math.abs(ball.vy) : Math.abs(ball.vy);
      }
      normalizeBallSpeed(ball, ball.speed);
    }
  }

  Object.assign(BZ, {
    normalizeBallSpeed,
    isMissedShot,
    registerMissedShot,
    resolveWallCollisions,
    resolvePaddleCollision,
    resolveBrickCollisions
  });
})();
