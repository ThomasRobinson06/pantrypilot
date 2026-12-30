// Keeps PantryPilot working without a signal. Everything is saved when a version first loads, then served from the phone.
// A new version is fetched whole in the background and used the next time the app opens. Prices are always asked for first.
const VERSION = 'b52441c51e', FILES = ["./","list/","recipe/","app.78f3680512.js","list.637e82b003.js","app.2f116f0cdf.css","credits.html","manifest.webmanifest","icon.svg","icon-180.png","icon-192.png","icon-512.png","fonts/figtree-latin-ext-wght-normal.woff2","fonts/figtree-latin-wght-normal.woff2","fonts/gabarito-latin-ext-wght-normal.woff2","fonts/gabarito-latin-wght-normal.woff2"], CACHE = `pantrypilot-${VERSION}`, PRICES = 'pantrypilot-prices';
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith('pantrypilot-') && k !== CACHE && k !== PRICES).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const { request: q } = e, url = new URL(q.url);
  if (q.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.endsWith('/prices.json')) {
    e.respondWith(fetch(q).then((r) => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(PRICES).then((c) => c.put('prices.json', copy))); } return r; }).catch(async () => (await caches.match('prices.json', { cacheName: PRICES })) || Response.error()));
    return;
  }
  const page = q.mode === 'navigate' && url.pathname.replace(/index\.html$/, '').slice(new URL('./', location.href).pathname.length); // '', 'list/' or 'recipe/'
  e.respondWith(caches.open(CACHE).then((c) => c.match(['', 'list/', 'recipe/'].includes(page) ? `./${page}` : q, { ignoreSearch: true })).then((hit) => hit || fetch(q)));
});
