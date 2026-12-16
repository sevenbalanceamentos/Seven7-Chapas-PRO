const CACHE = "seven-chapas-pro-v2";

const FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key =>
          key.startsWith("seven-chapas-pro-") &&
          key !== CACHE
        ).map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request).catch(async () => {
      const cache = await caches.open(CACHE);

      const cached = await cache.match(
        event.request,
        { ignoreSearch: true }
      );

      if (cached) return cached;

      if (event.request.mode === "navigate") {
        const page = await cache.match("./index.html");
        if (page) return page;
      }

      return new Response("Sem conexao", {
        status: 503
      });
    })
  );
});
