/*
 * Service worker for the Nagpur District grievance demonstration prototype.
 * Navigations are network-first; static assets use stale-while-revalidate;
 * API requests are network-only and are never cached.
 */
const VERSION = "v2";
const SHELL_CACHE = `ngp-shell-${VERSION}`;
const ASSET_CACHE = `ngp-assets-${VERSION}`;
const PRECACHE = [
  "/",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  "/icons/apple-touch-icon-180.png",
  "/images/nagpur-logo.svg",
  "/images/nagpur-favicon.png",
  "/images/nagpur-hero-1.svg",
  "/images/nagpur-hero-2.svg",
  "/images/nagpur-hero-3.svg",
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
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => (key.startsWith("jlg-") || key.startsWith("ngp-")) && key !== SHELL_CACHE && key !== ASSET_CACHE)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

const isApi = (path) => API_PREFIXES.some((prefix) => path === prefix || path.startsWith(prefix));

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (isApi(url.pathname)) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          caches.open(SHELL_CACHE).then((cache) => cache.put("/", response.clone()));
          return response;
        })
        .catch(() => caches.match("/")
          .then((cached) => cached || caches.match(request))
          .then((cached) => cached || new Response("Offline", { status: 503, headers: { "Content-Type": "text/plain" } }))
        )
    );
    return;
  }

  event.respondWith(caches.match(request).then((cached) => {
    const refresh = fetch(request)
      .then((response) => {
        if (response && response.status === 200 && response.type === "basic") {
          caches.open(ASSET_CACHE).then((cache) => cache.put(request, response.clone()));
        }
        return response;
      })
      .catch(() => cached);
    return cached || refresh;
  }));
});
