const CACHE_NAME = "minecraftz-offline-v1";
const APP_SHELL = ["./", "./index.html", "./minecraft.png"];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(key => key.startsWith("minecraftz-offline-") && key !== CACHE_NAME)
        .map(key => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const appURL = new URL("./", self.location.href);
  const isAppPage = request.mode === "navigate" &&
    url.pathname.startsWith(appURL.pathname);

  if (isAppPage) {
    event.respondWith(
      fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put("./index.html", copy));
        }
        return response;
      }).catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match("./index.html")) ||
          (await cache.match("./")) ||
          Response.error();
      })
    );
    return;
  }

  if (url.href === new URL("./minecraft.png", self.location.href).href) {
    event.respondWith(
      caches.match(request).then(cached => cached || fetch(request))
    );
  }
});
