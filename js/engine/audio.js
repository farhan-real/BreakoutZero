/* Web Audio engine with smooth warmth filter, peak limiter, and stereo panning */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const MAX_VOICES = 32;
  const PRIORITY_RESERVE = 6;
  const SEMI_RATIO = Math.pow(2, 1 / 12);
  /* C Major Pentatonic root (C4): consonant across rapid multiball overlaps */
  const C4_HZ = 261.63;
  const PENTA = [0, 2, 4, 7, 9];
  const COIN_STEPS = [0, 2, 4, 7, 9, 12, 14, 16];

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.bus = null;
      this.lowCut = null;
      this.warmth = null;
      this.limiter = null;
      this.panPool = null;
      this.settings = null;
      this.suspendTimer = 0;
      this.activeVoices = 0;
      this.cooldowns = new Map();

      /* Brick combo pentatonic cycle state */
      this.scaleStep = 2;
      this.lastCombo = NaN;

      /* Coin collector momentum and frame-batch state */
      this.coinCharge = 0;
      this.coinStep = 0;
      this.coinStreak = 0;
      this.coinLastMs = 0;
      this.coinBatch = null;
    }

    bindSettings(settings) {
      this.settings = settings;
      this.syncGain();
    }

    unlock(onReady) {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.buildGraph();
        this.syncGain();
      }
      if (this.suspendTimer) {
        clearTimeout(this.suspendTimer);
        this.suspendTimer = 0;
      }
      if (this.ctx.state === 'suspended') {
        const t0 = performance.now();
        this.ctx.resume().then(() => {
          if (onReady && performance.now() - t0 < 140) onReady();
        }).catch(() => {});
      } else if (onReady) {
        onReady();
      }
    }

    buildGraph() {
      const ctx = this.ctx;
      /* Bus -> highpass -> smooth lowpass -> peak limiter -> master gain */
      this.bus = ctx.createGain();
      this.bus.gain.value = 1.4;
      this.lowCut = ctx.createBiquadFilter();
      this.lowCut.type = 'highpass';
      this.lowCut.frequency.value = 40;
      this.lowCut.Q.value = 0.7;
      this.warmth = ctx.createBiquadFilter();
      this.warmth.type = 'lowpass';
      this.warmth.frequency.value = 6800;
      this.warmth.Q.value = 0.7;
      this.limiter = ctx.createDynamicsCompressor();
      this.limiter.threshold.value = -1.5;
      this.limiter.knee.value = 3;
      this.limiter.ratio.value = 16;
      this.limiter.attack.value = 0.0015;
      this.limiter.release.value = 0.08;
      this.master = ctx.createGain();
      this.master.gain.value = 0;
      this.bus.connect(this.lowCut);
      this.lowCut.connect(this.warmth);
      this.warmth.connect(this.limiter);
      this.limiter.connect(this.master);
      this.master.connect(ctx.destination);
    }

    suspendSoon(delayMs = 1500) {
      if (!this.ctx || this.ctx.state !== 'running') return;
      if (this.suspendTimer) clearTimeout(this.suspendTimer);
      this.suspendTimer = setTimeout(() => {
        this.suspendTimer = 0;
        if (this.ctx && this.ctx.state === 'running') {
          this.ctx.suspend().catch(() => {});
        }
      }, delayMs);
    }

    syncGain() {
      if (!this.master || !this.settings) return;
      const m = Math.max(0, Math.min(100, this.settings.masterVolume ?? 75)) / 100;
      const s = Math.max(0, Math.min(100, this.settings.sfxVolume ?? 85)) / 100;
      const raw = m * s;
      const target = raw <= 0 ? 0 : Math.min(1, Math.pow(raw, 0.55) * 0.98);
      if (this.ctx.state !== 'running') {
        this.master.gain.setValueAtTime(target, this.ctx.currentTime);
      } else {
        this.master.gain.setTargetAtTime(target, this.ctx.currentTime, 0.012);
      }
    }

    canPlay(highPriority = false) {
      if (!this.ctx || !this.master || !this.settings) return false;
      if ((this.settings.masterVolume ?? 75) <= 0 || (this.settings.sfxVolume ?? 85) <= 0) return false;
      if (this.ctx.state !== 'running') return false;
      return this.activeVoices < (highPriority ? MAX_VOICES : MAX_VOICES - PRIORITY_RESERVE);
    }

    allowRate(key, minMs) {
      const now = performance.now();
      const prev = this.cooldowns.get(key) || 0;
      if (now - prev < minMs) return false;
      this.cooldowns.set(key, now);
      return true;
    }

    panNode(normX = 0.5) {
      if (typeof this.ctx.createStereoPanner !== 'function') return this.bus;
      if (!this.panPool) {
        this.panPool = [];
        for (let i = 0; i < 9; i++) {
          const p = this.ctx.createStereoPanner();
          p.pan.value = -0.8 + i * 0.2;
          p.connect(this.bus);
          this.panPool.push(p);
        }
      }
      return this.panPool[Math.max(0, Math.min(8, Math.round(normX * 8)))];
    }

    sine(freq, dur, peak, opts = null) {
      if (!this.canPlay(Boolean(opts?.high))) return;
      const now = this.ctx.currentTime + (opts?.delay || 0);
      const normX = opts?.normX ?? 0.5;
      const attack = opts?.attack ?? 0.002;
      const hold = opts?.hold ?? 0;
      const slideTo = opts?.slideTo ?? null;
      const end = Math.max(attack + hold + 0.008, dur);

      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(Math.max(30, freq), now);
      if (slideTo !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + (opts?.slideDur ?? dur));
      }

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + attack);
      if (hold > 0) g.gain.setValueAtTime(peak, now + attack + hold);
      g.gain.exponentialRampToValueAtTime(0.0005, now + end);

      osc.connect(g);
      g.connect(this.panNode(normX));

      this.activeVoices++;
      osc.onended = () => {
        if (this.activeVoices > 0) this.activeVoices--;
      };
      osc.start(now);
      osc.stop(now + end + 0.015);
    }
  }

  Object.assign(BZ, { SoundEngine, SEMI_RATIO, C4_HZ, PENTA, COIN_STEPS });
})();
