/* Evade Elon: Focus. Attention training in short ~2-minute sessions.
   One clear goal at a time, shown above the board. Targets appear one by one.
   Steady escalation: Phase 1 tap the corn. Phase 2 tap the corn, skip Elon. Phase 3 same, a bit quicker.
   Focus streak: in a row correct (tapped corn, or let Elon pass). A slip resets the streak, nothing else. */
(function () {
  var KEY = "coc-play-evade-elon-best";
  var SPIN_AT = 600; /* Farm Star goal */
  var SESSION = 120;
  var W = 340, H = 440;
  var canvas = document.getElementById("canvas"), ctx = window.CrittersPlay && CrittersPlay.hiDPI ? CrittersPlay.hiDPI(canvas, W, H) : canvas.getContext("2d");
  var overlay = document.getElementById("overlay"), startBtn = document.getElementById("start-btn");
  var scoreEl = document.getElementById("score"), streakEl = document.getElementById("streak");
  var bstreakEl = document.getElementById("bstreak"), bestEl = document.getElementById("best"), goalEl = document.getElementById("goal");
  var running = false, last = 0, st = null;
  bestEl.textContent = CrittersPlay.getBest(KEY);

  var PHASES = [
    /* v13: Elon waddles in from the very start (every round's 3rd pop is Elon), so he's never missing. */
    { until: 40, goal: "Tap the corn \uD83C\uDF3D \u00b7 let Elon waddle by", decoy: 0.25, life: 2.4, gap: 0.7 },
    { until: 80, goal: "Tap the corn 🌽 · let Elon waddle by", decoy: 0.3, life: 1.9, gap: 0.55 },
    { until: SESSION, goal: "Corn only. Can you dodge Elon?", decoy: 0.38, life: 1.5, gap: 0.45 }
  ];
  function phaseAt(t) { for (var i = 0; i < PHASES.length; i++) if (t < PHASES[i].until) return PHASES[i]; return PHASES[PHASES.length - 1]; }

  function reset() {
    st = { t: 0, score: 0, streak: 0, best: 0, item: null, wait: 0.5, hits: 0, slips: 0, fx: [], phaseGoal: "", n: 0, lastElon: -9, cornRun: 0 };
    scoreEl.textContent = "0"; streakEl.textContent = "0"; bstreakEl.textContent = "0";
  }
  function spawn() {
    var ph = phaseAt(st.t);
    st.n += 1;
    var elon = Math.random() < ph.decoy;
    if (st.n === 3) elon = true;                               /* always an Elon within the first ~5 seconds */
    if (st.n - st.lastElon >= 6) elon = true;                  /* never a long stretch without him */
    if (st.n - st.lastElon <= 1) elon = false;                 /* never two Elons back to back */
    if (elon) st.lastElon = st.n;
    st.item = { kind: elon ? "elon" : "corn", x: 50 + Math.random() * (W - 100), y: 90 + Math.random() * (H - 180), life: elon ? ph.life + 0.8 : ph.life, age: 0 };
  }
  function good(msg) {
    st.streak += 1; st.best = Math.max(st.best, st.streak);
    streakEl.textContent = st.streak; bstreakEl.textContent = st.best;
    if (st.streak && st.streak % 10 === 0) st.fx.push({ text: "Nice moves! " + st.streak + " in a row!", x: W / 2, y: 60, t: 1.4, big: true });
  }
  function slip(msg) {
    st.slips += 1;
    if (st.streak >= 3) st.fx.push({ text: "Try again? More corn is coming!", x: W / 2, y: 60, t: 1.4 });
    st.streak = 0; streakEl.textContent = "0";
  }
  function resolve(tapped) {
    var it = st.item; if (!it) return;
    if (it.kind === "corn") {
      if (tapped) { var pts = 10 + Math.min(st.streak, 10) * 2; st.score += pts; st.hits += 1; good(); st.fx.push({ text: "+" + pts, x: it.x, y: it.y, t: 0.7 }); }
      else slip();
    } else {
      if (tapped) { slip(); st.fx.push({ text: "Oops, that's Elon!", x: it.x, y: it.y, t: 0.9 }); }
      else { good(); st.score += 5; }
    }
    scoreEl.textContent = st.score;
    st.item = null; st.wait = phaseAt(st.t).gap;
  }
  function finish() {
    running = false; st.item = null;
    var prior = CrittersPlay.getBest(KEY);
    var r = CrittersPlay.applyResult({ key: KEY, game: "evade-elon", score: st.score, prior: prior, spinAt: SPIN_AT });
    bestEl.textContent = r.best;
    document.getElementById("overlay-title").textContent = "Nice moves!";
    document.getElementById("overlay-msg").textContent = "Score " + st.score + ". Best focus streak " + st.best + ". Corn caught " + st.hits + ". Elon wagged his tail at you on the way out.";
    startBtn.textContent = "Try again?";
    overlay.classList.remove("hidden");
    goalEl.textContent = "Great dodging!";
  }
  function update(dt) {
    st.t += dt;
    if (st.t >= SESSION) { finish(); return; }
    var ph = phaseAt(st.t);
    if (ph.goal !== st.phaseGoal) { st.phaseGoal = ph.goal; goalEl.textContent = ph.goal; if (st.t > 1) st.fx.push({ text: "New challenge!", x: W / 2, y: 60, t: 1.2 }); }
    if (st.item) { st.item.age += dt; if (st.item.age >= st.item.life) resolve(false); }
    else { st.wait -= dt; if (st.wait <= 0) spawn(); }
    st.fx.forEach(function (f) { f.t -= dt; f.y -= dt * 14; });
    st.fx = st.fx.filter(function (f) { return f.t > 0; });
  }
  function drawElonBadge(e, x, y, r, t) {
    if (!(window.GoldPlayers && GoldPlayers.drawArt)) {
      e.font = Math.round(r * 1.6) + "px serif"; e.textAlign = "center"; e.textBaseline = "middle"; e.fillText("\uD83E\uDD86", x, y); return;
    }
    e.save();
    var bob = Math.sin((t || 0) * 4) * 1.5;
    e.save(); e.beginPath(); e.arc(x, y, r, 0, Math.PI * 2); e.clip();
    GoldPlayers.drawArt("muscovy", e, x, y + bob, r * 1.02); e.restore();
    e.strokeStyle = "#f6f0e1"; e.lineWidth = 3; e.beginPath(); e.arc(x, y, r, 0, Math.PI * 2); e.stroke();
    e.strokeStyle = "#c9a227"; e.lineWidth = 1.5; e.beginPath(); e.arc(x, y, r + 3, 0, Math.PI * 2); e.stroke();
    e.restore();
  }
  /* Start screen mascot: a big Elon in the round badge, drawn in code. */
  function paintMascots() {
    document.querySelectorAll("canvas.elon-mascot").forEach(function (c) {
      var dpr = Math.min(3, window.devicePixelRatio || 1), size = c.clientWidth || 112;
      c.width = Math.round(size * dpr); c.height = Math.round(size * dpr);
      var g = c.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
      drawElonBadge(g, size / 2, size / 2, size / 2 - 5, 0);
    });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(paintMascots);
  window.addEventListener("load", function () { paintMascots(); setTimeout(paintMascots, 600); });
  function draw() {
    var e = ctx;
    e.fillStyle = "#1f2b23"; e.fillRect(0, 0, W, H);
    /* time: a calm thin bar, no ticking numbers */
    var p = st ? Math.min(1, st.t / SESSION) : 0;
    e.fillStyle = "rgba(255,255,255,0.08)"; e.fillRect(20, 16, W - 40, 4);
    e.fillStyle = "rgba(232,212,140,0.7)"; e.fillRect(20, 16, (W - 40) * p, 4);
    /* soft focus point */
    e.strokeStyle = "rgba(255,255,255,0.05)"; e.lineWidth = 1; e.beginPath(); e.arc(W / 2, H / 2, 120, 0, Math.PI * 2); e.stroke();
    if (st && st.item) {
      var it = st.item, k = 1 - it.age / it.life;
      e.strokeStyle = "rgba(232,212,140," + (0.25 + 0.5 * k) + ")"; e.lineWidth = 3;
      e.beginPath(); e.arc(it.x, it.y, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); e.stroke();
      var pop = Math.min(1, it.age * 6);
      if (it.kind === "elon") {
        /* Elon, drawn to match the real bird (dark Muscovy, red caruncles), in a round badge */
        drawElonBadge(e, it.x, it.y, 40 * (0.6 + 0.4 * pop), st.t);
      } else {
        e.font = (40 * (0.6 + 0.4 * pop)) + "px serif"; e.textAlign = "center"; e.textBaseline = "middle";
        e.fillText(it.kind === "corn" ? "🌽" : "🦆", it.x, it.y);
      }
    }
    if (st) st.fx.forEach(function (f) {
      e.globalAlpha = Math.min(1, f.t); e.fillStyle = "#e8d48c"; e.font = (f.big ? "600 20px Fraunces, Georgia, serif" : "bold 14px 'DM Sans', sans-serif");
      e.textAlign = "center"; e.fillText(f.text, f.x, f.y); e.globalAlpha = 1;
    });
  }
  function loop(ts) {
    if (!last) last = ts;
    var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
    if (running) update(dt);
    draw(); requestAnimationFrame(loop);
  }
  canvas.addEventListener("pointerdown", function (ev) {
    if (!running || !st.item) return;
    var r = canvas.getBoundingClientRect(), x = (ev.clientX - r.left) * W / r.width, y = (ev.clientY - r.top) * H / r.height;
    if (Math.hypot(x - st.item.x, y - st.item.y) < 38) resolve(true);
  });
  startBtn.addEventListener("click", function () {
    if (CrittersPlay.clearWin) CrittersPlay.clearWin();
    reset(); overlay.classList.add("hidden"); running = true; last = 0;
  });
  reset();
  window.EvadeFocus = { get state() { return st; }, SESSION: SESSION };
  requestAnimationFrame(loop);
})();
