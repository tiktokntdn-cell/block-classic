const CACHE_NAME = "block-classic-pwa-v16";
const ASSETS = [
  "./",
  "./index.html",
  "./privacy.html",
  "./styles.css",
  "./manifest.json",
  "./icon-512.png",
  "./js/state.js",
  "./js/i18n.js",
  "./js/audio.js",
  "./js/voice.js",
  "./js/weather.js",
  "./js/fireworks.js",
  "./js/rateFeedback.js",
  "./js/modeClassic.js",
  "./js/modeNormal.js",
  "./js/modeHard3D.js",
  "./js/app.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const url = event.request.url;
  // Always fetch live Open-Meteo & Geolocation APIs fresh from network
  if (url.includes("open-meteo.com") || url.includes("geojs.io") || url.includes("ipwho.is") || url.includes("bigdatacloud.net")) {
    return;
  }
  event.respondWith(
    fetch(event.request)
      .then((netRes) => {
        if (netRes && netRes.status === 200 && event.request.method === "GET") {
          const copy = netRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return netRes;
      })
      .catch(() => caches.match(event.request).then((c) => c || caches.match("./index.html")))
  );
});
