/* Unified controls: swipe anywhere on touch, 1:1 mouse and arrows on desktop */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  class InputController {
    constructor(canvas) {
      this.canvas = canvas;
      this.targetNormX = 0.5;
      this.keys = { left: false, right: false, shift: false };
      this.rect = { left: 0, width: 1 };
      this.lastTouchX = null;
      this.isTouchActive = false;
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

    bindEvents() {
      /* Desktop mouse: instant 1:1 tracking anywhere over window */
      window.addEventListener('mousemove', (e) => {
        if (this.isTouchActive) return;
        if (document.pointerLockElement === this.canvas) {
          const sens = (this.settings?.mouseSensitivity || 100) / 100;
          this.addNormDelta(e.movementX * sens);
          return;
        }
        this.setNormFromClientX(e.clientX);
      }, { passive: true });

      this.canvas.addEventListener('mousedown', (e) => {
        if (e.button !== 0 || this.isTouchActive) return;
        this.setNormFromClientX(e.clientX);
        if (this.settings?.pointerLock && document.pointerLockElement !== this.canvas) {
          this.canvas.requestPointerLock?.();
        }
        if (this.onInteract) this.onInteract('mouse');
      });

      /* Mobile touch: swipe anywhere on the entire playfield */
      this.canvas.addEventListener('touchstart', (e) => {
        if (!e.touches || !e.touches.length) return;
        e.preventDefault();
        this.isTouchActive = true;
        const tx = e.touches[0].clientX;
        this.lastTouchX = tx;
        if ((this.settings?.touchMode || 'direct') === 'direct') {
          this.setNormFromClientX(tx);
        }
        if (this.onInteract) this.onInteract('touch');
      }, { passive: false });

      this.canvas.addEventListener('touchmove', (e) => {
        if (!e.touches || !e.touches.length) return;
        e.preventDefault();
        const tx = e.touches[0].clientX;
        if ((this.settings?.touchMode || 'direct') === 'relative' && this.lastTouchX !== null) {
          this.addNormDelta((tx - this.lastTouchX) * 1.15);
        } else {
          this.setNormFromClientX(tx);
        }
        this.lastTouchX = tx;
      }, { passive: false });

      const onTouchEnd = (e) => {
        if (e.touches && e.touches.length > 0) {
          this.lastTouchX = e.touches[0].clientX;
          return;
        }
        this.lastTouchX = null;
        if (this.onTouchLift) this.onTouchLift();
        setTimeout(() => { this.isTouchActive = false; }, 250);
      };

      this.canvas.addEventListener('touchend', onTouchEnd, { passive: true });
      this.canvas.addEventListener('touchcancel', onTouchEnd, { passive: true });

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
            if (this.onSpace) this.onSpace();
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
        if (e.key === 'Escape' && !document.querySelector('dialog[open]') && this.onEscape) {
          this.onEscape();
        }
        if ((low === 'p' || low === 'm') && !e.ctrlKey && !e.metaKey && this.onMenuToggle) {
          this.onMenuToggle();
        }
        if (low === 's' && !e.ctrlKey && !e.metaKey && this.onBuildToggle) {
          this.onBuildToggle();
        }
        if (low === 'r' && !e.ctrlKey && !e.metaKey && this.onRestart) {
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
