/* Offline PWA Service Worker registration and seamless update handling */

export function registerPwa() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  const proto = window.location.protocol;
  if (proto !== 'http:' && proto !== 'https:') return;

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
