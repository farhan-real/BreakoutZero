/* Zero-dependency procedural Web Audio synthesizer with voice throttling */

const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.settings = null;
    this.lastCoinMs = 0;
    this.lastBrickMs = 0;
    this.lastBounceMs = 0;
  }

  bindSettings(settings) {
    this.settings = settings;
    this.syncGain();
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      this.syncGain();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  syncGain() {
    if (!this.master || !this.settings) return;
    const vol = ((this.settings.masterVolume ?? 75) / 100) * ((this.settings.sfxVolume ?? 85) / 100);
    this.master.gain.setTargetAtTime(Math.max(0, Math.min(1, vol * 0.42)), this.ctx.currentTime, 0.015);
  }

  canPlay() {
    if (!this.ctx || !this.master || !this.settings) return false;
    if ((this.settings.masterVolume ?? 75) <= 0 || (this.settings.sfxVolume ?? 85) <= 0) return false;
    return this.ctx.state === 'running';
  }

  tone(freq, type, dur, peak, slideTo = null) {
    if (!this.canPlay()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  brickBreak(combo = 1) {
    const t = performance.now();
    if (t - this.lastBrickMs < 24) return;
    this.lastBrickMs = t;
    const idx = this.settings?.comboPitch
      ? Math.min(SCALE.length - 1, Math.floor(Math.log2(Math.max(1, combo)) * 2.1))
      : 3;
    const base = SCALE[idx] * (0.97 + Math.random() * 0.06);
    this.tone(base, 'triangle', 0.095, 0.34, base * 1.15);
  }

  brickChip() {
    const t = performance.now();
    if (t - this.lastBrickMs < 24) return;
    this.lastBrickMs = t;
    this.tone(210, 'square', 0.055, 0.16, 150);
  }

  coinCatch(combo = 1) {
    const t = performance.now();
    if (t - this.lastCoinMs < 22) return;
    this.lastCoinMs = t;
    const boost = this.settings?.comboPitch ? Math.min(600, combo * 5) : 0;
    this.tone(740 + boost, 'sine', 0.075, 0.2, 1180 + boost);
  }

  paddleHit() {
    const t = performance.now();
    if (t - this.lastBounceMs < 30) return;
    this.lastBounceMs = t;
    this.tone(240, 'triangle', 0.075, 0.32, 340);
  }

  wallHit() {
    const t = performance.now();
    if (t - this.lastBounceMs < 35) return;
    this.lastBounceMs = t;
    this.tone(175, 'sine', 0.045, 0.16, 130);
  }

  explosion() {
    if (!this.canPlay()) return;
    this.tone(115, 'sawtooth', 0.26, 0.42, 34);
    this.tone(68, 'sine', 0.3, 0.46, 28);
  }

  lightning() {
    this.tone(920, 'sawtooth', 0.08, 0.18, 420);
  }

  laser() {
    this.tone(1040, 'triangle', 0.05, 0.14, 560);
  }

  comboReset() {
    this.tone(280, 'sawtooth', 0.18, 0.24, 110);
  }

  lifeSave() {
    this.tone(330, 'triangle', 0.12, 0.3, 660);
    setTimeout(() => this.tone(523, 'sine', 0.18, 0.3, 784), 70);
  }

  levelClear(goldCount = 0) {
    const notes = goldCount >= 2 ? [523.25, 659.25, 783.99, 1046.5] : [440, 554.37, 659.25];
    notes.forEach((f, i) => {
      setTimeout(() => this.tone(f, 'triangle', 0.22, 0.26), i * 65);
    });
  }

  uiClick() {
    if (!this.settings?.uiSounds) return;
    this.unlock();
    this.tone(520, 'sine', 0.032, 0.12, 620);
  }
}
