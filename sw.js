// Keeps a copy of the app on the device so it opens without Wi-Fi.
// Change VERSION whenever you upload new files so devices pick up the update.
const VERSION = 'talker-v26';
const FILES = [
  './', 'index.html', 'manifest.json',
  'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'fonts/atkinson-hyperlegible-latin-400-normal.woff2',
  'fonts/atkinson-hyperlegible-latin-700-normal.woff2', 'fonts/baloo-2-latin-800-normal.woff2'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== 'thumbs').map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Video pictures from YouTube: keep a copy so they still show without Wi-Fi.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !['i.ytimg.com','yt3.ggpht.com'].includes(new URL(e.request.url).hostname)) return;
  e.respondWith(caches.open('thumbs').then(c => c.match(e.request).then(hit => hit ||
    fetch(e.request).then(r => { c.put(e.request, r.clone()); return r; }))));
});

// Try the network first so updates show up; fall back to the saved copy when offline.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
