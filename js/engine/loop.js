/* Uncapped high-refresh requestAnimationFrame loop with FPS telemetry */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { SIM_LIMITS } = BZ;

  class FrameLoop {
    constructor(onTick, onRender) {
      this.onTick = onTick;
      this.onRender = onRender;
      this.rafId = 0;
      this.lastTime = 0;
      this.running = false;
      this.fps = 60;
      this.frameMs = 16.6;
      this.sampleCount = 0;
      this.sampleAccum = 0;
      this.boundStep = this.step.bind(this);
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame(this.boundStep);
    }

    stop() {
      this.running = false;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }

    step(now) {
      if (!this.running) return;
      const rawMs = Math.max(0.5, now - this.lastTime);
      this.lastTime = now;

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
      this.rafId = requestAnimationFrame(this.boundStep);
    }
  }

  Object.assign(BZ, { FrameLoop });
})();
