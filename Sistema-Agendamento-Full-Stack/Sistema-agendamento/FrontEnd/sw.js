const CACHE_NAME = "agendaflow-static-v4";
const ASSETS = [
    "./",
    "./index.html",
    "./404.html",
    "./styles/app.css",
    "./scripts/db.js",
    "./scripts/app.js",
    "./scripts/pwa.js",
    "./manifest.webmanifest",
    "./favicon.svg"
];

self.addEventListener("install", (event) => {
    event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
    self.skipWaiting();
});

self.addEventListener("activate", (event) => {
    event.waitUntil(caches.keys().then((keys) => Promise.all(keys
        .filter((key) => key !== CACHE_NAME)
        .map((key) => caches.delete(key)))));
    self.clients.claim();
});

self.addEventListener("fetch", (event) => {
    if (event.request.method !== "GET") return;
    if (new URL(event.request.url).origin !== self.location.origin) return;

    event.respondWith(fetch(event.request)
        .then((response) => {
            const respostaParaCache = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, respostaParaCache));
            return response;
        })
        .catch(() => caches.match(event.request).then((cached) => cached || caches.match("./404.html"))));
});
