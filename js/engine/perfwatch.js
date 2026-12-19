/* Low-FPS check, Wake Lock helper, and stress-test timings */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  class PerfWatch {
    constructor() {
      this.highSec = 0;
      this.lowSec = 0;
      this.sampleAccumMs = 0;
      this.dismissed = false;
      this.simMs = 0;
      this.renderMs = 0;
      this.wakeLock = null;
      this.wakePending = false;
    }

    recordFrame(rawMs, fps, isActive, targetFps = 60) {
      if (!isActive || targetFps <= 30) return;
      this.sampleAccumMs += rawMs;
      if (this.sampleAccumMs >= 1000) {
        this.sampleAccumMs -= 1000;
        if (fps > 30) this.highSec++;
        else this.lowSec++;
      }
    }

    shouldSuggest(settings) {
      if (this.dismissed) return false;
      const total = this.highSec + this.lowSec;
      if (total < 6) return false;
      const alreadyLean = Boolean(settings.cleanVisuals) && (settings.particleDensity ?? 100) <= 50;
      return !alreadyLean && this.lowSec > this.highSec;
    }

    resetSuggestion() {
      this.highSec = 0;
      this.lowSec = 0;
      this.sampleAccumMs = 0;
    }

    dismiss() {
      this.dismissed = true;
      this.resetSuggestion();
    }

    setTimings(simMs, renderMs) {
      this.simMs = this.simMs * 0.8 + simMs * 0.2;
      this.renderMs = this.renderMs * 0.8 + renderMs * 0.2;
    }

    async acquireWakeLock() {
      if (this.wakeLock || this.wakePending || !navigator.wakeLock?.request) return;
      this.wakePending = true;
      try {
        const lock = await navigator.wakeLock.request('screen');
        this.wakeLock = lock;
        lock.addEventListener('release', () => { this.wakeLock = null; });
      } catch (_) {
        this.wakeLock = null;
      } finally {
        this.wakePending = false;
      }
    }

    releaseWakeLock() {
      if (!this.wakeLock) return;
      try { this.wakeLock.release(); } catch (_) {}
      this.wakeLock = null;
    }
  }

  Object.assign(BZ, { PerfWatch });
})();
