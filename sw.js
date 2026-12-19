/* Desa el joc a l'iPad perquè funcioni sense connexió. publica.sh canvia la versió a cada publicació. */
var VERSIO = 'aurores-20261219195533';
var FITXERS = ['./', 'index.html', 'estil.css', 'lletra.css', 'contingut.js', 'progres.js', 'dibuixos.js', 'motor.js', 'manifest.json', 'icona-180.png', 'icona-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(VERSIO).then(function (c) { return c.addAll(FITXERS); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== VERSIO; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
// Primer la xarxa (per tenir sempre l'última versió); sense connexió, la còpia desada
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(function (r) { var c = r.clone(); if (r.ok) caches.open(VERSIO).then(function (k) { k.put(e.request, c); }); return r; })
    .catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match('index.html'); }); }));
});
