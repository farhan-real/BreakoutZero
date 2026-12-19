/* Offline-first Service Worker with localhost network-first dev handling */

const CACHE_NAME = 'breakout-zero-v20';
const MANIFEST_KEY = './__bz_manifest__';
const FALLBACK_SHELL = ['./', './index.html', './manifest.webmanifest', './asset-manifest.json'];

const HOST = self.location.hostname;
const IS_LOCAL_DEV = HOST === 'localhost'
  || HOST === '127.0.0.1'
  || HOST === '[::1]'
  || HOST.endsWith('.local');

function cleanResponse(res) {
  if (!res || !res.redirected) return res;
  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers: new Headers(res.headers)
  });
}

async function precacheFromManifest(cache) {
  try {
    const res = await fetch('./asset-manifest.json', { cache: 'no-cache' });
    if (!res || !res.ok) return;
    const next = await res.clone().json();
    const prevRes = await cache.match(MANIFEST_KEY);

    if (prevRes && prevRes.ok) {
      const prev = await prevRes.json();
      const paths = new Set([...Object.keys(prev), ...Object.keys(next)]);
      const stale = [];
      for (const p of paths) {
        if (prev[p] !== next[p]) {
          stale.push(cache.delete(p));
          stale.push(cache.delete(new URL(p, self.location.href).href));
          if (p === './index.html') {
            stale.push(cache.delete('./'));
            stale.push(cache.delete(new URL('./', self.location.href).href));
          }
        }
      }
      await Promise.all(stale);
    }

    const urls = ['./', ...Object.keys(next)];
    const batchSize = 12;
    for (let i = 0; i < urls.length; i += batchSize) {
      const slice = urls.slice(i, i + batchSize);
      await Promise.allSettled(
        slice.map(async (u) => {
          const hit = await cache.match(u);
          if (hit) return;
          const fetched = await fetch(new Request(u, { cache: 'no-cache' }));
          if (fetched && fetched.ok) await cache.put(u, cleanResponse(fetched));
        })
      );
    }

    await cache.put('./asset-manifest.json', res.clone());
    await cache.put(MANIFEST_KEY, res);
  } catch (_) {
    await Promise.allSettled(
      FALLBACK_SHELL.map(async (u) => {
        const fetched = await fetch(new Request(u, { cache: 'no-cache' }));
        if (fetched && fetched.ok) await cache.put(u, cleanResponse(fetched));
      })
    );
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    if (!IS_LOCAL_DEV) await precacheFromManifest(cache);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)));
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/sw.js')) return;

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      if (!IS_LOCAL_DEV) {
        const cached = (await cache.match('./')) || (await cache.match('./index.html'));
        if (cached) return cached;
      }
      try {
        const res = await fetch(new Request('./', { cache: 'no-cache' }));
        if (res && res.ok) {
          const clean = cleanResponse(res);
          await cache.put('./', clean.clone());
          await cache.put('./index.html', clean.clone());
          return clean;
        }
      } catch (_) {}
      return (await cache.match('./')) || (await cache.match('./index.html')) || fetch(req);
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    if (!IS_LOCAL_DEV) {
      const cached = await cache.match(req);
      if (cached) return cached;
    }
    try {
      const res = await fetch(req, IS_LOCAL_DEV ? { cache: 'no-cache' } : undefined);
      if (res && res.ok) {
        await cache.put(req, res.clone());
        return res;
      }
      const fallback = await cache.match(req);
      return fallback || res;
    } catch (_) {
      const fallback = await cache.match(req);
      return fallback || new Response('Offline resource unavailable', { status: 503 });
    }
  })());
});
