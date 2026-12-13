/* STEM on Call service worker. Scope: /gold/stem/
   HTML network-first (updates show right away; cached copy only offline). CSS/JS/images stale-while-revalidate keyed by full URL, so ?v= cache-busting works.
   Bump VERSION when SHELL changes. */
var VERSION = "stem-v3";
var SHELL = VERSION + "-shell", RUNTIME = VERSION + "-runtime";
var SHELL_URLS = ["./", "app.css?v=3", "app.js?v=3", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png",
  "../css/fonts.css?v=1", "../fonts/dmsans-normal-latin.woff2", "../fonts/dmsans-italic-latin.woff2", "../fonts/fraunces-normal-latin.woff2", "../fonts/fraunces-italic-latin.woff2",
  "../assets/brand/stem-on-call-badge.png", "../privacy/"];
var SCOPE = self.registration.scope;
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(SHELL).then(function (c) { return c.addAll(SHELL_URLS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf("stem-") === 0 && k.indexOf(VERSION + "-") !== 0; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var u = req.url;
  var inApp = u.indexOf(SCOPE) === 0 || u.indexOf(new URL("../", SCOPE).href) === 0;
  if (!inApp) return;
  if (req.mode === "navigate" || (req.headers.get("accept") || "").indexOf("text/html") !== -1) {
    e.respondWith(fetch(req).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(RUNTIME).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) { return hit || caches.match(SCOPE); });
    }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {
    var net = fetch(req).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(RUNTIME).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () { return hit; });
    return hit || net;
  }));
});
