/* HarvestCore ERP — Offline-First Progressive Web App Service Worker */
const CACHE_NAME = "harvestcore-erp-v1.1.1";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/tokens.css",
  "./css/animations.css",
  "./css/login.css",
  "./css/layout.css",
  "./css/components.css",
  "./js/data.js",
  "./js/store.js",
  "./js/ui.js",
  "./js/charts.js",
  "./js/auth.js",
  "./js/app.js",
  "./js/views/dashboard.js",
  "./js/views/notifications.js",
  "./js/views/production-overview.js",
  "./js/views/production-orders.js",
  "./js/views/create-order.js",
  "./js/views/production-planning.js",
  "./js/views/production-lines.js",
  "./js/views/line-details.js",
  "./js/views/monitoring.js",
  "./js/views/enterprise-suite.js",
  "./js/views/erp-modules.js",
  "./assets/icons/icon.svg",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/apple-touch-icon.png",
  "./assets/images/hero-bottling.jpg",
  "./assets/images/line-beverage.jpg",
  "./assets/images/line-dairy.jpg",
  "./assets/images/line-bakery.jpg",
  "./assets/images/line-snacks.jpg"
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
  if (event.request.method !== "GET" || event.request.url.includes("/api/")) return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
