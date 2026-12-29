/* Action handlers passed to dialogs and menu controls */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    updateSettings,
    openMainMenu,
    openBuildInspector,
    openUpgradeCodex,
    openLevelLibrary,
    openSettingsDialog,
    openSandboxDialog,
    openHistoryDialog,
    openMilestonesDialog,
    openLevelEditor,
    confirmLeaveActiveRun,
    archiveActiveRunFlow,
    discardShopRunFlow,
    startNewRunFlow,
    resumeAutosaveFlow,
    startPreviewFlow,
    startSandboxFlow,
    buildAutoplayDemoPerks,
    createRun,
    getAllLevels
  } = BZ;

  function buildAppActions(app) {
    return {
      openMenu: () => openMainMenu(app.uiCtx),
      openBuild: () => openBuildInspector(app.uiCtx),
      openCodex: () => openUpgradeCodex(app.uiCtx),
      openLevelLib: () => openLevelLibrary(app.uiCtx),
      openSettings: () => openSettingsDialog(app.uiCtx),
      openSandbox: () => openSandboxDialog(app.uiCtx),
      openHistory: () => openHistoryDialog(app.uiCtx),
      openMilestones: () => openMilestonesDialog(app.uiCtx),
      openEditor: (seed) => openLevelEditor(app.uiCtx, seed),
      applyUpdate: (manual) => app.applyUpdate(manual),
      toggleBot: () => {
        updateSettings(app.state, { autoPlay: !app.state.settings.autoPlay });
        app.uiCtx.toast(app.state.settings.autoPlay ? 'Auto-play enabled' : 'Auto-play disabled', 'info', 'bot');
      },
      toggleFullscreen: () => {
        const doc = document;
        const el = doc.documentElement;
        const active = doc.fullscreenElement || doc.webkitFullscreenElement;
        if (!active) {
          const req = el.requestFullscreen || el.webkitRequestFullscreen;
          try { req?.call(el)?.catch?.(() => {}); } catch (_) {}
        } else {
          const exit = doc.exitFullscreen || doc.webkitExitFullscreen;
          try { exit?.call(doc)?.catch?.(() => {}); } catch (_) {}
        }
      },
      startNewRun: async () => {
        if (!(await confirmLeaveActiveRun(app, 'New Run', () => app.actions().openMenu()))) return;
        app.cancelPauseTimer();
        app.quickPaused = false;
        startNewRunFlow(app, false);
      },
      discardShopRun: () => discardShopRunFlow(app, app.uiCtx.reopenShop),
      resumeAutosave: () => { app.cancelPauseTimer(); app.quickPaused = false; resumeAutosaveFlow(app); },
      previewLevel: async (lvl, mode) => {
        if (mode === 'preview' && !(await confirmLeaveActiveRun(app, 'Play Level', () => app.actions().openLevelLib()))) return;
        app.cancelPauseTimer();
        app.quickPaused = false;
        startPreviewFlow(app, lvl, mode);
      },
      startSandbox: async (lvl, perks) => {
        if (!(await confirmLeaveActiveRun(app, 'Start Creative', () => app.actions().openSandbox()))) return;
        app.cancelPauseTimer();
        app.quickPaused = false;
        const metaUnlocks = BZ.recordMetaEvent?.(app.state, 'sandboxOpen');
        BZ.queueUnlockToasts?.(app.uiCtx, metaUnlocks);
        startSandboxFlow(app, lvl, perks);
      },
      startAutoplayDemo: async () => {
        if (!(await confirmLeaveActiveRun(app, 'Start Autoplay Demo', () => app.actions().openSettings()))) return;
        const lvls = getAllLevels(app.state.customLevels);
        const pick = lvls[Math.floor(Math.random() * lvls.length)];
        app.cancelPauseTimer();
        app.quickPaused = false;
        archiveActiveRunFlow(app);
        app.state.run = createRun({
          mode: 'autoplay',
          singleLevel: pick,
          presetPerks: buildAutoplayDemoPerks(),
          delayedStart: false
        });
        app.dialogs.close();
        app.state.paused = false;
        app.handleResize();
        app.perf.acquireWakeLock();
        app.uiCtx.toast('Autoplay Demo running. Tap Return to exit.', 'info', 'bot');
      },
      startStressTest: async () => {
        if (!(await confirmLeaveActiveRun(app, 'Start Stress Test', () => app.actions().openSettings()))) return;
        const lvls = getAllLevels(app.state.customLevels);
        const pick = lvls[Math.floor(Math.random() * lvls.length)];
        app.cancelPauseTimer();
        app.quickPaused = false;
        archiveActiveRunFlow(app);
        app.state.run = createRun({
          mode: 'stress',
          singleLevel: pick,
          presetPerks: { basefloor: 6, multiball: 3, piercing: 4, bombplanter: 2, blastradius: 2, rainbow: 3, zerogravity: 1, respawn: 2, bricksattractballs: 1 },
          delayedStart: false
        });
        app.dialogs.close();
        app.state.paused = false;
        app.handleResize();
        app.perf.acquireWakeLock();
        app.uiCtx.toast('Stress Test running. Tap Return to exit.', 'info', 'bolt');
      }
    };
  }

  Object.assign(BZ, { buildAppActions });
})();
