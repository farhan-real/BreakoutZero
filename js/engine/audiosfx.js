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
        this.sine(f, 0.12, 0.48, { normX, attack: 0.002, high: true });
        this.sine(f * 2, 0.045, 0.15, { normX, attack: 0.0015 });
        this.sine(f * 3, 0.016, 0.06, { normX, attack: 0.001 });
      }
    },

    playBrickMarimba(dir, normX) {
      if (!this.canPlay(true)) return;
      const len = PENTA.length;
      this.scaleStep = (this.scaleStep + dir + len) % len;
      const baseSemi = PENTA[this.scaleStep];
      const jitter = 1 + (Math.random() - 0.5) * 0.004;
      /* Constant-power 2-octave blend across C4..A5 keeps combo climbs smooth */
      for (const oct of [0, 12]) {
        const semi = baseSemi + oct;
        const win = 0.5 * (1 - Math.cos(Math.PI * 2 * (semi / 24)));
        const amp = 0.52 * win;
        if (amp < 0.03) continue;
        const f = C4_HZ * Math.pow(SEMI_RATIO, semi) * jitter;
        this.sine(f, 0.135, amp, { normX, attack: 0.002, high: true });
        this.sine(f * 2, 0.046, amp * 0.28, { normX, attack: 0.0015 });
      }
    },

    /* Plush, punchy bumper thump on paddle bounce */
    paddleHit(normX = 0.5) {
      if (!this.allowRate('paddle', 36)) return;
      this.sine(195, 0.09, 0.56, { slideTo: 118, slideDur: 0.02, normX, attack: 0.002, high: true });
      this.sine(420, 0.032, 0.24, { slideTo: 310, slideDur: 0.012, normX, attack: 0.0015 });
    },

    /* Soft muted wooden-rubber tap on wall bounce */
    wallHit(normX = 0.5) {
      if (!this.allowRate('wall', 48)) return;
      const jitter = 1 + (Math.random() - 0.5) * 0.06;
      this.sine(320 * jitter, 0.042, 0.24, { slideTo: 250 * jitter, slideDur: 0.01, normX, attack: 0.002 });
      this.sine(680 * jitter, 0.014, 0.06, { normX, attack: 0.001 });
    },

    /* Soft modern tactile click for menu buttons */
    uiClick() {
      if (!this.settings?.uiSounds) return;
      if ((this.settings.masterVolume ?? 75) <= 0 || (this.settings.sfxVolume ?? 85) <= 0) return;
      if (!this.allowRate('ui', 68)) return;
      this.unlock(() => {
        this.sine(640, 0.028, 0.2, { slideTo: 500, slideDur: 0.01, attack: 0.0015, high: true });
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
