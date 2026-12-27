const CACHE_NAME = "hk-today-route-pwa-v91";
const SHELL = [
  "./",
  "./index.html",
  "./guide.html",
  "./styles.css?v=91",
  "./route-engine.js?v=91",
  "./app.js?v=91",
  "./manifest.webmanifest?v=91",
  "./icons/icon-192.png?v=55",
  "./icons/icon-512.png?v=55",
  "./icons/icon-maskable-192.png?v=55",
  "./icons/icon-maskable-512.png?v=55",
  "./icons/apple-touch-icon.png?v=55",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.endsWith("live-feed.json") || url.pathname.endsWith("hk-catalog.json")) {
    e.respondWith(fetch(e.request));
    return;
  }
  const isDynamicShareOrImport =
    url.searchParams.has("shared_text") ||
    url.searchParams.has("shared_url") ||
    url.searchParams.has("shared_title") ||
    url.searchParams.has("import");
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res && res.status === 200 && !isDynamicShareOrImport) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(e.request).then((hit) => {
          if (hit) return hit;
          if (e.request.mode === "navigate" || isDynamicShareOrImport) {
            return caches.match("./index.html");
          }
          return undefined;
        })
      )
  );
});
