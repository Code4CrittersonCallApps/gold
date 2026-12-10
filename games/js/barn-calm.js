/* Barncat Calm (v13): calm whack-a-mole with Socks the tuxedo barn cat.
   Restored from the Critters Play "Barn Cat Defender" snake-in-the-hay gameplay
   (critters-play js/barn-cat.js, first in commit d817a50, Sep 20, 2026), tuned to be calm:
   9 holes in the hay, sleepy snakes rise slowly, one or two at a time, and stay up a generous while.
   Tap a snake: Socks hops over and gives it a soft paw-bop (pillow-bonk sound) and it ducks back down with a little poof.
   A missed snake just slides back down. No timer, no lives, no fail state. Soft counter only. Relaxing ambient music. */
(function () {
  var W = 340, H = 440;
  var canvas = document.getElementById("canvas"), ctx = window.CrittersPlay && CrittersPlay.hiDPI ? CrittersPlay.hiDPI(canvas, W, H) : canvas.getContext("2d");
  var overlay = document.getElementById("overlay"), startBtn = document.getElementById("start-btn");
  var musicBtn = document.getElementById("music-btn"), counterEl = document.getElementById("counter");
  var PREF = "gold-barn-music-v1";
  var running = false, last = 0, t = 0;
  var holes = [], snakes = [], poofs = [], words = [];
  var shooed = 0, spawnIn = 0.3;
  var socks = { x: W / 2, y: 150, tx: W / 2, ty: 150, home: 150, swat: 0, face: 1, purr: 0, hop: 0 };
  for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) holes.push({ x: 62 + c * 108, y: 190 + r * 92, snake: null });

  function counter() { if (counterEl) counterEl.textContent = "Snakes shooed: " + shooed; }

  /* ---------- sound: soft boop + purr (Web Audio, generated) ---------- */
  var actx = null;
  function audio() {
    if (!actx) { var AC = window.AudioContext || window.webkitAudioContext; if (AC) actx = new AC(); }
    if (actx && actx.state === "suspended" && actx.resume) actx.resume();
    return actx;
  }
  function boop() {
    var a = audio(); if (!a) return;
    var t0 = a.currentTime, o = a.createOscillator(), g = a.createGain(), lp = a.createBiquadFilter();
    o.type = "sine"; o.frequency.setValueAtTime(420, t0); o.frequency.exponentialRampToValueAtTime(180, t0 + 0.16);
    lp.type = "lowpass"; lp.frequency.value = 900;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.22, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
    o.connect(lp); lp.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + 0.32);
  }
  function purr() {
    var a = audio(); if (!a) return;
    var t0 = a.currentTime, dur = 1.6;
    var len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.6;
    var src = a.createBufferSource(); src.buffer = buf;
    var lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 220;
    var g = a.createGain(); g.gain.value = 0;
    var lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 24; lg.gain.value = 0.05; /* the purr flutter */
    lfo.connect(lg); lg.connect(g.gain);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.06, t0 + 0.3); g.gain.setValueAtTime(0.06, t0 + dur - 0.5); g.gain.linearRampToValueAtTime(0, t0 + dur);
    src.connect(lp); lp.connect(g); g.connect(a.destination);
    src.start(t0); lfo.start(t0); src.stop(t0 + dur); lfo.stop(t0 + dur);
  }

  /* ---------- gameplay ---------- */
  function upCount() { return holes.filter(function (h) { return h.snake && h.snake.state !== "gone"; }).length; }
  function spawn() {
    var free = holes.filter(function (h) { return !h.snake; });
    if (!free.length || upCount() >= 2) return;
    var h = free[Math.floor(Math.random() * free.length)];
    h.snake = { state: "rise", rise: 0, up: 0, stay: 4.2 + Math.random() * 1.6, bop: 0, sway: Math.random() * 6 };
    spawnIn = 1.6 + Math.random() * 1.2;
  }
  function swat(h) {
    var s = h.snake; if (!s || s.state === "bopped" || s.state === "gone") return false;
    s.state = "bopped"; s.bop = 0;
    socks.tx = h.x + (h.x > W / 2 ? -34 : 34); socks.ty = h.y + 16; socks.face = h.x > socks.tx ? 1 : -1; socks.swat = 1;
    shooed += 1; counter(); boop();
    words.push({ text: ["Boop!", "Bop!", "Shoo, sleepy snake!"][Math.floor(Math.random() * 3)], x: h.x, y: h.y - 44, t: 1.1 });
    if (shooed % 3 === 0) { socks.purr = 2.2; purr(); }
    return true;
  }
  function toCanvas(ev) { var b = canvas.getBoundingClientRect(); return { x: (ev.clientX - b.left) * W / b.width, y: (ev.clientY - b.top) * H / b.height }; }
  canvas.addEventListener("pointerdown", function (ev) {
    if (!running) return;
    var p = toCanvas(ev), best = null, bd = 1e9;
    holes.forEach(function (h) {
      if (!h.snake) return;
      var d = Math.hypot(p.x - h.x, p.y - (h.y - 14));
      if (d < 50 && d < bd) { best = h; bd = d; }
    });
    if (best) swat(best);
    else { socks.tx = Math.max(40, Math.min(W - 40, p.x)); socks.ty = Math.max(120, Math.min(H - 30, p.y + 30)); socks.face = p.x > socks.x ? 1 : -1; }
  });
  function update(dt) {
    t += dt;
    if (!running) return;
    spawnIn -= dt; if (spawnIn <= 0) spawn();
    holes.forEach(function (h) {
      var s = h.snake; if (!s) return;
      if (s.state === "rise") { s.rise = Math.min(1, s.rise + dt / 0.9); if (s.rise >= 1) s.state = "up"; }
      else if (s.state === "up") { s.up += dt; if (s.up >= s.stay) s.state = "sink"; }
      else if (s.state === "sink") { s.rise -= dt / 0.9; if (s.rise <= 0) h.snake = null; }
      else if (s.state === "bopped") {
        s.bop += dt;
        if (s.bop > 0.18) s.rise -= dt / 0.35;
        if (s.rise <= 0 && !s.poofed) { s.poofed = true; for (var i = 0; i < 7; i++) poofs.push({ x: h.x + (Math.random() - 0.5) * 26, y: h.y - 4 - Math.random() * 10, r: 5 + Math.random() * 6, t: 0.8 }); }
        if (s.bop > 0.9) h.snake = null;
      }
    });
    poofs.forEach(function (p) { p.t -= dt; p.y -= dt * 14; p.r += dt * 8; }); poofs = poofs.filter(function (p) { return p.t > 0; });
    words.forEach(function (w) { w.t -= dt; w.y -= dt * 16; }); words = words.filter(function (w) { return w.t > 0; });
    socks.x += (socks.tx - socks.x) * Math.min(1, dt * 7); socks.y += (socks.ty - socks.y) * Math.min(1, dt * 7);
    if (socks.swat > 0) socks.swat = Math.max(0, socks.swat - dt * 3.2);
    if (socks.purr > 0) socks.purr -= dt;
  }

  /* ---------- drawing ---------- */
  function dusk(e) {
    var g = e.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#3b2a4a"); g.addColorStop(0.28, "#6b4460"); g.addColorStop(0.45, "#8a5a52"); g.addColorStop(0.46, "#6e5230"); g.addColorStop(1, "#4a3a22");
    e.fillStyle = g; e.fillRect(0, 0, W, H);
    /* barn wall boards at dusk */
    e.fillStyle = "rgba(40,20,30,0.35)"; for (var x = 0; x < W; x += 34) e.fillRect(x, 0, 2, H * 0.46);
    /* moon */
    e.fillStyle = "rgba(255,238,200,0.9)"; e.beginPath(); e.arc(292, 40, 14, 0, 6.3); e.fill();
    e.fillStyle = "#4a3454"; e.beginPath(); e.arc(286, 36, 12, 0, 6.3); e.fill();
    /* hay on the floor */
    e.strokeStyle = "rgba(230,190,110,0.28)"; e.lineWidth = 1.2;
    for (var i = 0; i < 46; i++) { var hx = (i * 53) % W, hy = 210 + (i * 37) % 225; e.beginPath(); e.moveTo(hx, hy); e.lineTo(hx + 10, hy - 3 + (i % 3)); e.stroke(); }
  }
  function hole(e, x, y) {
    e.fillStyle = "#c9a45a"; e.beginPath(); e.ellipse(x, y + 6, 36, 15, 0, 0, 6.3); e.fill();
    e.fillStyle = "#2a1c12"; e.beginPath(); e.ellipse(x, y + 6, 28, 11, 0, 0, 6.3); e.fill();
  }
  function snake(e, h) {
    var s = h.snake; if (!s || s.rise <= 0) return;
    e.save();
    e.beginPath(); e.rect(h.x - 50, h.y - 80, 100, 86); e.clip(); /* hide below the hay line */
    var k = s.rise, wob = Math.sin(t * 2 + s.sway) * 2;
    e.translate(h.x + wob, h.y + 6 - k * 34);
    var sq = s.state === "bopped" ? Math.min(1, s.bop / 0.18) : 0;
    e.scale(1 + sq * 0.25, 1 - sq * 0.3);
    e.strokeStyle = "#6f9a55"; e.lineWidth = 11; e.lineCap = "round";
    e.beginPath(); e.moveTo(-12, 30); e.quadraticCurveTo(-10, 8, 0, 2); e.quadraticCurveTo(10, -4, 6, -16); e.stroke();
    e.strokeStyle = "#9cc27a"; e.lineWidth = 4; e.stroke();
    e.fillStyle = "#7fae60"; e.beginPath(); e.ellipse(6, -20, 11, 8, -0.3, 0, 6.3); e.fill();
    /* sleepy eyes */
    e.strokeStyle = "#2b2418"; e.lineWidth = 1.4;
    if (s.state === "bopped") {
      e.beginPath(); e.moveTo(2, -24); e.lineTo(6, -20); e.moveTo(6, -24); e.lineTo(2, -20); e.moveTo(9, -25); e.lineTo(13, -21); e.moveTo(13, -25); e.lineTo(9, -21); e.stroke();
    } else {
      e.beginPath(); e.arc(4, -22, 2.4, 0.2, Math.PI - 0.2); e.arc(11, -23, 2.4, 0.2, Math.PI - 0.2); e.stroke();
    }
    e.fillStyle = "rgba(230,140,140,0.45)"; e.beginPath(); e.ellipse(-1, -18, 2.6, 1.6, 0, 0, 6.3); e.fill();
    e.restore();
    /* hay lip in front */
    e.fillStyle = "#b8924c"; e.beginPath(); e.ellipse(h.x, h.y + 7, 30, 8, 0, 0, Math.PI); e.fill();
  }
  function socksDraw(e) {
    var bob = Math.sin(t * 1.6) * 1.2, sw = socks.swat;
    e.save(); e.translate(socks.x, socks.y + bob); e.scale(socks.face * 1.9, 1.9);
    e.rotate(-0.18 * sw);
    /* tail */
    e.strokeStyle = "#17171a"; e.lineWidth = 5; e.lineCap = "round"; e.beginPath(); e.moveTo(-14, 10); e.quadraticCurveTo(-30, 6, -26, -8 + Math.sin(t * 2) * 2); e.stroke();
    /* body */
    e.fillStyle = "#17171a"; e.beginPath(); e.ellipse(0, 6, 18, 14, 0, 0, 6.3); e.fill();
    e.fillStyle = "#f5f2eb"; e.beginPath(); e.ellipse(3, 10, 8, 8, 0.1, 0, 6.3); e.fill();
    /* head */
    e.fillStyle = "#1a1a1d"; e.beginPath(); e.ellipse(11, -8, 12, 11, 0.15, 0, 6.3); e.fill();
    e.fillStyle = "#f7f4ee"; e.beginPath(); e.ellipse(16, -4, 6.5, 5.5, 0.2, 0, 6.3); e.fill();
    e.beginPath(); e.moveTo(2, -15); e.lineTo(6, -27); e.lineTo(11, -15); e.fill();
    e.beginPath(); e.moveTo(15, -17); e.lineTo(22, -26); e.lineTo(22, -12); e.fill();
    e.fillStyle = "#17171a"; e.beginPath(); e.moveTo(3.5, -16); e.lineTo(6, -24); e.lineTo(9.5, -16); e.fill();
    e.fillStyle = "#e8c4b0"; e.beginPath(); e.moveTo(16.5, -17); e.lineTo(20.5, -23); e.lineTo(20.8, -14); e.fill();
    /* eyes: content, half closed when purring */
    e.fillStyle = "#f4d03f"; e.beginPath(); e.ellipse(12, -10, 2.4, socks.purr > 0 ? 1.3 : 2.8, 0, 0, 6.3); e.fill(); e.beginPath(); e.ellipse(18, -10, 2.4, socks.purr > 0 ? 1.3 : 2.8, 0, 0, 6.3); e.fill();
    e.fillStyle = "#111"; e.beginPath(); e.ellipse(12.3, -10, 1, socks.purr > 0 ? 0.8 : 1.8, 0, 0, 6.3); e.fill(); e.beginPath(); e.ellipse(18.3, -10, 1, socks.purr > 0 ? 0.8 : 1.8, 0, 0, 6.3); e.fill();
    e.fillStyle = "#d98a96"; e.beginPath(); e.ellipse(17, -4.5, 1.8, 1.2, 0, 0, 6.3); e.fill();
    /* paws: front paw swings down on a bop */
    e.fillStyle = "#f5f2eb";
    e.beginPath(); e.ellipse(-6, 18, 5, 3.5, 0, 0, 6.3); e.fill();
    e.save(); e.translate(14, 14); e.rotate(sw * 1.1); e.beginPath(); e.ellipse(6 + sw * 8, 4 + sw * 4, 7, 5, -0.3, 0, 6.3); e.fill(); e.restore();
    /* purr marks */
    if (socks.purr > 0) {
      e.strokeStyle = "rgba(246,240,225," + Math.min(0.8, socks.purr) + ")"; e.lineWidth = 1.2;
      for (var i = 0; i < 3; i++) { var rr = 16 + i * 5 + ((t * 10) % 5); e.beginPath(); e.arc(12, -10, rr, -2.4, -1.6); e.stroke(); }
      e.fillStyle = "rgba(246,240,225," + Math.min(0.9, socks.purr / 2) + ")"; e.font = "600 7px 'DM Sans', sans-serif"; e.textAlign = "center"; e.fillText("prrrr", 14, -36);
    }
    e.restore();
  }
  function draw() {
    var e = ctx;
    dusk(e);
    holes.forEach(function (h) { hole(e, h.x, h.y); });
    holes.forEach(function (h) { snake(e, h); });
    poofs.forEach(function (p) { e.fillStyle = "rgba(246,240,225," + Math.max(0, p.t) * 0.8 + ")"; e.beginPath(); e.arc(p.x, p.y, p.r, 0, 6.3); e.fill(); });
    socksDraw(e);
    words.forEach(function (w) {
      e.font = "600 18px Fraunces, Georgia, serif";
      var half = e.measureText(w.text).width / 2 + 6, wx = Math.max(half, Math.min(W - half, w.x));
      e.globalAlpha = Math.min(1, w.t * 1.5); e.font = "600 18px Fraunces, Georgia, serif"; e.textAlign = "center";
      e.lineWidth = 3; e.strokeStyle = "rgba(30,18,30,0.6)"; e.strokeText(w.text, wx, w.y);
      e.fillStyle = "#f6e7b4"; e.fillText(w.text, wx, w.y); e.globalAlpha = 1;
    });
  }
  function loop(ts) { if (!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts; update(dt); draw(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);

  /* ---------- music toggle: on by default, starts on the first tap ---------- */
  var wantMusic = true;
  try { wantMusic = localStorage.getItem(PREF) !== "0"; } catch (e) {}
  function musicLabel() { if (musicBtn) { musicBtn.textContent = wantMusic ? "\u266a Music on" : "\u266a Music off"; musicBtn.setAttribute("aria-pressed", wantMusic ? "true" : "false"); } }
  musicLabel();
  if (musicBtn) musicBtn.addEventListener("click", function () {
    wantMusic = !wantMusic; try { localStorage.setItem(PREF, wantMusic ? "1" : "0"); } catch (e) {}
    if (window.CalmAudio) { if (wantMusic) CalmAudio.start(); else CalmAudio.stop(); }
    musicLabel();
  });
  startBtn.addEventListener("click", function () {
    audio();
    if (wantMusic && window.CalmAudio) CalmAudio.start();
    overlay.classList.add("hidden"); running = true; last = 0; spawnIn = 0.2;
  });
  window.BarnCat = { holes: holes, swat: swat, get shooed() { return shooed; } };
})();
