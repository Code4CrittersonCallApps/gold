/* Wiffle Ball Home Run Derby: tap to swing, send it over the pallet fence into the garden. */
(function () {
  var KEY = "coc-play-wiffle-derby-best", GOAL = 400, PITCHES = 10;
  var W = 340, H = 440, GROUND = 360, PLATE = 92, FENCE_X = 262, FENCE_TOP = 286;
  var canvas = document.getElementById("canvas"), ctx = window.CrittersPlay && CrittersPlay.hiDPI ? CrittersPlay.hiDPI(canvas, W, H) : canvas.getContext("2d");
  var overlay = document.getElementById("overlay"), startBtn = document.getElementById("start-btn");
  var g, running = false, last = 0;
  document.getElementById("best").textContent = CrittersPlay.getBest(KEY);
  function fresh() { return { pitches: 0, hr: 0, score: 0, ball: null, swing: 0, wait: 1, msg: null, t: 0, dist: [] }; }
  g = fresh();
  function hud() {
    document.getElementById("score").textContent = g.score;
    document.getElementById("hr").textContent = g.hr;
    document.getElementById("pitches").textContent = g.pitches + "/" + PITCHES;
  }
  function pitch() {
    var speed = 150 + Math.random() * 50;
    g.ball = { mode: "pitch", x: 286, y: GROUND - 34, speed: speed, wob: Math.random() * 6 };
  }
  function say(t, good) { g.msg = { text: t, t: 1.3, good: good }; }
  function swing() {
    if (!running || g.swing > 0) return;
    g.swing = 0.25;
    var b = g.ball;
    if (!b || b.mode !== "pitch") return;
    var err = (b.x - PLATE) / b.speed; /* seconds early (+) or late (-) */
    var a = Math.abs(err);
    if (a > 0.2) return; /* whiff: ball keeps going */
    var q = a < 0.04 ? 1 : a < 0.1 ? 0.8 : 0.5;
    var ang = (0.75 - err * 1.4) ; /* early = pulled lower, late = higher pop */
    var v = 220 + q * 170;
    b.mode = "fly"; b.vx = Math.cos(ang) * v; b.vy = -Math.sin(ang) * v; b.q = q;
  }
  function done(result) {
    g.pitches += 1;
    if (result === "hr") { g.hr += 1; }
    hud(); g.ball = null; g.wait = 1.1;
    if (g.pitches >= PITCHES) setTimeout(end, 900);
  }
  function update(dt) {
    g.t += dt;
    if (g.swing > 0) g.swing -= dt;
    if (g.msg) { g.msg.t -= dt; if (g.msg.t <= 0) g.msg = null; }
    var b = g.ball;
    if (!b) { if (g.pitches < PITCHES) { g.wait -= dt; if (g.wait <= 0) pitch(); } return; }
    if (b.mode === "pitch") {
      b.x -= b.speed * dt; b.y = GROUND - 34 + Math.sin((286 - b.x) / 30 + b.wob) * 3;
      if (b.x < 40) { say("Strike! Swing a little sooner or later", false); done("k"); }
    } else if (b.mode === "fly") {
      b.vy += 520 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (!b.passed && b.x >= FENCE_X) {
        b.passed = true;
        if (b.y < FENCE_TOP) { b.hr = true; var d = Math.round(120 + b.q * 90 + Math.random() * 20); g.score += 100 + (d - 120); say("Home run! " + d + " ft into the garden", true); }
        else { b.vx = -b.vx * 0.3; b.x = FENCE_X - 1; say("Off the pallet fence", false); }
      }
      if (b.y >= GROUND - 4 || b.x > W + 20) {
        if (!b.hr && !b.passed) { g.score += 20; say(b.q > 0.7 ? "Line drive! Just short" : "Base hit", false); }
        done(b.hr ? "hr" : "hit");
      }
    }
  }
  function draw() {
    var e = ctx;
    var sky = e.createLinearGradient(0, 0, 0, GROUND); sky.addColorStop(0, "#8ec5e6"); sky.addColorStop(1, "#f6e2b3");
    e.fillStyle = sky; e.fillRect(0, 0, W, H);
    e.fillStyle = "rgba(255,255,255,0.8)"; e.beginPath(); e.arc(70, 70, 16, 0, 6.3); e.arc(92, 64, 20, 0, 6.3); e.arc(114, 72, 14, 0, 6.3); e.fill();
    e.fillStyle = "#6f9a4f"; e.fillRect(0, GROUND, W, H - GROUND);
    e.fillStyle = "#b08a5a"; e.beginPath(); e.ellipse(PLATE, GROUND + 6, 40, 8, 0, 0, 6.3); e.fill(); /* infield dirt */
    e.fillStyle = "#fff"; e.beginPath(); e.moveTo(PLATE - 7, GROUND + 4); e.lineTo(PLATE + 7, GROUND + 4); e.lineTo(PLATE + 7, GROUND + 8); e.lineTo(PLATE, GROUND + 11); e.lineTo(PLATE - 7, GROUND + 8); e.fill();
    /* garden beyond the fence */
    e.fillStyle = "#5b4630"; e.fillRect(FENCE_X + 8, GROUND - 6, W - FENCE_X, 10);
    ["🍅", "🥬", "🌽", "🎃"].forEach(function (v, i) { e.font = "16px serif"; e.textAlign = "center"; e.fillText(v, FENCE_X + 22 + i * 18, GROUND - 10); });
    e.font = "bold 8px 'DM Sans', sans-serif"; e.fillStyle = "#3f5c33"; e.fillText("GARDEN", FENCE_X + 46, GROUND - 32);
    /* pallet fence */
    e.fillStyle = "#c79b62";
    for (var s = 0; s < 3; s++) e.fillRect(FENCE_X + s * 3 - 3, FENCE_TOP, 3, GROUND - FENCE_TOP);
    e.fillStyle = "#a87f4b"; e.fillRect(FENCE_X - 6, FENCE_TOP + 12, 14, 6); e.fillRect(FENCE_X - 6, GROUND - 26, 14, 6);
    e.font = "bold 8px 'DM Sans', sans-serif"; e.fillStyle = "#5b4630"; e.fillText("PALLET FENCE", FENCE_X, FENCE_TOP - 6);
    /* pitcher: a helper with a bucket of wiffle balls */
    e.font = "26px serif"; e.fillText("🧑‍🌾", 296, GROUND - 22); e.font = "14px serif"; e.fillText("🪣", 318, GROUND - 6);
    /* batter: the chosen animal player, in jersey */
    e.save(); e.translate(PLATE - 26, GROUND);
    e.fillStyle = "#2b2b2b"; e.fillRect(-6, -14, 5, 14); e.fillRect(1, -14, 5, 14);
    if (window.GoldPlayers) GoldPlayers.drawPlayer(e, -29, -100, 58);
    var sw = g.swing > 0 ? (1 - g.swing / 0.25) : 0;
    e.translate(6, -34); e.rotate(-1.9 + sw * 2.6);
    e.fillStyle = "#f2d64b"; e.fillRect(0, -3, 38, 6); /* yellow wiffle bat */
    e.restore();
    if (window.GoldPlayers) GoldPlayers.drawSponsor(e, 8, 12, 132, 34);
    var b = g.ball;
    if (b) {
      e.fillStyle = "#fff"; e.beginPath(); e.arc(b.x, b.y, 5, 0, 6.3); e.fill();
      e.fillStyle = "#bbb"; e.beginPath(); e.arc(b.x - 1.5, b.y - 1, 1, 0, 6.3); e.arc(b.x + 1.5, b.y + 1, 1, 0, 6.3); e.fill();
    }
    if (g.msg) {
      e.globalAlpha = Math.min(1, g.msg.t * 2); e.font = "600 20px Fraunces, Georgia, serif"; e.textAlign = "center";
      e.lineWidth = 4; e.strokeStyle = "rgba(20,18,15,0.6)"; e.strokeText(g.msg.text, W / 2, 140);
      e.fillStyle = g.msg.good ? "#fde68a" : "#fff"; e.fillText(g.msg.text, W / 2, 140); e.globalAlpha = 1;
    }
  }
  function loop(ts) { if (!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts; if (running) update(dt); draw(); requestAnimationFrame(loop); }
  canvas.addEventListener("pointerdown", swing);
  window.addEventListener("keydown", function (e) { if (e.key === " ") { e.preventDefault(); swing(); } });
  function end() {
    running = false;
    var r = CrittersPlay.applyResult({ key: KEY, game: "wiffle-derby", score: g.score, prior: CrittersPlay.getBest(KEY), spinAt: GOAL });
    document.getElementById("best").textContent = r.best;
    document.getElementById("overlay-title").textContent = g.hr + " home run" + (g.hr === 1 ? "" : "s") + "!";
    document.getElementById("overlay-msg").textContent = "Score " + g.score + ". Tap to swing for another round.";
    if (window.NameAnimal) NameAnimal.roundEnd(r.earned); /* naming entry + Sophie unlock at the Farm Star */
    startBtn.textContent = "Another round";
    overlay.classList.remove("hidden");
  }
  startBtn.addEventListener("click", function () {
    if (CrittersPlay.clearWin) CrittersPlay.clearWin();
    g = fresh(); hud(); overlay.classList.add("hidden"); running = true; last = 0;
  });
  window.Wiffle = { get state() { return g; }, swing: swing, PLATE: PLATE };
  requestAnimationFrame(loop);
})();
