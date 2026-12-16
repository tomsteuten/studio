// Studio dashboard service worker (docs/DECISIONS.md D5).
// Bump CACHE_VERSION whenever any file in SHELL changes.
const CACHE_VERSION = 'v2';
const SHELL_CACHE = `studio-shell-${CACHE_VERSION}`;
// Last copy of /apps/ JSON (index.json, app.json) for the gallery offline (D8).
const DATA_CACHE = 'studio-data-v1';

const SHELL = [
  './',
  './index.html',
  './app.js',
  './dashboard.css',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  '../shared/ui.css',
  '../shared/storage.js',
  '../shared/github.js',
];

const APP_NAME = /^[a-z0-9][a-z0-9-]*$/;

/** Saves apps/index.json and each listed app.json, so the gallery works offline after the first visit. */
async function cacheAppData() {
  const cache = await caches.open(DATA_CACHE);
  const indexUrl = new URL('../apps/index.json', self.location).href;
  const res = await fetch(indexUrl, { cache: 'no-cache' });
  if (!res.ok) return;
  await cache.put(indexUrl, res.clone());
  const index = await res.json();
  const names = (Array.isArray(index.apps) ? index.apps : [])
    .filter((name) => typeof name === 'string' && APP_NAME.test(name));
  await Promise.all(names.map(async (name) => {
    const url = new URL(`../apps/${name}/app.json`, self.location).href;
    try {
      const meta = await fetch(url, { cache: 'no-cache' });
      if (meta.ok) await cache.put(url, meta);
    } catch { /* app.json is optional */ }
  }));
}

self.addEventListener('install', (event) => {
  event.waitUntil(Promise.all([
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL)),
    // Best effort: a failure here must not stop the shell from installing.
    cacheAppData().catch((err) => console.warn('Could not save the app list', err)),
  ]));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          // Only Studio's own caches: other apps share this github.io origin.
          .filter((key) => key.startsWith('studio-') && key !== SHELL_CACHE && key !== DATA_CACHE)
          .map((key) => caches.delete(key)),
      ),
    ),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // GitHub API calls are never cached here: they go straight to the network.

  if (url.origin !== self.location.origin) return;

  // The gallery's app list: network first so new apps show up, last copy kept for offline.
  const appsPath = new URL('../apps/', self.location).pathname;
  if (url.pathname.startsWith(appsPath) && url.pathname.endsWith('.json')) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            // Keep the worker alive until the copy is saved.
            event.waitUntil(caches.open(DATA_CACHE).then((cache) => cache.put(url.href, copy)));
          }
          return res;
        })
        .catch(() => caches.match(url.href, { ignoreSearch: true, ignoreVary: true })
          .then((hit) => hit || Promise.reject(new Error('offline')))),
    );
    return;
  }

  // Our own files: cache first, then network.
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((hit) => hit || fetch(request)),
  );
});
