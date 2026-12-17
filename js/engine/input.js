/* Low-latency pointer, touch thumb-zone, pointer-lock, and keyboard input */

export class InputController {
  constructor(canvas, touchZone, touchThumb) {
    this.canvas = canvas;
    this.touchZone = touchZone;
    this.touchThumb = touchThumb;
    this.targetNormX = 0.5;
    this.activePointer = false;
    this.keys = { left: false, right: false };
    this.rect = { left: 0, width: 1 };
    this.onLaunch = null;
    this.onPauseToggle = null;
    this.settings = null;
    this.bindEvents();
  }

  bindSettings(settings) {
    this.settings = settings;
  }

  updateBounds(playRect) {
    this.rect = playRect;
  }

  setNormFromClientX(clientX, useTouchTrack = false) {
    let left = this.rect.left;
    let width = this.rect.width;
    if (useTouchTrack && this.touchZone) {
      const r = this.touchZone.getBoundingClientRect();
      left = r.left + 16;
      width = Math.max(1, r.width - 32);
    }
    const raw = (clientX - left) / Math.max(1, width);
    this.targetNormX = Math.max(-0.25, Math.min(1.25, raw));
    this.syncThumb();
  }

  syncThumb() {
    if (!this.touchThumb) return;
    const clamped = Math.max(0.06, Math.min(0.94, this.targetNormX));
    this.touchThumb.style.insetInlineStart = `${(clamped * 100).toFixed(2)}%`;
  }

  bindEvents() {
    const onCanvasDown = (e) => {
      if (e.button === 2) return;
      this.activePointer = true;
      this.setNormFromClientX(e.clientX, false);
      if (this.settings?.pointerLock && e.pointerType === 'mouse' && document.pointerLockElement !== this.canvas) {
        this.canvas.requestPointerLock?.();
      }
      if (this.onLaunch) this.onLaunch();
    };

    const onCanvasMove = (e) => {
      if (document.pointerLockElement === this.canvas) {
        const sens = (this.settings?.mouseSensitivity || 100) / 100;
        const delta = (e.movementX / Math.max(240, this.rect.width)) * sens;
        this.targetNormX = Math.max(-0.25, Math.min(1.25, this.targetNormX + delta));
        this.syncThumb();
        return;
      }
      if (e.pointerType === 'mouse' || this.activePointer) {
        this.setNormFromClientX(e.clientX, false);
      }
    };

    const onUp = () => {
      this.activePointer = false;
      this.touchZone?.classList.remove('active');
    };

    this.canvas.addEventListener('pointerdown', onCanvasDown);
    window.addEventListener('pointermove', onCanvasMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });

    if (this.touchZone) {
      this.touchZone.addEventListener('pointerdown', (e) => {
        this.activePointer = true;
        this.touchZone.classList.add('active');
        this.touchZone.setPointerCapture?.(e.pointerId);
        this.setNormFromClientX(e.clientX, true);
        if (this.onLaunch) this.onLaunch();
      });
      this.touchZone.addEventListener('pointermove', (e) => {
        if (!this.activePointer) return;
        this.setNormFromClientX(e.clientX, true);
      }, { passive: true });
    }

    window.addEventListener('keydown', (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') this.keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') this.keys.right = true;
      if (e.key === ' ' && this.onLaunch) {
        e.preventDefault();
        this.onLaunch();
      }
      if ((e.key === 'p' || e.key === 'P') && this.onPauseToggle) {
        this.onPauseToggle();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') this.keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') this.keys.right = false;
    });
  }

  sampleKeyboard(dt) {
    const dir = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
    if (dir !== 0) {
      this.targetNormX = Math.max(-0.25, Math.min(1.25, this.targetNormX + dir * dt * 1.15));
      this.syncThumb();
    }
    return this.targetNormX;
  }
}
