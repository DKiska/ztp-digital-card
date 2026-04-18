/* ZŤP/S digitálna karta — service worker (funguje len na HTTPS alebo localhost). */
var CACHE = "ztp-card-v2";
var PRECACHE = [
  "./index.html",
  "./holder-photo.png",
  "./dadu-shin-back.png",
  "./ztp-disability-card.webmanifest",
  "./ztp-pwa-icon-192.png",
  "./ztp-pwa-icon-512.png",
  "./ztp-pwa-apple-touch-icon.png",
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return Promise.all(
        PRECACHE.map(function (url) {
          return cache.add(url).catch(function () {
            return null;
          });
        })
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (key) {
          if (key !== CACHE) return caches.delete(key);
          return null;
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then(function (res) {
        var copy = res.clone();
        if (res.status === 200) {
          caches.open(CACHE).then(function (cache) {
            cache.put(event.request, copy);
          });
        }
        return res;
      })
      .catch(function () {
        return caches.match(event.request).then(function (hit) {
          return hit || caches.match("./index.html");
        });
      })
  );
});
