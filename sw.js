// Offline-first service worker. Bump VERSION on every release; old caches are purged.
const VERSION = "fo-delay-v1";
const SHELL = ["./", "index.html", "style.css", "app.js", "audio.js", "viz.js", "content.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];

self.addEventListener("install", (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())));

// Stale-while-revalidate for same-origin GETs; navigations fall back to the cached shell offline.
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async (cache) => {
    const hit = await cache.match(r, { ignoreSearch: true });
    const net = fetch(r).then((res) => { if (res.ok) cache.put(r, res.clone()); return res; }).catch(() => null);
    return hit || (await net) || (r.mode === "navigate" ? cache.match("index.html") : Response.error());
  }));
});
