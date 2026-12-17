/* Visual effect spawners matching Breakout 71 coin catch, brick burst, and miss trails */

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
    run.shake = Math.min(0.032, run.shake + amount * scale);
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
        0.007 + Math.random() * 0.005,
        0.22 + Math.random() * 0.24,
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
      const dist = 0.08 + Math.random() * 0.14;
      const life = 0.18 + Math.random() * 0.12;
      const sx = x + Math.cos(a) * dist;
      const sy = y + Math.sin(a) * dist;
      pushParticle(
        run.pools,
        sx,
        sy,
        (x - sx) / life,
        (y - sy) / life,
        0.008,
        life,
        color,
        true
      );
    }
  }

  function spawnCoinCatchFx(run, settings, x, y, color = '#ffd43b') {
    const density = (settings?.particleDensity ?? 100) / 100;
    if (density <= 0) return;
    /* Crisp B71 round dot floating gently upward-right toward the score counter */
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
    /* Small crisp paddle catch sparks */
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

  function spawnBrickFlash(run, x, y, size, color = '#ffffff', dur = 0.14) {
    if (run.pools.flashes.length >= 48) run.pools.flashes.shift();
    run.pools.flashes.push({ x, y, size, color, age: 0, dur });
  }

  function spawnShockwave(run, x, y, maxRadius, color, dur = 0.32) {
    if (run.pools.shockwaves.length >= SIM_LIMITS.maxShockwaves) {
      run.pools.shockwaves.shift();
    }
    run.pools.shockwaves.push({ x, y, maxRadius, color, age: 0, dur });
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
    /* Crisp B71 dotted particle trail along the missed volley (no jagged polyline) */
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

  Object.assign(BZ, { triggerHaptic, addShake, spawnBurst, spawnImplosionBurst, spawnCoinCatchFx, spawnCoinSplash, spawnBrickFlash, spawnShockwave, spawnPopup, spawnBeam, spawnMissTrail });
})();
