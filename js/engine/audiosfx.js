/* Original Breakout Zero sound recipes attached to SoundEngine */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { SoundEngine, SEMI_RATIO, D_ROOT } = BZ;

  const CHORD_OFF = [0, 4, 7, 11, 14];
  const LYDIAN_CYCLE = [0, 2, 4, 6, 7, 9, 11];

  Object.assign(SoundEngine.prototype, {
    /* Cyclic D-Lydian mallet voice with constant-power octave wrapping */
    playScalePluck(dir, vol, normX = 0.5, combo = 1, high = false) {
      if (!this.canPlay(high)) return;
      const len = LYDIAN_CYCLE.length;
      this.scaleStep = (this.scaleStep + dir + len) % len;
      const baseSemi = LYDIAN_CYCLE[this.scaleStep];
      const jitter = 1 + (Math.random() - 0.5) * 0.009;
      for (const oct of [0, 12]) {
        const semi = baseSemi + oct;
        const win = 0.5 * (1 - Math.cos(Math.PI * 2 * (semi / 24)));
        const amp = vol * win;
        if (amp < 0.025) continue;
        const f = D_ROOT * Math.pow(SEMI_RATIO, semi) * jitter;
        this.tone(f * 1.035, 'triangle', 0.115, amp, {
          slideTo: f,
          slideDur: 0.012,
          normX,
          attack: 0.0015,
          filterFreq: 3400,
          high
        });
      }
      const knockF = D_ROOT * Math.pow(SEMI_RATIO, baseSemi + 12) * 1.498 * jitter;
      this.tone(knockF, 'sine', 0.024, vol * 0.24, { normX, attack: 0.001 });
      if (combo >= 18) {
        const airF = D_ROOT * Math.pow(SEMI_RATIO, baseSemi + 24) * jitter;
        this.tone(airF, 'sine', 0.085, vol * 0.11, { normX, attack: 0.002 });
      }
    },

    brickBreak(combo = 1, normX = 0.5) {
      if (!this.allowRate('brick', 26)) return;
      /* Tight ceramic-snap transient */
      this.noise(0.016, 0.22, {
        normX,
        filterType: 'bandpass',
        filterStart: 2700 + (Math.random() - 0.5) * 600,
        filterEnd: 1350,
        q: 1.5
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
        this.playScalePluck(dir, 0.5, normX, combo);
      } else {
        const semi = CHORD_OFF[combo % CHORD_OFF.length];
        const f = D_ROOT * 1.5 * Math.pow(SEMI_RATIO, semi) * (1 + (Math.random() - 0.5) * 0.012);
        this.tone(f * 1.03, 'triangle', 0.105, 0.42, { slideTo: f, slideDur: 0.012, normX, attack: 0.0015 });
        this.tone(f * 2.02, 'sine', 0.028, 0.16, { normX, attack: 0.001 });
      }
    },

    brickChip(normX = 0.5) {
      if (!this.allowRate('chip', 32)) return;
      const jitter = 1 + (Math.random() - 0.5) * 0.08;
      this.tone(420 * jitter, 'triangle', 0.044, 0.26, { slideTo: 290 * jitter, normX, attack: 0.0015 });
      this.tone(1180 * jitter, 'sine', 0.018, 0.13, { normX, attack: 0.001 });
      this.noise(0.014, 0.16, { normX, filterType: 'bandpass', filterStart: 2400 * jitter, q: 1.9 });
    },

    colorChange(normX = 0.5) {
      if (!this.allowRate('color', 55)) return;
      /* Single smooth prism sweep instead of staggered repeating notes */
      const f = D_ROOT * 2 * (1 + (Math.random() - 0.5) * 0.015);
      this.tone(f * 0.89, 'triangle', 0.125, 0.28, { slideTo: f * 1.26, normX, attack: 0.004 });
      this.tone(f * 1.33, 'sine', 0.11, 0.16, { slideTo: f * 1.89, normX, attack: 0.005 });
    },

    coinBounce(normX = 0.5) {
      if (!this.allowRate('coinBounce', 55)) return;
      const f = 1720 + Math.random() * 380;
      this.tone(f, 'sine', 0.028, 0.17, { slideTo: f * 0.94, normX, attack: 0.001 });
    },

    coinDrop(normX = 0.5) {
      if (!this.allowRate('coinDrop', 70)) return;
      this.tone(330, 'sine', 0.052, 0.14, { slideTo: 155, normX, attack: 0.002 });
    },

    paddleHit(normX = 0.5) {
      if (!this.allowRate('paddle', 32)) return;
      /* Springy elastic membrane snap */
      this.tone(240, 'triangle', 0.072, 0.5, { slideTo: 430, slideDur: 0.028, normX, attack: 0.0012, high: true });
      this.tone(1360, 'sine', 0.018, 0.18, { slideTo: 820, normX, attack: 0.001 });
    },

    wallHit(normX = 0.5) {
      if (!this.allowRate('wall', 42)) return;
      const jitter = 1 + (Math.random() - 0.5) * 0.06;
      this.tone(520 * jitter, 'triangle', 0.036, 0.23, { slideTo: 380 * jitter, normX, attack: 0.0012 });
    },

    explosion(normX = 0.5) {
      if (!this.allowRate('boom', 65)) return;
      this.tone(155, 'sine', 0.24, 0.64, { slideTo: 38, normX, attack: 0.002, high: true });
      this.noise(0.065, 0.42, { normX, filterType: 'bandpass', filterStart: 950, filterEnd: 280, q: 1.0, high: true });
      this.noise(0.44, 0.52, { normX, filterType: 'lowpass', filterStart: 1650, filterEnd: 95, q: 1.3, attack: 0.004, high: true });
    },

    lightning(normX = 0.5) {
      if (!this.allowRate('lightning', 48)) return;
      /* Single tight electric whip (no echo repeat) */
      this.noise(0.088, 0.4, { normX, filterType: 'bandpass', filterStart: 3200, filterEnd: 650, q: 1.7, high: true });
      this.tone(1850, 'sawtooth', 0.082, 0.22, {
        slideTo: 260,
        normX,
        attack: 0.001,
        filterType: 'lowpass',
        filterFreq: 3400,
        filterEnd: 600,
        high: true
      });
    },

    laser(normX = 0.5) {
      if (!this.allowRate('laser', 48)) return;
      this.tone(1420, 'sawtooth', 0.068, 0.18, { slideTo: 310, normX, attack: 0.001, filterFreq: 3200, filterEnd: 680 });
      this.tone(920, 'sine', 0.065, 0.24, { slideTo: 280, normX, attack: 0.001 });
    },

    comboReset(lost = 3, normX = 0.5) {
      if (!this.allowRate('comboReset', 110)) return;
      const big = lost > 2;
      if (this.settings?.comboPitch && big) {
        this.playScalePluck(-1, 0.34, normX, 1, true);
      }
      this.tone(big ? 330 : 370, 'triangle', big ? 0.18 : 0.11, 0.32, {
        slideTo: big ? 138 : 220,
        normX,
        attack: 0.002,
        filterFreq: 1600,
        high: true
      });
      this.lastCombo = NaN;
    },

    lifeSave(normX = 0.5) {
      if (!this.allowRate('lifeSave', 100)) return;
      const notes = [D_ROOT, D_ROOT * 1.26, D_ROOT * 1.498, D_ROOT * 2];
      notes.forEach((f, i) => {
        const d = i * 0.042;
        this.tone(f, 'triangle', 0.16, 0.34, { normX, delay: d, attack: 0.002, high: true });
      });
    },

    lifeLost(normX = 0.5) {
      if (!this.allowRate('lifeLost', 140)) return;
      /* Original glass crack + detuned descending metallic bars + sub drop */
      this.noise(0.125, 0.38, { normX, filterType: 'bandpass', filterStart: 2200, filterEnd: 680, q: 1.2, high: true });
      this.tone(493.88, 'triangle', 0.24, 0.32, { slideTo: 246.94, normX, attack: 0.0015, high: true });
      this.tone(466.16, 'triangle', 0.24, 0.26, { slideTo: 220, normX, attack: 0.0015, high: true });
      this.tone(210, 'sine', 0.34, 0.56, { slideTo: 52, normX, attack: 0.002, high: true });
    },

    levelClear(goldCount = 0) {
      /* Warm D-Lydian celebration chord */
      const notes = goldCount >= 2
        ? [D_ROOT * 2, D_ROOT * 2.52, D_ROOT * 2.997, D_ROOT * 3.775, D_ROOT * 4]
        : [D_ROOT * 2, D_ROOT * 2.52, D_ROOT * 2.997, D_ROOT * 4];
      this.tone(D_ROOT, 'triangle', 0.52, 0.22, { attack: 0.012, high: true });
      notes.forEach((f, i) => {
        const d = i * 0.064;
        const last = i === notes.length - 1;
        this.tone(f, 'triangle', last ? 0.44 : 0.2, last ? 0.38 : 0.32, { delay: d, attack: 0.0025, high: true });
        if (last) {
          this.tone(f * 1.498, 'sine', 0.36, 0.14, { delay: d, attack: 0.004 });
        }
      });
    },

    uiClick() {
      if (!this.settings?.uiSounds) return;
      if ((this.settings.masterVolume ?? 75) <= 0 || (this.settings.sfxVolume ?? 85) <= 0) return;
      if (!this.allowRate('ui', 68)) return;
      this.unlock(() => {
        this.tone(860, 'triangle', 0.028, 0.2, { slideTo: 1080, attack: 0.001, high: true });
        this.noise(0.01, 0.15, { filterType: 'bandpass', filterStart: 2700, q: 2.0, high: true });
      });
    }
  });
})();
