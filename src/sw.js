const VERSION = "ht-__VERSION__",
  LIST = __LIST__;
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(VERSION)
      .then((c) => c.addAll(LIST.filter(p=>p!=="/qr.js" && (!p.startsWith("/img/") || p==="/img/icon-192.png"))))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith("ht-") && key !== VERSION) await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (
    e.request.method !== "GET" ||
    u.origin !== self.location.origin ||
    !LIST.includes(u.pathname) ||
    e.request.referrer.includes("/quan-tri")
  )
    return;
  e.respondWith(
    (async () => {
      // Cache is an optimization, never a prerequisite for a live request.
      const cache = await caches.open(VERSION).catch(() => null),
        p = u.pathname;
      const cached = async () => cache
        ? cache.match(p).catch(() => undefined)
        : undefined;
      if (p.startsWith("/img/") || p.endsWith(".woff2")) {
        const v = await cached();
        if (v) return v;
      }
      try {
        const res = await fetch(e.request);
        if (cache && res.ok && res.type === "basic" && !u.search)
          e.waitUntil(cache.put(p, res.clone()).catch(() => {}));
        return res;
      } catch {
        return (await cached()) || Response.error();
      }
    })(),
  );
});
