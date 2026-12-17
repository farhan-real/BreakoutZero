/* Brick damage, bomb blasts, Ottawa treaty, Fumes, Chain shock, and cleanup */

import { RAINBOW_HEXES } from '../data/palette.js';
import { resetCombo, getCoinMultiplier } from './combo.js';
import { applyBrickComboEffects } from './brickcombo.js';
import { spawnBurst, spawnShockwave, spawnBeam, addShake, triggerHaptic } from './effects.js';
import { spawnCoinsForBrick } from './coins.js';

export function triggerExplosion(run, cx, cy, gx, gy, settings, sound) {
  const p = run.perks;
  const radiusCells = p.kaboom ? 2 : 1;
  const worldR = (radiusCells + 0.65) * run.cellW;

  sound?.explosion();
  addShake(run, settings, p.kaboom ? 0.018 : 0.011);
  triggerHaptic(settings, 24);
  spawnShockwave(run, cx, cy, worldR * 1.25, '#ff7b29', 0.38);
  spawnBurst(run, settings, cx, cy, '#ffd43b', p.kaboom ? 22 : 14, 0.85);
  if (p.zen) resetCombo(run, cx, cy, 'explosion', settings, sound);

  const forceSign = p.implosion ? -1 : 1;
  const blastForce = (p.kaboom ? 1.45 : 0.95) * forceSign;
  for (let i = 0; i < run.coins.length; i++) {
    const c = run.coins[i];
    c.stuckBrickId = -1;
    const dx = c.x - cx;
    const dy = c.y - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > 0.001 && dist < worldR * 2.5) {
      const falloff = 1 - dist / (worldR * 2.5);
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
        run.pendingBlasts.push({ brick: nb, delay: 0.085 });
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

  /* Soft brush paints a mismatched brick instead of breaking it */
  if (ball && !isExplosion && !brick.isBomb && !brick.isSteel && ball.softBrushLeft > 0 && ball.color !== brick.color) {
    ball.softBrushLeft--;
    brick.color = ball.color;
    brick.hitFlash = 1;
    sound?.brickChip();
    return false;
  }

  /* Sapper turns first hit brick into a bomb */
  if (ball && p.sapper && ball.sapperReady && !brick.isBomb && !isExplosion) {
    ball.sapperReady = false;
    brick.isBomb = true;
    brick.color = '#141720';
    brick.hp = 1;
    brick.maxHp = 1;
    brick.hitFlash = 1;
    spawnBurst(run, settings, cx, cy, '#ff7b29', 6, 0.35);
    sound?.brickChip();
    return false;
  }

  brick.hp -= dmg;
  brick.hitFlash = 1;

  if (brick.hp > 0) {
    sound?.brickChip();
    spawnBurst(run, settings, cx, cy, brick.color, 4, 0.28);
    return false;
  }

  brick.alive = false;
  run.aliveCount--;
  run.stats.bricksBroken++;
  run.novaCounter++;

  const wasBomb = brick.isBomb;
  applyBrickComboEffects(run, brick, ball, hitSide, isExplosion, settings, sound);

  /* Ottawa treaty disarms adjacent bombs */
  if (p.ottawa && !wasBomb) {
    let disarms = p.ottawa;
    for (let dy = -1; dy <= 1 && disarms > 0; dy++) {
      for (let dx = -1; dx <= 1 && disarms > 0; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = brick.gx + dx;
        const ny = brick.gy + dy;
        if (nx < 0 || ny < 0 || nx >= run.gridSize || ny >= run.gridSize) continue;
        const nb = run.grid[ny * run.gridSize + nx];
        if (nb && nb.alive && nb.isBomb) {
          nb.isBomb = false;
          nb.color = brick.color;
          nb.hp = 1 + (p.sturdybricks || 0);
          nb.maxHp = nb.hp;
          disarms--;
        }
      }
    }
  }

  /* Fumes paints bricks above (and in row at lvl 2) */
  if (p.fumes && !wasBomb && !brick.isSteel) {
    for (let y = 0; y < brick.gy; y++) {
      const nb = run.grid[y * run.gridSize + brick.gx];
      if (nb && nb.alive && !nb.isBomb && !nb.isSteel) nb.color = brick.color;
    }
    if (p.fumes >= 2) {
      for (let x = 0; x < run.gridSize; x++) {
        const nb = run.grid[brick.gy * run.gridSize + x];
        if (nb && nb.alive && !nb.isBomb && !nb.isSteel) nb.color = brick.color;
      }
    }
  }

  if (ball && !wasBomb && !brick.isSteel && !p.discoball) {
    ball.color = brick.color;
  }

  const mult = getCoinMultiplier(run);
  const coinCount = Math.max(1, Math.round(run.combo * mult));
  spawnCoinsForBrick(run, brick, coinCount, settings, ball);

  spawnBurst(run, settings, cx, cy, brick.color, wasBomb ? 14 : 8, wasBomb ? 0.65 : 0.45);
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
        spawnBeam(run, cx, cy, nb.x + nb.w * 0.5, nb.y + nb.h * 0.5, '#9ec5fe');
        sound?.lightning();
        damageBrick(run, nb, 1, null, 'arc', true, settings, sound);
        arcs--;
      }
    }
  }

  if (p.shockwave && run.novaCounter >= 12) {
    run.novaCounter = 0;
    const novaR = 0.16 + p.shockwave * 0.05;
    spawnShockwave(run, cx, cy, novaR, '#9ec5fe', 0.36);
    for (let i = 0; i < run.bricks.length; i++) {
      const nb = run.bricks[i];
      if (!nb.alive) continue;
      const d = Math.hypot((nb.x + nb.w * 0.5) - cx, (nb.y + nb.h * 0.5) - cy);
      if (d <= novaR) damageBrick(run, nb, 1, null, 'nova', true, settings, sound);
    }
  }

  if (p.respawn && !wasBomb && run.aliveCount > 2 && Math.random() < 0.15 * p.respawn) {
    run.respawnQueue.push({ brick, timer: 4.0 });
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
