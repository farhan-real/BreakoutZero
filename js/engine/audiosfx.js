/* Layered Web Audio sound recipes attached to SoundEngine */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { SoundEngine, SEMI_RATIO } = BZ;

  const PENTATONIC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

  Object.assign(SoundEngine.prototype, {
    brickBreak(combo = 1, normX = 0.5) {
      if (!this.allowRate('brick', 20)) return;
      /* Crisp break transient so hits cut through on phone speakers */
      this.noise(0.022, 0.22, {
        normX,
        filterType: 'bandpass',
        filterStart: 2500,
        filterEnd: 1400,
        q: 1.4
      });
      if (this.settings?.comboPitch) {
        let dir = 0;
        if (!Number.isNaN(this.lastCombo)) {
          if (combo > this.lastCombo) dir = 1;
          else if (combo < this.lastCombo) dir = -1;
        } else {
          dir = 1;
        }
        this.lastCombo = combo;
        this.shepardStepPlay(dir, 0.36, normX);
      } else {
        const semi = PENTATONIC[Math.min(PENTATONIC.length - 1, Math.floor(Math.max(0, combo - 1) / 3))];
        const f = 440 * Math.pow(SEMI_RATIO, semi);
        this.tone(f, 'triangle', 0.11, 0.42, { normX, attack: 0.0015 });
        this.tone(f * 2, 'sine', 0.08, 0.16, { normX, attack: 0.002 });
      }
    },

    brickChip(normX = 0.5) {
      if (!this.allowRate('brick', 24)) return;
      this.tone(540, 'triangle', 0.05, 0.28, { slideTo: 340, normX, attack: 0.0015 });
      this.noise(0.018, 0.2, {
        normX,
        filterType: 'bandpass',
        filterStart: 2600,
        filterEnd: 1800,
        q: 1.8
      });
    },

    colorChange(normX = 0.5) {
      if (!this.allowRate('color', 35)) return;
      this.tone(440, 'triangle', 0.12, 0.28, { slideTo: 523.25, normX, attack: 0.003 });
      this.tone(880, 'sine', 0.14, 0.2, { slideTo: 1046.5, normX, delay: 0.018, attack: 0.003 });
      this.tone(1320, 'sine', 0.09, 0.1, { normX, delay: 0.032, attack: 0.003 });
    },

    coinCatch(combo = 1, normX = 0.5) {
      const now = performance.now();
      if (now - this.lastCoinMs < 22) return;
      if (now - this.lastCoinMs < 190) this.coinStreak = Math.min(12, this.coinStreak + 1);
      else this.coinStreak = 0;
      this.lastCoinMs = now;

      const idx = Math.min(5, Math.floor(this.coinStreak / 2) + Math.min(2, Math.floor(combo / 15)));
      const base = 783.99 * Math.pow(SEMI_RATIO, PENTATONIC[idx]);
      this.tone(base, 'triangle', 0.06, 0.34, { normX, attack: 0.0015, high: true });
      this.tone(base * 1.5, 'sine', 0.12, 0.38, { normX, delay: 0.036, attack: 0.002, high: true });
      this.tone(base * 2, 'sine', 0.09, 0.15, { normX, delay: 0.036, attack: 0.002 });
    },

    coinBounce(normX = 0.5) {
      if (!this.allowRate('coinBounce', 38)) return;
      const f = 1380 + Math.random() * 240;
      this.tone(f, 'triangle', 0.038, 0.2, { slideTo: f * 0.92, normX, attack: 0.0015 });
      this.tone(f * 1.5, 'sine', 0.026, 0.09, { slideTo: f * 1.4, normX, attack: 0.0015 });
    },

    coinDrop(normX = 0.5) {
      if (!this.allowRate('coinDrop', 55)) return;
      this.tone(420, 'sine', 0.065, 0.16, { slideTo: 185, normX, attack: 0.003 });
    },

    paddleHit(normX = 0.5) {
      if (!this.allowRate('bounce', 24)) return;
      this.tone(360, 'triangle', 0.08, 0.48, { slideTo: 620, normX, attack: 0.0015, high: true });
      this.tone(720, 'sine', 0.036, 0.22, { slideTo: 1060, normX, attack: 0.0015 });
      this.noise(0.014, 0.14, {
        normX,
        filterType: 'highpass',
        filterStart: 1800,
        q: 0.9
      });
    },

    wallHit(normX = 0.5) {
      if (!this.allowRate('bounce', 28)) return;
      this.tone(740, 'triangle', 0.048, 0.26, { slideTo: 560, normX, attack: 0.0015 });
      this.tone(1480, 'sine', 0.02, 0.1, { slideTo: 1040, normX, attack: 0.001 });
    },

    explosion(normX = 0.5) {
      if (!this.allowRate('boom', 45)) return;
      this.tone(145, 'sine', 0.34, 0.62, { slideTo: 36, normX, attack: 0.002, high: true });
      this.tone(105, 'sawtooth', 0.26, 0.32, {
        slideTo: 34,
        normX,
        attack: 0.003,
        filterType: 'lowpass',
        filterFreq: 480,
        filterEnd: 90,
        high: true
      });
      this.noise(0.06, 0.42, {
        normX,
        filterType: 'highpass',
        filterStart: 1200,
        filterEnd: 420,
        high: true
      });
      this.noise(0.56, 0.58, {
        normX,
        filterType: 'lowpass',
        filterStart: 1900,
        filterEnd: 70,
        q: 1.4,
        attack: 0.004,
        high: true
      });
    },

    lightning(normX = 0.5) {
      if (!this.allowRate('lightning', 30)) return;
      this.noise(0.095, 0.42, {
        normX,
        filterType: 'bandpass',
        filterStart: 2800,
        filterEnd: 900,
        q: 1.8,
        high: true
      });
      this.tone(1680, 'sawtooth', 0.085, 0.24, { slideTo: 310, normX, attack: 0.001, high: true });
      this.tone(2120, 'square', 0.032, 0.1, {
        slideTo: 980,
        normX,
        delay: 0.034,
        filterType: 'lowpass',
        filterFreq: 3200
      });
    },

    laser(normX = 0.5) {
      if (!this.allowRate('laser', 32)) return;
      this.tone(1520, 'sawtooth', 0.07, 0.2, {
        slideTo: 290,
        normX,
        attack: 0.001,
        filterType: 'lowpass',
        filterFreq: 3600,
        filterEnd: 700
      });
      this.tone(980, 'triangle', 0.075, 0.28, { slideTo: 240, normX, attack: 0.001 });
    },

    comboReset(lost = 3, normX = 0.5) {
      if (!this.allowRate('comboReset', 90)) return;
      const steps = Math.max(1, Math.min(4, lost));
      for (let i = 0; i < steps; i++) {
        const delay = i * 0.052;
        if (this.settings?.comboPitch) {
          this.shepardStepPlay(-1, 0.3, normX, delay, true);
        } else {
          this.tone(310 - i * 32, 'sawtooth', 0.09, 0.22, {
            slideTo: 150,
            normX,
            delay,
            filterType: 'lowpass',
            filterFreq: 1400,
            high: true
          });
        }
      }
      this.lastCombo = NaN;
    },

    lifeSave(normX = 0.5) {
      if (!this.allowRate('lifeSave', 80)) return;
      const notes = [392, 523.25, 659.25, 783.99];
      notes.forEach((f, i) => {
        const d = i * 0.048;
        this.tone(f, 'triangle', 0.16, 0.34, { normX, delay: d, attack: 0.003, high: true });
        this.tone(f * 2, 'sine', 0.12, 0.13, { normX, delay: d, attack: 0.003 });
      });
    },

    lifeLost(normX = 0.5) {
      if (!this.allowRate('lifeLost', 120)) return;
      const glitch = [1800, 2700, 3600];
      glitch.forEach((f) => {
        this.tone(f, 'square', 0.19, 0.13, {
          slideTo: f * 0.56,
          normX,
          filterType: 'lowpass',
          filterFreq: 3200,
          high: true
        });
      });
      this.noise(0.24, 0.42, {
        normX,
        filterType: 'bandpass',
        filterStart: 1800,
        filterEnd: 320,
        q: 1.1,
        high: true
      });
      this.tone(250, 'triangle', 0.32, 0.52, { slideTo: 64, normX, attack: 0.002, high: true });
    },

    levelClear(goldCount = 0) {
      const notes = goldCount >= 2
        ? [523.25, 659.25, 783.99, 987.77, 1046.5]
        : [523.25, 659.25, 783.99, 1046.5];
      if (goldCount >= 2) {
        this.tone(261.63, 'triangle', 0.5, 0.24, { attack: 0.01, high: true });
      }
      notes.forEach((f, i) => {
        const d = i * 0.068;
        const last = i === notes.length - 1;
        this.tone(f, 'triangle', last ? 0.42 : 0.2, last ? 0.4 : 0.34, { delay: d, attack: 0.003, high: true });
        this.tone(f * 2, 'sine', last ? 0.34 : 0.13, last ? 0.18 : 0.12, { delay: d, attack: 0.003 });
      });
    },

    uiClick() {
      if (!this.settings?.uiSounds) return;
      if ((this.settings.masterVolume ?? 75) <= 0 || (this.settings.sfxVolume ?? 85) <= 0) return;
      if (!this.allowRate('ui', 42)) return;
      this.unlock(() => {
        this.tone(920, 'sine', 0.032, 0.22, { slideTo: 1180, attack: 0.001, high: true });
        this.noise(0.011, 0.18, {
          filterType: 'bandpass',
          filterStart: 2800,
          q: 2.0,
          high: true
        });
      });
    }
  });
})();
