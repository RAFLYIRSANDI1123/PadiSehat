const CACHE = 'padisehat-v12';
const ASSETS = [
  '/', '/index.html', '/periksa.html', '/periksa-manual.html', '/panduan.html', '/catatan.html',
  '/css/styles.css',
  '/js/periksa.js', '/js/periksa-manual.js', '/js/panduan.js', '/js/catatan.js', '/js/catatan-sawah.js', '/js/sw-register.js',
  '/data/data-gejala.json', '/data/data-penyakit-hama.json', '/data/data-pupuk-bwd.json',
  '/assets/images/hero-petani-sawah.jpg', '/assets/images/blas-daun.jpg', '/assets/images/hawar-daun-bakteri.jpg',
  '/assets/images/wereng-cokelat.jpg', '/assets/images/kekurangan-nitrogen.jpg', '/assets/images/penyemprotan-aman.jpg', '/api/public-config', '/js/data-source.js', '/assets/panduan/kelebihan-nitrogen.jpg', '/assets/panduan/busuk-batang.jpg', '/assets/images/pemupukan-padi.jpg', '/assets/images/panen-padi.jpg', '/assets/images/padi-sehat-sawah.jpg', '/assets/images/daun-padi-sehat.jpg', '/assets/images/irigasi-sawah.jpg', '/assets/images/tikus-sawah.jpg', '/assets/images/keong-mas.jpg', '/assets/images/penggerek-batang.jpg', '/assets/images/bercak-cokelat.jpg', '/assets/images/hawar-pelepah.jpg', '/assets/images/tungro.jpg', '/assets/images/blas-leher.jpg', '/assets/images/kelebihan-nitrogen.jpg', '/assets/images/busuk-batang.jpg',
  '/assets/images/logo-header.png', '/assets/images/logo-footer-final.png', '/assets/images/favicon-32x32.png', '/assets/images/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS.map(u => new Request(u, {cache: 'reload'}))).catch(()=>{})));
  self.skipWaiting();
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Jangan cache API diagnosis
  if (url.pathname.startsWith('/api/')) return;
  event.respondWith(
    caches.match(req).then(cached => {
      const fetchPromise = fetch(req).then(resp => {
        const copy = resp.clone();
        if (resp.ok) caches.open(CACHE).then(c => c.put(req, copy)).catch(()=>{});
        return resp;
      }).catch(() => cached);
      return cached || fetchPromise;
    })
  );
});