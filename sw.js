// Only release files in this fixed manifest may enter the offline cache.
importScripts("./script/manifest.js");
const prefix = "chi:" + self.registration.scope + ":",
  cacheName = prefix + VERSION;
const url = (f) => new URL(f, self.registration.scope).href;
const allowed = new Set(FILES.map(url));
const essential = FILES.filter(
  (p) =>
    !p.startsWith("images/") ||
    ["images/hero.webp", "images/logo.svg"].includes(p),
);
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const c = await caches.open(cacheName);
      await c.addAll(
        essential.map(
          (f) =>
            new Request(url(f), {
              cache: self.registration.active ? "reload" : "force-cache",
            }),
        ),
      );
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith(prefix) && k !== cacheName) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  u.search = "";
  const target =
    u.href === self.registration.scope ? url("index.html") : u.href;
  if (!allowed.has(target)) return;
  e.respondWith(
    (async () => {
      const c = await caches.open(cacheName),
        hit = await c.match(target);
      if (hit) return hit;
      try {
        const r = await fetch(target, { cache: "force-cache" });
        if (r.ok && !r.redirected) {
          try {
            await c.put(target, r.clone());
          } catch {}
        }
        return r;
      } catch {
        if (e.request.destination === "image")
          return c.match(url("images/logo.svg"));
        throw Error("Offline");
      }
    })(),
  );
});
