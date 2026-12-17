/* Visual effect spawners, coin catch streaks, brick flashes, shake, and haptics */

import { SIM_LIMITS } from '../data/constants.js';
import { pushParticle } from './pool.js';

export function triggerHaptic(settings, ms = 10) {
  if (!settings?.haptics) return;
  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    try { navigator.vibrate(ms); } catch (_) {}
  }
}

export function addShake(run, settings, amount) {
  const scale = (settings?.screenShake ?? 75) / 100;
  if (scale <= 0) return;
  run.shake = Math.min(0.036, run.shake + amount * scale);
}

export function spawnBurst(run, settings, x, y, color, baseCount = 10, speed = 0.45) {
  const density = (settings?.particleDensity ?? 100) / 100;
  if (density <= 0) return;
  const count = Math.max(1, Math.round(baseCount * density));
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.55;
    const sp = speed * (0.35 + Math.random() * 0.9);
    pushParticle(
      run.pools,
      x + (Math.random() - 0.5) * 0.02,
      y + (Math.random() - 0.5) * 0.02,
      Math.cos(a) * sp,
      Math.sin(a) * sp - 0.1,
      0.006 + Math.random() * 0.006,
      0.22 + Math.random() * 0.28,
      color,
      false
    );
  }
}

export function spawnImplosionBurst(run, settings, x, y, color, baseCount = 14) {
  const density = (settings?.particleDensity ?? 100) / 100;
  if (density <= 0) return;
  const count = Math.max(2, Math.round(baseCount * density));
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const dist = 0.08 + Math.random() * 0.16;
    const life = 0.2 + Math.random() * 0.14;
    const sx = x + Math.cos(a) * dist;
    const sy = y + Math.sin(a) * dist;
    pushParticle(
      run.pools,
      sx,
      sy,
      (x - sx) / life,
      (y - sy) / life,
      0.0065,
      life,
      color,
      true
    );
  }
}

export function spawnCoinCatchFx(run, settings, x, y, color = '#ffd43b') {
  const density = (settings?.particleDensity ?? 100) / 100;
  if (density <= 0) return;
  /* Fast ethereal streak flying straight toward top-right score display */
  const flyTime = 0.16 + Math.random() * 0.08;
  const targetX = 1.06;
  const targetY = -0.05;
  pushParticle(
    run.pools,
    x,
    y,
    (targetX - x) / flyTime,
    (targetY - y) / flyTime,
    0.011,
    flyTime,
    color,
    true
  );
  /* Crisp paddle-catch sparks popping off the paddle */
  const sparks = Math.max(1, Math.round(3 * density));
  for (let i = 0; i < sparks; i++) {
    pushParticle(
      run.pools,
      x + (Math.random() - 0.5) * 0.018,
      y,
      (Math.random() - 0.5) * 0.5,
      -0.22 - Math.random() * 0.34,
      0.0065 + Math.random() * 0.004,
      0.16 + Math.random() * 0.14,
      color,
      false
    );
  }
}

export function spawnCoinSplash(run, settings, x, y, vx, vy, color = '#ffd43b') {
  const density = (settings?.particleDensity ?? 100) / 100;
  if (density <= 0) return;
  const count = Math.max(1, Math.round(3 * density));
  for (let i = 0; i < count; i++) {
    pushParticle(
      run.pools,
      x,
      y,
      -vx * 0.25 + (Math.random() - 0.5) * 0.28,
      -Math.abs(vy) * 0.28 - 0.08 - Math.random() * 0.12,
      0.0055,
      0.18 + Math.random() * 0.12,
      color,
      false
    );
  }
}

export function spawnBrickFlash(run, x, y, size, color = '#ffffff', dur = 0.16) {
  if (run.pools.flashes.length >= 48) run.pools.flashes.shift();
  run.pools.flashes.push({ x, y, size, color, age: 0, dur });
}

export function spawnShockwave(run, x, y, maxRadius, color, dur = 0.34) {
  if (run.pools.shockwaves.length >= SIM_LIMITS.maxShockwaves) {
    run.pools.shockwaves.shift();
  }
  run.pools.shockwaves.push({ x, y, maxRadius, color, age: 0, dur });
}

export function spawnPopup(run, x, y, text, color = '#ffd43b', strong = false, vy = null) {
  if (run.pools.popups.length >= SIM_LIMITS.maxPopups) {
    run.pools.popups.shift();
  }
  const safeX = Math.max(0.12, Math.min(0.88, x));
  const safeY = Math.max(0.08, Math.min(run.arenaH - 0.08, y));
  run.pools.popups.push({
    x: safeX,
    y: safeY,
    vx: 0,
    vy: vy !== null ? vy : (strong ? 0.05 : -0.095),
    text,
    color,
    strong,
    age: 0,
    dur: strong ? 0.9 : 0.62
  });
}

export function spawnBeam(run, x1, y1, x2, y2, color = '#7ce3f8') {
  if (run.pools.beams.length >= SIM_LIMITS.maxBeams) {
    run.pools.beams.shift();
  }
  run.pools.beams.push({ x1, y1, x2, y2, color, age: 0, dur: 0.2 });
}

export function spawnMissTrail(run, settings, points, color = '#ef3340') {
  if (!settings?.missedTrail || points.length < 2) return;
  const slice = points.slice(-36);
  run.pools.missTrails.push({ points: slice, color, age: 0, dur: 0.75 });
  const density = (settings?.particleDensity ?? 100) / 100;
  if (density <= 0) return;
  for (let i = 0; i < slice.length; i += 2) {
    const pt = slice[i];
    pushParticle(
      run.pools,
      pt.x,
      pt.y,
      (Math.random() - 0.5) * 0.08,
      (Math.random() - 0.5) * 0.08,
      0.0085,
      0.42,
      color,
      true
    );
  }
}
