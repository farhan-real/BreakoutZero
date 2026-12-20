/* Coalesced coin collector sound engine with smooth momentum decay */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { SoundEngine, SEMI_RATIO, D_ROOT, COIN_LADDER } = BZ;

  const COIN_BASE_HZ = D_ROOT * 2; /* D5 = 587.33 Hz */
  const COIN_DECAY_MS = 460;

  Object.assign(SoundEngine.prototype, {
    beginCoinBatch() {
      this.coinBatch = { count: 0, value: 0, xSum: 0, combo: 1 };
    },

    endCoinBatch() {
      const b = this.coinBatch;
      this.coinBatch = null;
      if (b && b.count > 0) {
        this.emitCoinPickup(b.count, b.value, b.xSum / b.count, b.combo);
      }
    },

    coinCatch(combo = 1, normX = 0.5, value = 1) {
      if (this.coinBatch) {
        this.coinBatch.count++;
        this.coinBatch.value += Math.max(1, value);
        this.coinBatch.xSum += normX;
        this.coinBatch.combo = combo;
        return;
      }
      this.emitCoinPickup(1, Math.max(1, value), normX, combo);
    },

    emitCoinPickup(count, totalValue, normX, combo) {
      const now = performance.now();
      const dt = this.coinLastMs ? Math.max(0, now - this.coinLastMs) : 9999;

      /* Adaptive minimum gap speeds up slightly during dense coin showers */
      const minGap = this.coinCharge > 0.6 ? 38 : 50;
      if (this.coinLastMs && dt < minGap) {
        this.coinCharge = Math.min(1, this.coinCharge + 0.08 * Math.min(count, 4));
        this.coinStreak = Math.min(999, this.coinStreak + count);
        return;
      }

      /* Smooth exponential momentum decay instead of hard streak resets */
      const decay = Math.exp(-dt / COIN_DECAY_MS);
      this.coinCharge = Math.min(1, this.coinCharge * decay + 0.14 + Math.min(0.22, (count - 1) * 0.06));
      if (decay < 0.35) {
        this.coinStep = Math.max(0, this.coinStep - 3);
        this.coinStreak = count;
      } else {
        this.coinStep = Math.min(COIN_LADDER.length - 1, this.coinStep + 1);
        this.coinStreak += count;
      }
      this.coinLastMs = now;

      const jitter = 1 + (Math.random() - 0.5) * 0.014;
      const idx = Math.min(COIN_LADDER.length - 1, Math.max(0, Math.round(this.coinStep * 0.7 + this.coinCharge * 3)));
      const base = COIN_BASE_HZ * Math.pow(SEMI_RATIO, COIN_LADDER[idx]) * jitter;
      const big = totalValue >= 10 || count >= 3;
      const vol = (big ? 0.44 : 0.38) * (1 - this.coinCharge * 0.18);

      /* Single unified glass-alloy pluck (no delayed second note) */
      this.tone(base * 1.028, 'triangle', big ? 0.14 : 0.105, vol, {
        slideTo: base,
        slideDur: 0.014,
        normX,
        attack: 0.0012,
        filterFreq: 3800,
        high: true
      });
      /* Fast inharmonic metallic attack kiss for tactile coin character */
      this.tone(base * 2.76, 'sine', 0.026, vol * 0.32, { normX, attack: 0.001 });
      if (big) {
        this.tone(base * 0.5, 'sine', 0.13, vol * 0.28, { normX, attack: 0.002 });
      }
      /* Quiet resonant fifth swell every 8th pickup in an active streak */
      if (this.coinCharge > 0.58 && this.coinStreak >= 8 && this.coinStreak % 8 < count) {
        this.tone(base * 1.498, 'sine', 0.22, vol * 0.26, { normX, attack: 0.008, high: true });
      }
      if (combo >= 12 || count >= 2) {
        this.tone(base * 2, 'sine', 0.09, vol * 0.14, { normX, attack: 0.002 });
      }
    }
  });
})();
