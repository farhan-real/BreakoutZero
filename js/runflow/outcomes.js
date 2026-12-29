/* Stage clear, run loss, and demo loop handlers */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    ALL_UPGRADES,
    UPGRADE_REQUIRES,
    getAllLevels,
    saveProfile,
    saveAutosave,
    recordLevelClearStats,
    evaluateProfileUnlocks,
    buildEvalSnapshot,
    mergeStageProgress,
    queueUnlockToasts,
    finalizeStageTracker,
    evaluateMedals,
    createRun,
    setupLevel,
    getTotalLevels,
    serializeAutosave,
    captureLevelSnapshot,
    flushLiveScore,
    recordRunEndFlow,
    openUpgradeShop
  } = BZ;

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
    buildAutoplayDemoPerks,
    resetDemoRun,
    handleLevelClearFlow,
    handleRunLostFlow
  });
})();
