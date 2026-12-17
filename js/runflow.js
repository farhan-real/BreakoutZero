/* Run progression transitions, autosave restore, and end-of-run recording */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    getLevelById,
    updateProfile,
    loadAutosave,
    saveAutosave,
    createRun,
    setupLevel,
    getTotalLevels,
    serializeAutosave,
    openUpgradeShop,
    openGameOverDialog
  } = BZ;

  function startNewRunFlow(app, silent = false) {
    saveAutosave(null);
    app.state.run = createRun({
      mode: 'normal',
      customLevels: app.state.customLevels,
      excludedLevels: app.state.profile.excludedLevels,
      excludedUpgrades: app.state.profile.excludedUpgrades,
      starterPerk: app.state.profile.starterPerk,
      delayedStart: app.state.settings.delayedStart
    });
    if (!silent) {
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
    run.combo = snap.combo || 1;
    run.rerolls = snap.rerolls ?? 1;
    run.offersCount = { ...(snap.offersCount || {}) };
    run.starterPerkId = snap.starterPerkId || null;
    run.stats = { ...run.stats, ...(snap.stats || {}) };
    setupLevel(run, snap.levelIndex || 0, app.state.settings.delayedStart);
    app.state.run = run;
    app.dialogs.close();
    app.state.paused = false;
    app.uiCtx.toast(`Resumed Stage ${run.levelIndex + 1}`, 'success', 'play');
  }

  function startPreviewFlow(app, level, mode) {
    app.state.run = createRun({ mode, singleLevel: level, delayedStart: false });
    app.dialogs.close();
    app.state.paused = false;
    app.handleResize();
  }

  function startSandboxFlow(app, level, perks) {
    app.state.run = createRun({ mode: 'sandbox', singleLevel: level, presetPerks: perks, delayedStart: false });
    app.dialogs.close();
    app.state.paused = false;
    app.handleResize();
  }

  function recordRunEndFlow(app, run, won) {
    saveAutosave(null);
    let isNewBest = false;
    if (run.mode === 'normal') {
      const p = app.state.profile;
      isNewBest = run.score > p.highScore;
      const entry = {
        date: Date.now(),
        score: run.score,
        starter: run.starterPerkId,
        levelReached: run.levelIndex + 1,
        maxCombo: run.stats.maxCombo,
        goldMedals: run.stats.goldMedals,
        won
      };
      const history = [entry, ...p.history].slice(0, 40);
      updateProfile(app.state, {
        highScore: Math.max(p.highScore, run.score),
        totalScore: p.totalScore + run.score,
        totalRuns: p.totalRuns + 1,
        totalBricks: p.totalBricks + run.stats.bricksBroken,
        totalGoldMedals: p.totalGoldMedals + run.stats.goldMedals,
        history
      });
    }
    openGameOverDialog(app.uiCtx, run, won, isNewBest);
  }

  function handleLevelClearFlow(app, run) {
    if (run.mode === 'editor') {
      app.uiCtx.toast('Custom stage cleared!', 'success', 'trophy');
      app.actions().openEditor();
      return;
    }
    if (run.mode === 'preview') {
      app.uiCtx.toast('Stage cleared!', 'success', 'trophy');
      app.actions().openLevelLib();
      return;
    }
    if (run.mode === 'sandbox') {
      recordRunEndFlow(app, run, true);
      return;
    }

    const total = getTotalLevels(run);
    if (run.levelIndex + 1 >= total) {
      recordRunEndFlow(app, run, true);
      return;
    }

    const advance = () => {
      setupLevel(run, run.levelIndex + 1, app.state.settings.delayedStart);
      if (app.state.settings.autosave) saveAutosave(serializeAutosave(run));
      app.state.paused = false;
    };

    if (run.perks.chill) {
      app.sound.levelClear(1);
      advance();
    } else {
      openUpgradeShop(app.uiCtx, advance);
    }
  }

  function handleRunLostFlow(app, run) {
    if (run.mode === 'editor') {
      app.uiCtx.toast('Playtest ended', 'info', 'restart');
      app.actions().openEditor();
      return;
    }
    recordRunEndFlow(app, run, false);
  }

  Object.assign(BZ, { startNewRunFlow, resumeAutosaveFlow, startPreviewFlow, startSandboxFlow, recordRunEndFlow, handleLevelClearFlow, handleRunLostFlow });
})();
