/* Live score flushing and end-of-run profile/history persistence */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    updateProfile,
    saveProfile,
    saveAutosave,
    evaluateProfileUnlocks,
    buildEvalSnapshot,
    mergeRunProgress,
    queueUnlockToasts,
    requestPersistentStorage,
    getTotalLevels,
    captureLevelSnapshot,
    hasMinHistoryCoins,
    openGameOverDialog
  } = BZ;

  function flushLiveScore(app, run, force = false) {
    if (!run || run.mode !== 'normal') return;
    const delta = run.score - (run.persistedScore || 0);
    if (delta <= 0) {
      run.scoreDirty = false;
      return;
    }
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (!force && (now - (run.lastScoreFlushMs || 0)) < 1000) return;

    run.lastScoreFlushMs = now;
    run.persistedScore = run.score;
    run.scoreDirty = false;

    const p = app.state.profile;
    p.totalScore += delta;
    if (run.score > p.highScore) {
      run.beatHighScore = true;
      p.highScore = run.score;
    }
    if (!run.track?.wasBotUsed) {
      const snapView = buildEvalSnapshot ? buildEvalSnapshot(p, run) : p;
      const newlyUnlocked = evaluateProfileUnlocks(p, snapView);
      queueUnlockToasts?.(app.uiCtx, newlyUnlocked);
    }
    saveProfile?.(p);
  }

  function buildHistoryEntry(run, won, ownedPerks) {
    const totalLvls = getTotalLevels(run);
    const tr = run.track?.run || null;
    const stageList = Array.isArray(run.stats.levelHistory)
      ? run.stats.levelHistory.slice(0, 60).map((row) => ({
        level: row.level,
        name: row.name,
        scoreGain: row.scoreGain || 0,
        maxCombo: row.maxCombo || 1,
        timeMs: row.timeMs || 0,
        caught: row.caught || 0,
        spawned: row.spawned || 0,
        caughtCount: row.caughtCount || 0,
        spawnedCount: row.spawnedCount || 0,
        catchRate: row.catchRate || 0,
        misses: row.misses || 0,
        gold: row.gold || 0,
        silver: row.silver || 0,
        cleared: Boolean(row.cleared)
      }))
      : [];

    return {
      date: Date.now(),
      score: run.score,
      starter: run.starterPerkId,
      levelReached: run.levelIndex + 1,
      totalLevels: totalLvls === Infinity ? 0 : totalLvls,
      endless: totalLvls === Infinity,
      endReason: won ? 'All stages cleared.' : (run.gameOverReason || 'Run ended.'),
      maxCombo: run.stats.maxCombo,
      comboSum: run.stats.comboSum || 0,
      comboSamples: run.stats.comboSamples || 0,
      goldMedals: run.stats.goldMedals,
      silverMedals: run.stats.silverMedals || 0,
      bricksBroken: run.stats.bricksBroken,
      coinsCaught: run.stats.totalCoinsCaught || run.levelCaughtCoins,
      coinsSpawned: run.stats.totalCoinsSpawned || run.levelSpawnedCoins,
      coinCountCaught: run.stats.totalCoinCountCaught ?? run.levelCaughtCoinCount ?? 0,
      coinCountSpawned: run.stats.totalCoinCountSpawned ?? run.levelSpawnedCoinCount ?? 0,
      misses: run.stats.totalMisses ?? run.levelMisses,
      paddleBounces: run.stats.paddleBounces || 0,
      wallBounces: run.stats.wallBounces || 0,
      ballsLost: run.stats.ballsLost || 0,
      upgradesPicked: run.stats.upgradesPicked || 0,
      runTimeMs: Math.round(run.totalTimeMs || run.levelTimeMs),
      rerollsLeft: run.rerolls || 0,
      rerollsUsed: tr?.rerollsUsed || 0,
      shopSkips: tr?.shopSkips || 0,
      botUsed: Boolean(run.track?.wasBotUsed),
      maxBallsAlive: tr?.maxBallsAlive || 1,
      bombsDetonated: tr?.bombsDetonated || 0,
      steelBroken: tr?.steelBroken || 0,
      savesUsed: tr?.savesUsed || 0,
      bestStageScore: tr?.bestStageScore || 0,
      fastestStageMs: tr?.fastestStageClearMs || 0,
      slowestStageMs: tr?.slowestStageClearMs || 0,
      zeroMissStages: tr?.zeroMissStages || 0,
      fullCatchStages: tr?.fullCatchStages || 0,
      tripleCrownStages: tr?.tripleCrownStages || 0,
      bombsAvoidedStages: tr?.bombsAvoidedStages || 0,
      levelHistory: stageList,
      perks: ownedPerks,
      won
    };
  }

  function recordRunEndFlow(app, run, won, showDialog = true) {
    if (!run || run.endRecorded) return;
    run.endRecorded = true;
    run.status = 'ended';
    saveAutosave(null);
    if (!Array.isArray(run.stats.levelHistory)) run.stats.levelHistory = [];
    const lastSnap = run.stats.levelHistory[run.stats.levelHistory.length - 1];
    if (!lastSnap || lastSnap.level !== run.levelIndex + 1) {
      run.stats.levelHistory.push(captureLevelSnapshot(run, won));
    }

    let isNewBest = false;
    let newlyUnlocked = [];

    if (run.mode === 'normal') {
      const p = app.state.profile;
      const delta = Math.max(0, run.score - (run.persistedScore || 0));
      isNewBest = Boolean(run.beatHighScore || run.score > p.highScore);
      run.persistedScore = run.score;

      if (!hasMinHistoryCoins(run)) {
        if (delta > 0 || isNewBest) {
          updateProfile(app.state, {
            ...p,
            highScore: Math.max(p.highScore, run.score),
            totalScore: p.totalScore + delta
          });
        }
      } else {
        const ownedPerks = {};
        for (const [k, v] of Object.entries(run.perks)) {
          if (v > 0) ownedPerks[k] = v;
        }
        const entry = buildHistoryEntry(run, won, ownedPerks);
        run.savedHistoryDate = entry.date;

        const starterKey = run.starterPerkId || 'random';
        const starterRecords = { ...(p.starterRecords || {}) };
        const prevRec = starterRecords[starterKey] || { highScore: 0, maxLevel: 0, runs: 0, wins: 0 };
        starterRecords[starterKey] = {
          highScore: Math.max(prevRec.highScore, run.score),
          maxLevel: Math.max(prevRec.maxLevel, run.levelIndex + 1),
          runs: prevRec.runs + 1,
          wins: prevRec.wins + (won ? 1 : 0)
        };

        const nextProfile = {
          ...p,
          highScore: Math.max(p.highScore, run.score),
          totalScore: p.totalScore + delta,
          totalRuns: p.totalRuns + 1,
          totalWins: (p.totalWins || 0) + (won ? 1 : 0),
          totalBricks: p.totalBricks + run.stats.bricksBroken,
          totalPlayTimeMs: (p.totalPlayTimeMs || 0) + entry.runTimeMs,
          maxLevelReached: Math.max(p.maxLevelReached || 0, run.levelIndex + 1),
          bestCombo: Math.max(p.bestCombo || 1, run.stats.maxCombo),
          totalGoldMedals: p.totalGoldMedals + run.stats.goldMedals,
          totalSilverMedals: (p.totalSilverMedals || 0) + (run.stats.silverMedals || 0),
          totalCoinsCaught: (p.totalCoinsCaught || 0) + entry.coinsCaught,
          totalCoinsSpawned: (p.totalCoinsSpawned || 0) + entry.coinsSpawned,
          totalCoinCountCaught: (p.totalCoinCountCaught || 0) + entry.coinCountCaught,
          totalCoinCountSpawned: (p.totalCoinCountSpawned || 0) + entry.coinCountSpawned,
          totalMisses: (p.totalMisses || 0) + entry.misses,
          totalPaddleBounces: (p.totalPaddleBounces || 0) + entry.paddleBounces,
          totalWallBounces: (p.totalWallBounces || 0) + entry.wallBounces,
          totalBallsLost: (p.totalBallsLost || 0) + entry.ballsLost,
          starterRecords,
          history: [entry, ...p.history].slice(0, 1000)
        };

        if (!run.track?.wasBotUsed) {
          mergeRunProgress?.(nextProfile, run, won, isNewBest);
          newlyUnlocked = evaluateProfileUnlocks(nextProfile);
        }
        updateProfile(app.state, nextProfile);
        requestPersistentStorage?.();
      }
    }

    if (showDialog) {
      openGameOverDialog(app.uiCtx, run, won, isNewBest, newlyUnlocked);
    }
  }

  Object.assign(BZ, { flushLiveScore, recordRunEndFlow });
})();
