/* Main app controller */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    createAppState, applyTheme, SoundEngine, InputController,
    FrameLoop, PerfWatch, stepSimulation, launchBalls, StageRenderer, queryDom, initTooltips, showToast,
    DialogController, HudController, buildAppActions, bindAppEvents,
    startNewRunFlow, resetDemoRun, flushLiveScore, handleLevelClearFlow, handleRunLostFlow,
    loadUiPrefs, saveUiPrefs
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
        if (this.dialogs.currentId === 'mainmenu' || this.dialogs.currentId === 'confirm' || this.dialogs.currentId === 'runstatus') {
          return false;
        }
        this.actions().openMenu();
        return true;
      });
      this.loop = new FrameLoop(
        (dt) => this.tick(dt),
        (dt, now) => this.render(now),
        () => this.state.paused || this.quickPaused || !this.state.run
      );
      const savedHz = Number(this.uiPrefs.detectedFps) || 0;
      if (savedHz >= 20 && savedHz <= 480) this.loop.detectedFps = Math.round(savedHz);
      this.loop.onDetectedFps = (hz) => {
        if (this.uiPrefs.detectedFps !== hz) {
          this.uiPrefs.detectedFps = hz;
          saveUiPrefs?.({ detectedFps: hz });
        }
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
        actions: buildAppActions(this)
      };

      bindAppEvents(this);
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
      if (this.canAutoReload() && this.applyUpdate(false)) return;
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
        const delayMs = 10 + Math.floor(Math.random() * 491);
        r.pauseTimeoutId = setTimeout(finish, delayMs);
        return;
      }
      finish();
    }

    resumeRun() {
      this.cancelPauseTimer();
      this.quickPaused = false;
      this.perf.acquireWakeLock();
      this.loop?.wake();
    }

    autoPause() {
      const r = this.state.run;
      if (r?.status === 'playing' && !this.dialogs.isOpen() && (r.launched || r.countdownSec > 0)) {
        this.pauseRun(false);
      }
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
      const ui = BZ.formatFpsSlider(this.state.settings.targetFps, hz);
      inp.max = String(ui.maxFps);
      inp.dataset.maxFps = String(ui.maxFps);
      inp.value = String(ui.curFps);
      const badge = document.getElementById('val_targetFps');
      if (badge) badge.textContent = ui.badge;
      const desc = document.getElementById('desc_targetFps');
      if (desc) desc.textContent = ui.desc;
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
