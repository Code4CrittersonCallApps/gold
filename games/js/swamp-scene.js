/* The Swampstead + The Critterglades: shared backdrop for the Gold sports games (Dec 9, 2026).
   Behind the court: the Critterglades (cypress, Spanish moss, cattails, marsh water, a wooden
   DO NOT ENTER sign and a pair of friendly gator eyes). In front: the Swampstead court in brand
   colors (#1f4d2b green, #c9a227 gold, #f6f0e1 cream) with a painted center-court wordmark.
   The static layer is drawn once into an offscreen canvas (at devicePixelRatio) and reused every
   frame, so it costs one drawImage per frame on phones. Only the gator eyes and a water glint animate. */
(function (global) {
  var GREEN = "#1f4d2b", GOLD = "#c9a227", CREAM = "#f6f0e1";
  var caches = {};
  function rr(e, x, y, w, h, r) {
    e.beginPath(); e.moveTo(x + r, y); e.arcTo(x + w, y, x + w, y + h, r); e.arcTo(x + w, y + h, x, y + h, r);
    e.arcTo(x, y + h, x, y, r); e.arcTo(x, y, x + w, y, r); e.closePath();
  }
  function cypress(e, x, base, h, w, col) {
    e.fillStyle = col;
    /* flared buttress trunk */
    e.beginPath(); e.moveTo(x - w * 0.55, base); e.quadraticCurveTo(x - w * 0.12, base - h * 0.25, x - w * 0.08, base - h * 0.62);
    e.lineTo(x + w * 0.08, base - h * 0.62); e.quadraticCurveTo(x + w * 0.12, base - h * 0.25, x + w * 0.55, base); e.closePath(); e.fill();
    /* flat-topped canopy tufts */
    [[0, 0.66, 0.9], [-0.35, 0.74, 0.6], [0.4, 0.78, 0.55], [0.05, 0.88, 0.7], [-0.2, 0.96, 0.45]].forEach(function (k) {
      e.beginPath(); e.ellipse(x + k[0] * w * 1.4, base - h * k[1], w * k[2], h * 0.07, 0, 0, Math.PI * 2); e.fill();
    });
  }
  function moss(e, x, y, len) {
    e.strokeStyle = "rgba(196,206,176,0.55)"; e.lineWidth = 1.2;
    for (var i = 0; i < 5; i++) { e.beginPath(); e.moveTo(x + i * 2.5, y); e.quadraticCurveTo(x + i * 2.5 + 3, y + len * 0.5, x + i * 2.5 - 1, y + len * (0.7 + (i % 3) * 0.12)); e.stroke(); }
  }
  function cattail(e, x, base, h, lean) {
    e.strokeStyle = "#5f7a3a"; e.lineWidth = 1.6;
    e.beginPath(); e.moveTo(x, base); e.quadraticCurveTo(x + lean * 0.5, base - h * 0.6, x + lean, base - h); e.stroke();
    e.fillStyle = "#6b4426"; e.beginPath(); e.ellipse(x + lean * 0.92, base - h * 0.86, 2.4, 7, lean * 0.02, 0, Math.PI * 2); e.fill();
    e.strokeStyle = "#7d9a48"; e.lineWidth = 1.4;
    e.beginPath(); e.moveTo(x, base); e.quadraticCurveTo(x - 6, base - h * 0.4, x - 10 - lean * 0.2, base - h * 0.55); e.stroke();
  }
  function sign(e, x, y) {
    /* wooden sign on two posts: THE CRITTERGLADES / DO NOT ENTER, with a little gator doodle */
    e.fillStyle = "#6a4a2c"; e.fillRect(x + 8, y + 30, 5, 34); e.fillRect(x + 69, y + 30, 5, 34);
    e.save(); e.translate(x + 41, y + 18); e.rotate(-0.04);
    var g = e.createLinearGradient(0, -18, 0, 18); g.addColorStop(0, "#c89a62"); g.addColorStop(1, "#a97a45");
    e.fillStyle = g; rr(e, -41, -18, 82, 36, 4); e.fill();
    e.strokeStyle = "#6a4a2c"; e.lineWidth = 1.5; rr(e, -41, -18, 82, 36, 4); e.stroke();
    e.strokeStyle = "rgba(106,74,44,0.35)"; e.lineWidth = 0.8;
    e.beginPath(); e.moveTo(-38, 0); e.lineTo(38, 0); e.stroke();
    e.fillStyle = "#4a3320"; e.textAlign = "center"; e.textBaseline = "middle";
    e.font = "700 6.4px 'DM Sans', sans-serif"; e.fillText("THE CRITTERGLADES", 0, -9);
    e.fillStyle = "#9b2b20"; e.font = "800 10px 'DM Sans', sans-serif"; e.fillText("DO NOT ENTER", 0, 8);
    e.fillStyle = "#4a3320"; [[-33, -12], [33, -12], [-33, 12], [33, 12]].forEach(function (n) { e.beginPath(); e.arc(n[0], n[1], 1.2, 0, 6.3); e.fill(); }); /* nail heads */
    e.restore();
  }
  function build(W, H, horizon, opts) {
    var dpr = Math.min(3, Math.max(1, global.devicePixelRatio || 1));
    var cv = document.createElement("canvas"); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var e = cv.getContext("2d"); e.scale(dpr, dpr);
    /* sky: soft swamp dusk */
    var sky = e.createLinearGradient(0, 0, 0, horizon); sky.addColorStop(0, "#cfe1d4"); sky.addColorStop(0.7, "#e8e3c8"); sky.addColorStop(1, "#d9d6b4");
    e.fillStyle = sky; e.fillRect(0, 0, W, horizon);
    /* far tree line (haze) */
    e.fillStyle = "#9fb8a3";
    for (var i = 0; i < 9; i++) { e.beginPath(); e.ellipse(i * 42 + 10, horizon - 40, 30, 14, 0, 0, Math.PI * 2); e.fill(); }
    e.fillRect(0, horizon - 40, W, 12);
    /* cypress trees */
    cypress(e, 30, horizon - 18, 150, 24, "#3d5e48");
    cypress(e, 112, horizon - 22, 120, 20, "#4b6d56");
    cypress(e, 236, horizon - 22, 130, 22, "#4b6d56");
    cypress(e, 316, horizon - 16, 160, 26, "#3d5e48");
    moss(e, 18, horizon - 118, 26); moss(e, 40, horizon - 112, 20); moss(e, 300, horizon - 126, 28); moss(e, 326, horizon - 120, 22); moss(e, 226, horizon - 100, 18);
    /* marsh water band */
    var wtr = e.createLinearGradient(0, horizon - 26, 0, horizon); wtr.addColorStop(0, "#7c9c8c"); wtr.addColorStop(1, "#5d7f70");
    e.fillStyle = wtr; e.fillRect(0, horizon - 26, W, 26);
    e.strokeStyle = "rgba(255,255,255,0.22)"; e.lineWidth = 1;
    [[20, 8], [86, 14], [150, 6], [214, 16], [280, 10]].forEach(function (r) { e.beginPath(); e.moveTo(r[0], horizon - r[1]); e.lineTo(r[0] + 22, horizon - r[1]); e.stroke(); });
    /* lily pads */
    e.fillStyle = "#6f9a52";
    [[60, horizon - 10, 7], [74, horizon - 6, 5], [196, horizon - 12, 6], [264, horizon - 6, 6]].forEach(function (p) {
      e.beginPath(); e.moveTo(p[0], p[1]); e.arc(p[0], p[1], p[2], 0.35, Math.PI * 2 - 0.1); e.closePath(); e.fill();
    });
    /* cattail clumps at the water's edge */
    [[8, 1], [16, -4], [24, 5], [140, -3], [150, 4], [208, -2], [330, -5], [322, 3]].forEach(function (c, i) { cattail(e, c[0], horizon, 30 + (i % 3) * 6, c[1]); });
    /* DO NOT ENTER sign at the edge of the glades */
    if (opts.sign !== false) sign(e, opts.signX || 248, horizon - 66);
    /* low split-rail fence: the line between the glades and the court */
    e.fillStyle = "#7a5a3a";
    for (var f = 6; f < W; f += 48) e.fillRect(f, horizon - 14, 4, 18);
    e.fillStyle = "#93704a"; e.fillRect(0, horizon - 10, W, 3); e.fillRect(0, horizon - 3, W, 3);
    /* the Swampstead court */
    var court = e.createLinearGradient(0, horizon, 0, H); court.addColorStop(0, "#2a5f38"); court.addColorStop(1, GREEN);
    e.fillStyle = court; e.fillRect(0, horizon, W, H - horizon);
    /* subtle plank/turf stripes */
    e.fillStyle = "rgba(255,255,255,0.035)";
    for (var s = horizon; s < H; s += 18) e.fillRect(0, s, W, 9);
    if (opts.court === "hoops") hoops(e, W, H, horizon); else if (opts.court === "pitch") pitch(e, W, H, horizon);
    return cv;
  }
  function wordmark(e, W, y, size) {
    e.save(); e.translate(W / 2, y); e.scale(1, 0.62); /* painted flat on the floor */
    e.textAlign = "center"; e.textBaseline = "middle";
    e.font = "700 " + size + "px Fraunces, Georgia, serif";
    e.lineWidth = 3; e.strokeStyle = "rgba(201,162,39,0.85)"; e.strokeText("THE SWAMPSTEAD", 0, 0);
    e.fillStyle = "rgba(246,240,225,0.82)"; e.fillText("THE SWAMPSTEAD", 0, 0);
    e.restore();
  }
  function hoops(e, W, H, horizon) {
    /* perspective key, lines and center-court wordmark */
    e.strokeStyle = "rgba(246,240,225,0.75)"; e.lineWidth = 2;
    e.beginPath(); e.moveTo(16, H - 6); e.lineTo(70, horizon + 6); e.lineTo(W - 70, horizon + 6); e.lineTo(W - 16, H - 6); e.stroke();
    e.fillStyle = "rgba(201,162,39,0.22)";
    e.beginPath(); e.moveTo(W / 2 - 44, horizon + 6); e.lineTo(W / 2 + 44, horizon + 6); e.lineTo(W / 2 + 72, H - 80); e.lineTo(W / 2 - 72, H - 80); e.closePath(); e.fill();
    e.strokeStyle = "rgba(201,162,39,0.9)"; e.stroke();
    e.strokeStyle = "rgba(246,240,225,0.6)"; e.beginPath(); e.ellipse(W / 2, H - 80, 72, 16, 0, Math.PI, 0); e.stroke();
    wordmark(e, W, horizon + 40, 26);
  }
  function pitch(e, W, H, horizon) {
    e.strokeStyle = "rgba(246,240,225,0.7)"; e.lineWidth = 2;
    e.beginPath(); e.moveTo(40, H - 4); e.lineTo(70, horizon + 4); e.lineTo(W - 70, horizon + 4); e.lineTo(W - 40, H - 4); e.stroke();
    e.beginPath(); e.moveTo(98, horizon + 4); e.lineTo(86, horizon + 44); e.lineTo(W - 86, horizon + 44); e.lineTo(W - 98, horizon + 4); e.stroke();
    e.fillStyle = "rgba(246,240,225,0.85)"; e.beginPath(); e.ellipse(W / 2, H - 52, 3.5, 2, 0, 0, Math.PI * 2); e.fill();
    wordmark(e, W, horizon + 40, 22);
  }
  function draw(e, W, H, t, opts) {
    opts = opts || {};
    var horizon = opts.horizon || 210;
    var key = W + "x" + H + "@" + horizon + (opts.court || "") + (global.devicePixelRatio || 1);
    if (!caches[key] && document.fonts && document.fonts.status !== "loaded") { /* draw once fonts are in */ }
    var cv = caches[key] || (caches[key] = build(W, H, horizon, opts));
    e.drawImage(cv, 0, 0, W, H);
    /* gator eyes peeking out of the water; they blink and drift a little */
    var gx = (opts.gatorX || 92) + Math.sin(t * 0.3) * 6, gy = horizon - 14;
    var blink = (t % 5) > 4.82;
    e.fillStyle = "#4f6b3e"; e.beginPath(); e.ellipse(gx, gy + 2, 13, 4, 0, Math.PI, 0); e.fill();
    e.beginPath(); e.arc(gx - 6, gy - 1, 3.6, 0, Math.PI * 2); e.arc(gx + 6, gy - 1, 3.6, 0, Math.PI * 2); e.fill();
    if (!blink) {
      e.fillStyle = "#f2e27a"; e.beginPath(); e.arc(gx - 6, gy - 1.4, 2.2, 0, Math.PI * 2); e.arc(gx + 6, gy - 1.4, 2.2, 0, Math.PI * 2); e.fill();
      e.fillStyle = "#1a1a12"; e.fillRect(gx - 6.5, gy - 3.2, 1, 3.6); e.fillRect(gx + 5.5, gy - 3.2, 1, 3.6);
    } else { e.strokeStyle = "#2f4226"; e.lineWidth = 1; e.beginPath(); e.moveTo(gx - 8, gy - 1); e.lineTo(gx - 4, gy - 1); e.moveTo(gx + 4, gy - 1); e.lineTo(gx + 8, gy - 1); e.stroke(); }
    e.strokeStyle = "rgba(255,255,255,0.3)"; e.lineWidth = 1; e.beginPath(); e.ellipse(gx, gy + 3, 18 + Math.sin(t * 2) * 2, 2.4, 0, 0, Math.PI * 2); e.stroke();
  }
  /* rebuild after web fonts load so the painted wordmark uses Fraunces */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { caches = {}; });
  global.addEventListener("resize", function () { caches = {}; });
  global.SwampScene = { draw: draw, GREEN: GREEN, GOLD: GOLD, CREAM: CREAM };
})(window);
