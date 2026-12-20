/* Coalesced modern crystal-bell coin collector audio */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { SoundEngine, SEMI_RATIO, C4_HZ, COIN_STEPS } = BZ;

  const COIN_BASE_HZ = C4_HZ * 2; /* C5 = 523.25 Hz */
  const COIN_DECAY_MS = 520;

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

      /* Adaptive pacing: fast coin showers merge smoothly instead of stuttering */
      const minGap = this.coinCharge > 0.55 ? 40 : 54;
      if (this.coinLastMs && dt < minGap) {
        this.coinCharge = Math.min(1, this.coinCharge + 0.08 * Math.min(count, 4));
        this.coinStreak = Math.min(999, this.coinStreak + count);
        return;
      }

      /* Smooth exponential decay lets pitch glide back down after a pause */
      const decay = Math.exp(-dt / COIN_DECAY_MS);
      this.coinCharge = Math.min(1, this.coinCharge * decay + 0.14 + Math.min(0.2, (count - 1) * 0.06));
      if (decay < 0.32) {
        this.coinStep = Math.max(0, this.coinStep - 3);
        this.coinStreak = count;
      } else {
        this.coinStep = Math.min(COIN_STEPS.length - 1, this.coinStep + 1);
        this.coinStreak += count;
      }
      this.coinLastMs = now;

      const jitter = 1 + (Math.random() - 0.5) * 0.008;
      const idx = Math.min(COIN_STEPS.length - 1, Math.max(0, Math.round(this.coinStep * 0.68 + this.coinCharge * 2.6)));
      const base = COIN_BASE_HZ * Math.pow(SEMI_RATIO, COIN_STEPS[idx]) * jitter;
      const big = totalValue >= 10 || count >= 3;
      const vol = (big ? 0.5 : 0.44) * (1 - this.coinCharge * 0.16);

      /* Pure additive crystal-bell droplet (fast upper partial decay, no buzz) */
      this.sine(base, big ? 0.19 : 0.16, vol, { normX, attack: 0.002, hold: 0.01, high: true });
      this.sine(base * 2, 0.075, vol * 0.26, { normX, attack: 0.0015, hold: 0.004 });
      this.sine(base * 3, 0.028, vol * 0.1, { normX, attack: 0.001 });

      /* Warm low cushion for big coins or multi-coin same-frame bursts */
      if (big) {
        this.sine(base * 0.5, 0.16, vol * 0.26, { normX, attack: 0.003, hold: 0.008 });
      }
      /* Soft fifth harmonic bloom every 6th pickup in an active streak */
      if (this.coinCharge > 0.5 && this.coinStreak >= 6 && this.coinStreak % 6 < count) {
        this.sine(base * 1.498, 0.21, vol * 0.2, { normX, attack: 0.008, hold: 0.01, high: true });
      }
    }
  });
})();
