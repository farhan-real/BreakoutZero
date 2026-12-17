/* Visual effect spawners, screen shake impulses, and haptics */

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
  run.shake = Math.min(0.032, run.shake + amount * scale);
}

export function spawnBurst(run, settings, x, y, color, baseCount = 10, speed = 0.42) {
  const density = (settings?.particleDensity ?? 100) / 100;
  if (density <= 0) return;
  const count = Math.max(1, Math.round(baseCount * density));
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const sp = speed * (0.35 + Math.random() * 0.85);
    pushParticle(
      run.pools,
      x,
      y,
      Math.cos(a) * sp,
      Math.sin(a) * sp - 0.08,
      0.0045 + Math.random() * 0.005,
      0.28 + Math.random() * 0.34,
      color
    );
  }
}

export function spawnShockwave(run, x, y, maxRadius, color, dur = 0.36) {
  if (run.pools.shockwaves.length >= SIM_LIMITS.maxShockwaves) {
    run.pools.shockwaves.shift();
  }
  run.pools.shockwaves.push({ x, y, maxRadius, color, age: 0, dur });
}

export function spawnPopup(run, x, y, text, color = '#eef2ff', strong = false) {
  if (run.pools.popups.length >= SIM_LIMITS.maxPopups) {
    run.pools.popups.shift();
  }
  run.pools.popups.push({ x, y, text, color, strong, age: 0, dur: strong ? 0.85 : 0.6 });
}

export function spawnBeam(run, x1, y1, x2, y2, color = '#7ce3f8') {
  if (run.pools.beams.length >= SIM_LIMITS.maxBeams) {
    run.pools.beams.shift();
  }
  run.pools.beams.push({ x1, y1, x2, y2, color, age: 0, dur: 0.2 });
}

export function spawnMissTrail(run, settings, points) {
  if (!settings?.missedTrail || points.length < 2) return;
  run.pools.missTrails.push({ points: points.slice(-26), age: 0, dur: 0.9 });
}
