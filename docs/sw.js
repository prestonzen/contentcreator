// Network first (fresh when online), cache fallback (works with no signal).
const CACHE = 'guide-aed550b8b9';
const FILES = ["./","gear","gopro","hooks","live","rules","script","slate","voice","style.css","app.js","icon.svg","manifest.webmanifest"];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const key = e.request.url.replace(/\.html(?=$|[?#])/, ''); // old .html links
  const cached = () => caches.match(key, { ignoreSearch: true });
  const net = fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return r;
  });
  // Weak mountain signal: give the network 2.5 s, then use the saved copy.
  const slow = new Promise((r) => setTimeout(r, 2500)).then(cached).then((r) => r || net);
  e.respondWith(Promise.race([net, slow]).catch(async () => (await cached()) || Response.error()));
});
