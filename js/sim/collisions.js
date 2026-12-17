/* Swept ball collisions in isotropic square-grid space (1.0 x ARENA_H) */

import { clamp } from '../engine/format.js';
import { findCollidingBrick } from './levelgen.js';
import { addCombo, resetCombo } from './combo.js';
import { damageBrick, cycleRainbowColor } from './bricks.js';
import { spawnBurst, spawnShockwave, spawnMissTrail, addShake, triggerHaptic } from './effects.js';

export function normalizeBallSpeed(ball, targetSpeed) {
  const cur = Math.hypot(ball.vx, ball.vy) || 0.001;
  let vx = (ball.vx / cur) * targetSpeed;
  let vy = (ball.vy / cur) * targetSpeed;
  const minVy = targetSpeed * 0.22;
  if (Math.abs(vy) < minVy) {
    const signY = vy >= 0 ? 1 : -1;
    vy = signY * minVy;
    const remX = Math.sqrt(Math.max(0.0001, targetSpeed * targetSpeed - vy * vy));
    vx = (vx >= 0 ? 1 : -1) * remX;
  }
  ball.vx = vx;
  ball.vy = vy;
}

function rechargeBallOnWall(run, ball) {
  const p = run.perks;
  ball.wallBouncesSinceHit++;
  ball.bricksSinceBounce = 0;
  if (p.refill) {
    ball.pierceLeft = (p.pierce || 0) * 2 + p.refill;
    ball.colorPierceLeft = (p.piercecolor || 0) * 3;
  }
  if (p.discoball) {
    ball.discoIdx = (ball.discoIdx + 1) % 8;
    ball.color = cycleRainbowColor(ball.discoIdx);
  }
}

export function resolveWallCollisions(run, ball, settings, sound) {
  const p = run.perks;
  const r = ball.r;

  if (ball.x - r <= 0) {
    if (p.wrapwalls) {
      ball.x = 1 - r - 0.002;
      rechargeBallOnWall(run, ball);
    } else {
      ball.x = r;
      ball.vx = Math.abs(ball.vx);
      rechargeBallOnWall(run, ball);
      sound?.wallHit();
      if (p.leftlava) resetCombo(run, 0.02, ball.y, 'left wall', settings, sound);
      if (p.trampoline) addCombo(run, -p.trampoline, 0.04, ball.y, settings, sound);
    }
  } else if (ball.x + r >= 1) {
    if (p.wrapwalls) {
      ball.x = r + 0.002;
      rechargeBallOnWall(run, ball);
    } else {
      ball.x = 1 - r;
      ball.vx = -Math.abs(ball.vx);
      rechargeBallOnWall(run, ball);
      sound?.wallHit();
      if (p.rightlava) resetCombo(run, 0.98, ball.y, 'right wall', settings, sound);
      if (p.trampoline) addCombo(run, -p.trampoline, 0.96, ball.y, settings, sound);
    }
  }

  if (ball.y - r <= 0) {
    if (p.wraptop) {
      ball.y = run.paddle.y - run.paddle.h - r - 0.015;
      ball.x = clamp(run.paddle.x, r + 0.02, 1 - r - 0.02);
      ball.vy = -Math.abs(ball.vy);
      rechargeBallOnWall(run, ball);
      spawnBurst(run, settings, ball.x, ball.y, '#9ec5fe', 6, 0.28);
    } else {
      ball.y = r;
      ball.vy = Math.abs(ball.vy);
      rechargeBallOnWall(run, ball);
      sound?.wallHit();
      if (p.skylava) resetCombo(run, ball.x, 0.03, 'top wall', settings, sound);
      if (p.trampoline) addCombo(run, -p.trampoline, ball.x, 0.04, settings, sound);
    }
  }
}

export function resolvePaddleCollision(run, ball, settings, sound) {
  const pad = run.paddle;
  const p = run.perks;
  if (ball.vy <= 0) return;

  const top = pad.y - pad.h * 0.5;
  const bot = pad.y + pad.h * 0.5;
  const left = pad.x - pad.w * 0.5;
  const right = pad.x + pad.w * 0.5;

  if (ball.y + ball.r < top || ball.y - ball.r > bot) return;
  if (ball.x + ball.r < left || ball.x - ball.r > right) return;

  if (!ball.hitBrickThisVolley) {
    run.levelMisses++;
    spawnMissTrail(run, settings, ball.trail);
  }

  const offset = clamp((ball.x - pad.x) / Math.max(0.02, pad.w * 0.5), -1, 1);
  const maxAngle = p.concave ? Math.max(0.52, 1.12 - p.concave * 0.18) : 1.16;
  const angle = offset * maxAngle;

  const accel = p.chill ? 0.005 : p.slowball ? Math.max(0.008, 0.018 - p.slowball * 0.003) : 0.018;
  ball.speed = Math.min(run.maxBallSpeed, ball.speed + accel);
  ball.vx = Math.sin(angle) * ball.speed;
  ball.vy = -Math.cos(angle) * ball.speed;
  ball.y = top - ball.r - 0.001;

  ball.hitBrickThisVolley = false;
  ball.bricksSinceBounce = 0;
  ball.wallBouncesSinceHit = 0;
  ball.pierceLeft = (p.pierce || 0) * 2 + (p.refill || 0);
  ball.colorPierceLeft = (p.piercecolor || 0) * 3;
  ball.homingLeft = (p.brickmagnet || 0) * 3;
  ball.softBrushLeft = p.softbrush || 0;
  ball.sapperReady = Boolean(p.sapper);

  sound?.paddleHit();
  triggerHaptic(settings, 8);
  spawnBurst(run, settings, ball.x, top, ball.color, 5, 0.28);

  if (p.hitstreak) resetCombo(run, ball.x, top, 'paddle hit', settings, sound);
  if (p.trampoline) addCombo(run, p.trampoline, ball.x, top - 0.04, settings, sound);
  if (p.happyfamily && run.balls.length > 1) {
    addCombo(run, (run.balls.length - 1) * p.happyfamily, ball.x, top - 0.05, settings, sound);
  }
}

export function resolveBrickCollisions(run, ball, settings, sound) {
  const p = run.perks;
  const br = findCollidingBrick(run, ball.x, ball.y, ball.r);
  if (!br) return;

  const cx = br.x + br.w * 0.5;
  const cy = br.y + br.h * 0.5;
  const dx = ball.x - cx;
  const dy = ball.y - cy;
  const horizontal = Math.abs(dx) > Math.abs(dy);
  const hitSide = horizontal ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'top' : 'bottom');

  const abovePaddle = Math.abs(cx - run.paddle.x) <= run.paddle.w * 0.55;
  let dmg = 1;
  if (p.opportunity && abovePaddle) dmg += p.opportunity;
  if (p.piercetop && hitSide === 'top') {
    dmg += p.piercetop;
    ball.speed = Math.min(run.maxBallSpeed, ball.speed + 0.035);
  }
  if (p.hardhat && hitSide === 'top' && !br.isBomb) {
    dmg /= Math.pow(2, p.hardhat);
  }

  let shouldPierce = false;
  if (ball.pierceLeft > 0) {
    ball.pierceLeft--;
    shouldPierce = true;
  } else if (ball.colorPierceLeft > 0 && ball.color === br.color && !br.isBomb) {
    ball.colorPierceLeft--;
    shouldPierce = true;
  } else if (p.opportunity && abovePaddle && br.hp <= dmg) {
    shouldPierce = true;
  }

  ball.hitBrickThisVolley = true;
  if (ball.homingLeft > 0) ball.homingLeft--;

  damageBrick(run, br, dmg, ball, hitSide, false, settings, sound);
  ball.wallBouncesSinceHit = 0;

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

export function resolveBallToBall(run, settings, sound) {
  const p = run.perks;
  const balls = run.balls;
  if (balls.length < 2) return;

  for (let i = 0; i < balls.length; i++) {
    for (let j = i + 1; j < balls.length; j++) {
      const a = balls[i];
      const b = balls[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.0001) continue;

      if (p.groupproject && dist > 0.65) {
        const pull = 0.1 * p.groupproject;
        a.vx += (dx / dist) * pull * 0.016;
        a.vy += (dy / dist) * pull * 0.016;
        b.vx -= (dx / dist) * pull * 0.016;
        b.vy -= (dy / dist) * pull * 0.016;
      }
      if (p.personalspace && dist < 0.28) {
        const push = 0.16 * p.personalspace;
        a.vx -= (dx / dist) * push * 0.016;
        a.vy -= (dy / dist) * push * 0.016;
        b.vx += (dx / dist) * push * 0.016;
        b.vy += (dy / dist) * push * 0.016;
      }

      if (p.shocks && dist < a.r + b.r) {
        const tx = a.vx;
        const ty = a.vy;
        a.vx = b.vx;
        a.vy = b.vy;
        b.vx = tx;
        b.vy = ty;
        const mx = (a.x + b.x) * 0.5;
        const my = (a.y + b.y) * 0.5;
        spawnShockwave(run, mx, my, 0.14 + p.shocks * 0.035, '#ff8a96', 0.3);
        addShake(run, settings, 0.008);
        sound?.explosion();
        for (let k = 0; k < run.bricks.length; k++) {
          const br = run.bricks[k];
          if (!br.alive) continue;
          if (Math.hypot((br.x + br.w * 0.5) - mx, (br.y + br.h * 0.5) - my) < 0.14) {
            damageBrick(run, br, 1, null, 'shock', true, settings, sound);
          }
        }
      }
    }
  }
}
