/* High-throughput coin simulation with value folding and alchemy upgrades */

import { RAINBOW_HEXES } from '../data/palette.js';
import { addCombo, resetCombo } from './combo.js';
import { spawnBurst, spawnPopup } from './effects.js';

export function spawnCoinsForBrick(run, brick, totalValue, settings) {
  const p = run.perks;
  const maxVisible = settings?.maxVisibleCoins ?? 650;
  const cx = brick.x + brick.w * 0.5;
  const cy = p.trickledown ? 0.025 : brick.y + brick.h * 0.5;

  const isRainbow = p.rainbow > 0 && Math.random() < Math.min(0.95, 0.35 * p.rainbow);
  const valueBoost = isRainbow ? 1 + 0.25 * p.rainbow : 1;
  const finalTotal = Math.max(1, Math.round(totalValue * valueBoost));
  run.levelSpawnedCoins += finalTotal;

  const availableSlots = Math.max(1, maxVisible - run.coins.length);
  const desiredObjs = Math.min(finalTotal, 14, availableSlots);
  const perCoin = Math.floor(finalTotal / desiredObjs);
  let remainder = finalTotal - perCoin * desiredObjs;

  for (let i = 0; i < desiredObjs; i++) {
    const val = perCoin + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder--;
    const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 2.1;
    const speed = 0.14 + Math.random() * 0.22;
    const color = isRainbow
      ? RAINBOW_HEXES[Math.floor((run.levelTimeMs * 0.004 + i) % RAINBOW_HEXES.length)]
      : (p.metamorphosis || settings.colorfulCoins ? brick.color : '#ffd43b');

    run.coins.push({
      x: cx + (Math.random() - 0.5) * brick.w * 0.5,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: p.trickledown ? 0.05 + Math.random() * 0.08 : Math.sin(angle) * speed - 0.06,
      value: val,
      color,
      rainbow: isRainbow,
      stainLeft: p.metamorphosis || 0,
      buoyTimer: (p.buoy || 0) * 2.5,
      age: 0
    });
  }
}

export function collectCoin(run, coin, settings, sound) {
  const p = run.perks;
  let gain = coin.value;

  if (p.midas && Math.random() < Math.min(0.65, 0.18 * p.midas)) {
    const bonus = Math.max(1, Math.round(gain * 0.6));
    gain += bonus;
    run.levelSpawnedCoins += bonus;
    spawnBurst(run, settings, coin.x, coin.y, '#ffd43b', 5, 0.28);
  }

  run.score += gain;
  run.levelCaughtCoins += gain;
  run.lastScoreMs = run.levelTimeMs;
  sound?.coinCatch(run.combo);

  if (p.asceticism) {
    addCombo(run, -1, coin.x, coin.y, settings, sound);
  }
}

export function stepCoins(run, dt, settings, sound) {
  const p = run.perks;
  const pad = run.paddle;
  const padMoving = Math.abs(pad.vx) > 0.32;
  const passiveBlocked = p.passiveincome > 0 && padMoving;
  const gravity = p.spacecoins ? 0 : 0.72;
  const drag = p.viscosity ? Math.max(0.1, 1 - (1.8 * p.viscosity) * dt) : 1;

  for (let i = run.coins.length - 1; i >= 0; i--) {
    const c = run.coins[i];
    c.age += dt;

    /* Helium uplift outside paddle width */
    if (p.helium && Math.abs(c.x - pad.x) > pad.w * 0.55) {
      c.vy += (p.helium === 1 ? 0.18 : p.helium === 2 ? -0.14 : -0.34) * dt;
    } else {
      c.vy += gravity * dt;
    }

    /* Coin magnet toward paddle */
    if (p.coinmagnet && !passiveBlocked) {
      const dx = pad.x - c.x;
      const dy = pad.y - c.y;
      const dist = Math.hypot(dx, dy);
      const range = 0.22 + p.coinmagnet * 0.12;
      if (dist > 0.005 && dist < range) {
        const pull = (1 - dist / range) * (1.2 + p.coinmagnet * 0.75);
        c.vx += (dx / dist) * pull * dt;
        c.vy += (dy / dist) * pull * dt;
      }
    }

    /* Ball attracts coins */
    if (p.ballcoins && run.balls.length > 0) {
      let best = run.balls[0];
      let bestD = Infinity;
      for (let b = 0; b < run.balls.length; b++) {
        const d = Math.hypot(run.balls[b].x - c.x, run.balls[b].y - c.y);
        if (d < bestD) { bestD = d; best = run.balls[b]; }
      }
      if (bestD > 0.01 && bestD < 0.36) {
        const pull = 0.65 * p.ballcoins;
        c.vx += ((best.x - c.x) / bestD) * pull * dt;
        c.vy += ((best.y - c.y) / bestD) * pull * dt;
      }
    }

    /* Bricks attract coins */
    if (p.brickcoins && c.y < 0.65) {
      c.vy -= Math.min(gravity * 0.85, 0.28 * p.brickcoins) * dt;
    }

    c.vx *= drag;
    c.vy *= drag;
    c.x += c.vx * dt;
    c.y += c.vy * dt;

    /* Wall bounces or side wrap */
    if (c.x < 0.012) {
      if (p.wrapwalls >= 2) c.x = 0.985;
      else { c.x = 0.012; c.vx = Math.abs(c.vx) * 0.75; }
    } else if (c.x > 0.988) {
      if (p.wrapwalls >= 2) c.x = 0.015;
      else { c.x = 0.988; c.vx = -Math.abs(c.vx) * 0.75; }
    }

    if (c.y < 0.015) {
      c.y = 0.015;
      c.vy = Math.abs(c.vy) * 0.6;
    }

    /* Metamorphosis or Golden Goose brick interaction */
    if ((c.stainLeft > 0 || p.goldengoose) && c.y < 0.66 && !p.ghostcoins) {
      for (let k = 0; k < run.bricks.length; k++) {
        const br = run.bricks[k];
        if (!br.alive || br.isBomb) continue;
        if (c.x >= br.x && c.x <= br.x + br.w && c.y >= br.y && c.y <= br.y + br.h) {
          if (c.stainLeft > 0) {
            br.color = c.color;
            c.stainLeft--;
          }
          if (p.goldengoose && run.balls.length > 0) {
            c.x = run.balls[0].x;
            c.y = run.balls[0].y;
          }
          break;
        }
      }
    }

    /* Paddle catch check */
    const catchHalf = pad.w * 0.5 + 0.018;
    if (!passiveBlocked && Math.abs(c.x - pad.x) <= catchHalf && Math.abs(c.y - pad.y) <= pad.h * 0.9 + 0.022) {
      collectCoin(run, c, settings, sound);
      run.coins.splice(i, 1);
      continue;
    }

    /* Bottom boundary & Buoy */
    if (c.y >= 0.985) {
      if (c.buoyTimer > 0) {
        c.y = 0.978;
        c.vy = -Math.abs(c.vy) * 0.25;
        c.vx *= 0.92;
        c.buoyTimer -= dt;
      } else {
        run.coins.splice(i, 1);
        if (p.compound) {
          resetCombo(run, c.x, 0.95, 'missed coin', settings, sound);
        }
        if (p.fountaintoss && run.combo < p.fountaintoss * 30) {
          if (Math.random() < p.fountaintoss / Math.max(1, run.combo)) {
            addCombo(run, 1, c.x, 0.92, settings, sound);
          }
        }
      }
    }
  }
}
