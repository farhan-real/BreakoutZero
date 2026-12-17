/* Breakout Zero master application controller */

import { createAppState, updateSettings } from './engine/state.js';
import { applyTheme } from './engine/themeengine.js';
import { SoundEngine } from './engine/audio.js';
import { InputController } from './engine/input.js';
import { FrameLoop } from './engine/loop.js';
import { stepSimulation, launchBalls } from './sim/physics.js';
import { StageRenderer } from './render/canvas.js';
import { queryDom } from './ui/dom.js';
import { showToast } from './ui/toast.js';
import { DialogController } from './ui/dialogs.js';
import { HudController } from './ui/hud.js';
import { openMainMenu, openBuildInspector } from './ui/mainmenu.js';
import { openUpgradeCodex } from './ui/codex.js';
import { openLevelLibrary } from './ui/levellib.js';
import { openSettingsDialog } from './ui/settings.js';
import { openSandboxDialog } from './ui/sandbox.js';
import { openHistoryDialog } from './ui/history.js';
import { openLevelEditor } from './ui/editor/controller.js';
import {
  startNewRunFlow,
  resumeAutosaveFlow,
  startPreviewFlow,
  startSandboxFlow,
  handleLevelClearFlow,
  handleRunLostFlow
} from './runflow.js';

export class BreakoutZeroApp {
  constructor() {
    this.dom = queryDom();
    this.state = createAppState();
    this.sound = new SoundEngine();
    this.sound.bindSettings(this.state.settings);
    this.renderer = new StageRenderer(this.dom.canvas);
    this.input = new InputController(this.dom.canvas, this.dom.touchZone, this.dom.touchThumb);
    this.input.bindSettings(this.state.settings);
    this.hud = new HudController(this.dom);
    this.dialogs = new DialogController(this.dom.dialog, (isOpen) => {
      this.state.paused = isOpen;
      if (isOpen && document.pointerLockElement) document.exitPointerLock?.();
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
      startNewRun: () => startNewRunFlow(this, false),
      resumeAutosave: () => resumeAutosaveFlow(this),
      previewLevel: (lvl, mode) => startPreviewFlow(this, lvl, mode),
      startSandbox: (lvl, perks) => startSandboxFlow(this, lvl, perks)
    };
  }

  bindSystemEvents() {
    this.state.listeners.add((ev) => {
      if (ev === 'settings') this.applyAllVisuals();
    });

    window.addEventListener('resize', () => this.handleResize());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.state.run?.status === 'playing' && !this.dialogs.isOpen()) {
        this.actions().openMenu();
      }
    });

    this.input.onLaunch = () => {
      this.sound.unlock();
      if (this.state.paused || this.dialogs.isOpen()) return;
      if (this.state.run && !this.state.run.launched && this.state.run.countdownSec <= 0) {
        launchBalls(this.state.run);
      }
    };

    this.input.onPauseToggle = () => {
      if (this.dialogs.isOpen()) this.dialogs.close();
      else this.actions().openMenu();
    };

    this.dom.btnMenu.addEventListener('click', () => { this.sound.uiClick(); this.actions().openMenu(); });
    this.dom.btnPause.addEventListener('click', () => { this.sound.uiClick(); this.actions().openMenu(); });
    this.dom.btnScore.addEventListener('click', () => { this.sound.uiClick(); this.actions().openBuild(); });
    this.dom.btnCombo.addEventListener('click', () => { this.sound.uiClick(); this.actions().openBuild(); });
    this.dom.btnBot.addEventListener('click', () => {
      this.sound.uiClick();
      updateSettings(this.state, { autoPlay: !this.state.settings.autoPlay });
      this.uiCtx.toast(this.state.settings.autoPlay ? 'Auto-Play Bot enabled' : 'Auto-Play Bot disabled', 'info', 'bot');
    });
    this.dom.btnFull.addEventListener('click', () => {
      this.sound.uiClick();
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
    });
    this.dom.btnExitPreview.addEventListener('click', () => {
      this.sound.uiClick();
      if (this.state.run?.mode === 'editor') this.actions().openEditor();
      else this.actions().openLevelLib();
    });
  }

  applyAllVisuals() {
    applyTheme(this.state.settings);
    this.sound.bindSettings(this.state.settings);
    this.hud.syncTouchZone(this.state.settings);
    this.handleResize();
  }

  handleResize() {
    this.hud.syncTouchZone(this.state.settings);
    this.renderer.resize(this.state.settings, this.state.run?.gridSize);
    this.input.updateBounds(this.renderer.clientPlayRect);
  }

  tick(dt) {
    const run = this.state.run;
    if (!run || this.state.paused) return;

    const inputX = this.input.sampleKeyboard(dt);
    if (this.state.settings.autoPlay && !run.launched && run.countdownSec <= 0) {
      launchBalls(run);
    }

    stepSimulation(run, dt, inputX, this.state.settings, this.sound);

    if (run.status === 'levelclear') handleLevelClearFlow(this, run);
    else if (run.status === 'lost') handleRunLostFlow(this, run);
  }

  render(nowMs) {
    this.renderer.render(this.state.run, this.state.settings);
    this.hud.update(this.state.run, this.state.settings, this.loop, nowMs);
  }
}
