/* Bộ nhớ đệm để game mở được cả khi mạng chập chờn. Có mạng thì luôn lấy bản mới nhất (không bị kẹt bản cũ). */
const V = 'gbo-v1';
const SHELL = ['index.html', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || /^\/(events|api|healthz|iphone)/.test(u.pathname)) return;
  e.respondWith((async () => {
    const c = await caches.open(V);
    try {
      const net = await Promise.race([fetch(r), new Promise((_, no) => setTimeout(() => no(new Error('chậm')), 4000))]);
      if (net && net.ok) c.put(r, net.clone());
      return net;
    } catch (err) {
      const hit = await c.match(r, { ignoreSearch: true });
      if (hit) return hit;
      if (r.mode === 'navigate') { const page = await c.match('index.html', { ignoreSearch: true }); if (page) return page; }
      return Response.error();
    }
  })());
});
