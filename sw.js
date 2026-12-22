// Fonctionnement hors connexion : les fichiers de l'appli sont gardés en cache.
// Changer le numéro de version à chaque mise à jour des fichiers.
const CACHE = "guide-diag-v29";
const FICHIERS = ["./", "./index.html", "./config.js", "./data.js", "./dtc.js", "./details.js", "./akin.js", "./akin_puissance.js", "./pannes.js", "./oscillo.js", "./schemas.js", "./cours.js", "./app.js", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;           // Google : toujours en direct
  e.respondWith(fetch(e.request, {cache: "no-cache"}).then(r => {            // en ligne : version à jour
    const copie = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copie)); return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true})));             // hors ligne : cache
});
