/* Menyimpan halaman permainan di perangkat, supaya tetap terbuka saat tidak ada internet.
   Naikkan VERSI kalau isi berkas di bawah berubah. */
const VERSI = "setip-1";
const BERKAS = ["/bermain.html", "/permainan.js", "/permainan.css", "/huruf.woff2"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSI).then((c) => c.addAll(BERKAS.map((b) => new Request(b, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith("setip-") && n !== VERSI).map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).then((r) => (r.status >= 500 ? caches.match("/bermain.html").then((c) => c || r) : r)).catch(() => caches.match("/bermain.html").then((c) => c || Response.error())));
  } else if (BERKAS.includes(u.pathname)) {
    e.respondWith(fetch(e.request).catch(() => caches.match(u.pathname).then((c) => c || Response.error())));
  }
});
