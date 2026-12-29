/* Paddle bounce, missed shot detection, and brick collision solver */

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
    spawnBurst,
    spawnMissTrail,
    spawnPopup,
    triggerHaptic,
    getPaddleSurfaceY,
    getPaddleBounceAngle,
    onPlusPaddleBounce,
    normalizeBallSpeed,
    pushTrailPoint
  } = BZ;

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
    isMissedShot,
    registerMissedShot,
    resolvePaddleCollision,
    resolveBrickCollisions
  });
})();
