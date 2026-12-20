/* Web Audio engine with presence EQ, peak limiter, stereo panning, and Shepard helpers */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const MAX_VOICES = 30;
  const PRIORITY_RESERVE = 6;
  const SEMI_RATIO = Math.pow(2, 1 / 12);

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.bus = null;
      this.lowCut = null;
      this.presence = null;
      this.limiter = null;
      this.panPool = null;
      this.noiseBuf = null;
      this.settings = null;
      this.shepardStep = 6;
      this.lastCombo = NaN;
      this.suspendTimer = 0;
      this.activeVoices = 0;
      this.cooldowns = new Map();
      this.coinStreak = 0;
      this.lastCoinMs = 0;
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
      /* Bus -> highpass (cut sub mud) -> highshelf (clarity) -> limiter -> master */
      this.bus = ctx.createGain();
      this.bus.gain.value = 1;
      this.lowCut = ctx.createBiquadFilter();
      this.lowCut.type = 'highpass';
      this.lowCut.frequency.value = 36;
      this.lowCut.Q.value = 0.7;
      this.presence = ctx.createBiquadFilter();
      this.presence.type = 'highshelf';
      this.presence.frequency.value = 2800;
      this.presence.gain.value = 2.2;
      this.limiter = ctx.createDynamicsCompressor();
      this.limiter.threshold.value = -3;
      this.limiter.knee.value = 4;
      this.limiter.ratio.value = 14;
      this.limiter.attack.value = 0.002;
      this.limiter.release.value = 0.09;
      this.master = ctx.createGain();
      this.master.gain.value = 0;
      this.bus.connect(this.lowCut);
      this.lowCut.connect(this.presence);
      this.presence.connect(this.limiter);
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
      /* Perceptual curve so default 75/85 is loud and clear without hitting 0 too early */
      const target = raw <= 0 ? 0 : Math.min(1, Math.pow(raw, 0.65) * 0.98);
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
      const cap = highPriority ? MAX_VOICES : MAX_VOICES - PRIORITY_RESERVE;
      return this.activeVoices < cap;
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
      const idx = Math.max(0, Math.min(8, Math.round(normX * 8)));
      return this.panPool[idx];
    }

    getNoiseBuffer() {
      if (!this.noiseBuf) {
        const len = Math.floor(this.ctx.sampleRate * 1.0);
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      }
      return this.noiseBuf;
    }

    trackVoice(node) {
      this.activeVoices++;
      node.onended = () => {
        if (this.activeVoices > 0) this.activeVoices--;
      };
    }

    tone(freq, type, dur, peak, opts = null) {
      const high = Boolean(opts?.high);
      if (!this.canPlay(high)) return;
      const now = this.ctx.currentTime + (opts?.delay || 0);
      const slideTo = opts?.slideTo ?? null;
      const normX = opts?.normX ?? 0.5;
      const attack = opts?.attack ?? 0.002;
      const endGain = opts?.endGain ?? 0.0008;
      const filterFreq = opts?.filterFreq ?? null;
      const filterType = opts?.filterType ?? 'lowpass';

      const osc = this.ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(25, freq), now);
      if (slideTo !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(25, slideTo), now + dur);
      }

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + attack);
      g.gain.exponentialRampToValueAtTime(endGain, now + Math.max(attack + 0.005, dur));

      let tail = osc;
      if (filterFreq !== null) {
        const f = this.ctx.createBiquadFilter();
        f.type = filterType;
        f.frequency.setValueAtTime(filterFreq, now);
        if (opts?.filterEnd !== undefined) f.frequency.exponentialRampToValueAtTime(Math.max(40, opts.filterEnd), now + dur);
        if (opts?.q !== undefined) f.Q.value = opts.q;
        tail.connect(f);
        tail = f;
      }
      tail.connect(g);
      g.connect(this.panNode(normX));
      this.trackVoice(osc);
      osc.start(now);
      osc.stop(now + dur + 0.015);
    }

    noise(dur, peak, opts = null) {
      const high = Boolean(opts?.high);
      if (!this.canPlay(high)) return;
      const now = this.ctx.currentTime + (opts?.delay || 0);
      const normX = opts?.normX ?? 0.5;
      const attack = opts?.attack ?? 0.0015;
      const src = this.ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer();
      const offset = Math.random() * Math.max(0, 1.0 - dur - 0.04);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + attack);
      g.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(attack + 0.005, dur));

      let tail = src;
      if (opts?.filterType) {
        const f = this.ctx.createBiquadFilter();
        f.type = opts.filterType;
        f.frequency.setValueAtTime(opts.filterStart || 1200, now);
        if (opts.filterEnd !== undefined) f.frequency.exponentialRampToValueAtTime(Math.max(40, opts.filterEnd), now + dur);
        if (opts.q !== undefined) f.Q.value = opts.q;
        tail.connect(f);
        tail = f;
      }
      tail.connect(g);
      g.connect(this.panNode(normX));
      this.trackVoice(src);
      src.start(now, offset, dur + 0.02);
      src.stop(now + dur + 0.02);
    }

    shepardStepPlay(dir, vol, normX = 0.5, delay = 0, high = false) {
      if (!this.canPlay(high)) return;
      this.shepardStep = (this.shepardStep + dir + 12) % 12;
      /* Smooth raised-cosine window centered at semitone 6 across 3 octaves */
      const octaves = [-12, 0, 12];
      const dur = 0.125;
      for (let i = 0; i < octaves.length; i++) {
        const semi = octaves[i] + this.shepardStep;
        const norm = (semi + 12) / 36;
        if (norm <= 0 || norm >= 1) continue;
        const win = 0.5 * (1 - Math.cos(Math.PI * 2 * norm));
        const amp = vol * win;
        if (amp < 0.025) continue;
        const freq = 392 * Math.pow(SEMI_RATIO, semi);
        this.tone(freq, 'triangle', dur, amp, { normX, delay, attack: 0.002, filterFreq: 3200, filterType: 'lowpass', high });
      }
    }
  }

  Object.assign(BZ, { SoundEngine, SEMI_RATIO });
})();
