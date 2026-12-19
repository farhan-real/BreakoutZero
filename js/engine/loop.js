/* requestAnimationFrame loop with refresh detection, FPS cap, and idle sleep */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { SIM_LIMITS } = BZ;

  const STD_RATES = [24, 30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 180, 240, 360];
  const MIN_FPS = 20;

  function snapRefreshRate(rawHz) {
    const clamped = Math.max(MIN_FPS, Math.min(360, rawHz));
    for (let i = 0; i < STD_RATES.length; i++) {
      const rate = STD_RATES[i];
      if (Math.abs(clamped - rate) / rate <= 0.06) return rate;
    }
    return Math.round(clamped);
  }

  class FrameLoop {
    constructor(onTick, onRender, shouldSleep = null) {
      this.onTick = onTick;
      this.onRender = onRender;
      this.shouldSleep = shouldSleep;
      this.rafId = 0;
      this.timerId = 0;
      this.lastTime = 0;
      this.lastRafTime = 0;
      this.nextFrameTime = 0;
      this.running = false;
      this.sleeping = false;
      this.hidden = false;
      this.forceRender = true;
      this.fps = 60;
      this.frameMs = 16.6;
      this.sampleCount = 0;
      this.sampleAccum = 0;

      this.detectedFps = 60;
      this.probeDeltas = [];
      this.probeDone = false;
      this.probeRafId = 0;
      this.targetFps = 0;
      this.onDetectedFps = null;

      this.boundStep = this.step.bind(this);
      this.boundRafWake = this.scheduleRaf.bind(this);
      this.boundProbe = this.probeStep.bind(this);
    }

    getEffectiveTargetFps() {
      const cap = Number(this.targetFps) || 0;
      if (cap <= 0 || cap >= this.detectedFps) return this.detectedFps;
      return Math.max(MIN_FPS, Math.min(this.detectedFps, Math.round(cap)));
    }

    setTargetFps(fps) {
      const n = Number(fps) || 0;
      const next = n <= 0 ? 0 : Math.max(MIN_FPS, Math.round(n));
      if (next === this.targetFps) return;
      this.targetFps = next;
      this.nextFrameTime = 0;
      if (this.running && !this.hidden) this.wake();
    }

    setHidden(isHidden) {
      this.hidden = Boolean(isHidden);
      if (this.hidden) {
        this.cancelScheduled();
      } else if (this.running) {
        this.lastTime = performance.now();
        this.nextFrameTime = 0;
        this.forceRender = true;
        this.wake();
        if (!this.probeDone) this.startProbe();
      }
    }

    requestRender() {
      this.forceRender = true;
      if (this.running && !this.hidden && this.sleeping) this.wake();
    }

    wake() {
      if (!this.running || this.hidden) return;
      if (this.sleeping || (!this.rafId && !this.timerId)) {
        this.sleeping = false;
        this.lastTime = performance.now();
        this.nextFrameTime = 0;
        this.scheduleRaf();
      }
    }

    cancelScheduled() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
      if (this.timerId) {
        clearTimeout(this.timerId);
        this.timerId = 0;
      }
    }

    scheduleRaf() {
      this.timerId = 0;
      if (!this.running || this.hidden || this.rafId) return;
      this.rafId = requestAnimationFrame(this.boundStep);
    }

    startProbe() {
      if (this.probeDone || this.probeRafId || typeof requestAnimationFrame !== 'function') return;
      this.lastRafTime = 0;
      this.probeDeltas.length = 0;
      this.probeRafId = requestAnimationFrame(this.boundProbe);
    }

    probeStep(now) {
      this.probeRafId = 0;
      if (this.hidden) return;
      if (this.lastRafTime > 0) {
        const d = now - this.lastRafTime;
        if (d >= 2 && d <= 55) this.probeDeltas.push(d);
      }
      this.lastRafTime = now;
      if (this.probeDeltas.length >= 24) {
        const sorted = this.probeDeltas.slice().sort((a, b) => a - b);
        const trim = Math.max(0, Math.floor(sorted.length * 0.15));
        const core = sorted.slice(trim, sorted.length - trim);
        const median = core[Math.floor(core.length / 2)] || sorted[Math.floor(sorted.length / 2)];
        const detected = snapRefreshRate(1000 / Math.max(2, median));
        this.probeDone = true;
        if (detected !== this.detectedFps) {
          this.detectedFps = detected;
          this.fps = Math.min(this.fps, detected);
          if (this.onDetectedFps) this.onDetectedFps(detected);
        }
        return;
      }
      if (this.running) this.probeRafId = requestAnimationFrame(this.boundProbe);
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.sleeping = false;
      this.forceRender = true;
      this.lastTime = performance.now();
      this.nextFrameTime = 0;
      this.scheduleRaf();
      this.startProbe();
    }

    stop() {
      this.running = false;
      this.sleeping = false;
      this.cancelScheduled();
      if (this.probeRafId) {
        cancelAnimationFrame(this.probeRafId);
        this.probeRafId = 0;
      }
    }

    scheduleNext(now) {
      if (!this.running || this.hidden) return;
      const target = this.getEffectiveTargetFps();
      if (target >= this.detectedFps) {
        this.scheduleRaf();
        return;
      }
      const interval = 1000 / target;
      if (this.nextFrameTime <= now) {
        this.nextFrameTime = now + interval;
      }
      const waitMs = this.nextFrameTime - now - 4;
      if (waitMs > 4) {
        this.timerId = setTimeout(this.boundRafWake, Math.floor(waitMs));
      } else {
        this.scheduleRaf();
      }
    }

    step(now) {
      this.rafId = 0;
      if (!this.running || this.hidden) return;

      const target = this.getEffectiveTargetFps();
      const capped = target < this.detectedFps;
      const interval = 1000 / target;

      if (capped && !this.forceRender && this.nextFrameTime > 0 && now + 1.5 < this.nextFrameTime) {
        this.scheduleNext(now);
        return;
      }

      const canSleep = !this.forceRender && this.shouldSleep && this.shouldSleep();
      if (canSleep) {
        this.sleeping = true;
        this.nextFrameTime = 0;
        return;
      }

      const rawMs = Math.max(0.5, now - this.lastTime);
      this.lastTime = now;
      this.forceRender = false;

      if (capped) {
        this.nextFrameTime = (this.nextFrameTime > 0 && Math.abs(now - this.nextFrameTime) < interval * 1.5)
          ? this.nextFrameTime + interval
          : now + interval;
      } else {
        this.nextFrameTime = 0;
      }

      this.sampleCount++;
      this.sampleAccum += rawMs;
      if (this.sampleAccum >= 250) {
        this.frameMs = this.sampleAccum / this.sampleCount;
        this.fps = Math.round(1000 / Math.max(0.5, this.frameMs));
        this.sampleCount = 0;
        this.sampleAccum = 0;
      }

      const dt = Math.min(SIM_LIMITS.maxDtSec, rawMs / 1000);
      this.onTick(dt, now);
      this.onRender(dt, now);

      if (this.shouldSleep && this.shouldSleep() && !this.forceRender) {
        this.sleeping = true;
        this.nextFrameTime = 0;
        return;
      }
      this.scheduleNext(performance.now());
    }
  }

  Object.assign(BZ, { FrameLoop, MIN_TARGET_FPS: MIN_FPS });
})();
