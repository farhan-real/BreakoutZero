/* Run start, resume, preview, sandbox, and leave confirmation helpers */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    getLevelById,
    loadAutosave,
    saveAutosave,
    recordUpgradeShown,
    recordUpgradePicked,
    hydrateTracker,
    markBotUsed,
    evaluateMedals,
    createRun,
    setupLevel,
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
      caughtCount: run.levelCaughtCoinCount || 0,
      spawnedCount: run.levelSpawnedCoinCount || 0,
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
    BZ.recordRunEndFlow(app, r, false, false);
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

  Object.assign(BZ, {
    captureLevelSnapshot,
    shouldConfirmLeaveRun,
    confirmLeaveActiveRun,
    hasMinHistoryCoins,
    archiveActiveRunFlow,
    discardShopRunFlow,
    startNewRunFlow,
    resumeAutosaveFlow,
    startPreviewFlow,
    startSandboxFlow
  });
})();
