/* Reused object pools for particles and effects */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { SIM_LIMITS } = BZ;

  function createEffectPools() {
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
      invMaxLife: new Float32Array(maxP),
      ethereal: new Uint8Array(maxP),
      color: new Array(maxP).fill('#ffffff')
    };

    return {
      particles,
      shockwaves: [],
      popups: [],
      beams: [],
      blasts: [],
      lasers: [],
      missTrails: [],
      brickGlitches: []
    };
  }

  function clearEffectPools(pools) {
    pools.particles.count = 0;
    pools.shockwaves.length = 0;
    pools.popups.length = 0;
    pools.beams.length = 0;
    pools.blasts.length = 0;
    pools.lasers.length = 0;
    pools.missTrails.length = 0;
    pools.brickGlitches.length = 0;
  }

  function pushParticle(pools, x, y, vx, vy, size, life, color, ethereal = false) {
    const p = pools.particles;
    const idx = p.count < p.max ? p.count++ : Math.floor(Math.random() * p.max);
    p.x[idx] = x;
    p.y[idx] = y;
    p.vx[idx] = vx;
    p.vy[idx] = vy;
    p.size[idx] = size;
    p.life[idx] = life;
    p.maxLife[idx] = life;
    p.invMaxLife[idx] = life > 0 ? 1 / life : 0;
    p.ethereal[idx] = ethereal ? 1 : 0;
    p.color[idx] = color;
  }

  function compactByAge(list, dt) {
    const len = list.length;
    if (len === 0) return;
    let w = 0;
    for (let i = 0; i < len; i++) {
      const item = list[i];
      item.age += dt;
      if (item.age < item.dur) {
        if (w !== i) list[w] = item;
        w++;
      }
    }
    list.length = w;
  }

  function stepEffectPools(pools, dt) {
    const p = pools.particles;
    const drag = Math.max(0.2, 1 - 1.1 * dt);
    const grav = 0.95 * dt;
    let i = 0;
    while (i < p.count) {
      const nextLife = p.life[i] - dt;
      if (nextLife <= 0) {
        const last = --p.count;
        if (i !== last) {
          p.x[i] = p.x[last];
          p.y[i] = p.y[last];
          p.vx[i] = p.vx[last];
          p.vy[i] = p.vy[last];
          p.size[i] = p.size[last];
          p.life[i] = p.life[last];
          p.maxLife[i] = p.maxLife[last];
          p.invMaxLife[i] = p.invMaxLife[last];
          p.ethereal[i] = p.ethereal[last];
          p.color[i] = p.color[last];
        }
      } else {
        p.life[i] = nextLife;
        p.x[i] += p.vx[i] * dt;
        p.y[i] += p.vy[i] * dt;
        if (!p.ethereal[i]) {
          p.vy[i] += grav;
          p.vx[i] *= drag;
        }
        i++;
      }
    }

    compactByAge(pools.shockwaves, dt);

    const pops = pools.popups;
    if (pops.length > 0) {
      let w = 0;
      for (let k = 0; k < pops.length; k++) {
        const pop = pops[k];
        pop.age += dt;
        if (pop.age < pop.dur) {
          pop.x += (pop.vx || 0) * dt;
          pop.y += (pop.vy ?? -0.09) * dt;
          if (w !== k) pops[w] = pop;
          w++;
        }
      }
      pops.length = w;
    }

    compactByAge(pools.blasts, dt);
    compactByAge(pools.beams, dt);
    compactByAge(pools.missTrails, dt);
    compactByAge(pools.brickGlitches, dt);
  }

  Object.assign(BZ, { createEffectPools, clearEffectPools, pushParticle, stepEffectPools });
})();
