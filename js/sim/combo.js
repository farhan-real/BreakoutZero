/* Combo multiplier, stochastic rounding, and soft reset */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { clamp, formatScore, spawnPopup, spawnShockwave, addShake, triggerHaptic } = BZ;

  function getMinCombo(perks) {
    const lvl = perks?.foundations || 0;
    let base = 1;
    for (let i = 0; i < lvl; i++) base += 3 + i;
    return base;
  }

  function getSoftFactor(level) {
    if (!level || level <= 0) return 0;
    return clamp(1 - 1.5 / (1 + level), 0, 1);
  }

  function getComboMultiplier(run) {
    const perks = run?.perks || run || {};
    let mult = 1
      + (perks.sturdybricks || 0) * 0.5
      + (perks.smallpaddle || 0) * 0.5
      + (perks.transparency || 0) * 0.5;

    if (perks.minefield && Array.isArray(run?.bricks)) {
      let bombs = 0;
      for (let i = 0; i < run.bricks.length; i++) {
        if (run.bricks[i].alive && run.bricks[i].isBomb) bombs++;
      }
      mult += bombs * 0.1 * perks.minefield;
    }

    if (perks.bloodlust && run?.balls?.length === 1 && (run.lives || 0) <= 0) {
      mult *= 1 + 0.5 * perks.bloodlust;
    }

    return mult * (1 + (perks.doubleornothing || 0));
  }

  function addCombo(run, rawDelta, x, y, settings, sound) {
    if (!rawDelta) return;
    const perks = run.perks;
    const minC = getMinCombo(perks);

    if (rawDelta > 0) {
      const exact = rawDelta * getComboMultiplier(run);
      const fl = Math.floor(exact);
      const scaled = fl + (exact - fl > Math.random() ? 1 : 0);
      if (scaled <= 0) return;
      const prev = run.combo;
      run.combo += scaled;
      BZ.trackComboClimb?.(run);
      if (run.combo > run.stats.maxCombo) run.stats.maxCombo = run.combo;
      if (run.combo > (run.levelMaxCombo || 1)) run.levelMaxCombo = run.combo;
      run.stats.comboSamples++;
      run.stats.comboSum += run.combo;
      if (settings.comboPopups && x !== undefined) {
        const punch = clamp(scaled / Math.max(10, prev + 10), 0, 1.5);
        const scale = 1 + punch * 0.28;
        const dur = 0.56 + punch * 0.34;
        const label = `x${formatScore(run.combo, settings.shortNumbers)}`;
        spawnPopup(run, x, y, label, '#ffd43b', false, -0.11, scale, dur);
      }
    } else {
      const prev = run.combo;
      run.combo = Math.max(minC, run.combo + rawDelta);
      if (run.combo < prev) {
        sound?.comboReset(prev - run.combo, x ?? 0.5);
        if (settings.comboPopups && x !== undefined) {
          spawnPopup(run, x, y, `x${formatScore(run.combo, settings.shortNumbers)}`, '#ef3340', false, 0.06);
        }
      }
    }
  }

  function resetCombo(run, x, y, reason, settings, sound) {
    const perks = run.perks;
    const minC = getMinCombo(perks);
    const prev = run.combo;
    run.combo = minC;

    /* Never punish combo reset once all bricks are cleared */
    if (run.aliveCount <= 0 || prev <= minC) return 0;

    if (perks.doubleornothing && run.mode === 'normal') {
      if (run.lives > 0) {
        run.lives--;
        BZ.trackEvent?.(run, 'allOrNothingSave');
        sound?.lifeSave(x ?? 0.5);
        addShake(run, settings, 0.01);
        triggerHaptic(settings, 18);
        spawnShockwave(run, x ?? 0.5, y ?? 0.5, 0.2, '#7de3ad', 0.3);
        if (perks.sacrifice) addCombo(run, 25 * perks.sacrifice, x ?? 0.5, y ?? 0.5, settings, sound);
      } else {
        const lost = prev - minC;
        run.gameOverReason = `Combo reset (${reason}) triggered All or nothing.`;
        run.status = 'lost';
        sound?.comboReset(lost, x ?? 0.5);
        return lost;
      }
    }

    const keepRatio = getSoftFactor(perks.softreset || 0);
    const nextCombo = Math.max(minC, minC + Math.floor((prev - minC) * keepRatio));
    const lost = Math.max(0, prev - nextCombo);
    run.combo = nextCombo;

    if (lost > 0) {
      BZ.trackComboDrop?.(run, prev);
      sound?.comboReset(lost, x ?? 0.5);
      if (settings.comboPopups && x !== undefined) {
        const label = keepRatio > 0 ? `Soft x${formatScore(nextCombo, settings.shortNumbers)}` : 'Combo reset';
        spawnPopup(run, x ?? 0.5, y ?? 0.5, label, '#ef3340', true, 0.055);
      }
    }
    return lost;
  }

  function getCoinMultiplier(run) {
    const p = run?.perks;
    let mult = 1;
    if (p?.overdrive) {
      const speedFrac = clamp(Math.abs(run.paddle?.vx || 0) / 2.5, 0, 1);
      mult += speedFrac * 0.25 * p.overdrive;
    }
    if (p?.comborush && (run.combo || 1) >= 20) mult += 0.15 * p.comborush;
    if (p?.greed) mult += 0.5 * p.greed;
    return mult;
  }

  function isPaddleImmaterial(run) {
    const p = run.perks;
    if (!p.passiveincome) return false;
    const windowMs = 100 * p.passiveincome - 50;
    return run.lastPaddleMoveMs >= 0 && (run.levelTimeMs - run.lastPaddleMoveMs) < windowMs;
  }

  Object.assign(BZ, {
    getMinCombo,
    getSoftFactor,
    getComboMultiplier,
    addCombo,
    resetCombo,
    getCoinMultiplier,
    isPaddleImmaterial
  });
})();
