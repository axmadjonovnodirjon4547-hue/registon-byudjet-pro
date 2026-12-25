const CACHE_NAME = 'registon-byudjet-pro-v16';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './js/engine.js',
  './js/security.js',
  './js/auth.js',
  './js/ai.js',
  './js/excel.js',
  './js/pdf.js',
  './js/telegram.js',
  './js/app.js',
  './vendor/exceljs.min.js',
  './vendor/jspdf.umd.min.js',
  './fonts/Montserrat-Regular.ttf',
  './fonts/Montserrat-SemiBold.ttf',
  './fonts/Montserrat-ExtraBold.ttf',
  './assets/logo.png',
  './assets/logo-white.png',
  './assets/icon-180.png',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network-first: internet borida doim eng yangi kodni oladi, internetsiz paytda keshdan ishlaydi
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  e.respondWith(
    fetch(e.request).then((resp) => {
      if (resp.ok) {
        const copy = resp.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy));
      }
      return resp;
    }).catch(() => caches.match(e.request).then((c) => c || caches.match('./index.html')))
  );
});
