// Studio dashboard service worker (docs/DECISIONS.md D5).
// Bump CACHE_VERSION whenever any file in SHELL changes.
const CACHE_VERSION = 'v1';
const SHELL_CACHE = `studio-shell-${CACHE_VERSION}`;
const API_CACHE = 'studio-api';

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

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('studio-shell-') && key !== SHELL_CACHE)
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

  // GitHub API: network first, fall back to the last good response.
  if (url.origin === 'https://api.github.com') {
    event.respondWith(networkFirst(request));
    return;
  }

  // Our own files: cache first, then network.
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request, { ignoreSearch: true }).then((hit) => hit || fetch(request)),
    );
  }
});

async function networkFirst(request) {
  const cache = await caches.open(API_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch (err) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw err;
  }
}
