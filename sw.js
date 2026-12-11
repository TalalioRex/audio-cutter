// Audio Cutter offline support.
// Online: always fetch the newest files (so updates reach everyone) and keep a copy.
// Offline: serve the saved copy, so the installed app still opens.
const CACHE = 'audio-cutter-v1';
const FILES = [
  './',
  './index.html',
  './lame.min.js',
  './manifest.webmanifest',
  './AudioCutter.ico',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './LAME-LICENSE.txt'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true })
        .then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))
        .then(hit => hit || Response.error()))
  );
});
