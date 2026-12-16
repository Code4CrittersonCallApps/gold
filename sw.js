/* Gold service worker. Scope: /gold/
   Updates: skipWaiting() on install + clients.claim() on activate, so a new version takes over right away.
   Pages reload once when the new version takes control (see the registration script in index.html and the game pages).
   Bump VERSION whenever the shell list changes. Old caches are deleted on activate.
   HTML: network-first (so updates show up right away), cached copy only when offline.
   CSS/JS/images: stale-while-revalidate, keyed by full URL, so ?v= cache-busting still works. */
var VERSION = "gold-v26-games";
var SHELL = VERSION + "-shell";
var RUNTIME = VERSION + "-runtime";
var SHELL_URLS = [
  "./",
  "css/styles.css?v=25",
  "css/fonts.css?v=1",
  "fonts/dmsans-normal-latin.woff2",
  "fonts/dmsans-italic-latin.woff2",
  "fonts/fraunces-normal-latin.woff2",
  "fonts/fraunces-italic-latin.woff2",
  "js/gold-config.js?v=26",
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
  "games/charity-stripe.html",
  "games/pigskin-toss.html",
  "games/wiffle-derby.html",
  "games/penalty-kicks.html",
  "games/swamp-golf.html",
  "games/feed-wilbur.html",
  "games/hunter-shogun.html",
  "games/css/play.css?v=g25",
  "games/js/gold-play.js?v=25",
  "games/js/friends-config.js?v=26",
  "games/js/players.js?v=26",
  "games/js/homestead-defender.js?v=4",
  "games/js/barn-calm.js?v=3",
  "games/js/calm-audio.js?v=calm1",
  "games/js/evade-focus.js?v=6",
  "games/js/toss-engine.js?v=6",
  "games/js/swamp-scene.js?v=1",
  "games/js/penalty-kicks.js?v=2",
  "games/js/swamp-golf.js?v=1",
  "games/js/charity-stripe.js?v=6",
  "games/js/name-animal.js?v=4",
  "games/js/pigskin-toss.js?v=3",
  "games/js/feed-wilbur.js?v=2",
  "games/js/hunter-shogun.js?v=24",
  "games/js/wiffle-derby.js?v=7",
  "games/js/critter-match.js?v=4",
  "games/assets/hunter-shogun.png",
  "games/assets/betty.png",
  "games/assets/gus.png",
  "games/assets/sophie.png",
  "games/assets/pyrenees-logo.png",
  "assets/players/gus.jpg",
  "assets/players/betty.jpg",
  "assets/players/sophie.jpg",
  "assets/players/goat.jpg",
  "assets/players/bunny-white.jpg",
  "assets/players/rooster.jpg",
  "assets/players/goat-black.jpg",
  "games/assets/elon-muscovy.png",
  "assets/sponsors/five-and-why.png",
  "assets/sponsors/local-postal.png",
  "assets/sponsors/standard-feed-seed.jpg",
  "assets/sponsors/north-florida-feed.jpg",
  "assets/sponsors/sweet-as-cyn.jpg",
  "assets/sponsors/micahs-place.png",
  "assets/sponsors/callahan-feed.png",
  "assets/brand/critters-on-call-plate.png",
  "assets/sponsors/wild-oak-explorers.jpg",
  "assets/sponsors/callahan-pro-heating-air.png",
  "assets/sponsors/krackers-boiled-peanuts.jpg",
  "assets/sponsors/deciccos-ny-slice.png",
  "assets/sponsors/vitos-sicilian-slice.png",
  "assets/brand/sheehan-homestead-emblem.png?v=2",
  "assets/brand/stem-on-call-badge.png",
  "assets/brand/stem-on-call-nocamp.png"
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
