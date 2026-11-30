// 離線快取：改版時把版本號 +1，舊快取會自動清掉
// 與其他 PWA 共用網域，只能清理 gen3dex- 開頭的快取
const CACHE = 'gen3dex-v3';
const IMG_CACHE = 'gen3dex-img2'; // 寶可夢圖片，不隨版本清除（img2：改為同網域圖片）
const ASSETS = [
  './',
  'index.html',
  // 圖片不在這裡預先快取，瀏覽時才逐張存入 IMG_CACHE
  'style.css',
  'app.js',
  'data.js',
  'manifest.webmanifest',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((k) => k.startsWith('gen3dex-') && k !== CACHE && k !== IMG_CACHE)
        .map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);

  if (url.origin !== self.location.origin) return;

  // 寶可夢圖片（同網域 img/）：快取優先，看過一次之後離線也能顯示
  if (url.pathname.includes('/img/')) {
    e.respondWith(
      caches.open(IMG_CACHE).then((c) => c.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
        if (res.ok) c.put(e.request, res.clone());
        return res;
      })))
    );
    return;
  }

  // 自己的檔案：網路優先，失敗時用快取
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
