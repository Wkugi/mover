/* Macht die App offline nutzbar. VERSION setzt web_erstellen.py. */
"use strict";
const VERSION = "7c4159baa9";
const VORSATZ = "mover-";       // andere Apps desselben Kontos nicht anfassen
const CACHE = VORSATZ + VERSION;
const DATEIEN = ["./", "index.html", "stil.css", "spiel.js", "loeser.js", "strategien.js", "foto.js", "app.js",
  "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "Loesungsstrategien.pdf"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(DATEIEN.map((d) => new Request(d, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((namen) => Promise.all(namen
      .filter((n) => n.startsWith(VORSATZ) && n !== CACHE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE)
    .then((c) => c.match(e.request, { ignoreSearch: true }))
    .then((treffer) => treffer || fetch(e.request)));
});
