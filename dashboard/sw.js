// Studio dashboard service worker (docs/DECISIONS.md D5).
// Bump CACHE_VERSION whenever any file in SHELL changes.
const CACHE_VERSION = 'v2';
const SHELL_CACHE = `studio-shell-${CACHE_VERSION}`;

const SHELL = [
  './',
  './index.html',
  './app.js',
  './settings.js',
  './dashboard.css',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  '../shared/ui.css',
  '../shared/storage.js',
  '../shared/github.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          // Only Studio's own caches: other apps share this github.io origin.
          .filter((key) => key.startsWith('studio-') && key !== SHELL_CACHE)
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
  // Offline snapshots of work data are handled by the screens themselves (#7),
  // scoped to the account and cleared when the token is removed.

  // Our own files: cache first, then network.
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request, { ignoreSearch: true }).then((hit) => hit || fetch(request)),
    );
  }
});
