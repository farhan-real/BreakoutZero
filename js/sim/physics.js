/* Main simulation tick with adaptive substepping and upgrade physics */

import { SIM_LIMITS } from '../data/constants.js';
import { clamp } from '../engine/format.js';
import { stepEffectPools } from './pool.js';
import { stepCoins } from './coins.js';
import { stepSpecials } from './specials.js';
import { addCombo, resetCombo } from './combo.js';
import { spawnBurst, spawnShockwave, addShake, triggerHaptic } from './effects.js';
import {
  normalizeBallSpeed,
  resolveWallCollisions,
  resolvePaddleCollision,
  resolveBrickCollisions,
  resolveBallToBall
} from './collisions.js';
import { computeBotTargetX } from './bot.js';

function applyBallFieldForces(run, ball, dt) {
  const p = run.perks;
  const pad = run.paddle;

  if (p.telekinesis && ball.vy < 0) {
    const pull = (pad.x - ball.x) * (1.2 + p.telekinesis * 0.7);
    ball.vx += pull * dt;
    normalizeBallSpeed(ball, ball.speed);
  }

  if (p.yoyo && ball.vy > 0) {
    const pull = (pad.x - ball.x) * (1.3 + p.yoyo * 0.8);
    ball.vx += pull * dt;
    normalizeBallSpeed(ball, ball.speed);
  }

  if (p.steering && Math.abs(pad.vx) > 0.01) {
    ball.vx += pad.vx * (0.28 * p.steering) * dt;
    normalizeBallSpeed(ball, ball.speed);
  }

  if (p.softlanding && ball.vy > 0 && ball.y > 0.72) {
    const damp = 1 - (0.35 * p.softlanding) * dt;
    ball.vy *= clamp(damp, 0.7, 1);
  }

  if (p.brickmagnet && ball.homingLeft > 0) {
    let best = null;
    let bestD = 0.24;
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
      const k = (1.1 + p.brickmagnet * 0.55) * dt;
      ball.vx += (tx / len) * k;
      ball.vy += (ty / len) * k;
      normalizeBallSpeed(ball, ball.speed);
    }
  }
}

export function stepSimulation(run, rawDt, inputX, settings, sound) {
  if (!run || run.status !== 'playing') return;

  const p = run.perks;
  const pad = run.paddle;

  /* Update paddle position with smoothing and Corner Shot overhang */
  const desired = settings.autoPlay ? computeBotTargetX(run) : inputX;
  const overhang = (p.cornershot || 0) * 0.055;
  const minX = pad.w * 0.5 - overhang;
  const maxX = 1 - pad.w * 0.5 + overhang;
  const clampedTarget = clamp(desired, minX, maxX);

  const prevX = pad.x;
  const smooth = clamp((settings.paddleSmoothness ?? 35) / 100, 0, 0.92);
  if (smooth <= 0.05) {
    pad.x = clampedTarget;
  } else {
    const rate = 1 - Math.pow(smooth * 0.45, rawDt * 60);
    pad.x += (clampedTarget - pad.x) * clamp(rate, 0.15, 1);
  }
  pad.vx = (pad.x - prevX) / Math.max(0.001, rawDt);

  /* Superhot Flow time scale */
  let simDt = rawDt;
  if (p.superhot && run.launched) {
    const moveFactor = clamp(Math.abs(pad.vx) * 2.4, 0.18, 1);
    simDt = rawDt * moveFactor;
  }

  /* Shake decay */
  if (run.shake > 0) {
    run.shake = Math.max(0, run.shake - rawDt * 0.06);
  }

  /* Countdown or pre-launch hover */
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

  /* Substepped continuous ball movement */
  for (let bi = run.balls.length - 1; bi >= 0; bi--) {
    const ball = run.balls[bi];
    applyBallFieldForces(run, ball, simDt);

    const dist = Math.hypot(ball.vx, ball.vy) * simDt;
    const maxStep = Math.max(0.004, ball.r * SIM_LIMITS.maxStepDistRatio);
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

    /* Record compact trail */
    ball.trail.push({ x: ball.x, y: ball.y });
    if (ball.trail.length > 14) ball.trail.shift();

    /* Bottom out check */
    if (ball.y - ball.r > 1.01) {
      if (run.balls.length === 1 && run.lives > 0) {
        run.lives--;
        ball.y = 0.96;
        ball.vy = -Math.abs(ball.vy);
        normalizeBallSpeed(ball, ball.speed);
        sound?.lifeSave();
        addShake(run, settings, 0.012);
        triggerHaptic(settings, 20);
        spawnShockwave(run, ball.x, 0.98, 0.22, '#7de3ad', 0.4);
        if (p.sacrifice) addCombo(run, 15 * p.sacrifice, ball.x, 0.9, settings, sound);
      } else {
        run.balls.splice(bi, 1);
        run.stats.ballsLost++;
        spawnBurst(run, settings, ball.x, 0.98, '#ff8a96', 12, 0.4);
        if (p.sacrifice && run.balls.length > 0) {
          addCombo(run, 15 * p.sacrifice, ball.x, 0.92, settings, sound);
        }
        if (p.happyfamily && run.balls.length > 0) {
          resetCombo(run, ball.x, 0.92, 'ball lost', settings, sound);
        }
      }
    }
  }

  resolveBallToBall(run, settings, sound);
  stepCoins(run, simDt, settings, sound);
  stepSpecials(run, simDt, settings, sound);
  stepEffectPools(run.pools, rawDt);

  if (run.balls.length === 0 && run.status === 'playing') {
    run.status = 'lost';
    run.gameOverReason = 'All balls dropped past the paddle.';
    return;
  }

  /* Clear level when zero bricks remain (and coins have been scooped or brief grace ends) */
  if (run.aliveCount <= 0 && run.status === 'playing') {
    run.clearGraceSec += rawDt;
    /* Pull remaining coins swiftly to paddle during clear grace so player feels great */
    for (let i = 0; i < run.coins.length; i++) {
      const c = run.coins[i];
      c.vx += (pad.x - c.x) * 9 * rawDt;
      c.vy += (pad.y - c.y) * 9 * rawDt;
    }
    if (run.coins.length === 0 || run.clearGraceSec >= 0.85) {
      /* Auto-collect any remaining coins at level finish */
      while (run.coins.length > 0) {
        const c = run.coins.pop();
        run.score += c.value;
        run.levelCaughtCoins += c.value;
      }
      run.status = 'levelclear';
    }
  }
}

export function launchBalls(run) {
  if (!run || run.launched) return;
  run.launched = true;
  run.countdownSec = 0;
  const p = run.perks;
  const spreadStep = p.concave ? 0.14 : 0.24;
  for (let i = 0; i < run.balls.length; i++) {
    const b = run.balls[i];
    const angle = run.balls.length === 1
      ? (p.concave ? (Math.random() - 0.5) * 0.16 : (Math.random() - 0.5) * 0.48)
      : ((i / (run.balls.length - 1)) - 0.5) * spreadStep * (run.balls.length - 1);
    b.vx = Math.sin(angle) * b.speed;
    b.vy = -Math.cos(angle) * b.speed;
  }
}
