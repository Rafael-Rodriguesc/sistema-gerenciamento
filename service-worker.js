const CACHE_NAME = "agendaflow-pessoal-v3";
const ASSETS = [
    "./",
    "./index.html",
    "./404.html",
    "./favicon.svg",
    "./manifest.webmanifest",
    "./assets/css/base.css",
    "./assets/css/layout.css",
    "./assets/css/components.css",
    "./assets/css/pages.css",
    "./assets/js/core/utils.js",
    "./assets/js/core/db.js",
    "./assets/js/core/storage.js",
    "./assets/js/core/ui.js",
    "./assets/js/modules/dashboard.js",
    "./assets/js/modules/metas.js",
    "./assets/js/modules/calendario.js",
    "./assets/js/modules/perfil.js",
    "./assets/js/modules/tarefas.js",
    "./assets/js/modules/rotinas.js",
    "./assets/js/modules/compromissos.js",
    "./assets/js/modules/notas.js",
    "./assets/js/app.js"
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
    if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;

    event.respondWith(fetch(event.request)
        .then((response) => {
            const copia = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copia));
            return response;
        })
        .catch(() => caches.match(event.request).then((cached) => cached || caches.match("./404.html"))));
});
