/* Manifest link, service worker registration, and update handling */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const RELOAD_GUARD_KEY = 'bz_sw_reloaded_at';
  const CHECK_COOLDOWN_MS = 30000;
  const PERIODIC_CHECK_MS = 30 * 60 * 1000;

  let activeReg = null;
  let hadController = false;
  let updateReady = false;
  let reloading = false;
  let lastCheckAt = 0;
  let checkTimer = null;
  let registered = false;
  const updateListeners = new Set();

  function isSupportedEnv() {
    if (typeof window === 'undefined') return false;
    const proto = window.location.protocol;
    return proto === 'http:' || proto === 'https:';
  }

  function notifyUpdateReady() {
    if (updateReady) return;
    updateReady = true;
    updateListeners.forEach((fn) => {
      try { fn(); } catch (_) {}
    });
  }

  function watchRegistration(reg) {
    if (!reg) return;
    if (reg.waiting && hadController) {
      notifyUpdateReady();
    }
    reg.addEventListener('updatefound', () => {
      const next = reg.installing;
      if (!next) return;
      next.addEventListener('statechange', () => {
        if (next.state === 'installed' && navigator.serviceWorker.controller) {
          if (reg.waiting) notifyUpdateReady();
        } else if (next.state === 'activated' && hadController) {
          notifyUpdateReady();
        }
      });
    });
  }

  function scheduleUpdateCheck(force = false) {
    if (!activeReg || !navigator.onLine) return;
    const now = Date.now();
    if (!force && now - lastCheckAt < CHECK_COOLDOWN_MS) return;
    lastCheckAt = now;
    activeReg.update().catch(() => {});
  }

  function bindUpdateTriggers() {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        scheduleUpdateCheck(false);
      }
    });
    window.addEventListener('pageshow', (e) => {
      if (e.persisted) scheduleUpdateCheck(false);
    });
    window.addEventListener('focus', () => scheduleUpdateCheck(false));
    window.addEventListener('online', () => scheduleUpdateCheck(true));
    if (!checkTimer) {
      checkTimer = window.setInterval(() => {
        if (document.visibilityState === 'visible') {
          scheduleUpdateCheck(false);
        }
      }, PERIODIC_CHECK_MS);
    }
  }

  function registerPwa() {
    if (registered || !isSupportedEnv()) return;
    registered = true;

    if (!document.querySelector('link[rel="manifest"]')) {
      const link = document.createElement('link');
      link.rel = 'manifest';
      link.href = 'manifest.webmanifest';
      document.head.appendChild(link);
    }

    if (!('serviceWorker' in navigator)) return;

    hadController = Boolean(navigator.serviceWorker.controller);

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController) {
        hadController = true;
        return;
      }
      notifyUpdateReady();
    });

    bindUpdateTriggers();

    const startRegister = () => {
      navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
        .then((reg) => {
          activeReg = reg;
          watchRegistration(reg);
          scheduleUpdateCheck(true);
        })
        .catch(() => {});
    };

    if (document.readyState === 'complete') startRegister();
    else window.addEventListener('load', startRegister, { once: true });
  }

  function onPwaUpdateReady(fn) {
    if (typeof fn !== 'function') return () => {};
    updateListeners.add(fn);
    if (updateReady) {
      try { fn(); } catch (_) {}
    }
    return () => updateListeners.delete(fn);
  }

  function isPwaUpdateReady() {
    return updateReady;
  }

  async function checkForPwaUpdate() {
    if (updateReady) return 'ready';
    if (!isSupportedEnv() || !('serviceWorker' in navigator)) return 'unsupported';
    if (!navigator.onLine) return 'offline';
    try {
      const reg = activeReg || (await navigator.serviceWorker.getRegistration('./'));
      if (!reg) return 'unsupported';
      if (!activeReg) {
        activeReg = reg;
        watchRegistration(reg);
      }
      lastCheckAt = Date.now();
      await reg.update();
      if (updateReady || reg.waiting) {
        if (hadController) notifyUpdateReady();
        return 'ready';
      }
      if (reg.installing) return 'downloading';
      return 'uptodate';
    } catch (_) {
      return navigator.onLine ? 'unsupported' : 'offline';
    }
  }

  function applyPwaUpdate(manual = false) {
    if (reloading) return false;
    if (!manual) {
      try {
        const last = Number(sessionStorage.getItem(RELOAD_GUARD_KEY) || 0);
        if (last && Date.now() - last < 10000) return false;
        sessionStorage.setItem(RELOAD_GUARD_KEY, String(Date.now()));
      } catch (_) {}
    }
    reloading = true;
    const waiting = activeReg?.waiting;
    if (waiting && navigator.serviceWorker) {
      let done = false;
      const reloadNow = () => {
        if (done) return;
        done = true;
        window.location.reload();
      };
      navigator.serviceWorker.addEventListener('controllerchange', reloadNow, { once: true });
      try {
        waiting.postMessage({ type: 'SKIP_WAITING' });
      } catch (_) {
        reloadNow();
      }
      window.setTimeout(reloadNow, 400);
      return true;
    }
    window.location.reload();
    return true;
  }

  Object.assign(BZ, {
    registerPwa,
    onPwaUpdateReady,
    isPwaUpdateReady,
    checkForPwaUpdate,
    applyPwaUpdate
  });
})();
