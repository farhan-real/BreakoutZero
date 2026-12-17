/* Combo scaling, multiplier stacking, soft reset, and Double or Nothing */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { formatScore, spawnPopup } = BZ;

  function getMinCombo(perks) {
    return 1 + (perks.foundations || 0) * 3;
  }

  function getComboMultiplier(perks) {
    let mult = 1;
    if (perks.smallpaddle) mult *= 1 + 0.4 * perks.smallpaddle;
    if (perks.sturdybricks) mult *= 1 + 0.5 * perks.sturdybricks;
    if (perks.transparency) mult *= 1 + 0.4 * perks.transparency;
    if (perks.hardhat) mult *= 1 + 0.35 * perks.hardhat;
    if (perks.doubleornothing) mult *= 2;
    return mult;
  }

  function addCombo(run, rawDelta, x, y, settings, sound) {
    if (rawDelta === 0) return;
    const perks = run.perks;
    const minC = getMinCombo(perks);

    if (rawDelta > 0) {
      const scaled = Math.max(1, Math.round(rawDelta * getComboMultiplier(perks)));
      run.combo += scaled;
      if (run.combo > run.stats.maxCombo) run.stats.maxCombo = run.combo;
      run.stats.comboSamples++;
      run.stats.comboSum += run.combo;
      if (settings.comboPopups && x !== undefined) {
        const label = `x${formatScore(run.combo, settings.shortNumbers)}`;
        spawnPopup(run, x, y, label, '#ffd43b', false, -0.11);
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
    if (run.combo <= minC) return 0;

    if (perks.doubleornothing && run.mode === 'normal') {
      const lost = run.combo - minC;
      run.combo = minC;
      run.gameOverReason = `Combo reset (${reason}) triggered Double or Nothing.`;
      run.status = 'lost';
      sound?.comboReset(lost, x ?? 0.5);
      return lost;
    }

    const prev = run.combo;
    const keepRatio = Math.min(0.85, (perks.softreset || 0) * 0.25);
    const nextCombo = Math.max(minC, Math.floor(minC + (run.combo - minC) * keepRatio));
    const lost = Math.max(0, prev - nextCombo);
    run.combo = nextCombo;
    sound?.comboReset(lost, x ?? 0.5);

    if (settings.comboPopups && lost > 0) {
      const label = keepRatio > 0 ? `Soft x${formatScore(nextCombo, settings.shortNumbers)}` : 'Combo reset';
      spawnPopup(run, x ?? 0.5, y ?? 0.5, label, '#ef3340', true, 0.055);
    }
    return lost;
  }

  function getCoinMultiplier(run) {
    const perks = run.perks;
    let mult = 1;
    if (perks.transparency) mult *= 1 + 0.35 * perks.transparency;
    if (perks.minefield) {
      let bombs = 0;
      for (let i = 0; i < run.bricks.length; i++) {
        if (run.bricks[i].alive && run.bricks[i].isBomb) bombs++;
      }
      mult *= 1 + bombs * 0.18 * perks.minefield;
    }
    return mult;
  }

  Object.assign(BZ, { getMinCombo, getComboMultiplier, addCombo, resetCombo, getCoinMultiplier });
})();
