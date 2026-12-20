/* Modern additive gameplay sound recipes (brick break, paddle, wall, menu click) */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { SoundEngine, SEMI_RATIO, C4_HZ, PENTA } = BZ;

  const noop = () => {};

  Object.assign(SoundEngine.prototype, {
    /* Glossy glass-marimba pop on brick break */
    brickBreak(combo = 1, normX = 0.5) {
      if (!this.allowRate('brick', 28)) return;
      if (this.settings?.comboPitch) {
        let dir = 0;
        if (!Number.isNaN(this.lastCombo)) {
          if (combo > this.lastCombo) dir = 1;
          else if (combo < this.lastCombo) dir = -1;
        } else {
          dir = 1;
        }
        this.lastCombo = combo;
        this.playBrickMarimba(dir, normX);
      } else {
        const f = 392 * (1 + (Math.random() - 0.5) * 0.05);
        this.sine(f, 0.155, 0.62, { normX, attack: 0.002, hold: 0.012, high: true });
        this.sine(f * 2, 0.062, 0.21, { normX, attack: 0.0015, hold: 0.004 });
        this.sine(f * 3, 0.024, 0.08, { normX, attack: 0.001 });
      }
    },

    playBrickMarimba(dir, normX) {
      if (!this.canPlay(true)) return;
      const len = PENTA.length;
      this.scaleStep = (this.scaleStep + dir + len) % len;
      const baseSemi = PENTA[this.scaleStep];
      const jitter = 1 + (Math.random() - 0.5) * 0.004;
      /* Constant-power 2-octave blend across C4..A5 keeps combo notes even */
      for (const oct of [0, 12]) {
        const semi = baseSemi + oct;
        const win = 0.5 * (1 - Math.cos(Math.PI * 2 * (semi / 24)));
        const amp = 0.56 * Math.sqrt(Math.max(0, win));
        if (amp < 0.04) continue;
        const f = C4_HZ * Math.pow(SEMI_RATIO, semi) * jitter;
        this.sine(f, 0.155, amp, { normX, attack: 0.002, hold: 0.012, high: true });
        this.sine(f * 2, 0.06, amp * 0.3, { normX, attack: 0.0015, hold: 0.004 });
      }
    },

    /* Warm, punchy bumper bounce on paddle hit */
    paddleHit(normX = 0.5) {
      if (!this.allowRate('paddle', 36)) return;
      this.sine(260, 0.15, 0.52, { slideTo: 165, slideDur: 0.04, normX, attack: 0.0015, hold: 0.022, high: true });
      this.sine(520, 0.095, 0.34, { slideTo: 390, slideDur: 0.03, normX, attack: 0.0012, hold: 0.014, high: true });
      this.sine(1040, 0.038, 0.12, { normX, attack: 0.001, hold: 0.004 });
    },

    /* Clear wooden-rubber tap on wall bounce */
    wallHit(normX = 0.5) {
      if (!this.allowRate('wall', 48)) return;
      const jitter = 1 + (Math.random() - 0.5) * 0.06;
      this.sine(380 * jitter, 0.088, 0.4, { slideTo: 295 * jitter, slideDur: 0.022, normX, attack: 0.0015, hold: 0.01, high: true });
      this.sine(760 * jitter, 0.045, 0.18, { normX, attack: 0.001, hold: 0.004 });
    },

    /* Soft click for menu buttons */
    uiClick() {
      if (!this.settings?.uiSounds) return;
      if ((this.settings.masterVolume ?? 75) <= 0 || (this.settings.sfxVolume ?? 85) <= 0) return;
      if (!this.allowRate('ui', 68)) return;
      this.unlock(() => {
        this.sine(680, 0.046, 0.32, { slideTo: 520, slideDur: 0.014, attack: 0.0015, hold: 0.005, high: true });
      });
    },

    /* Reset combo pitch tracker on combo reset without playing a sound */
    comboReset() {
      this.lastCombo = NaN;
    },

    /* Silenced gameplay events (only brick break, paddle, wall, and coins play) */
    brickChip: noop,
    colorChange: noop,
    coinBounce: noop,
    coinDrop: noop,
    explosion: noop,
    lightning: noop,
    laser: noop,
    lifeSave: noop,
    lifeLost: noop,
    levelClear: noop
  });
})();
