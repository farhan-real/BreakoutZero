/* Breakout Zero master application controller */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    createAppState, updateSettings, applyTheme, SoundEngine, InputController,
    FrameLoop, stepSimulation, launchBalls, StageRenderer, queryDom, showToast,
    DialogController, HudController, openMainMenu, openBuildInspector,
    openUpgradeCodex, openLevelLibrary, openSettingsDialog, openSandboxDialog,
    openHistoryDialog, openLevelEditor, confirmLeaveActiveRun, startNewRunFlow, resumeAutosaveFlow,
    startPreviewFlow, startSandboxFlow, handleLevelClearFlow, handleRunLostFlow
  } = BZ;

  class BreakoutZeroApp {
    constructor() {
      this.dom = queryDom();
      this.state = createAppState();
      this.quickPaused = false;
      this.sound = new SoundEngine();
      this.sound.bindSettings(this.state.settings);
      this.renderer = new StageRenderer(this.dom.canvas);
      this.input = new InputController(this.dom.canvas);
      this.input.bindSettings(this.state.settings);
      this.hud = new HudController(this.dom);
      this.dialogs = new DialogController(this.dom.dialog, (isOpen) => {
        this.state.paused = isOpen;
        if (isOpen) {
          this.sound.suspendSoon?.();
          if (document.pointerLockElement) document.exitPointerLock?.();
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
          if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
          else document.exitFullscreen?.().catch(() => {});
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
        }
      };
    }

    bindSystemEvents() {
      this.state.listeners.add((ev) => {
        if (ev === 'settings') this.applyAllVisuals();
      });

      window.addEventListener('resize', () => this.handleResize());
      if (typeof ResizeObserver !== 'undefined' && this.dom.canvas?.parentElement) {
        new ResizeObserver(() => this.handleResize()).observe(this.dom.canvas.parentElement);
      }
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && this.state.run?.status === 'playing' && !this.dialogs.isOpen()) {
          this.quickPaused = true;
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
        else this.actions().openMenu();
      };

      this.input.onFullscreen = () => {
        if (!this.dialogs.isOpen()) this.actions().toggleFullscreen();
      };

      this.dom.btnMenu.addEventListener('click', () => { this.sound.uiClick(); this.actions().openMenu(); });
      this.dom.btnScore.addEventListener('click', () => { this.sound.uiClick(); this.actions().openBuild(); });
      this.dom.btnExitPreview.addEventListener('click', () => {
        this.sound.uiClick();
        if (this.state.run?.mode === 'editor') this.actions().openEditor();
        else this.actions().openLevelLib();
      });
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

      const inputX = this.input.sampleKeyboard(dt);
      if (this.state.settings.autoPlay && !run.launched && run.countdownSec <= 0) {
        launchBalls(run);
      }

      stepSimulation(run, dt, inputX, this.state.settings, this.sound);

      if (run.status === 'levelclear') handleLevelClearFlow(this, run);
      else if (run.status === 'lost') handleRunLostFlow(this, run);
    }

    render(nowMs) {
      this.renderer.render(this.state.run, this.state.settings, nowMs);
      this.hud.update(this.state.run, this.state.settings, this.loop, nowMs, this.quickPaused, this.dialogs.isOpen());
    }
  }

  Object.assign(BZ, { BreakoutZeroApp });
})();
