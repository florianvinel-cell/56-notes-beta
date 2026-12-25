/* Boopies service worker: network first, cache as a fallback when offline. */
'use strict';
var CACHE = 'boopies-v1';
var SCOPE = new URL('./', self.location.href);

self.addEventListener('install', function (event) {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.filter(function (n) {
        return n.indexOf('boopies-') === 0 && n !== CACHE;
      }).map(function (n) { return caches.delete(n); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;
  var url = new URL(request.url);
  if (url.origin !== self.location.origin || url.href.indexOf(SCOPE.href) !== 0) return;
  event.respondWith(networkFirst(request));
});

function networkFirst(request) {
  var isNav = request.mode === 'navigate';
  var network = isNav ? fetch(request.url) : fetch(request, { cache: 'no-cache' });
  return network.then(function (response) {
    if (response && response.ok) {
      var copy = response.clone();
      caches.open(CACHE).then(function (cache) { return cache.put(request.url, copy); }).catch(function () {});
    }
    return response;
  }, function () {
    return caches.open(CACHE).then(function (cache) {
      return cache.match(request, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        if (isNav) return cache.match(new URL('./', SCOPE).href, { ignoreSearch: true }).then(function (root) {
          return root || Response.error();
        });
        return Response.error();
      });
    });
  });
}
