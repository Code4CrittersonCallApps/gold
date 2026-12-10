/* Barncat Calm: a calm-down game for upset or wound-up kids.
   No fail state, no timer, no lives. A breathing circle (in 4s, out 6s) leads everything.
   Hold while it grows, let go while it shrinks. Socks the tuxedo barn cat purrs when you match it.
   Matching breaths fill the calm meter; any breath helps a little. Fireflies drift by to tap. */
(function () {
  var KEY = "coc-play-barn-cat-best";
  var GOAL = 300; /* full calm meter = 300 = Farm Star */
  var IN = 4, OUT = 6, CYCLE = IN + OUT;
  var BREATHS_TO_FULL = 8;
  var W = 340, H = 440;
  var canvas = document.getElementById("canvas"), ctx = window.CrittersPlay && CrittersPlay.hiDPI ? CrittersPlay.hiDPI(canvas, W, H) : canvas.getContext("2d");
  var overlay = document.getElementById("overlay"), startBtn = document.getElementById("start-btn");
  var fill = document.getElementById("calm-fill"), label = document.getElementById("calm-label");
  var musicBtn = document.getElementById("music-btn");
  var running = false, holding = false, last = 0, t0 = 0;
  var st = { t: 0, calm: 0, cycleIdx: -1, sync: 0, frames: 0, breaths: 0, purr: 0, done: false, jar: 0, flies: [], floaters: [], hearts: [] };

  function phase(t) { var c = t % CYCLE; return c < IN ? { inhale: true, p: c / IN, left: Math.ceil(IN - c) } : { inhale: false, p: (c - IN) / OUT, left: Math.ceil(CYCLE - c) }; }
  function radius(t) { var ph = phase(t); var e = ph.inhale ? 0.5 - 0.5 * Math.cos(Math.PI * ph.p) : 0.5 + 0.5 * Math.cos(Math.PI * ph.p); return 42 + e * 52; }

  for (var i = 0; i < 9; i++) st.flies.push({ x: Math.random() * W, y: 60 + Math.random() * 260, a: Math.random() * 6.28, s: 6 + Math.random() * 8 });

  function setCalm(v) {
    st.calm = Math.min(1, v);
    fill.style.width = Math.round(st.calm * 100) + "%";
    label.textContent = st.calm >= 1 ? "Calm meter is full. You're welcome to stay as long as you like." : "Calm meter";
    if (st.calm >= 1 && !st.done) {
      st.done = true;
      CrittersPlay.applyResult({ key: KEY, game: "barn-cat", score: GOAL, prior: CrittersPlay.getBest(KEY), spinAt: GOAL });
      document.getElementById("win-line").textContent = "You're as cozy as a sleepy barn cat.";
      overlay.classList.remove("hidden");
      document.getElementById("overlay-title").textContent = "Nice and easy.";
      document.getElementById("overlay-msg").textContent = "Socks is purring away. Stay and breathe a little longer if you'd like.";
      startBtn.textContent = "Keep breathing with Socks";
      running = false;
    }
  }

  function update(dt) {
    st.t += dt;
    var ph = phase(st.t);
    var idx = Math.floor(st.t / CYCLE);
    if (idx !== st.cycleIdx) {
      if (st.cycleIdx >= 0 && st.frames > 0) {
        var match = st.sync / st.frames;
        st.breaths += 1;
        /* any breath helps; matching helps more. Never goes down. */
        setCalm(st.calm + (match >= 0.6 ? 1 / BREATHS_TO_FULL : 1 / (BREATHS_TO_FULL * 3)));
        if (match >= 0.6) for (var h = 0; h < 3; h++) st.hearts.push({ x: W / 2 + (h - 1) * 18, y: H - 120, t: 1.6 });
      }
      st.cycleIdx = idx; st.sync = 0; st.frames = 0;
    }
    st.frames += 1;
    var inSync = (holding && ph.inhale) || (!holding && !ph.inhale);
    if (inSync) st.sync += 1;
    st.purr += ((inSync ? 1 : 0) - st.purr) * Math.min(1, dt * 2);
    st.flies.forEach(function (f) {
      f.a += dt * 0.4; f.x += Math.cos(f.a) * f.s * dt; f.y += Math.sin(f.a * 0.7) * f.s * dt;
      if (f.x < -10) f.x = W + 10; if (f.x > W + 10) f.x = -10; if (f.y < 50) f.y = 50; if (f.y > 330) f.y = 330;
    });
    st.floaters.forEach(function (f) { f.k = Math.min(1, f.k + dt * 0.5); });
    st.floaters = st.floaters.filter(function (f) { if (f.k >= 1) { st.jar += 1; return false; } return true; });
    st.hearts.forEach(function (h) { h.t -= dt; h.y -= dt * 18; });
    st.hearts = st.hearts.filter(function (h) { return h.t > 0; });
  }

  function drawCat(e, x, y, purr, t) {
    var breathe = 1 + Math.sin(t * 1.3) * 0.015 + purr * Math.sin(t * 40) * 0.006;
    e.save(); e.translate(x, y); e.scale(breathe, breathe);
    var glow = e.createRadialGradient(0, 0, 10, 0, 0, 80);
    glow.addColorStop(0, "rgba(255,214,150," + (0.08 + purr * 0.22) + ")"); glow.addColorStop(1, "rgba(255,214,150,0)");
    e.fillStyle = glow; e.fillRect(-90, -90, 180, 180);
    /* curled tuxedo cat: black body, white chest + paws */
    e.fillStyle = "#1c1b22";
    e.beginPath(); e.ellipse(0, 8, 42, 24, 0, 0, Math.PI * 2); e.fill();
    e.beginPath(); e.ellipse(30, 22, 26, 7, -0.25, 0, Math.PI * 2); e.fill(); /* tail wrapped around */
    e.beginPath(); e.arc(-28, -6, 17, 0, Math.PI * 2); e.fill(); /* head */
    e.beginPath(); e.moveTo(-42, -14); e.lineTo(-40, -32); e.lineTo(-30, -20); e.fill();
    e.beginPath(); e.moveTo(-24, -20); e.lineTo(-16, -33); e.lineTo(-14, -16); e.fill();
    e.fillStyle = "#f4f1ea";
    e.beginPath(); e.ellipse(-24, 2, 9, 8, 0, 0, Math.PI * 2); e.fill(); /* white muzzle/chest */
    e.beginPath(); e.ellipse(-12, 26, 7, 4, 0, 0, Math.PI * 2); e.fill(); /* sock paws */
    e.beginPath(); e.ellipse(4, 28, 7, 4, 0, 0, Math.PI * 2); e.fill();
    /* closed happy eyes */
    e.strokeStyle = "#e8d48c"; e.lineWidth = 1.6;
    e.beginPath(); e.arc(-34, -8, 3, 0.1, Math.PI - 0.1); e.stroke();
    e.beginPath(); e.arc(-22, -8, 3, 0.1, Math.PI - 0.1); e.stroke();
    e.fillStyle = "#e9a0a8"; e.beginPath(); e.arc(-28, -1, 1.6, 0, Math.PI * 2); e.fill();
    e.restore();
    if (purr > 0.3) {
      e.fillStyle = "rgba(232,212,140," + (purr * 0.8) + ")"; e.font = "italic 12px Fraunces, Georgia, serif"; e.textAlign = "center";
      e.fillText("prrr… prrr…", x + 6, y - 46 - Math.sin(t * 2) * 2);
    }
  }

  function draw() {
    var e = ctx, t = st.t;
    var bg = e.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#2a2840"); bg.addColorStop(0.6, "#3a3350"); bg.addColorStop(1, "#4a3a3a");
    e.fillStyle = bg; e.fillRect(0, 0, W, H);
    /* loft window + moon */
    e.fillStyle = "#1b2440"; e.fillRect(W - 92, 24, 62, 62);
    e.fillStyle = "rgba(250,244,220,0.85)"; e.beginPath(); e.arc(W - 52, 46, 10, 0, Math.PI * 2); e.fill();
    e.strokeStyle = "#5a4636"; e.lineWidth = 4; e.strokeRect(W - 92, 24, 62, 62); e.beginPath(); e.moveTo(W - 61, 24); e.lineTo(W - 61, 86); e.moveTo(W - 92, 55); e.lineTo(W - 30, 55); e.stroke();
    /* hay */
    e.fillStyle = "#8a6d3b"; e.fillRect(0, H - 80, W, 80);
    e.fillStyle = "#a3844a"; for (var i = 0; i < 26; i++) e.fillRect((i * 29) % W, H - 80 + (i * 13) % 70, 18, 2);
    /* breathing circle */
    var ph = phase(t), r = radius(t);
    var cx = W / 2, cy = 170;
    var ring = e.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
    ring.addColorStop(0, "rgba(185,167,224,0.08)"); ring.addColorStop(1, "rgba(127,179,200," + (0.25 + st.purr * 0.2) + ")");
    e.fillStyle = ring; e.beginPath(); e.arc(cx, cy, r, 0, Math.PI * 2); e.fill();
    e.strokeStyle = "rgba(220,230,245,0.55)"; e.lineWidth = 2; e.stroke();
    e.fillStyle = "#eef0f6"; e.textAlign = "center"; e.textBaseline = "middle";
    e.font = "600 20px Fraunces, Georgia, serif";
    e.fillText(running || st.t > 0 ? (ph.inhale ? "Slow breath in" : "And slowly out") : "Ready when you are", cx, cy - 8);
    e.font = "15px 'DM Sans', sans-serif"; e.fillStyle = "rgba(238,240,246,0.75)";
    if (running) e.fillText(ph.inhale ? (holding ? "nice and easy · " : "hold when you're ready · ") + ph.left : (holding ? "you can let go · " : "nice and easy · ") + ph.left, cx, cy + 16);
    /* fireflies */
    st.flies.forEach(function (f, k) {
      var a = 0.45 + 0.4 * Math.sin(t * 1.5 + k);
      e.fillStyle = "rgba(246,240,138," + a + ")"; e.beginPath(); e.arc(f.x, f.y, 2.6, 0, Math.PI * 2); e.fill();
      e.fillStyle = "rgba(246,240,138," + a * 0.25 + ")"; e.beginPath(); e.arc(f.x, f.y, 8, 0, Math.PI * 2); e.fill();
    });
    /* jar */
    var jx = 46, jy = H - 70;
    e.fillStyle = "rgba(200,220,230,0.18)"; e.fillRect(jx - 16, jy - 30, 32, 40); e.strokeStyle = "rgba(220,230,240,0.5)"; e.strokeRect(jx - 16, jy - 30, 32, 40);
    e.fillStyle = "rgba(246,240,138," + Math.min(0.9, 0.15 + st.jar * 0.06) + ")"; e.beginPath(); e.arc(jx, jy - 10, 6 + Math.min(10, st.jar), 0, Math.PI * 2); e.fill();
    e.fillStyle = "rgba(238,240,246,0.7)"; e.font = "11px 'DM Sans', sans-serif"; e.fillText(st.jar ? st.jar + " glow" : "jar", jx, jy + 20);
    st.floaters.forEach(function (f) {
      var x = f.x + (jx - f.x) * f.k, y = f.y + (jy - 10 - f.y) * f.k - Math.sin(f.k * Math.PI) * 30;
      e.fillStyle = "rgba(246,240,138,0.9)"; e.beginPath(); e.arc(x, y, 3, 0, Math.PI * 2); e.fill();
    });
    drawCat(e, W / 2 + 30, H - 92, st.purr, t);
    st.hearts.forEach(function (h) { e.globalAlpha = Math.min(1, h.t); e.font = "14px serif"; e.fillText("💜", h.x, h.y); e.globalAlpha = 1; });
  }

  function loop(ts) {
    if (!last) last = ts;
    var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
    if (running) update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  function toCanvas(ev) { var r = canvas.getBoundingClientRect(); return { x: (ev.clientX - r.left) * W / r.width, y: (ev.clientY - r.top) * H / r.height }; }
  canvas.addEventListener("pointerdown", function (ev) {
    if (!running) return;
    var p = toCanvas(ev);
    for (var i = 0; i < st.flies.length; i++) {
      var f = st.flies[i];
      if (Math.hypot(f.x - p.x, f.y - p.y) < 22) { st.floaters.push({ x: f.x, y: f.y, k: 0 }); f.x = Math.random() < 0.5 ? -10 : W + 10; f.y = 60 + Math.random() * 240; break; }
    }
    holding = true;
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (n) { canvas.addEventListener(n, function () { holding = false; }); });
  window.addEventListener("keydown", function (e) { if (e.key === " ") { e.preventDefault(); holding = true; } });
  window.addEventListener("keyup", function (e) { if (e.key === " ") holding = false; });

  function setMusic(on) {
    if (!window.CalmAudio) return;
    if (on) CalmAudio.start(); else CalmAudio.stop();
    musicBtn.textContent = on ? "♪ Music on" : "♪ Music off";
    musicBtn.setAttribute("aria-pressed", on ? "true" : "false");
    try { localStorage.setItem("gold_calm_music", on ? "1" : "0"); } catch (e) {}
  }
  musicBtn.addEventListener("click", function () { setMusic(!(window.CalmAudio && CalmAudio.isOn && CalmAudio.isOn())); });

  startBtn.addEventListener("click", function () {
    overlay.classList.add("hidden");
    running = true;
    var pref = "1"; try { pref = localStorage.getItem("gold_calm_music") || "1"; } catch (e) {}
    if (pref === "1") setMusic(true);
  });
  window.BarnCalm = { state: st };
  requestAnimationFrame(loop);
})();
