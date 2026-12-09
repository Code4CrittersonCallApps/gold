/* The Giving Jar. A visual jar that fills as kids score. Counted on this device only.
   No money, no chance, nothing sent anywhere, and no promised donation or visit.
   Fill level = baskets-worth of progress; the goal is internal only (no numbers shown to kids). */
(function (global) {
  var KEY = "gold_giving_jar_v1";
  var GOAL = 1000;
  var LINE = "Every basket helps fill our Giving Jar for kids who don't get to see farm animals.";
  function read() {
    try { var o = JSON.parse(localStorage.getItem(KEY) || "{}"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; }
  }
  function total() { var o = read(); return Object.keys(o).reduce(function (s, k) { return s + (o[k] || 0); }, 0); }
  function add(game, pts) {
    pts = Math.max(0, Math.round(pts || 0)); if (!pts) return total();
    var o = read(); o[game] = (o[game] || 0) + pts;
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
    render(); return total();
  }
  function jarSVG(pct, uid) {
    /* jar outline 0..100 viewBox; fill rises from the bottom inside the glass */
    var top = 22, bottom = 92, h = (bottom - top) * pct / 100, y = bottom - h;
    return '<svg class="gj-svg" viewBox="0 0 100 100" aria-hidden="true">' +
      '<defs><clipPath id="' + uid + '-clip"><path d="M26 26 h48 v60 a8 8 0 0 1 -8 8 h-32 a8 8 0 0 1 -8 -8 z"/></clipPath>' +
      '<linearGradient id="' + uid + '-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3dc8a"/><stop offset="1" stop-color="#c9a227"/></linearGradient></defs>' +
      '<rect x="22" y="8" width="56" height="12" rx="4" fill="#1f4d2b" stroke="#c9a227" stroke-width="2"/>' +
      '<path d="M26 26 h48 v60 a8 8 0 0 1 -8 8 h-32 a8 8 0 0 1 -8 -8 z" fill="rgba(246,240,225,0.08)" stroke="#c9a227" stroke-width="2.5"/>' +
      '<g clip-path="url(#' + uid + '-clip)"><rect class="gj-liquid" x="20" y="' + y.toFixed(1) + '" width="60" height="' + (h + 4).toFixed(1) + '" fill="url(#' + uid + '-fill)"/>' +
      (pct > 0 ? '<ellipse cx="50" cy="' + y.toFixed(1) + '" rx="26" ry="3" fill="#fff3c2" opacity="0.8"/>' : "") + "</g>" +
      '<path d="M33 34 v48" stroke="rgba(255,255,255,0.35)" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="36" y="52" width="28" height="18" rx="3" fill="rgba(31,77,43,0.85)" stroke="#c9a227" stroke-width="1.2"/>' +
      '<text x="50" y="64.5" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="700" font-size="8" fill="#f6f0e1">GIVING</text>' +
      "</svg>";
  }
  var uidN = 0;
  function html(pct) {
    var uid = "gj" + (++uidN);
    return '<div class="gj"><div class="gj-visual">' + jarSVG(pct, uid) + "</div>" +
      '<div class="gj-text"><strong class="gj-title">Giving Jar</strong><p class="gj-line">' + LINE + "</p></div></div>";
  }
  function render() {
    var t = total(), pct = Math.min(100, Math.round(t / GOAL * 100));
    ["give-jar", "jar-games", "jar-giving"].forEach(function (id) {
      var el = document.getElementById(id); if (el) el.innerHTML = html(pct);
    });
  }
  global.GiveJar = { add: add, total: total, read: read, GOAL: GOAL, render: render, LINE: LINE };
  if (document.readyState !== "loading") render(); else document.addEventListener("DOMContentLoaded", render);
})(window);
