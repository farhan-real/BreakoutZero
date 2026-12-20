/* Stage clear, run end, and live snapshot merging for milestone progress */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { UPGRADE_BY_ID, getSynergies, createRunTotals, addUnique, ensureProgress } = BZ;

  function mergeStageProgress(profile, run, snap) {
    if (!run || run.mode !== 'normal' || run.track?.wasBotUsed) return;
    const pg = ensureProgress(profile);
    const t = pg.totals;
    const b = pg.best;
    const lvl = run.currentLevel;
    const st = run.track?.stage;

    t.stagesCleared++;
    if (snap.scoreGain > b.bestStageScore) b.bestStageScore = snap.scoreGain;
    if (run.perks.endlesszen && run.levelIndex + 1 > b.maxEndlessStage) b.maxEndlessStage = run.levelIndex + 1;

    if (lvl && !lvl.custom) {
      if (lvl.category) {
        pg.catClears[lvl.category] = (pg.catClears[lvl.category] || 0) + 1;
        addUnique(pg.sets.levelCategories, lvl.category);
      }
      if (lvl.stats?.colors === 1) t.monoClears++;
      if ((lvl.stats?.colors || 0) >= 6) t.spectrumClears++;
      if (lvl.size <= 7) t.smallGridClears++;
      if (lvl.size >= 12) t.bigGridClears++;
    }
    if (st) {
      if (st.bombsAtStart > 0) t.bombStagesCleared++;
      if (st.steelAtStart > 0) t.steelStagesCleared++;
      if (st.bricksAtStart >= 90) t.heavyBoardClears++;
    }
  }

  function mergeRunProgress(profile, run, won, isNewBest) {
    if (!run || run.mode !== 'normal' || run.track?.wasBotUsed) return;
    const pg = ensureProgress(profile);
    const t = pg.totals;
    const b = pg.best;
    const r = run.track?.run || createRunTotals();

    const addKeys = [
      'bombsDetonated', 'bombsDisarmed', 'bombsPlanted', 'steelBroken', 'steelTransmuted',
      'laserShots', 'laserBreaks', 'arcBreaks', 'novaBreaks', 'mortarShots', 'echoShots',
      'phoenixSweeps', 'revivedBricks', 'midasBonuses', 'doubleMintCoins', 'rainbowBatches',
      'voidLosses', 'wrapsTotal', 'shockBlasts', 'savesUsed', 'allOrNothingSaves',
      'paintsTotal', 'slingshotHits', 'quickFirstBreaks', 'bounceBacks',
      'timerExpiredWithCoins', 'bankClears', 'steelFinals', 'indirectFinals',
      'bombsAvoidedStages', 'colorPickyClears', 'tinyPaddleClears', 'dryCleanStages',
      'zeroMissStages', 'fullCatchStages', 'tripleCrownStages', 'holeInPocketStages'
    ];
    for (const k of addKeys) t[k] = (t[k] || 0) + (r[k] || 0);

    const peakKeys = [
      'maxBlastChain', 'maxSteelInStage', 'maxBallsAlive', 'maxBricksInVolley',
      'maxWallBricksInVolley', 'maxSideHitStreak', 'maxEdgeHitsStage', 'maxCenterHitsStage',
      'maxSavesStage', 'maxCoinCatchStreak', 'bestStageScore', 'slowestStageClearMs'
    ];
    for (const k of peakKeys) {
      if ((r[k] || 0) > (b[k] || 0)) b[k] = r[k];
    }
    if (r.fastestStageClearMs > 0 && (!b.fastestStageClearMs || r.fastestStageClearMs < b.fastestStageClearMs)) {
      b.fastestStageClearMs = r.fastestStageClearMs;
    }

    if (run.stats.bricksBroken > b.bestRunBricks) b.bestRunBricks = run.stats.bricksBroken;
    if (run.stats.goldMedals > b.bestRunGold) b.bestRunGold = run.stats.goldMedals;
    if (isNewBest) t.newBestCount++;
    if (r.rerollsUsed > b.maxRerollsRun) b.maxRerollsRun = r.rerollsUsed;

    const ownedIds = Object.keys(run.perks || {}).filter((k) => run.perks[k] > 0);
    if (ownedIds.length > b.maxDistinctUpgradesRun) b.maxDistinctUpgradesRun = ownedIds.length;
    for (const id of ownedIds) addUnique(pg.sets.upgradeCategories, UPGRADE_BY_ID[id]?.category);
    let hasSynergy = false;
    for (let i = 0; i < ownedIds.length && !hasSynergy; i++) {
      const syns = getSynergies ? getSynergies(ownedIds[i]) : [];
      if (syns.some((s) => (run.perks[s] || 0) > 0)) hasSynergy = true;
    }
    if (hasSynergy) t.synergyRuns++;

    if (!won && run.levelIndex === 0 && (run.stats.bricksBroken || 0) < 10) t.glassJawCount++;
    if (won) {
      b.currentWinStreak = (b.currentWinStreak || 0) + 1;
      if (b.currentWinStreak > b.bestWinStreak) b.bestWinStreak = b.currentWinStreak;
      const runMs = Math.round(run.totalTimeMs || run.levelTimeMs || 0);
      if (runMs > 0 && (!b.fastestWinMs || runMs < b.fastestWinMs)) b.fastestWinMs = runMs;
      if ((run.stats.totalMisses || 0) === 0) t.zeroMissWins++;
      if ((run.perks.allornothing || 0) > 0) t.allInWins++;
      if ((run.perks.overtime || 0) >= 2) t.overtimeWins++;
      const stUpg = UPGRADE_BY_ID[run.starterPerkId];
      if (stUpg && (stUpg.risk === 'risk' || stUpg.risk === 'risky' || stUpg.risk === 'challenge' || stUpg.risk === 'extreme')) {
        t.riskyStarterWins++;
      }
    } else {
      b.currentWinStreak = 0;
    }
  }

  function buildEvalSnapshot(profile, run) {
    if (!run || run.mode !== 'normal' || run.track?.wasBotUsed) return profile;
    const pg = ensureProgress(profile);
    const r = run.track?.run || createRunTotals();
    const totals = { ...pg.totals };
    const best = { ...pg.best };
    for (const k of Object.keys(r)) {
      if (k === 'rerollsUsed' || k === 'shopSkips' || k === 'shopPicks') continue;
      if (k in totals) totals[k] = (totals[k] || 0) + (r[k] || 0);
      else if (k === 'fastestStageClearMs') {
        if (r[k] > 0 && (!best[k] || r[k] < best[k])) best[k] = r[k];
      } else if (k in best && r[k] > (best[k] || 0)) {
        best[k] = r[k];
      }
    }
    const ownedCount = Object.keys(run.perks || {}).filter((k) => run.perks[k] > 0).length;
    if (ownedCount > best.maxDistinctUpgradesRun) best.maxDistinctUpgradesRun = ownedCount;
    if (run.stats.bricksBroken > best.bestRunBricks) best.bestRunBricks = run.stats.bricksBroken;
    if (run.stats.goldMedals > best.bestRunGold) best.bestRunGold = run.stats.goldMedals;
    if (run.perks.endlesszen && run.levelIndex + 1 > best.maxEndlessStage) best.maxEndlessStage = run.levelIndex + 1;
    return {
      ...profile,
      highScore: Math.max(profile.highScore || 0, run.score || 0),
      bestCombo: Math.max(profile.bestCombo || 1, run.stats.maxCombo || 1),
      maxLevelReached: Math.max(profile.maxLevelReached || 0, run.levelIndex + 1),
      totalBricks: (profile.totalBricks || 0) + (run.stats.bricksBroken || 0),
      totalCoinsCaught: (profile.totalCoinsCaught || 0) + (run.stats.totalCoinsCaught || 0),
      totalPaddleBounces: (profile.totalPaddleBounces || 0) + (run.stats.paddleBounces || 0),
      totalWallBounces: (profile.totalWallBounces || 0) + (run.stats.wallBounces || 0),
      totalBallsLost: (profile.totalBallsLost || 0) + (run.stats.ballsLost || 0),
      totalGoldMedals: (profile.totalGoldMedals || 0) + (run.stats.goldMedals || 0),
      totalSilverMedals: (profile.totalSilverMedals || 0) + (run.stats.silverMedals || 0),
      progress: { ...pg, totals, best }
    };
  }

  Object.assign(BZ, { mergeStageProgress, mergeRunProgress, buildEvalSnapshot });
})();
