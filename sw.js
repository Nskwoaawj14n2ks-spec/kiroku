// 電波がないときも開けるように、画面のファイルだけを端末に置く。記録には触らない。
const CACHE = 'kiroku-1a783dfad8', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('kiroku-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const page = e.request.mode === 'navigate', key = page ? './' : e.request;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), old = await cache.match(key);
    if (!page) return old || fetch(e.request);
    // まず新しい画面を取りに行き、3秒で来なければ手元のものを出す
    const fresh = fetch('./', { cache: 'no-cache' }).then(async (r) => { if (!r.ok) throw new Error(r.status); await cache.put('./', r.clone()); return r; });
    if (!old) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return Promise.race([fresh.catch(() => old), new Promise((yes) => setTimeout(() => yes(old), 3000))]);
  })());
});
