/* Main app controller */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    createAppState, updateSettings, applyTheme, SoundEngine, InputController,
    FrameLoop, PerfWatch, stepSimulation, launchBalls, StageRenderer, queryDom, initTooltips, showToast,
    DialogController, HudController, openMainMenu, openBuildInspector,
    openUpgradeCodex, openLevelLibrary, openSettingsDialog, openSandboxDialog,
    openHistoryDialog, openLevelEditor, confirmLeaveActiveRun, startNewRunFlow, resumeAutosaveFlow,
    startPreviewFlow, startSandboxFlow, handleLevelClearFlow, handleRunLostFlow,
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
          this.sound.suspendSoon?.();
          this.perf.releaseWakeLock();
          if (document.pointerLockElement) document.exitPointerLock?.();
        } else if (this.state.run?.launched && !this.quickPaused) {
          this.perf.acquireWakeLock();
        }
      });
      this.loop = new FrameLoop(
        (dt) => this.tick(dt),
        (dt, now) => this.render(now)
      );

      this.uiCtx = {
        dialogs: this.dialogs,
        state: this.state,
        sound: this.sound,
        perf: this.perf,
        toast: (msg, tone, icon) => showToast(this.dom.toastRegion, msg, tone, icon),
        actions: this.buildActions()
      };

      this.bindSystemEvents();
      this.applyAllVisuals();
      startNewRunFlow(this, true);
      this.actions().openMenu();
      this.loop.start();
    }

    actions() {
      return this.uiCtx.actions;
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
        openEditor: (seed) => openLevelEditor(this.uiCtx, seed),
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
          this.quickPaused = false;
          startNewRunFlow(this, false);
        },
        resumeAutosave: () => { this.quickPaused = false; resumeAutosaveFlow(this); },
        previewLevel: async (lvl, mode) => {
          if (mode === 'preview' && !(await confirmLeaveActiveRun(this, 'Play Level', () => this.actions().openLevelLib()))) return;
          this.quickPaused = false;
          startPreviewFlow(this, lvl, mode);
        },
        startSandbox: async (lvl, perks) => {
          if (!(await confirmLeaveActiveRun(this, 'Start Creative', () => this.actions().openSandbox()))) return;
          this.quickPaused = false;
          startSandboxFlow(this, lvl, perks);
        },
        startStressTest: async () => {
          if (!(await confirmLeaveActiveRun(this, 'Start Stress Test', () => this.actions().openSettings()))) return;
          const lvls = getAllLevels(this.state.customLevels);
          const pick = lvls[Math.floor(Math.random() * lvls.length)];
          this.quickPaused = false;
          this.state.run = createRun({
            mode: 'stress',
            singleLevel: pick,
            presetPerks: { foundations: 6, multiball: 3, pierce: 4, sapper: 2, kaboom: 2, rainbow: 3, spacecoins: 1, respawn: 2, brickmagnet: 1 },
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

      window.addEventListener('resize', () => this.handleResize());
      window.addEventListener('orientationchange', () => {
        this.handleResize();
        setTimeout(() => this.handleResize(), 160);
      });
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', () => this.handleResize());
        window.visualViewport.addEventListener('scroll', () => this.handleResize());
      }
      window.addEventListener('blur', () => {
        this.input.clearInputs(true);
      });
      if (typeof ResizeObserver !== 'undefined' && this.dom.canvas?.parentElement) {
        new ResizeObserver(() => this.handleResize()).observe(this.dom.canvas.parentElement);
      }
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.input.clearInputs(false);
          if (this.state.run?.status === 'playing' && !this.dialogs.isOpen()) {
            this.quickPaused = true;
            this.perf.releaseWakeLock();
          }
        }
      });

      this.input.onInteract = (kind) => {
        this.sound.unlock();
        if (this.state.paused || this.dialogs.isOpen()) return;
        const run = this.state.run;
        if (!run || run.status !== 'playing') return;
        if (this.quickPaused) {
          this.quickPaused = false;
          return;
        }
        if (!run.launched && run.countdownSec <= 0) {
          launchBalls(run);
        } else if (kind === 'mouse' && run.launched) {
          this.quickPaused = true;
          if (document.pointerLockElement) document.exitPointerLock?.();
        }
      };

      this.input.onTouchLift = () => {
        const s = this.state.settings;
        if (s.pauseOnTouchLift !== false && !s.autoPlay && this.state.run?.launched && this.state.run.status === 'playing' && !this.dialogs.isOpen()) {
          this.quickPaused = true;
          this.sound.suspendSoon?.();
        }
      };

      this.input.onSpace = () => {
        this.sound.unlock();
        if (this.state.paused || this.dialogs.isOpen()) return;
        const run = this.state.run;
        if (!run || run.status !== 'playing') return;
        if (!run.launched && run.countdownSec <= 0) {
          launchBalls(run);
          this.quickPaused = false;
        } else {
          this.quickPaused = !this.quickPaused;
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
        if (this.state.run?.status === 'playing' && this.state.run.launched) {
          this.quickPaused = !this.quickPaused;
          if (this.quickPaused) {
            this.sound.suspendSoon?.();
            this.perf.releaseWakeLock();
          } else {
            this.perf.acquireWakeLock();
          }
        }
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
        else if (this.state.run?.mode === 'stress') {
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

    applyAllVisuals() {
      applyTheme(this.state.settings);
      this.sound.bindSettings(this.state.settings);
      this.handleResize();
    }

    handleResize() {
      this.renderer.resize(this.state.settings, this.state.run?.gridSize);
      this.input.updateBounds(this.renderer.clientPlayRect);
    }

    tick(dt) {
      const run = this.state.run;
      if (!run || this.state.paused || this.quickPaused) return;

      const t0 = performance.now();
      const inputX = this.input.sampleKeyboard(dt);
      const useBot = this.state.settings.autoPlay || run.mode === 'stress';
      if (useBot && !run.launched && run.countdownSec <= 0) {
        launchBalls(run);
      }

      const simSettings = run.mode === 'stress' ? { ...this.state.settings, autoPlay: true } : this.state.settings;
      stepSimulation(run, dt, inputX, simSettings, this.sound);
      this.lastSimMs = performance.now() - t0;
      this.perf.recordFrame(dt * 1000, this.loop.fps, run.launched && run.mode !== 'stress');

      if (run.status === 'levelclear') handleLevelClearFlow(this, run);
      else if (run.status === 'lost') handleRunLostFlow(this, run);
    }

    render(nowMs) {
      const t0 = performance.now();
      this.renderer.render(this.state.run, this.state.settings, nowMs);
      this.input.updateBounds(this.renderer.clientPlayRect);
      this.perf.setTimings(this.lastSimMs || 0, performance.now() - t0);
      this.hud.update(this.state.run, this.state.settings, this.loop, nowMs, this.quickPaused, this.dialogs.isOpen(), this.perf);
    }
  }

  Object.assign(BZ, { BreakoutZeroApp });
})();
