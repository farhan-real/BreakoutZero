/* Window, visibility, input, and HUD button event bindings */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { launchBalls, startNewRunFlow, startSandboxFlow, flushLiveScore } = BZ;

  function bindAppEvents(app) {
    app.state.listeners.add((ev) => {
      if (ev === 'settings') app.applyAllVisuals();
    });

    window.addEventListener('resize', () => {
      app.handleResize();
      app.autoPause();
    });
    window.addEventListener('orientationchange', () => {
      app.handleResize();
      app.autoPause();
      setTimeout(() => app.handleResize(), 160);
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', () => app.handleResize());
      window.visualViewport.addEventListener('scroll', () => app.handleResize());
    }
    window.addEventListener('blur', () => {
      app.input.clearInputs(false);
      app.autoPause();
    });
    if (typeof ResizeObserver !== 'undefined' && app.dom.canvas?.parentElement) {
      new ResizeObserver(() => app.handleResize()).observe(app.dom.canvas.parentElement);
    }
    document.addEventListener('visibilitychange', () => {
      app.loop?.setHidden(document.hidden);
      if (document.hidden) {
        app.input.clearInputs(false);
        flushLiveScore(app, app.state.run, true);
        app.autoPause();
      } else if (BZ.isPwaUpdateReady?.() && app.canAutoReload()) {
        app.applyUpdate(false);
      }
    });

    app.input.onInteract = (kind) => {
      app.sound.unlock();
      if (app.state.paused || app.dialogs.isOpen()) return;
      const run = app.state.run;
      if (!run || run.status !== 'playing') return;
      if (app.quickPaused) {
        app.resumeRun();
        return;
      }
      if (!run.launched) {
        if (kind === 'touch' && app.state.settings.delayedStart && run.levelTimeMs === 0 && run.countdownSec <= 0) {
          run.countdownSec = 3;
          return;
        }
        if (run.countdownSec <= 0) {
          launchBalls(run);
        }
      } else if (kind === 'mouse' && run.launched) {
        app.pauseRun(true);
      }
    };

    app.input.onTouchLift = () => {
      const s = app.state.settings;
      const run = app.state.run;
      if (!run || run.status !== 'playing' || app.dialogs.isOpen()) return;
      if (!run.launched && run.levelTimeMs === 0 && run.countdownSec > 0) {
        run.countdownSec = 0;
        return;
      }
      if (s.pauseOnTouchLift !== false && !s.autoPlay && run.launched) {
        app.pauseRun(true);
      }
    };

    app.input.onSpace = () => {
      app.sound.unlock();
      if (app.state.paused || app.dialogs.isOpen()) return;
      const run = app.state.run;
      if (!run || run.status !== 'playing') return;
      if (app.quickPaused) {
        app.resumeRun();
        return;
      }
      if (!run.launched) {
        if (run.countdownSec > 0) {
          run.countdownSec = 0;
          app.pauseRun(true);
          return;
        }
        launchBalls(run);
      } else {
        app.pauseRun(true);
      }
    };

    app.input.onMenuToggle = () => {
      if (app.dialogs.isOpen()) app.dialogs.close();
      else {
        app.markHintUsed('menuOpened', app.dom.btnMenu);
        app.actions().openMenu();
      }
    };

    app.input.onBuildToggle = () => {
      if (app.dialogs.isOpen()) return;
      app.markHintUsed('scoreOpened', app.dom.btnScore);
      app.actions().openBuild();
    };

    app.input.onRestart = () => {
      if (app.dialogs.isOpen()) return;
      const r = app.state.run;
      if (!r) return;
      if (r.mode === 'sandbox') {
        app.quickPaused = false;
        startSandboxFlow(app, r.currentLevel, r.perks);
      } else if (r.mode === 'normal') {
        app.actions().startNewRun();
      }
    };

    app.input.onEscape = () => {
      const r = app.state.run;
      if (r?.status !== 'playing') return;
      if (app.quickPaused) app.resumeRun();
      else if (r.launched || r.countdownSec > 0) app.pauseRun(true);
    };

    app.input.onFullscreen = () => {
      if (!app.dialogs.isOpen()) app.actions().toggleFullscreen();
    };

    app.dom.btnMenu.addEventListener('click', () => {
      app.markHintUsed('menuOpened', app.dom.btnMenu);
      app.actions().openMenu();
    });
    app.dom.btnScore.addEventListener('click', () => {
      app.markHintUsed('scoreOpened', app.dom.btnScore);
      app.actions().openBuild();
    });
    app.dom.btnExitPreview.addEventListener('click', () => {
      if (app.state.run?.mode === 'editor') app.actions().openEditor();
      else if (app.state.run?.mode === 'stress' || app.state.run?.mode === 'autoplay') {
        startNewRunFlow(app, true);
        app.actions().openSettings();
      } else app.actions().openLevelLib();
    });
  }

  Object.assign(BZ, { bindAppEvents });
})();
