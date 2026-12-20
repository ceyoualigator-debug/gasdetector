/* Offline-first Field PWA Service Worker for Xiamen Xinshiyuan Technology Co., Ltd. */
const CACHE_NAME = "xsy-field-v20261221g";
const CORE_SHELL = [
  "./",
  "./index.html",
  "./products.html",
  "./product.html",
  "./solutions.html",
  "./solution.html",
  "./cases.html",
  "./case.html",
  "./news.html",
  "./article.html",
  "./about.html",
  "./contact.html",
  "./tools.html",
  "./catalog.html",
  "./sitemap.html",
  "./404.html",
  "./styles.css?v=20261221f",
  "./data.js",
  "./site-db.js",
  "./i18n.js?v=20261221f",
  "./app.js?v=20261221f",
  "./tools.js?v=20261221f",
  "./catalog.css?v=20261221g",
  "./catalog.js?v=20261221g",
  "./site.webmanifest",
  "./assets/img/logo.png",
  "./assets/img/logo.webp",
  "./assets/img/apple-touch-icon.png",
  "./assets/img/icon-192.png",
  "./assets/img/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_SHELL).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Cache-first for images, stale-while-revalidate for HTML/CSS/JS
  const isImg = /\.(png|jpe?g|webp|svg|ico)$/i.test(url.pathname);
  if (isImg) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res.ok) caches.open(CACHE_NAME).then((c) => c.put(req, res.clone()));
          return res;
        });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: req.mode === "navigate" }).then((cached) => {
      const net = fetch(req).then((res) => {
        if (res.ok) caches.open(CACHE_NAME).then((c) => c.put(req, res.clone()));
        return res;
      }).catch(() => cached || (req.mode === "navigate" ? caches.match("./404.html") : undefined));
      return cached || net;
    })
  );
});
