/* Run transitions, autosave loading, and end-of-run saves */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    ALL_UPGRADES,
    UPGRADE_REQUIRES,
    getAllLevels,
    getLevelById,
    updateProfile,
    saveProfile,
    loadAutosave,
    saveAutosave,
    recordUpgradeShown,
    recordUpgradePicked,
    recordLevelClearStats,
    evaluateProfileUnlocks,
    buildEvalSnapshot,
    mergeStageProgress,
    mergeRunProgress,
    queueUnlockToasts,
    finalizeStageTracker,
    hydrateTracker,
    markBotUsed,
    requestPersistentStorage,
    evaluateMedals,
    createRun,
    setupLevel,
    getTotalLevels,
    serializeAutosave,
    openUpgradeShop,
    openGameOverDialog,
    openConfirmDialog
  } = BZ;

  function captureLevelSnapshot(run, cleared) {
    const ev = evaluateMedals(run);
    return {
      level: run.levelIndex + 1,
      levelId: run.currentLevel?.id || '',
      name: run.currentLevel?.name || `Lv ${run.levelIndex + 1}`,
      scoreGain: Math.max(0, run.score - (run.levelStartScore || 0)),
      totalScore: run.score,
      maxCombo: run.levelMaxCombo || run.combo || 1,
      timeMs: Math.round(run.levelTimeMs),
      caught: run.levelCaughtCoins,
      spawned: run.levelSpawnedCoins,
      catchRate: Math.floor(ev.catchRate * 100),
      misses: ev.effectiveMisses,
      gold: cleared ? ev.goldCount : 0,
      silver: cleared ? ev.silverCount : 0,
      cleared
    };
  }

  function shouldConfirmLeaveRun(app) {
    if (app.state.settings?.confirmPrompts === false) return false;
    const r = app.state.run;
    return Boolean(r && r.mode === 'normal' && r.status === 'playing' && r.levelIndex > 0);
  }

  async function confirmLeaveActiveRun(app, actionLabel = 'Restart run', fallbackFn = null) {
    if (!shouldConfirmLeaveRun(app)) return true;
    app.quickPaused = true;
    const ok = await openConfirmDialog(app.dialogs, {
      title: 'Leave current run?',
      message: `You are on Stage ${app.state.run.levelIndex + 1} with $${app.state.run.score}. Starting a new session will replace this run.`,
      confirmLabel: actionLabel,
      cancelLabel: 'Keep Playing'
    });
    if (!ok && fallbackFn) fallbackFn();
    return ok;
  }

  function hasMinHistoryCoins(run) {
    if (!run) return false;
    const coins = run.stats?.totalCoinsCaught || run.levelCaughtCoins || 0;
    return Math.max(coins, run.score || 0) > 10;
  }

  function archiveActiveRunFlow(app) {
    const r = app.state?.run;
    if (!r || r.mode !== 'normal' || r.endRecorded) return;
    recordRunEndFlow(app, r, false, false);
  }

  async function discardShopRunFlow(app, reopenFn = null) {
    const r = app.state.run;
    const willSave = hasMinHistoryCoins(r);
    if (app.state.settings?.confirmPrompts !== false && r) {
      const ok = await openConfirmDialog(app.dialogs, {
        title: 'Discard this run?',
        message: `You cleared Stage ${r.levelIndex + 1} with $${r.score}. ${willSave ? 'This run will be saved to your history.' : 'Runs with 10 coins or fewer are not saved to history.'}`,
        confirmLabel: 'Discard Run',
        cancelLabel: 'Back to Shop',
        danger: true
      });
      if (!ok) {
        reopenFn?.();
        return;
      }
    }
    app.cancelPauseTimer?.();
    app.quickPaused = false;
    archiveActiveRunFlow(app);
    startNewRunFlow(app, true);
    app.uiCtx.toast(willSave ? 'Run saved to history' : 'Run discarded', 'info', 'trash');
    app.actions().openMenu();
  }

  function startNewRunFlow(app, silent = false) {
    archiveActiveRunFlow(app);
    saveAutosave(null);
    const avoidLevelId = app.state.run?.currentLevel?.id || '';
    app.state.run = createRun({
      mode: 'normal',
      customLevels: app.state.customLevels,
      excludedLevels: app.state.profile.excludedLevels,
      excludedUpgrades: app.state.profile.excludedUpgrades,
      starterPerk: app.state.profile.starterPerk,
      delayedStart: app.state.settings.delayedStart,
      avoidLevelId
    });
    if (app.state.settings.autoPlay) markBotUsed?.(app.state.run);
    if (!silent) {
      const startingIds = Object.keys(app.state.run.perks).filter((k) => app.state.run.perks[k] > 0);
      if (startingIds.length) {
        recordUpgradeShown?.(app.state, startingIds);
        startingIds.forEach((id) => recordUpgradePicked?.(app.state, id));
      }
      app.dialogs.close();
      app.state.paused = false;
    }
    app.handleResize();
  }

  function resumeAutosaveFlow(app) {
    const snap = loadAutosave();
    if (!snap) return startNewRunFlow(app, false);
    const queue = (snap.queueIds || []).map((id) => getLevelById(id, app.state.customLevels));
    const run = createRun({
      mode: 'normal',
      customLevels: app.state.customLevels,
      presetPerks: snap.perks,
      delayedStart: app.state.settings.delayedStart
    });
    if (queue.length) run.queue = queue;
    run.score = snap.score || 0;
    run.persistedScore = run.score;
    run.beatHighScore = Boolean(snap.beatHighScore);
    run.combo = snap.combo || 1;
    run.rerolls = snap.rerolls ?? 1;
    run.offersCount = { ...(snap.offersCount || {}) };
    run.starterPerkId = snap.starterPerkId || null;
    run.stats = { ...run.stats, ...(snap.stats || {}) };
    setupLevel(run, snap.levelIndex || 0, app.state.settings.delayedStart);
    hydrateTracker?.(run, snap.track);
    archiveActiveRunFlow(app);
    if (app.state.settings.autoPlay) markBotUsed?.(run);
    app.state.run = run;
    app.dialogs.close();
    app.state.paused = false;
    app.uiCtx.toast(`Resumed Stage ${run.levelIndex + 1}`, 'success', 'play');
  }

  function startPreviewFlow(app, level, mode) {
    archiveActiveRunFlow(app);
    app.state.run = createRun({ mode, singleLevel: level, delayedStart: false });
    app.dialogs.close();
    app.state.paused = false;
    app.handleResize();
  }

  function startSandboxFlow(app, level, perks) {
    archiveActiveRunFlow(app);
    app.state.run = createRun({ mode: 'sandbox', singleLevel: level, presetPerks: perks, delayedStart: false });
    app.dialogs.close();
    app.state.paused = false;
    app.handleResize();
  }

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
      const saveToHistory = hasMinHistoryCoins(run);

      if (!saveToHistory) {
        if (delta > 0 || isNewBest) {
          const nextProfile = {
            ...p,
            highScore: Math.max(p.highScore, run.score),
            totalScore: p.totalScore + delta
          };
          updateProfile(app.state, nextProfile);
        }
      } else {
        const ownedPerks = {};
        for (const [k, v] of Object.entries(run.perks)) {
          if (v > 0) ownedPerks[k] = v;
        }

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
            catchRate: row.catchRate || 0,
            misses: row.misses || 0,
            gold: row.gold || 0,
            silver: row.silver || 0,
            cleared: Boolean(row.cleared)
          }))
          : [];

        const entry = {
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

  function buildAutoplayDemoPerks() {
    const pool = ALL_UPGRADES.filter((u) => u.id !== 'bullettime');
    const shuffled = [...pool];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const perks = {};
    const picked = shuffled.slice(0, 10);
    for (const u of picked) {
      perks[u.id] = (perks[u.id] || 0) + 1;
      const reqs = UPGRADE_REQUIRES?.[u.id];
      if (reqs?.length && !reqs.some((r) => perks[r] > 0)) {
        const reqId = reqs[Math.floor(Math.random() * reqs.length)];
        if (reqId && reqId !== 'bullettime') perks[reqId] = 1;
      }
    }
    perks.bullettime = 0;
    return perks;
  }

  function resetDemoRun(app, run) {
    const lvls = getAllLevels(app.state.customLevels);
    const pick = lvls[Math.floor(Math.random() * lvls.length)];
    const perks = run.mode === 'autoplay' ? buildAutoplayDemoPerks() : run.perks;
    app.state.run = createRun({
      mode: run.mode,
      singleLevel: pick,
      presetPerks: perks,
      delayedStart: false
    });
    app.handleResize();
  }

  function handleLevelClearFlow(app, run) {
    if (run.mode === 'stress' || run.mode === 'autoplay') {
      resetDemoRun(app, run);
      return;
    }
    if (run.mode === 'editor') {
      run.status = 'ended';
      app.uiCtx.toast('Custom stage cleared!', 'success', 'trophy');
      app.actions().openEditor();
      return;
    }
    if (run.mode === 'preview') {
      run.status = 'ended';
      app.uiCtx.toast('Stage cleared!', 'success', 'trophy');
      app.actions().openLevelLib();
      return;
    }
    if (run.mode === 'sandbox') {
      recordRunEndFlow(app, run, true);
      return;
    }

    const snap = captureLevelSnapshot(run, true);
    const stageEv = evaluateMedals(run);
    flushLiveScore(app, run, true);
    if (!Array.isArray(run.stats.levelHistory)) run.stats.levelHistory = [];
    run.stats.levelHistory.push(snap);
    recordLevelClearStats(app.state, run.currentLevel?.id, run.levelTimeMs, snap.catchRate / 100);
    if (!run.track?.wasBotUsed) {
      finalizeStageTracker?.(run, true, stageEv);
      mergeStageProgress?.(app.state.profile, run, snap, stageEv);
      const liveUnlocks = evaluateProfileUnlocks(app.state.profile, buildEvalSnapshot?.(app.state.profile, run));
      queueUnlockToasts?.(app.uiCtx, liveUnlocks);
      saveProfile?.(app.state.profile);
    }
    if (run.perks.goldreroll && snap.gold > 0) {
      run.rerolls += run.perks.goldreroll;
    }

    const total = getTotalLevels(run);
    if (run.levelIndex + 1 >= total) {
      const ev = evaluateMedals(run);
      run.stats.goldMedals += ev.goldCount;
      run.stats.silverMedals += ev.silverCount;
      recordRunEndFlow(app, run, true);
      return;
    }

    const advance = () => {
      setupLevel(run, run.levelIndex + 1, app.state.settings.delayedStart);
      if (app.state.settings.autosave) saveAutosave(serializeAutosave(run));
      app.state.paused = false;
    };

    if (run.perks.endlesszen) {
      app.sound.levelClear(1);
      advance();
    } else {
      openUpgradeShop(app.uiCtx, advance);
    }
  }

  function handleRunLostFlow(app, run) {
    if (run.mode === 'stress' || run.mode === 'autoplay') {
      resetDemoRun(app, run);
      return;
    }
    if (run.mode === 'editor') {
      run.status = 'ended';
      app.uiCtx.toast('Playtest ended', 'info', 'restart');
      app.actions().openEditor();
      return;
    }
    recordRunEndFlow(app, run, false);
  }

  Object.assign(BZ, {
    shouldConfirmLeaveRun,
    confirmLeaveActiveRun,
    discardShopRunFlow,
    startNewRunFlow,
    resumeAutosaveFlow,
    startPreviewFlow,
    startSandboxFlow,
    buildAutoplayDemoPerks,
    resetDemoRun,
    flushLiveScore,
    archiveActiveRunFlow,
    recordRunEndFlow,
    handleLevelClearFlow,
    handleRunLostFlow
  });
})();
