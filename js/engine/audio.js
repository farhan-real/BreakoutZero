/* Web Audio sound effects with Shepard-tone combo pitch */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.panPool = null;
      this.noiseBuf = null;
      this.settings = null;
      this.shepardStep = 6;
      this.lastCombo = NaN;
      this.suspendTimer = 0;
      this.lastCoinMs = 0;
      this.lastCoinBounceMs = 0;
      this.lastCoinDropMs = 0;
      this.lastBrickMs = 0;
      this.lastBounceMs = 0;
      this.coinStreak = 0;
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
      if (this.suspendTimer) {
        clearTimeout(this.suspendTimer);
        this.suspendTimer = 0;
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    suspendSoon(delayMs = 1200) {
      if (!this.ctx || this.ctx.state !== 'running') return;
      if (this.suspendTimer) clearTimeout(this.suspendTimer);
      this.suspendTimer = setTimeout(() => {
        this.suspendTimer = 0;
        if (this.ctx && this.ctx.state === 'running') {
          this.ctx.suspend().catch(() => {});
        }
      }, delayMs);
    }

    syncGain() {
      if (!this.master || !this.settings) return;
      const vol = ((this.settings.masterVolume ?? 75) / 100) * ((this.settings.sfxVolume ?? 85) / 100);
      this.master.gain.setTargetAtTime(Math.max(0, Math.min(1, vol * 0.44)), this.ctx.currentTime, 0.015);
    }

    canPlay() {
      if (!this.ctx || !this.master || !this.settings) return false;
      if ((this.settings.masterVolume ?? 75) <= 0 || (this.settings.sfxVolume ?? 85) <= 0) return false;
      return this.ctx.state === 'running';
    }

    panNode(normX = 0.5) {
      if (typeof this.ctx.createStereoPanner !== 'function') return this.master;
      if (!this.panPool) {
        this.panPool = [];
        for (let i = 0; i < 9; i++) {
          const p = this.ctx.createStereoPanner();
          p.pan.value = -0.8 + i * 0.2;
          p.connect(this.master);
          this.panPool.push(p);
        }
      }
      const idx = Math.max(0, Math.min(8, Math.round(normX * 8)));
      return this.panPool[idx];
    }

    tone(freq, type, dur, peak, slideTo = null, normX = 0.5) {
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
      g.gain.linearRampToValueAtTime(peak, now + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(this.panNode(normX));
      osc.start(now);
      osc.stop(now + dur + 0.012);
    }

    shepardStepPlay(dir, vol, normX) {
      if (!this.canPlay()) return;
      this.shepardStep = (this.shepardStep + dir + 12) % 12;
      const octaves = [-12, 0, 12];
      for (let i = 0; i < octaves.length; i++) {
        const semi = octaves[i] + this.shepardStep;
        const freq = 392 * Math.pow(1.059463, semi);
        const dist = Math.abs(semi - 5.5);
        const amp = Math.max(0, vol * (1 - dist / 16.5));
        if (amp > 0.01) {
          this.tone(freq, 'sine', 0.11, amp, freq * 1.01, normX);
        }
      }
    }

    brickBreak(combo = 1, normX = 0.5) {
      const t = performance.now();
      if (t - this.lastBrickMs < 20) return;
      this.lastBrickMs = t;
      if (this.settings?.comboPitch) {
        let dir = 0;
        if (!Number.isNaN(this.lastCombo)) {
          if (combo > this.lastCombo) dir = 1;
          else if (combo < this.lastCombo) dir = -1;
        } else {
          dir = 1;
        }
        this.lastCombo = combo;
        this.shepardStepPlay(dir, 0.24, normX);
      } else {
        const f = 440 + Math.min(260, combo * 4);
        this.tone(f, 'triangle', 0.085, 0.28, f * 1.12, normX);
      }
    }

    brickChip(normX = 0.5) {
      const t = performance.now();
      if (t - this.lastBrickMs < 22) return;
      this.lastBrickMs = t;
      this.tone(240, 'triangle', 0.055, 0.18, 170, normX);
    }

    colorChange(normX = 0.5) {
      this.tone(400, 'sine', 0.14, 0.16, 400, normX);
      this.tone(800, 'square', 0.06, 0.07, 800, normX);
    }

    coinCatch(combo = 1, normX = 0.5) {
      const t = performance.now();
      if (t - this.lastCoinMs < 18) return;
      if (t - this.lastCoinMs < 160) this.coinStreak = Math.min(18, this.coinStreak + 1);
      else this.coinStreak = 0;
      this.lastCoinMs = t;
      const pitch = 820 + Math.min(520, this.coinStreak * 28 + Math.min(combo, 40) * 4);
      this.tone(pitch, 'sine', 0.068, 0.18, pitch * 1.45, normX);
    }

    coinBounce(normX = 0.5) {
      const t = performance.now();
      if (t - this.lastCoinBounceMs < 36) return;
      this.lastCoinBounceMs = t;
      const f = 1480 + Math.random() * 240;
      this.tone(f, 'sine', 0.028, 0.055, f * 0.85, normX);
    }

    coinDrop(normX = 0.5) {
      const t = performance.now();
      if (t - this.lastCoinDropMs < 48) return;
      this.lastCoinDropMs = t;
      this.tone(260, 'sine', 0.065, 0.08, 115, normX);
    }

    paddleHit(normX = 0.5) {
      const t = performance.now();
      if (t - this.lastBounceMs < 24) return;
      this.lastBounceMs = t;
      this.tone(255, 'triangle', 0.07, 0.28, 360, normX);
    }

    wallHit(normX = 0.5) {
      const t = performance.now();
      if (t - this.lastBounceMs < 28) return;
      this.lastBounceMs = t;
      this.tone(190, 'sine', 0.042, 0.14, 145, normX);
    }

    explosion(normX = 0.5) {
      if (!this.canPlay()) return;
      this.tone(118, 'sawtooth', 0.24, 0.34, 34, normX);
      this.tone(72, 'sine', 0.28, 0.42, 26, normX);
      if (!this.noiseBuf) {
        const len = Math.floor(this.ctx.sampleRate * 0.28);
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      }
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(680, now);
      filt.frequency.exponentialRampToValueAtTime(90, now + 0.24);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      src.connect(filt);
      filt.connect(g);
      g.connect(this.panNode(normX));
      src.start(now);
      src.stop(now + 0.26);
    }

    lightning(normX = 0.5) {
      this.tone(920, 'sawtooth', 0.08, 0.16, 420, normX);
    }

    laser(normX = 0.5) {
      this.tone(1040, 'triangle', 0.048, 0.13, 560, normX);
    }

    comboReset(lost = 3, normX = 0.5) {
      const steps = Math.max(1, Math.min(6, lost));
      for (let i = 0; i < steps; i++) {
        setTimeout(() => {
          if (this.settings?.comboPitch) this.shepardStepPlay(-1, 0.2, normX);
          else this.tone(260 - i * 24, 'sawtooth', 0.08, 0.16, 120, normX);
        }, i * 65);
      }
    }

    lifeSave(normX = 0.5) {
      this.tone(330, 'triangle', 0.12, 0.28, 660, normX);
      setTimeout(() => this.tone(523, 'sine', 0.18, 0.28, 784, normX), 70);
    }

    lifeLost(normX = 0.5) {
      if (!this.canPlay()) return;
      this.tone(3000, 'square', 0.14, 0.05, 1800, normX);
      this.tone(4500, 'square', 0.12, 0.035, 2200, normX);
      if (!this.noiseBuf) {
        const len = Math.floor(this.ctx.sampleRate * 0.28);
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      }
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      src.connect(g);
      g.connect(this.panNode(normX));
      src.start(now);
      src.stop(now + 0.19);
    }

    levelClear(goldCount = 0) {
      const notes = goldCount >= 2 ? [523.25, 659.25, 783.99, 1046.5] : [440, 554.37, 659.25];
      notes.forEach((f, i) => {
        setTimeout(() => this.tone(f, 'triangle', 0.2, 0.24, null, 0.5), i * 62);
      });
    }

    uiClick() {
      if (!this.settings?.uiSounds) return;
      this.unlock();
      this.tone(520, 'sine', 0.03, 0.11, 620, 0.5);
    }
  }

  Object.assign(BZ, { SoundEngine });
})();
