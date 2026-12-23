/* requestAnimationFrame loop with refresh detection, FPS cap, and idle sleep */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { SIM_LIMITS, MIN_TARGET_FPS: MIN_FPS, RefreshProbe } = BZ;

  class FrameLoop {
    constructor(onTick, onRender, shouldSleep = null) {
      this.onTick = onTick;
      this.onRender = onRender;
      this.shouldSleep = shouldSleep;
      this.rafId = 0;
      this.timerId = 0;
      this.lastTime = 0;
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
      this.targetFps = 0;
      this.onDetectedFps = null;
      this.probeAllowLower = false;
      this.activeProbed = false;

      this.probe = new RefreshProbe((hz, liveOnly) => {
        const idle = this.sleeping || Boolean(this.shouldSleep && this.shouldSleep());
        const capped = this.getEffectiveTargetFps() < this.detectedFps;
        const canLower = !liveOnly && !idle && !capped && this.probeAllowLower;
        if (!canLower && hz <= this.detectedFps) return;
        if (hz === this.detectedFps) return;
        this.detectedFps = hz;
        this.fps = Math.min(this.fps, hz);
        if (this.onDetectedFps) this.onDetectedFps(hz);
      });
      this.probe.canRun = () => this.running && !this.hidden;

      this.boundStep = this.step.bind(this);
      this.boundRafWake = this.scheduleRaf.bind(this);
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
      this.probe.resetLive();
      if (this.running && !this.hidden) this.wake();
    }

    setHidden(isHidden) {
      this.hidden = Boolean(isHidden);
      if (this.hidden) {
        this.cancelScheduled();
        this.probe.stop();
        this.probe.resetLive();
        this.probeAllowLower = false;
        this.activeProbed = false;
      } else if (this.running) {
        this.lastTime = 0;
        this.nextFrameTime = 0;
        this.forceRender = true;
        this.wake();
        if (!this.activeProbed) this.reprobe(false);
      }
    }

    reprobe(allowLower = false, restart = false) {
      if (!this.running || this.hidden) return;
      const idle = this.sleeping || Boolean(this.shouldSleep && this.shouldSleep());
      const capped = this.getEffectiveTargetFps() < this.detectedFps;
      if (restart) this.probe.stop();
      if (!this.probe.probeRafId) {
        this.probeAllowLower = Boolean(allowLower) && !idle && !capped;
        this.probe.start();
      } else if (idle || capped) {
        this.probeAllowLower = false;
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
        this.lastTime = 0;
        this.probe.resetLive();
        this.nextFrameTime = 0;
        this.scheduleRaf();
      }
      if (!this.activeProbed && (!this.shouldSleep || !this.shouldSleep())) {
        this.activeProbed = true;
        this.reprobe(true, true);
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

    start() {
      if (this.running) return;
      this.running = true;
      this.sleeping = false;
      this.forceRender = true;
      this.lastTime = 0;
      this.nextFrameTime = 0;
      this.probe.resetLive();
      this.scheduleRaf();
      this.probe.start();
    }

    stop() {
      this.running = false;
      this.sleeping = false;
      this.cancelScheduled();
      this.probe.stop();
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
        this.probe.resetLive();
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
        this.probeAllowLower = false;
        this.probe.resetLive();
        return;
      }

      if (capped) this.probe.resetLive();
      else this.probe.sampleLive(now);

      const rawMs = this.lastTime > 0 ? Math.max(0.5, now - this.lastTime) : (1000 / Math.max(MIN_FPS, this.detectedFps));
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
        this.probeAllowLower = false;
        this.probe.resetLive();
        return;
      }
      this.scheduleNext(performance.now());
    }
  }

  Object.assign(BZ, { FrameLoop });
})();
