/* Gold service worker. Scope: /gold/
   Bump VERSION whenever the shell list changes. Old caches are deleted on activate.
   HTML: network-first (so updates show up right away), cached copy only when offline.
   CSS/JS/images: stale-while-revalidate, keyed by full URL, so ?v= cache-busting still works. */
var VERSION = "gold-v3";
var SHELL = VERSION + "-shell";
var RUNTIME = VERSION + "-runtime";
var SHELL_URLS = [
  "./",
  "css/styles.css?v=8",
  "css/fonts.css?v=1",
  "fonts/dmsans-normal-latin.woff2",
  "fonts/dmsans-italic-latin.woff2",
  "fonts/fraunces-normal-latin.woff2",
  "fonts/fraunces-italic-latin.woff2",
  "js/gold-config.js?v=8",
  "manifest.webmanifest",
  "assets/pyrenees-logo.png",
  "assets/gold-card.jpg",
  "assets/gold-card-hub.jpg",
  "assets/sophie.png",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "privacy/",
  /* In-app games (kids' side), cached so they work offline */
  "games/homestead-defender.html",
  "games/barn-cat.html",
  "games/evade-elon.html",
  "games/critter-match.html",
  "games/css/play.css?v=g1",
  "games/js/gold-play.js?v=1",
  "games/js/homestead-defender.js?v=1",
  "games/js/barn-cat.js?v=calm1",
  "games/js/calm-audio.js?v=calm1",
  "games/js/evade-elon.js",
  "games/js/critter-match.js",
  "games/assets/betty.png",
  "games/assets/gus.png",
  "games/assets/sophie.png",
  "games/assets/pyrenees-logo.png"
];
var SCOPE = self.registration.scope; /* https://.../gold/ */

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(SHELL).then(function (c) { return c.addAll(SHELL_URLS); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k.indexOf("gold-") === 0 && k.indexOf(VERSION + "-") !== 0; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var inScope = req.url.indexOf(SCOPE) === 0;
  if (!inScope) return; /* leave other sites and other project pages alone (fonts are self-hosted in /gold/fonts/) */

  if (req.mode === "navigate" || (req.headers.get("accept") || "").indexOf("text/html") !== -1) {
    e.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) { var copy = res.clone(); caches.open(RUNTIME).then(function (c) { c.put(req, copy); }); }
        return res;
      }).catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (hit) {
          return hit || caches.match(new URL("./", SCOPE).href);
        });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && (res.ok || res.type === "opaque")) { var copy = res.clone(); caches.open(RUNTIME).then(function (c) { c.put(req, copy); }); }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
