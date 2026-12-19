/* Pointer, touch, mouse, and keyboard controls */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  class InputController {
    constructor(canvas) {
      this.canvas = canvas;
      this.targetNormX = 0.5;
      this.keys = { left: false, right: false, shift: false };
      this.rect = { left: 0, width: 1 };
      this.activePointerId = null;
      this.activePointerType = '';
      this.lastPointerX = null;
      this.lastTouchEndMs = -Infinity;
      this.bootMs = performance.now();
      this.onInteract = null;
      this.onTouchLift = null;
      this.onSpace = null;
      this.onMenuToggle = null;
      this.onBuildToggle = null;
      this.onRestart = null;
      this.onEscape = null;
      this.onFullscreen = null;
      this.settings = null;
      this.bindEvents();
    }

    bindSettings(settings) {
      this.settings = settings;
    }

    updateBounds(playRect) {
      if (!playRect) return;
      this.rect = playRect;
    }

    setNormFromClientX(clientX) {
      const raw = (clientX - this.rect.left) / Math.max(1, this.rect.width);
      this.targetNormX = Math.max(-0.25, Math.min(1.25, raw));
    }

    addNormDelta(deltaPx) {
      const delta = deltaPx / Math.max(160, this.rect.width);
      this.targetNormX = Math.max(-0.25, Math.min(1.25, this.targetNormX + delta));
    }

    isSyntheticMouse(e) {
      if (e.pointerType !== 'mouse') return false;
      if (this.activePointerId !== null) return true;
      if (e.sourceCapabilities?.firesTouchEvents) return true;
      return (performance.now() - this.lastTouchEndMs) < 600;
    }

    clearInputs(triggerLift = false) {
      this.keys.left = false;
      this.keys.right = false;
      this.keys.shift = false;
      const hadTouch = this.activePointerId !== null && this.activePointerType !== 'mouse';
      this.activePointerId = null;
      this.activePointerType = '';
      this.lastPointerX = null;
      if (hadTouch) {
        this.lastTouchEndMs = performance.now();
        if (triggerLift && this.onTouchLift) this.onTouchLift();
      }
    }

    requestLockSafe() {
      if (!this.settings?.pointerLock || document.pointerLockElement === this.canvas) return;
      try {
        const res = this.canvas.requestPointerLock?.();
        if (res && typeof res.catch === 'function') res.catch(() => {});
      } catch (_) {}
    }

    bindEvents() {
      /* Unified Pointer Events handle mouse, touch, and stylus/pen across tablet modes */
      this.canvas.addEventListener('pointerdown', (e) => {
        const pType = e.pointerType || 'mouse';
        if (pType === 'mouse') {
          if (e.button !== 0 || this.isSyntheticMouse(e)) return;
          this.setNormFromClientX(e.clientX);
          this.requestLockSafe();
          if (this.onInteract) this.onInteract('mouse');
          return;
        }

        /* Ignore resting palms or extra fingers while one touch/pen pointer steers */
        e.preventDefault();
        if (this.activePointerId !== null && this.activePointerId !== e.pointerId) return;
        this.activePointerId = e.pointerId;
        this.activePointerType = pType;
        this.lastPointerX = e.clientX;
        try { this.canvas.setPointerCapture?.(e.pointerId); } catch (_) {}

        if ((this.settings?.touchMode || 'direct') === 'direct') {
          this.setNormFromClientX(e.clientX);
        }
        if (this.onInteract) this.onInteract('touch');
      });

      window.addEventListener('pointermove', (e) => {
        const pType = e.pointerType || 'mouse';
        if (pType === 'mouse') {
          if (this.isSyntheticMouse(e)) return;
          if (document.pointerLockElement === this.canvas) {
            const sens = (this.settings?.mouseSensitivity || 100) / 100;
            this.addNormDelta(e.movementX * sens);
            return;
          }
          this.setNormFromClientX(e.clientX);
          return;
        }

        if (this.activePointerId !== e.pointerId) return;
        if ((this.settings?.touchMode || 'direct') === 'relative' && this.lastPointerX !== null) {
          this.addNormDelta((e.clientX - this.lastPointerX) * 1.15);
        } else {
          this.setNormFromClientX(e.clientX);
        }
        this.lastPointerX = e.clientX;
      }, { passive: true });

      const endActivePointer = (e) => {
        if (this.activePointerId === null || e.pointerId !== this.activePointerId) return;
        this.activePointerId = null;
        this.activePointerType = '';
        this.lastPointerX = null;
        this.lastTouchEndMs = performance.now();
        if (this.onTouchLift) this.onTouchLift();
      };

      window.addEventListener('pointerup', endActivePointer, { passive: true });
      window.addEventListener('pointercancel', endActivePointer, { passive: true });
      this.canvas.addEventListener('lostpointercapture', endActivePointer, { passive: true });

      /* Block iPadOS/Android bounce, zoom callout, and context menu on the playfield */
      const blockTouchDefault = (e) => { e.preventDefault(); };
      this.canvas.addEventListener('touchstart', blockTouchDefault, { passive: false });
      this.canvas.addEventListener('touchmove', blockTouchDefault, { passive: false });
      this.canvas.addEventListener('contextmenu', (e) => { e.preventDefault(); });

      /* Desktop keyboard: Arrows (+ Shift), Space, M/P menu, S build, R restart, Esc pause, F fullscreen */
      window.addEventListener('keydown', (e) => {
        if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
        const low = e.key.toLowerCase();
        if (e.key === 'Shift') this.keys.shift = true;
        if (e.key === 'ArrowLeft' || low === 'a') {
          this.keys.left = true;
          if (e.key === 'ArrowLeft') e.preventDefault();
        }
        if (e.key === 'ArrowRight' || low === 'd') {
          this.keys.right = true;
          if (e.key === 'ArrowRight') e.preventDefault();
        }
        if (e.key === ' ' || e.key === 'ArrowUp') {
          const dlg = document.querySelector('dialog[open]');
          if (dlg && e.key === 'ArrowUp') {
            const cur = document.activeElement;
            const prev = cur?.previousElementSibling;
            if (cur?.tagName === 'BUTTON' && prev?.tagName === 'BUTTON') {
              e.preventDefault();
              prev.focus();
            }
            return;
          }
          if (!dlg) {
            e.preventDefault();
            if (!e.repeat && this.onSpace) this.onSpace();
          }
        }
        if (e.key === 'ArrowDown') {
          const dlg = document.querySelector('dialog[open]');
          if (dlg) {
            const cur = document.activeElement;
            const next = cur?.nextElementSibling;
            if (cur?.tagName === 'BUTTON' && next?.tagName === 'BUTTON') {
              e.preventDefault();
              next.focus();
            }
          }
        }
        if (e.repeat) return;
        if (e.key === 'Escape' && !document.querySelector('dialog[open]') && this.onEscape) {
          this.onEscape();
        }
        if ((low === 'p' || low === 'm') && !e.ctrlKey && !e.metaKey && this.onMenuToggle) {
          this.onMenuToggle();
        }
        if (low === 's' && !e.ctrlKey && !e.metaKey && this.onBuildToggle) {
          this.onBuildToggle();
        }
        if (low === 'r' && !e.ctrlKey && !e.metaKey && this.onRestart && (performance.now() - this.bootMs) > 500) {
          this.onRestart();
        }
        if (low === 'f' && !e.ctrlKey && !e.metaKey && this.onFullscreen) {
          this.onFullscreen();
        }
      });

      window.addEventListener('keyup', (e) => {
        const low = e.key.toLowerCase();
        if (e.key === 'Shift') this.keys.shift = false;
        if (e.key === 'ArrowLeft' || low === 'a') this.keys.left = false;
        if (e.key === 'ArrowRight' || low === 'd') this.keys.right = false;
      });
    }

    sampleKeyboard(dt) {
      const dir = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
      if (dir !== 0) {
        const speed = this.keys.shift ? 3.2 : 1.35;
        this.targetNormX = Math.max(-0.25, Math.min(1.25, this.targetNormX + dir * dt * speed));
      }
      return this.targetNormX;
    }
  }

  Object.assign(BZ, { InputController });
})();
