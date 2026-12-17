/* Offline PWA manifest link and Service Worker registration (HTTP/HTTPS only) */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  function registerPwa() {
    if (typeof window === 'undefined') return;
    const proto = window.location.protocol;
    if (proto !== 'http:' && proto !== 'https:') return;

    if (!document.querySelector('link[rel="manifest"]')) {
      const link = document.createElement('link');
      link.rel = 'manifest';
      link.href = 'manifest.webmanifest';
      document.head.appendChild(link);
    }

    if (!('serviceWorker' in navigator)) return;

    let refreshing = false;
    const hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || refreshing) return;
      refreshing = true;
      window.location.reload();
    });

    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
        .then((reg) => {
          if (navigator.onLine) reg.update().catch(() => {});
        })
        .catch(() => {});
    }, { once: true });
  }

  Object.assign(BZ, { registerPwa });
})();
