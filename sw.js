
const CACHE_NAME = "where-to-watch-v1.0.1";

const APP_FILES = [
    "./",
    "./index.html",
    "./style.css",
    "./app.js",
    "./manifest.json",
    "./icons/icon-192.png",
    "./icons/icon-512.png",
    "./icons/apple-touch-icon.png"
];


/* تثبيت التطبيق وتخزين الملفات */

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(APP_FILES))
            .then(() => self.skipWaiting())
    );
});

/* حذف الإصدارات القديمة */

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys
                    .filter(key =>
                        key.startsWith("where-to-watch-") &&
                        key !== CACHE_NAME
                    )
                    .map(key => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

/* تشغيل الملفات من الشبكة أو التخزين المؤقت */

self.addEventListener("fetch", event => {

    const request = event.request;
    const url = new URL(request.url);

    if (request.method !== "GET") return;

    // عدم تخزين طلبات API أو المصادر الخارجية

    if (url.origin !== self.location.origin) return;

    if (
        request.mode !== "navigate" &&
        !APP_FILES.some(file =>
            new URL(file, self.registration.scope).href === url.href
        )
    ) return;

    event.respondWith(
        fetch(request)
            .then(response => {

                if (response.ok) {
                    const copy = response.clone();

                    event.waitUntil(
                        caches.open(CACHE_NAME)
                            .then(cache => cache.put(request, copy))
                    );
                }

                return response;
            })
            .catch(async () => {

                const cached = await caches.match(request);

                if (cached) return cached;

                if (request.mode === "navigate") {
                    const page = await caches.match("./index.html");
                    if (page) return page;
                }

                return new Response("Offline", {
                    status: 503
                });
            })
    );
});
