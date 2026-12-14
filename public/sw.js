/*
 * Service worker for the Ratnagiri Grievance Portal PWA.
 *
 * Strategy:
 *  - app shell (navigation): network-first with cached fallback, so officers
 *    can open the app from the desktop even when offline
 *  - static assets (icons, images, fonts, css, js): stale-while-revalidate
 *  - API calls (the 8 legacy mounts + docs): network-only, never cached,
 *    so dashboards always show live data (the app has its own mock fallback)
 */
const VERSION = "v1";
const SHELL_CACHE = `rng-shell-${VERSION}`;
const ASSET_CACHE = `rng-assets-${VERSION}`;
const PRECACHE = [
  "/",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  "/icons/apple-touch-icon-180.png",
  "/images/ratnagiri-logo.png",
  "/images/ratnagiri-favicon.png",
];

const API_PREFIXES = [
  "/user/",
  "/department/",
  "/sub-department/",
  "/post-department/",
  "/user-department/",
  "/complaint-management/",
  "/public-portal/",
  "/data-to-export/",
  "/api-docs",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== SHELL_CACHE && k !== ASSET_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

const isApi = (path) => API_PREFIXES.some((p) => path === p || path.startsWith(p));

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // live API + docs: always network
  if (isApi(url.pathname)) return;

  // navigations: network-first, fall back to the cached app shell
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then((cache) => cache.put("/", copy));
          return res;
        })
        .catch(() =>
          caches
            .match("/")
            .then((cached) => cached || caches.match(request))
            .then((cached) => cached || new Response("Offline", { status: 503, headers: { "Content-Type": "text/plain" } }))
        )
    );
    return;
  }

  // static assets: stale-while-revalidate
  event.respondWith(
    caches.match(request).then((cached) => {
      const refresh = fetch(request)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            caches.open(ASSET_CACHE).then((cache) => cache.put(request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || refresh;
    })
  );
});
