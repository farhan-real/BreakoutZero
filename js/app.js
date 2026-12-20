/* Main app controller */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    createAppState, updateSettings, applyTheme, SoundEngine, InputController,
    FrameLoop, PerfWatch, stepSimulation, launchBalls, StageRenderer, queryDom, initTooltips, showToast,
    DialogController, HudController, openMainMenu, openBuildInspector,
    openUpgradeCodex, openLevelLibrary, openSettingsDialog, openSandboxDialog,
    openHistoryDialog, openMilestonesDialog, openLevelEditor, confirmLeaveActiveRun, discardShopRunFlow, startNewRunFlow, resumeAutosaveFlow,
    startPreviewFlow, startSandboxFlow, buildAutoplayDemoPerks, resetDemoRun, flushLiveScore, handleLevelClearFlow, handleRunLostFlow,
    createRun, getAllLevels, loadUiPrefs, saveUiPrefs
  } = BZ;

  class BreakoutZeroApp {
    constructor() {
      this.dom = queryDom();
      this.state = createAppState();
      this.quickPaused = false;
      this.sound = new SoundEngine();
      this.sound.bindSettings(this.state.settings);
      this.perf = new PerfWatch();
      this.tooltips = initTooltips?.();
      this.renderer = new StageRenderer(this.dom.canvas);
      this.input = new InputController(this.dom.canvas);
      this.input.bindSettings(this.state.settings);
      this.hud = new HudController(this.dom);
      this.uiPrefs = loadUiPrefs?.() || {};
      if (!this.uiPrefs.menuOpened) this.dom.btnMenu?.classList.add('firsthint');
      if (!this.uiPrefs.scoreOpened) this.dom.btnScore?.classList.add('firsthint');
      this.dialogs = new DialogController(this.dom.dialog, (isOpen) => {
        this.state.paused = isOpen;
        if (isOpen) {
          this.cancelPauseTimer();
          this.sound.suspendSoon?.();
          this.perf.releaseWakeLock();
          if (document.pointerLockElement) document.exitPointerLock?.();
          this.loop?.requestRender();
        } else {
          if (this.state.run?.launched && !this.quickPaused) {
            this.perf.acquireWakeLock();
          }
          this.loop?.wake();
        }
      }, () => {
        if (this.dialogs.currentId === 'shop') {
          this.actions().discardShopRun?.();
          return true;
        }
        if (this.dialogs.currentId === 'mainmenu' || this.dialogs.currentId === 'confirm') return false;
        if (!this.state.run || this.state.run.status !== 'playing') {
          this.actions().openMenu();
          return true;
        }
        return false;
      });
      this.loop = new FrameLoop(
        (dt) => this.tick(dt),
        (dt, now) => this.render(now),
        () => this.state.paused || this.quickPaused || !this.state.run
      );
      this.loop.onDetectedFps = (hz) => {
        this.syncFpsSliderMax(hz);
        this.loop.requestRender();
      };
      this.demoSettings = { ...this.state.settings, autoPlay: true };

      this.uiCtx = {
        dialogs: this.dialogs,
        state: this.state,
        sound: this.sound,
        perf: this.perf,
        loop: this.loop,
        toast: (msg, tone, icon) => showToast(this.dom.toastRegion, msg, tone, icon),
        actions: this.buildActions()
      };

      this.bindSystemEvents();
      this.applyAllVisuals();
      startNewRunFlow(this, true);
      this.actions().openMenu();
      BZ.onPwaUpdateReady?.(() => this.handleUpdateReady());
      this.loop.start();
    }

    canAutoReload() {
      const r = this.state.run;
      if (r?.mode === 'editor') return false;
      if (this.dialogs.isOpen() && this.dialogs.currentId !== 'mainmenu') return false;
      if (r && r.mode !== 'normal') return false;
      if (r && (r.launched || r.levelIndex > 0 || r.score > 0)) return false;
      return true;
    }

    applyUpdate(manual = false) {
      const r = this.state.run;
      if (r?.mode === 'normal') {
        flushLiveScore(this, r, true);
        if (this.state.settings.autosave && r.status === 'playing' && (r.levelIndex > 0 || r.score > 0)) {
          BZ.saveAutosave?.(BZ.serializeAutosave?.(r));
        }
      }
      return Boolean(BZ.applyPwaUpdate?.(manual));
    }

    handleUpdateReady() {
      if (this.canAutoReload() && this.applyUpdate(false)) {
        return;
      }
      if (this.dialogs.currentId === 'mainmenu' && this.dialogs.isOpen()) {
        this.actions().openMenu();
        return;
      }
      BZ.showActionToast?.(
        this.dom.toastRegion,
        'Update ready',
        'Reload',
        () => this.applyUpdate(true),
        'restart',
        'success'
      );
    }

    actions() {
      return this.uiCtx.actions;
    }

    cancelPauseTimer() {
      const r = this.state.run;
      if (r?.pauseTimeoutId) {
        clearTimeout(r.pauseTimeoutId);
        r.pauseTimeoutId = null;
      }
    }

    pauseRun(manual = false) {
      const r = this.state.run;
      if (!r || r.status !== 'playing' || this.quickPaused) return;
      if (manual && r.pauseTimeoutId) return;
      if (manual && this.state.settings.autoPlay) return;
      if (!r.launched && r.countdownSec > 0) r.countdownSec = 0;

      const finish = () => {
        this.cancelPauseTimer();
        this.quickPaused = true;
        if (manual) r.pauseUsesDuringRun = (r.pauseUsesDuringRun || 0) + 1;
        this.sound.suspendSoon?.();
        this.perf.releaseWakeLock();
        if (document.pointerLockElement) document.exitPointerLock?.();
        this.loop?.requestRender();
      };

      if (manual && this.state.settings.pauseDelay !== false) {
        this.sound.uiClick?.();
        const delayMs = 10 + Math.floor(Math.random() * 491);
        r.pauseTimeoutId = setTimeout(finish, delayMs);
        return;
      }
      if (manual) this.sound.uiClick?.();
      finish();
    }

    resumeRun() {
      this.cancelPauseTimer();
      this.quickPaused = false;
      this.sound.uiClick?.();
      this.perf.acquireWakeLock();
      this.loop?.wake();
    }

    autoPause() {
      const r = this.state.run;
      if (r?.status === 'playing' && !this.dialogs.isOpen() && (r.launched || r.countdownSec > 0)) {
        this.pauseRun(false);
      }
    }

    buildActions() {
      return {
        openMenu: () => openMainMenu(this.uiCtx),
        openBuild: () => openBuildInspector(this.uiCtx),
        openCodex: () => openUpgradeCodex(this.uiCtx),
        openLevelLib: () => openLevelLibrary(this.uiCtx),
        openSettings: () => openSettingsDialog(this.uiCtx),
        openSandbox: () => openSandboxDialog(this.uiCtx),
        openHistory: () => openHistoryDialog(this.uiCtx),
        openMilestones: () => openMilestonesDialog(this.uiCtx),
        openEditor: (seed) => openLevelEditor(this.uiCtx, seed),
        applyUpdate: (manual) => this.applyUpdate(manual),
        toggleBot: () => {
          updateSettings(this.state, { autoPlay: !this.state.settings.autoPlay });
          this.uiCtx.toast(this.state.settings.autoPlay ? 'Auto-play enabled' : 'Auto-play disabled', 'info', 'bot');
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
          if (!(await confirmLeaveActiveRun(this, 'New Run', () => this.actions().openMenu()))) return;
          this.cancelPauseTimer();
          this.quickPaused = false;
          startNewRunFlow(this, false);
        },
        discardShopRun: () => discardShopRunFlow(this, this.uiCtx.reopenShop),
        resumeAutosave: () => { this.cancelPauseTimer(); this.quickPaused = false; resumeAutosaveFlow(this); },
        previewLevel: async (lvl, mode) => {
          if (mode === 'preview' && !(await confirmLeaveActiveRun(this, 'Play Level', () => this.actions().openLevelLib()))) return;
          this.cancelPauseTimer();
          this.quickPaused = false;
          startPreviewFlow(this, lvl, mode);
        },
        startSandbox: async (lvl, perks) => {
          if (!(await confirmLeaveActiveRun(this, 'Start Creative', () => this.actions().openSandbox()))) return;
          this.cancelPauseTimer();
          this.quickPaused = false;
          const metaUnlocks = BZ.recordMetaEvent?.(this.state, 'sandboxOpen');
          BZ.queueUnlockToasts?.(this.uiCtx, metaUnlocks);
          startSandboxFlow(this, lvl, perks);
        },
        startAutoplayDemo: async () => {
          if (!(await confirmLeaveActiveRun(this, 'Start Autoplay Demo', () => this.actions().openSettings()))) return;
          const lvls = getAllLevels(this.state.customLevels);
          const pick = lvls[Math.floor(Math.random() * lvls.length)];
          this.cancelPauseTimer();
          this.quickPaused = false;
          this.state.run = createRun({
            mode: 'autoplay',
            singleLevel: pick,
            presetPerks: buildAutoplayDemoPerks(),
            delayedStart: false
          });
          this.dialogs.close();
          this.state.paused = false;
          this.handleResize();
          this.perf.acquireWakeLock();
          this.uiCtx.toast('Autoplay Demo running. Tap Return to exit.', 'info', 'bot');
        },
        startStressTest: async () => {
          if (!(await confirmLeaveActiveRun(this, 'Start Stress Test', () => this.actions().openSettings()))) return;
          const lvls = getAllLevels(this.state.customLevels);
          const pick = lvls[Math.floor(Math.random() * lvls.length)];
          this.cancelPauseTimer();
          this.quickPaused = false;
          this.state.run = createRun({
            mode: 'stress',
            singleLevel: pick,
            presetPerks: { basefloor: 6, multiball: 3, piercing: 4, bombplanter: 2, blastradius: 2, rainbow: 3, zerogravity: 1, respawn: 2, bricksattractballs: 1 },
            delayedStart: false
          });
          this.dialogs.close();
          this.state.paused = false;
          this.handleResize();
          this.perf.acquireWakeLock();
          this.uiCtx.toast('Stress Test running. Tap Return to exit.', 'info', 'bolt');
        }
      };
    }

    bindSystemEvents() {
      this.state.listeners.add((ev) => {
        if (ev === 'settings') this.applyAllVisuals();
      });

      window.addEventListener('resize', () => {
        this.handleResize();
        this.autoPause();
      });
      window.addEventListener('orientationchange', () => {
        this.handleResize();
        this.autoPause();
        setTimeout(() => this.handleResize(), 160);
      });
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', () => this.handleResize());
        window.visualViewport.addEventListener('scroll', () => this.handleResize());
      }
      window.addEventListener('blur', () => {
        this.input.clearInputs(false);
        this.autoPause();
      });
      if (typeof ResizeObserver !== 'undefined' && this.dom.canvas?.parentElement) {
        new ResizeObserver(() => this.handleResize()).observe(this.dom.canvas.parentElement);
      }
      document.addEventListener('visibilitychange', () => {
        this.loop?.setHidden(document.hidden);
        if (document.hidden) {
          this.input.clearInputs(false);
          flushLiveScore(this, this.state.run, true);
          this.autoPause();
        } else if (BZ.isPwaUpdateReady?.() && this.canAutoReload()) {
          this.applyUpdate(false);
        }
      });

      this.input.onInteract = (kind) => {
        this.sound.unlock();
        if (this.state.paused || this.dialogs.isOpen()) return;
        const run = this.state.run;
        if (!run || run.status !== 'playing') return;
        if (this.quickPaused) {
          this.resumeRun();
          return;
        }
        if (!run.launched) {
          if (kind === 'touch' && this.state.settings.delayedStart && run.levelTimeMs === 0 && run.countdownSec <= 0) {
            run.countdownSec = 3;
            this.sound.uiClick?.();
            return;
          }
          if (run.countdownSec <= 0) {
            this.sound.uiClick?.();
            launchBalls(run);
          }
        } else if (kind === 'mouse' && run.launched) {
          this.pauseRun(true);
        }
      };

      this.input.onTouchLift = () => {
        const s = this.state.settings;
        const run = this.state.run;
        if (!run || run.status !== 'playing' || this.dialogs.isOpen()) return;
        if (!run.launched && run.levelTimeMs === 0 && run.countdownSec > 0) {
          run.countdownSec = 0;
          return;
        }
        if (s.pauseOnTouchLift !== false && !s.autoPlay && run.launched) {
          this.pauseRun(true);
        }
      };

      this.input.onSpace = () => {
        this.sound.unlock();
        if (this.state.paused || this.dialogs.isOpen()) return;
        const run = this.state.run;
        if (!run || run.status !== 'playing') return;
        if (this.quickPaused) {
          this.resumeRun();
          return;
        }
        if (!run.launched) {
          if (run.countdownSec > 0) {
            run.countdownSec = 0;
            this.pauseRun(true);
            return;
          }
          this.sound.uiClick?.();
          launchBalls(run);
        } else {
          this.pauseRun(true);
        }
      };

      this.input.onMenuToggle = () => {
        if (this.dialogs.isOpen()) this.dialogs.close();
        else {
          this.markHintUsed('menuOpened', this.dom.btnMenu);
          this.actions().openMenu();
        }
      };

      this.input.onBuildToggle = () => {
        if (this.dialogs.isOpen()) return;
        this.markHintUsed('scoreOpened', this.dom.btnScore);
        this.actions().openBuild();
      };

      this.input.onRestart = () => {
        if (this.dialogs.isOpen()) return;
        const r = this.state.run;
        if (!r) return;
        if (r.mode === 'sandbox') {
          this.quickPaused = false;
          startSandboxFlow(this, r.currentLevel, r.perks);
        } else if (r.mode === 'normal') {
          this.actions().startNewRun();
        }
      };

      this.input.onEscape = () => {
        const r = this.state.run;
        if (r?.status !== 'playing') return;
        if (this.quickPaused) this.resumeRun();
        else if (r.launched || r.countdownSec > 0) this.pauseRun(true);
      };

      this.input.onFullscreen = () => {
        if (!this.dialogs.isOpen()) this.actions().toggleFullscreen();
      };

      this.dom.btnMenu.addEventListener('click', () => {
        this.sound.uiClick();
        this.markHintUsed('menuOpened', this.dom.btnMenu);
        this.actions().openMenu();
      });
      this.dom.btnScore.addEventListener('click', () => {
        this.sound.uiClick();
        this.markHintUsed('scoreOpened', this.dom.btnScore);
        this.actions().openBuild();
      });
      this.dom.btnExitPreview.addEventListener('click', () => {
        this.sound.uiClick();
        if (this.state.run?.mode === 'editor') this.actions().openEditor();
        else if (this.state.run?.mode === 'stress' || this.state.run?.mode === 'autoplay') {
          startNewRunFlow(this, true);
          this.actions().openSettings();
        } else this.actions().openLevelLib();
      });
    }

    markHintUsed(prefKey, el) {
      if (this.uiPrefs[prefKey]) return;
      this.uiPrefs[prefKey] = true;
      el?.classList.remove('firsthint');
      saveUiPrefs?.({ [prefKey]: true });
    }

    syncFpsSliderMax(hz) {
      const inp = document.getElementById('set_targetFps');
      if (!inp) return;
      const maxFps = Math.max(20, Math.round(hz || 60));
      inp.max = String(maxFps);
      inp.dataset.maxFps = String(maxFps);
      const raw = Number(this.state.settings.targetFps) || 0;
      const cur = raw <= 0 || raw >= maxFps ? maxFps : Math.max(20, Math.round(raw));
      inp.value = String(cur);
      const badge = document.getElementById('val_targetFps');
      if (badge) badge.textContent = cur >= maxFps ? `${maxFps} FPS (Max)` : `${cur} FPS`;
    }

    applyAllVisuals() {
      applyTheme(this.state.settings);
      this.sound.bindSettings(this.state.settings);
      this.demoSettings = { ...this.state.settings, autoPlay: true };
      this.loop?.setTargetFps(this.state.settings.targetFps || 0);
      this.handleResize();
    }

    handleResize() {
      this.renderer.resize(this.state.settings, this.state.run?.gridSize);
      this.input.updateBounds(this.renderer.clientPlayRect);
      this.loop?.requestRender();
    }

    tick(dt) {
      const run = this.state.run;
      if (!run || this.state.paused || this.quickPaused) return;

      const t0 = performance.now();
      const inputX = this.input.sampleKeyboard(dt);
      const isDemo = run.mode === 'stress' || run.mode === 'autoplay';
      const useBot = this.state.settings.autoPlay || isDemo;
      if (useBot && !run.launched && run.countdownSec <= 0) {
        launchBalls(run);
      }

      const simSettings = isDemo ? this.demoSettings : this.state.settings;
      stepSimulation(run, dt, inputX, simSettings, this.sound);
      if (run.scoreDirty) flushLiveScore(this, run, false);
      this.lastSimMs = performance.now() - t0;
      this.perf.recordFrame(dt * 1000, this.loop.fps, run.launched && !isDemo, this.loop.getEffectiveTargetFps());

      if (isDemo && run.levelTimeMs > 30000) {
        resetDemoRun(this, run);
        return;
      }
      if (run.status === 'levelclear') handleLevelClearFlow(this, run);
      else if (run.status === 'lost') handleRunLostFlow(this, run);
    }

    render(nowMs) {
      const t0 = performance.now();
      this.renderer.render(this.state.run, this.state.settings, nowMs);
      this.perf.setTimings(this.lastSimMs || 0, performance.now() - t0);
      this.hud.update(this.state.run, this.state.settings, this.loop, nowMs, this.quickPaused, this.dialogs.isOpen(), this.perf);
    }
  }

  Object.assign(BZ, { BreakoutZeroApp });
})();
