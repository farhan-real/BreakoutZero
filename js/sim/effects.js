/* Visual effect spawners matching Breakout 71 coin catch, brick burst, explosions, and miss trails */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { SIM_LIMITS, pushParticle } = BZ;

  function triggerHaptic(settings, ms = 10) {
    if (!settings?.haptics) return;
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try { navigator.vibrate(ms); } catch (_) {}
    }
  }

  function addShake(run, settings, amount) {
    const scale = (settings?.screenShake ?? 75) / 100;
    if (scale <= 0) return;
    run.shake = Math.min(0.024, run.shake + amount * scale);
  }

  function spawnBurst(run, settings, x, y, color, baseCount = 10, speed = 0.45) {
    const density = (settings?.particleDensity ?? 100) / 100;
    if (density <= 0) return;
    const count = Math.max(1, Math.round(baseCount * density));
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.55;
      const sp = speed * (0.35 + Math.random() * 0.85);
      pushParticle(
        run.pools,
        x + (Math.random() - 0.5) * 0.02,
        y + (Math.random() - 0.5) * 0.02,
        Math.cos(a) * sp,
        Math.sin(a) * sp - 0.08,
        0.0065 + Math.random() * 0.0045,
        0.2 + Math.random() * 0.22,
        color,
        false
      );
    }
  }

  function spawnImplosionBurst(run, settings, x, y, color, baseCount = 14) {
    const density = (settings?.particleDensity ?? 100) / 100;
    if (density <= 0) return;
    const count = Math.max(2, Math.round(baseCount * density));
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = 0.07 + Math.random() * 0.13;
      const life = 0.16 + Math.random() * 0.12;
      const sx = x + Math.cos(a) * dist;
      const sy = y + Math.sin(a) * dist;
      pushParticle(
        run.pools,
        sx,
        sy,
        (x - sx) / life,
        (y - sy) / life,
        0.0075,
        life,
        color,
        true
      );
    }
  }

  /* Layered, crisp, proportional bomb explosion (neither plain nor oversized) */
  function spawnExplosionFx(run, settings, cx, cy, worldR, isImplosion = false, isKaboom = false) {
    const density = (settings?.particleDensity ?? 100) / 100;
    if (run.pools.blasts.length >= 24) run.pools.blasts.shift();
    run.pools.blasts.push({
      x: cx,
      y: cy,
      radius: worldR * 0.68,
      age: 0,
      dur: isKaboom ? 0.22 : 0.17,
      implosion: isImplosion
    });

    spawnShockwave(
      run,
      cx,
      cy,
      worldR * 0.92,
      isImplosion ? '#8ea8ff' : '#ff922b',
      isKaboom ? 0.26 : 0.21,
      isImplosion
    );

    if (density <= 0) return;

    if (isImplosion) {
      spawnImplosionBurst(run, settings, cx, cy, '#ffffff', isKaboom ? 16 : 11);
      spawnImplosionBurst(run, settings, cx, cy, '#8ea8ff', isKaboom ? 12 : 8);
      return;
    }

    const embers = Math.max(6, Math.round((isKaboom ? 22 : 14) * density));
    const palette = ['#fff3bf', '#ffd43b', '#ff922b', '#ff5e3a', '#495057'];
    for (let i = 0; i < embers; i++) {
      const a = (Math.PI * 2 * i) / embers + (Math.random() - 0.5) * 0.45;
      const ringFactor = 0.4 + Math.random() * 0.85;
      const sp = (isKaboom ? 0.72 : 0.56) * ringFactor;
      const col = palette[Math.floor(Math.random() * palette.length)];
      const isCore = col === '#fff3bf' || col === '#ffd43b';
      pushParticle(
        run.pools,
        cx + Math.cos(a) * worldR * 0.14,
        cy + Math.sin(a) * worldR * 0.14,
        Math.cos(a) * sp,
        Math.sin(a) * sp - (isCore ? 0.04 : 0.09),
        isCore ? 0.008 : 0.006 + Math.random() * 0.005,
        isCore ? 0.15 + Math.random() * 0.1 : 0.22 + Math.random() * 0.2,
        col,
        isCore
      );
    }
  }

  function spawnCoinCatchFx(run, settings, x, y, color = '#ffd43b') {
    const density = (settings?.particleDensity ?? 100) / 100;
    if (density <= 0) return;
    pushParticle(
      run.pools,
      x,
      y,
      (1.02 - x) * 0.55,
      -y * 0.42,
      0.011,
      0.16 + Math.random() * 0.08,
      color,
      true
    );
    const sparks = Math.max(1, Math.round(2 * density));
    for (let i = 0; i < sparks; i++) {
      pushParticle(
        run.pools,
        x + (Math.random() - 0.5) * 0.014,
        y - 0.005,
        (Math.random() - 0.5) * 0.34,
        -0.18 - Math.random() * 0.22,
        0.0065,
        0.16 + Math.random() * 0.1,
        color,
        false
      );
    }
  }

  function spawnCoinSplash(run, settings, x, y, vx, vy, color = '#ffd43b') {
    const density = (settings?.particleDensity ?? 100) / 100;
    if (density <= 0) return;
    const count = Math.max(1, Math.round(2 * density));
    for (let i = 0; i < count; i++) {
      pushParticle(
        run.pools,
        x,
        y,
        -vx * 0.22 + (Math.random() - 0.5) * 0.2,
        -Math.abs(vy) * 0.22 - 0.06,
        0.006,
        0.16 + Math.random() * 0.1,
        color,
        false
      );
    }
  }

  function spawnShockwave(run, x, y, maxRadius, color, dur = 0.28, inward = false) {
    if (run.pools.shockwaves.length >= SIM_LIMITS.maxShockwaves) {
      run.pools.shockwaves.shift();
    }
    run.pools.shockwaves.push({ x, y, maxRadius, color, age: 0, dur, inward });
  }

  function spawnPopup(run, x, y, text, color = '#ffd43b', strong = false, vy = null) {
    if (run.pools.popups.length >= SIM_LIMITS.maxPopups) {
      run.pools.popups.shift();
    }
    const safeX = Math.max(0.16, Math.min(0.84, x));
    const safeY = Math.max(0.1, Math.min(run.arenaH - 0.1, y));
    run.pools.popups.push({
      x: safeX,
      y: safeY,
      vx: 0,
      vy: vy !== null ? vy : (strong ? 0.04 : -0.095),
      text,
      color,
      strong,
      age: 0,
      dur: strong ? 0.85 : 0.62
    });
  }

  function spawnBeam(run, x1, y1, x2, y2, color = '#7ce3f8') {
    if (run.pools.beams.length >= SIM_LIMITS.maxBeams) {
      run.pools.beams.shift();
    }
    run.pools.beams.push({ x1, y1, x2, y2, color, age: 0, dur: 0.2 });
  }

  function spawnMissTrail(run, settings, points, color = '#ef3340') {
    if (!settings?.missedTrail || points.length < 2) return;
    const density = (settings?.particleDensity ?? 100) / 100;
    if (density <= 0) return;
    const slice = points.slice(-28);
    for (let i = 0; i < slice.length; i += 2) {
      const pt = slice[i];
      pushParticle(
        run.pools,
        pt.x,
        pt.y,
        (Math.random() - 0.5) * 0.05,
        (Math.random() - 0.5) * 0.05,
        0.01,
        0.38,
        color,
        true
      );
    }
  }

  Object.assign(BZ, {
    triggerHaptic,
    addShake,
    spawnBurst,
    spawnImplosionBurst,
    spawnExplosionFx,
    spawnCoinCatchFx,
    spawnCoinSplash,
    spawnShockwave,
    spawnPopup,
    spawnBeam,
    spawnMissTrail
  });
})();
