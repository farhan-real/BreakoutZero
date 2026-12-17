/* Brick damage, bomb detonation chains, Chain Lightning, Nova Ring, and cleanup */

import { RAINBOW_HEXES } from '../data/palette.js';
import { resetCombo, getCoinMultiplier } from './combo.js';
import { applyBrickComboEffects } from './brickcombo.js';
import { spawnBurst, spawnShockwave, spawnBeam, addShake, triggerHaptic } from './effects.js';
import { spawnCoinsForBrick } from './coins.js';

export function triggerExplosion(run, cx, cy, gx, gy, settings, sound) {
  const p = run.perks;
  const radiusCells = p.kaboom ? 2 : 1;
  const worldR = (radiusCells + 0.65) * Math.max(run.cellW, run.cellH);

  sound?.explosion();
  addShake(run, settings, p.kaboom ? 0.018 : 0.011);
  triggerHaptic(settings, 24);
  spawnShockwave(run, cx, cy, worldR * 1.25, '#ff7b29', 0.42);
  spawnBurst(run, settings, cx, cy, '#ffd43b', p.kaboom ? 26 : 16, 0.72);
  if (p.zen) resetCombo(run, cx, cy, 'explosion', settings, sound);

  const forceSign = p.implosion ? -1 : 1;
  const blastForce = (p.kaboom ? 0.92 : 0.62) * forceSign;
  for (let i = 0; i < run.coins.length; i++) {
    const c = run.coins[i];
    const dx = c.x - cx;
    const dy = c.y - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > 0.001 && dist < worldR * 2.2) {
      const falloff = 1 - dist / (worldR * 2.2);
      c.vx += (dx / dist) * blastForce * falloff;
      c.vy += (dy / dist) * blastForce * falloff;
    }
  }

  for (let dy = -radiusCells; dy <= radiusCells; dy++) {
    for (let dx = -radiusCells; dx <= radiusCells; dx++) {
      if (dx === 0 && dy === 0) continue;
      const nx = gx + dx;
      const ny = gy + dy;
      if (nx < 0 || ny < 0 || nx >= run.gridSize || ny >= run.gridSize) continue;
      const nb = run.grid[ny * run.gridSize + nx];
      if (!nb || !nb.alive) continue;
      if (nb.isBomb && !p.instantblast) {
        run.pendingBlasts.push({ brick: nb, delay: 0.09 });
      } else {
        damageBrick(run, nb, 99, null, 'blast', true, settings, sound);
      }
    }
  }
}

export function damageBrick(run, brick, dmg, ball, hitSide, isExplosion, settings, sound) {
  if (!brick || !brick.alive) return false;
  const p = run.perks;
  const cx = brick.x + brick.w * 0.5;
  const cy = brick.y + brick.h * 0.5;

  if (ball && p.sapper && ball.sapperReady && !brick.isBomb && !isExplosion) {
    ball.sapperReady = false;
    brick.isBomb = true;
    brick.color = '#141720';
    brick.hp = 1;
    brick.hitFlash = 1;
    spawnBurst(run, settings, cx, cy, '#ff7b29', 6, 0.3);
    sound?.brickChip();
    return false;
  }

  brick.hp -= dmg;
  brick.hitFlash = 1;

  if (brick.hp > 0) {
    sound?.brickChip();
    spawnBurst(run, settings, cx, cy, brick.color, 4, 0.25);
    return false;
  }

  brick.alive = false;
  run.aliveCount--;
  run.stats.bricksBroken++;
  run.novaCounter++;

  const wasBomb = brick.isBomb;
  applyBrickComboEffects(run, brick, ball, hitSide, isExplosion, settings, sound);

  if (ball && !wasBomb && !p.discoball) {
    ball.color = brick.color;
  }

  const mult = getCoinMultiplier(run);
  const coinCount = Math.max(1, Math.round(run.combo * mult));
  spawnCoinsForBrick(run, brick, coinCount, settings);

  spawnBurst(run, settings, cx, cy, brick.color, wasBomb ? 14 : 9, wasBomb ? 0.55 : 0.38);
  sound?.brickBreak(run.combo);
  addShake(run, settings, 0.0022);

  if (wasBomb) {
    triggerExplosion(run, cx, cy, brick.gx, brick.gy, settings, sound);
  }

  if (p.lightning && !isExplosion) {
    let arcs = p.lightning;
    for (let i = 0; i < run.bricks.length && arcs > 0; i++) {
      const nb = run.bricks[i];
      if (!nb.alive) continue;
      const dist = Math.hypot(nb.gx - brick.gx, nb.gy - brick.gy);
      if (dist > 0 && dist <= 2.3) {
        spawnBeam(run, cx, cy, nb.x + nb.w * 0.5, nb.y + nb.h * 0.5, '#7ce3f8');
        sound?.lightning();
        damageBrick(run, nb, 1, null, 'arc', true, settings, sound);
        arcs--;
      }
    }
  }

  if (p.shockwave && run.novaCounter >= 12) {
    run.novaCounter = 0;
    const novaR = 0.14 + p.shockwave * 0.045;
    spawnShockwave(run, cx, cy, novaR, '#dfbcff', 0.4);
    for (let i = 0; i < run.bricks.length; i++) {
      const nb = run.bricks[i];
      if (!nb.alive) continue;
      const d = Math.hypot((nb.x + nb.w * 0.5) - cx, (nb.y + nb.h * 0.5) - cy);
      if (d <= novaR) damageBrick(run, nb, 1, null, 'nova', true, settings, sound);
    }
  }

  if (p.respawn && !wasBomb && run.aliveCount > 2 && Math.random() < 0.15 * p.respawn) {
    run.respawnQueue.push({ brick, timer: 5.0 });
  }

  if (p.cleanup && run.aliveCount > 0 && run.aliveCount <= p.cleanup) {
    for (let i = 0; i < run.bricks.length; i++) {
      if (run.bricks[i].alive) {
        damageBrick(run, run.bricks[i], 99, null, 'cleanup', true, settings, sound);
      }
    }
  }

  return true;
}

export function cycleRainbowColor(index) {
  return RAINBOW_HEXES[index % RAINBOW_HEXES.length];
}
