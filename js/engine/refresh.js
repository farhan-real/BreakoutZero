/* Display refresh rate probe and frame interval estimator */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const STD_RATES = [24, 30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 180, 240, 280, 300, 360, 480];
  const MIN_FPS = 20;
  const PROBE_WARMUP = 3;
  const PROBE_SAMPLES = 30;
  const LIVE_SAMPLES = 36;

  function snapRefreshRate(rawHz) {
    const clamped = Math.max(MIN_FPS, Math.min(480, rawHz));
    for (let i = 0; i < STD_RATES.length; i++) {
      const rate = STD_RATES[i];
      if (Math.abs(clamped - rate) / rate <= 0.05) return rate;
    }
    return Math.round(clamped);
  }

  function estimateRefreshHz(deltas) {
    if (deltas.length < 12) return 0;
    const sorted = deltas.slice().sort((a, b) => a - b);
    const lowStart = Math.max(0, Math.floor(sorted.length * 0.1));
    const lowEnd = Math.min(sorted.length, lowStart + Math.max(6, Math.ceil(sorted.length * 0.35)));
    const refMs = sorted[Math.floor((lowStart + lowEnd) / 2)] || sorted[Math.floor(sorted.length / 2)];
    const upper = refMs * 1.65;
    let sum = 0;
    let count = 0;
    for (let i = lowStart; i < sorted.length; i++) {
      if (sorted[i] <= upper) {
        sum += sorted[i];
        count++;
      }
    }
    const avgMs = count >= 4 ? (sum / count) : refMs;
    return snapRefreshRate(1000 / Math.max(1.8, avgMs));
  }

  class RefreshProbe {
    constructor(onDetected) {
      this.onDetected = onDetected;
      this.probeRafId = 0;
      this.probeWarmup = 0;
      this.lastRafTime = 0;
      this.probeDeltas = [];
      this.liveDeltas = [];
      this.lastLiveRafTime = 0;
      this.boundProbe = this.probeStep.bind(this);
      this.canRun = () => true;
    }

    start() {
      if (this.probeRafId || typeof requestAnimationFrame !== 'function') return;
      this.probeWarmup = 0;
      this.lastRafTime = 0;
      this.probeDeltas.length = 0;
      this.probeRafId = requestAnimationFrame(this.boundProbe);
    }

    stop() {
      if (this.probeRafId) {
        cancelAnimationFrame(this.probeRafId);
        this.probeRafId = 0;
      }
    }

    resetLive() {
      this.lastLiveRafTime = 0;
      this.liveDeltas.length = 0;
    }

    probeStep(now) {
      this.probeRafId = 0;
      if (!this.canRun()) return;
      if (this.probeWarmup < PROBE_WARMUP) {
        this.probeWarmup++;
        this.lastRafTime = now;
      } else {
        if (this.lastRafTime > 0) {
          const d = now - this.lastRafTime;
          if (d >= 1.8 && d <= 55) this.probeDeltas.push(d);
        }
        this.lastRafTime = now;
      }
      if (this.probeDeltas.length >= PROBE_SAMPLES) {
        const hz = estimateRefreshHz(this.probeDeltas);
        if (hz) this.onDetected(hz, false);
        return;
      }
      this.probeRafId = requestAnimationFrame(this.boundProbe);
    }

    sampleLive(now) {
      if (this.lastLiveRafTime > 0) {
        const d = now - this.lastLiveRafTime;
        if (d >= 1.8 && d <= 55) this.liveDeltas.push(d);
      }
      this.lastLiveRafTime = now;
      if (this.liveDeltas.length >= LIVE_SAMPLES) {
        const hz = estimateRefreshHz(this.liveDeltas);
        this.liveDeltas.length = 0;
        if (hz) this.onDetected(hz, true);
      }
    }
  }

  Object.assign(BZ, { MIN_TARGET_FPS: MIN_FPS, snapRefreshRate, estimateRefreshHz, RefreshProbe });
})();
