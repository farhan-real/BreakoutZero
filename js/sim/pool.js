/* Pre-allocated zero-GC visual effect pools for 200fps+ rendering */

import { SIM_LIMITS } from '../data/constants.js';

export function createEffectPools() {
  const maxP = SIM_LIMITS.maxParticles;
  const particles = {
    count: 0,
    max: maxP,
    x: new Float32Array(maxP),
    y: new Float32Array(maxP),
    vx: new Float32Array(maxP),
    vy: new Float32Array(maxP),
    size: new Float32Array(maxP),
    life: new Float32Array(maxP),
    maxLife: new Float32Array(maxP),
    color: new Array(maxP).fill('#ffffff')
  };

  return {
    particles,
    shockwaves: [],
    popups: [],
    beams: [],
    missTrails: [],
    lasers: []
  };
}

export function clearEffectPools(pools) {
  pools.particles.count = 0;
  pools.shockwaves.length = 0;
  pools.popups.length = 0;
  pools.beams.length = 0;
  pools.missTrails.length = 0;
  pools.lasers.length = 0;
}

export function pushParticle(pools, x, y, vx, vy, size, life, color) {
  const p = pools.particles;
  const idx = p.count < p.max ? p.count++ : Math.floor(Math.random() * p.max);
  p.x[idx] = x;
  p.y[idx] = y;
  p.vx[idx] = vx;
  p.vy[idx] = vy;
  p.size[idx] = size;
  p.life[idx] = life;
  p.maxLife[idx] = life;
  p.color[idx] = color;
}

export function stepEffectPools(pools, dt) {
  const p = pools.particles;
  let i = 0;
  while (i < p.count) {
    p.life[i] -= dt;
    if (p.life[i] <= 0) {
      const last = p.count - 1;
      if (i !== last) {
        p.x[i] = p.x[last];
        p.y[i] = p.y[last];
        p.vx[i] = p.vx[last];
        p.vy[i] = p.vy[last];
        p.size[i] = p.size[last];
        p.life[i] = p.life[last];
        p.maxLife[i] = p.maxLife[last];
        p.color[i] = p.color[last];
      }
      p.count--;
    } else {
      p.x[i] += p.vx[i] * dt;
      p.y[i] += p.vy[i] * dt;
      p.vy[i] += 0.55 * dt;
      p.vx[i] *= 1 - 1.2 * dt;
      i++;
    }
  }

  for (let s = pools.shockwaves.length - 1; s >= 0; s--) {
    const sw = pools.shockwaves[s];
    sw.age += dt;
    if (sw.age >= sw.dur) pools.shockwaves.splice(s, 1);
  }

  for (let k = pools.popups.length - 1; k >= 0; k--) {
    const pop = pools.popups[k];
    pop.age += dt;
    pop.y -= 0.065 * dt;
    if (pop.age >= pop.dur) pools.popups.splice(k, 1);
  }

  for (let b = pools.beams.length - 1; b >= 0; b--) {
    pools.beams[b].age += dt;
    if (pools.beams[b].age >= pools.beams[b].dur) pools.beams.splice(b, 1);
  }

  for (let m = pools.missTrails.length - 1; m >= 0; m--) {
    pools.missTrails[m].age += dt;
    if (pools.missTrails[m].age >= pools.missTrails[m].dur) pools.missTrails.splice(m, 1);
  }
}
