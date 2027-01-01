const CACHE_NAME = 'sisters-learning-portal-v8';
const APP_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/home-icon.svg',
  encodeURI('./心算速算圖卡與隨機練習器.html'),
  encodeURI('./ㄅㄆㄇ互動樂園/index.html'),
  encodeURI('./ㄅㄆㄇ互動樂園/manifest.json'),
  encodeURI('./ㄅㄆㄇ互動樂園/css/style.css'),
  encodeURI('./ㄅㄆㄇ互動樂園/js/data.js'),
  encodeURI('./ㄅㄆㄇ互動樂園/js/strokes.js'),
  encodeURI('./ㄅㄆㄇ互動樂園/js/audio.js'),
  encodeURI('./ㄅㄆㄇ互動樂園/js/canvas.js'),
  encodeURI('./ㄅㄆㄇ互動樂園/js/app.js'),
  encodeURI('./ㄅㄆㄇ互動樂園/audio/custom-list.js'),
  encodeURI('./ㄅㄆㄇ互動樂園/icons/icon.svg'),
  encodeURI('./ABC互動樂園/index.html'),
  encodeURI('./ABC互動樂園/manifest.json'),
  encodeURI('./ABC互動樂園/css/style.css'),
  encodeURI('./ABC互動樂園/js/data.js'),
  encodeURI('./ABC互動樂園/js/strokes.js'),
  encodeURI('./ABC互動樂園/js/audio.js'),
  encodeURI('./ABC互動樂園/js/canvas.js'),
  encodeURI('./ABC互動樂園/js/app.js'),
  encodeURI('./ABC互動樂園/icons/icon.svg'),
  encodeURI('./數字100互動樂園/index.html'),
  encodeURI('./數字100互動樂園/manifest.json'),
  encodeURI('./數字100互動樂園/css/style.css'),
  encodeURI('./數字100互動樂園/js/data.js'),
  encodeURI('./數字100互動樂園/js/strokes.js'),
  encodeURI('./數字100互動樂園/js/audio.js'),
  encodeURI('./數字100互動樂園/js/canvas.js'),
  encodeURI('./數字100互動樂園/js/app.js'),
  encodeURI('./數字100互動樂園/icons/icon.svg'),
  encodeURI('./小二英文互動樂園/index.html'),
  encodeURI('./小二英文互動樂園/manifest.json'),
  encodeURI('./小二英文互動樂園/css/style.css'),
  encodeURI('./小二英文互動樂園/js/data.js'),
  encodeURI('./小二英文互動樂園/js/stem-data.js'),
  encodeURI('./小二英文互動樂園/js/audio.js'),
  encodeURI('./小二英文互動樂園/js/writing.js'),
  encodeURI('./小二英文互動樂園/js/app.js'),
  encodeURI('./小二英文互動樂園/icons/icon.svg')
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      }).catch(() => cached);
    })
  );
});
