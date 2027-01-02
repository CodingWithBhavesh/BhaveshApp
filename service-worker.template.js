const PREFIX = 'bhaveshapp-offline-';
const CACHE = PREFIX + '__CACHE_VERSION__';
const scope = new URL(self.registration.scope);
const assets = __ASSET_LIST__.map(path => new URL(path, scope).href);
const shell = new URL('index.html', scope).href;
const allowed = new Set(assets);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(assets)));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  if (request.mode === 'navigate' && (url.pathname === scope.pathname || url.pathname === new URL(shell).pathname)) {
    event.respondWith(fetch(request).catch(async () => (await caches.open(CACHE)).match(shell)));
  } else if (allowed.has(url.href)) {
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(request)) || fetch(request)));
  }
});
