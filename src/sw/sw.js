/* Service worker template (NFR-STO-005). The build replaces __PRECACHE__ and __VERSION__ below
 * with the precache list and version; see the `offline` plugin in vite.config.ts. Plain JS
 * because it is copied, not bundled. */
const PRECACHE = __PRECACHE__;
const VERSION = __VERSION__;
const CACHE = `gssk-studio-${VERSION}`;
const scope = new URL(self.registration.scope);
const url = (path) => new URL(path, scope).href;
const SHELL = url('index.html');
// The code view (ADR 0013) and the Write pane (ADR 0035) load on demand.
const ON_DEMAND = [url('assets/code/'), url('assets/write/')];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll([url('./'), ...PRECACHE.map(url)]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('gssk-studio-') && k !== CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const target = new URL(req.url);
  if (req.method !== 'GET' || target.origin !== scope.origin) return;

  if (ON_DEMAND.some((dir) => target.href.startsWith(dir))) {
    // Not precached: cached on first use instead, so a first visit does not
    // download Monaco, tsrs.wasm or latex-emulator unasked. Before the screens: the Write
    // pane's iframe navigates to latex-emulator's own page, which is not the shell.
    event.respondWith(
      caches.open(CACHE).then((cache) =>
        cache.match(req).then(
          (hit) =>
            hit ??
            fetch(req).then((res) => {
              if (res.ok) void cache.put(req, res.clone());
              return res;
            })
        )
      )
    );
    return;
  }

  if (req.mode === 'navigate') {
    // Every screen is the same shell; the client router picks the screen. Network first, so a
    // deploy's new shell is seen at once. A static host has no file for a deep link (GitHub Pages
    // answers /<repo>/model/<id> with 404.html and status 404), so a 404 gets the precached
    // shell instead, as does a failed fetch (offline).
    const shell = () => caches.match(SHELL, { cacheName: CACHE });
    event.respondWith(
      fetch(req)
        .then((res) => (res.status === 404 ? shell().then((hit) => hit ?? res) : res))
        .catch(shell)
    );
    return;
  }
  event.respondWith(caches.match(req, { cacheName: CACHE }).then((hit) => hit ?? fetch(req)));
});
