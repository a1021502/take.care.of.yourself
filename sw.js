/*
 * Safe Space - Offline PWA Service Worker (v2.1)
 * Core shell uses strict precache; 14 lazy feature bundles & offline portraits use resilient
 * per-file caching so one flaky network hiccup never aborts offline readiness.
 */

const CACHE_NAME = 'safe-space-v4.5.3';
const TAROT_OFFLINE_CACHE = 'safe-space-tarot-offline-v4.5.0';

const CORE_PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/core.css',
  './css/layout.css',
  './css/overlays.css',
  './css/print.css',
  './js/core/storage.js',
  './js/core/data-loader.js',
  './js/core/i18n.js',
  './js/core/state.js',
  './js/core/feature-registry.js',
  './js/core/native-bridge.js',
  './js/core/audio.js',
  './js/core/motion-fx.js',
  './js/core/canvas-export.js',
  './js/core/onboarding.js',
  './js/core/pet.js',
  './js/core/router.js',
  './js/core/sanctuary-hub.js',
  './js/core/privacy-lock.js',
  './js/core/cloud-sync.js',
  './js/core/membership.js',
  './js/data/icons.js',
  './js/data/features.js',
  './js/data/moods.js',
  './js/data/locales/zh-TW.json',
  './js/data/locales/en.json',
  './js/data/onboarding-guides.json',
  './js/data/voice-pack-manifest.json',
  './js/app.js',
  './images/icon-dough.svg',
  './images/icon-192.png',
  './images/icon-512.png'
];

const FEATURE_PRECACHE_URLS = [
  './js/data/tarot-deck.json',
  './js/data/quotes-bank.json',
  './js/data/jokes-bank.json',
  './js/data/dbt-cards-bank.json',
  './js/data/tasks-flora-bank.json',
  './js/data/questions-routes-bank.json',
  './js/data/animals-sanctuary-bank.json',
  './js/data/animals-cdn-manifest.json',
  './js/data/clicker-studio-bank.json',
  './css/features/dbt-cards.css',
  './css/features/answer-book.css',
  './css/features/tarot.css',
  './css/features/quotes.css',
  './css/features/questions.css',
  './css/features/jokes.css',
  './css/features/animals.css',
  './css/features/tasks.css',
  './css/features/breathing.css',
  './css/features/clicker.css',
  './css/features/whiteboard.css',
  './css/features/conveyor.css',
  './css/features/worry-jar.css',
  './css/features/sos.css',
  './js/features/dbt-cards.js',
  './js/features/answer-book.js',
  './js/features/tarot.js',
  './js/features/quotes.js',
  './js/features/questions.js',
  './js/features/jokes/buddy-avatars.js',
  './js/features/jokes.js',
  './js/features/animals/nursery-svg.js',
  './js/features/animals/nursery-ui.js',
  './js/features/animals/gallery.js',
  './js/features/animals.js',
  './js/features/tasks.js',
  './js/features/breathing.js',
  './js/features/clicker/toys-tactile.js',
  './js/features/clicker/toy-dough.js',
  './js/features/clicker/toy-zen.js',
  './js/features/clicker/toy-marbles.js',
  './js/features/clicker.js',
  './js/features/whiteboard.js',
  './js/features/conveyor.js',
  './js/features/worry-jar.js',
  './js/features/sos.js',
  './images/animals/cat-1.jpg',
  './images/animals/cat-2.jpg',
  './images/animals/cat-3.jpg',
  './images/animals/dog-1.jpg',
  './images/animals/dog-2.jpg',
  './images/animals/dog-3.jpg',
  './privacy.html',
  './landing.html'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async (cache) => {
        await cache.addAll(CORE_PRECACHE_URLS);
        await Promise.allSettled(FEATURE_PRECACHE_URLS.map((u) => cache.add(u)));
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_NAME && k !== TAROT_OFFLINE_CACHE).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Google Fonts: Cache-First with runtime caching so typography works offline
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
          }
          return res;
        }).catch(() => cached || Response.error());
      })
    );
    return;
  }

  // Only cache same-origin requests; leave dynamic third-party animal APIs network-only
  if (url.origin !== self.location.origin) return;

  // Navigation requests: network-first, ONLY caching app root into ./index.html so secondary pages (privacy.html / landing.html) never poison the PWA shell
  if (req.mode === 'navigate') {
    const scopePath = new URL('./', self.location.href).pathname;
    const isAppShell = url.pathname === scopePath || url.pathname === `${scopePath}index.html` || url.pathname === '/' || url.pathname === '/index.html';
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok && res.status === 200) {
            if (isAppShell) {
              const clone1 = res.clone();
              const clone2 = res.clone();
              caches.open(CACHE_NAME).then((c) => {
                c.put('./index.html', clone1).catch(() => {});
                c.put('./', clone2).catch(() => {});
              }).catch(() => {});
            } else {
              const cloneSelf = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(req, cloneSelf).catch(() => {})).catch(() => {});
            }
          }
          return res;
        })
        .catch(() => {
          if (isAppShell) {
            return caches.match('./index.html', { ignoreSearch: true }).then((r) => r || Response.error());
          }
          return caches.match(req, { ignoreSearch: true })
            .then((r) => r || caches.match('./index.html', { ignoreSearch: true }))
            .then((r) => r || Response.error());
        })
    );
    return;
  }

  // Range media requests (Safari offline audio playback): cache full copy on first online playback & synthesize HTTP 206 when offline
  if (req.headers && req.headers.has('range')) {
    event.respondWith(
      fetch(req).then((netRes) => {
        if (netRes && (netRes.status === 200 || netRes.status === 206)) {
          event.waitUntil(
            caches.open(CACHE_NAME).then((c) => c.match(req.url).then((hit) => {
              if (hit) return;
              return fetch(new Request(req.url, { method: 'GET' })).then((fullRes) => {
                if (fullRes && fullRes.ok && fullRes.status === 200) return c.put(req.url, fullRes);
              }).catch(() => {});
            })).catch(() => {})
          );
        }
        return netRes;
      }).catch(async () => {
        const cached = await caches.match(req.url, { ignoreSearch: false });
        if (!cached) return Response.error();
        const buf = await cached.arrayBuffer();
        const rangeHeader = req.headers.get('range') || '';
        const m = rangeHeader.match(/bytes=(\d+)-(\d*)/i);
        if (!m) return cached;
        const start = Number(m[1]);
        const end = m[2] ? Math.min(Number(m[2]), buf.byteLength - 1) : buf.byteLength - 1;
        if (isNaN(start) || isNaN(end) || start > end || start >= buf.byteLength) {
          return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${buf.byteLength}` } });
        }
        const slice = buf.slice(start, end + 1);
        const outHeaders = new Headers(cached.headers);
        outHeaders.set('Content-Range', `bytes ${start}-${end}/${buf.byteLength}`);
        outHeaders.set('Content-Length', String(slice.byteLength));
        outHeaders.set('Accept-Ranges', 'bytes');
        return new Response(slice, { status: 206, statusText: 'Partial Content', headers: outHeaders });
      })
    );
    return;
  }

  // Tarot images: serve from dedicated TAROT_OFFLINE_CACHE first to avoid double-caching
  if (url.pathname.includes('/images/tarot/')) {
    event.respondWith(
      caches.open(TAROT_OFFLINE_CACHE).then((tCache) =>
        tCache.match(req).then((hit) => {
          if (hit) return hit;
          return fetch(req).then((res) => {
            if (res && res.ok && res.status === 200) {
              tCache.put(req, res.clone()).catch(() => {});
            }
            return res;
          }).catch(() => Response.error());
        })
      )
    );
    return;
  }

  // Same-origin static assets (CSS, JS, JSON, images): Stale-While-Revalidate with event.waitUntil
  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req)
        .then((networkRes) => {
          if (networkRes && networkRes.ok && networkRes.status === 200) {
            const clone = networkRes.clone();
            const writeJob = caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
            event.waitUntil(writeJob);
          }
          return networkRes;
        })
        .catch(() => cached || Response.error());

      if (cached) {
        event.waitUntil(fetchPromise);
        return cached;
      }
      return fetchPromise;
    })
  );
});
