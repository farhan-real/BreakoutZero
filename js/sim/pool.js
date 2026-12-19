/* Pre-allocated zero-GC visual effect pools for 200fps+ rendering */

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
    p.ethereal[idx] = ethereal ? 1 : 0;
    p.color[idx] = color;
  }

  function stepEffectPools(pools, dt) {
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
          p.ethereal[i] = p.ethereal[last];
          p.color[i] = p.color[last];
        }
        p.count--;
      } else {
        p.x[i] += p.vx[i] * dt;
        p.y[i] += p.vy[i] * dt;
        if (!p.ethereal[i]) {
          p.vy[i] += 0.95 * dt;
          p.vx[i] *= Math.max(0.2, 1 - 1.1 * dt);
        }
        i++;
      }
    }

    for (let s = pools.shockwaves.length - 1; s >= 0; s--) {
      pools.shockwaves[s].age += dt;
      if (pools.shockwaves[s].age >= pools.shockwaves[s].dur) pools.shockwaves.splice(s, 1);
    }

    for (let k = pools.popups.length - 1; k >= 0; k--) {
      const pop = pools.popups[k];
      pop.age += dt;
      pop.x += (pop.vx || 0) * dt;
      pop.y += (pop.vy ?? -0.09) * dt;
      if (pop.age >= pop.dur) pools.popups.splice(k, 1);
    }

    for (let f = pools.blasts.length - 1; f >= 0; f--) {
      pools.blasts[f].age += dt;
      if (pools.blasts[f].age >= pools.blasts[f].dur) pools.blasts.splice(f, 1);
    }

    for (let b = pools.beams.length - 1; b >= 0; b--) {
      pools.beams[b].age += dt;
      if (pools.beams[b].age >= pools.beams[b].dur) pools.beams.splice(b, 1);
    }

    for (let m = pools.missTrails.length - 1; m >= 0; m--) {
      pools.missTrails[m].age += dt;
      if (pools.missTrails[m].age >= pools.missTrails[m].dur) pools.missTrails.splice(m, 1);
    }

    for (let g = pools.brickGlitches.length - 1; g >= 0; g--) {
      pools.brickGlitches[g].age += dt;
      if (pools.brickGlitches[g].age >= pools.brickGlitches[g].dur) pools.brickGlitches.splice(g, 1);
    }
  }

  Object.assign(BZ, { createEffectPools, clearEffectPools, pushParticle, stepEffectPools });
})();
