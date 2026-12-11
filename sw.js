const CACHE_NAME = 'vialtrack-v14-7-0';
const APP_VERSION = '14.7.0';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './navigation.css?v=14.7.0',
  './navigation.js?v=14.7.0',
  './usage.js?v=14.7.0',
  './paper-one-gestures.css?v=14.7.0',
  './paper-one-gestures.js?v=14.7.0',
  './paper-one-nav.css?v=14.7.0',
  './paper-one-nav.js?v=14.7.0',
  './version.json',
  './icons/paper-one/vial-light.svg',
  './icons/paper-one/vial-dark.svg',
  './icons/paper-one/vial-192.png',
  './icons/paper-one/vial-512.png',
  './icons/paper-one/vial-180.png',
  './icons/paper-one/vial-maskable.png',
  './favicon.svg?v=paper-one-4'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL))
  );
  // Do NOT skipWaiting here.
  // A new version waits until the user taps "Update VialTrack".
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', event => {
  if(event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', event => {
  if(event.request.method !== 'GET') return;

  if(event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => {
      if(cached) return cached;
      return fetch(event.request).then(response => {
        if(response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }
        return response;
      });
    })
  );
});
