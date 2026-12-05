const CACHE_NAME = "block-classic-pwa-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./privacy.html",
  "./styles.css",
  "./manifest.json",
  "./icon-512.png",
  "./js/state.js",
  "./js/audio.js",
  "./js/voice.js",
  "./js/weather.js",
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
  // Always fetch live Open-Meteo weather from network (fallback handled inside weather.js)
  if (url.includes("open-meteo.com")) {
    return;
  }
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request).catch(() => caches.match("./index.html"));
    })
  );
});
