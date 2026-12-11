/* Feed Wilbur (v19, Michael, Dec 10, 2026): toss leftovers into Wilbur's trough.
   Restaurant and food sponsor game: foods marked with a partner come from Local GOATs in friends-config.js
   (partners with "feed-wilbur"/"food" in games and a leftovers list). The rest come from the farm garden.
   Lesson: pigs eat almost anything, but not everything. Chocolate, onions and garlic show up now and then:
   tap "Not for pigs" instead of tossing them. Pig-safe foods only go to Wilbur (vets: fruit and veggies are good
   snacks; no chocolate, onions, garlic, salty food or meat bones). Sources: assets/players/FACT-SOURCES.txt. */
(function () {
  var KEY = "coc-play-feed-wilbur-best", GOAL = 600, FOODS = 14;
  var GARDEN = [
    { e: "\uD83E\uDD55", name: "Carrot ends", why: "Carrots are a crunchy, healthy pig snack." },
    { e: "\uD83C\uDF4E", name: "Apple slices", why: "Fruit is a sweet treat for pigs, in small amounts." },
    { e: "\uD83C\uDF83", name: "Pumpkin chunks", why: "Pumpkin is one of the best veggies for pigs." },
    { e: "\uD83E\uDD6C", name: "Lettuce leaves", why: "Leafy greens are a great everyday pig food." },
    { e: "\uD83C\uDF3D", name: "Sweet corn", why: "Pigs love corn. Wilbur crunches the whole thing." },
    { e: "\uD83C\uDF49", name: "Watermelon rind", why: "Watermelon rind is a cool, juicy pig snack on hot days." },
    { e: "\uD83C\uDF60", name: "Sweet potato", why: "Sweet potatoes are a healthy veggie for pigs." },
    { e: "\uD83E\uDD52", name: "Cucumber", why: "Cucumbers are mostly water, so they help a pig stay cool." },
    { e: "\uD83E\uDD5A", name: "Leftover eggs", why: "Wilbur really does get the farm's leftover eggs!" }
  ];
  var NOPE = [
    { e: "\uD83C\uDF6B", name: "Chocolate", why: "Chocolate is toxic to pigs (and dogs), so it never goes in the trough." },
    { e: "\uD83E\uDDC5", name: "Onion", why: "Onions can make pigs sick, so they go in the compost instead." },
    { e: "\uD83E\uDDC4", name: "Garlic", why: "Garlic can make pigs sick, so Wilbur skips it." }
  ];
  var TREAT_WHY = {
    "\uD83E\uDD5C": "Pigs can have a few plain peanuts: no shells and no salt.",
    "\uD83C\uDF69": "Sweets are only a tiny treat. Too much sugar isn\u2019t healthy for pigs."
  };
  function partnerFoods() {
    var list = (window.GoldPlayers && GoldPlayers.partnersHere) ? GoldPlayers.partnersHere() : [];
    var out = [];
    list.forEach(function (p) { (p.leftovers || []).forEach(function (f) { out.push({ e: f.e, name: f.name, from: p.name, why: f.why || TREAT_WHY[f.e] || "Thanks to our Local GOATs for the leftovers!" }); }); });
    return out;
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function buildQueue() {
    var pf = partnerFoods(), q = [];
    pf.forEach(function (f) { q.push(f); });
    var nope = shuffle(NOPE).slice(0, 3);
    var garden = shuffle(GARDEN);
    var need = FOODS - q.length - nope.length;
    for (var i = 0; i < need; i++) q.push(garden[i % garden.length]);
    q = q.concat(nope.map(function (n) { var o = {}; for (var k in n) o[k] = n[k]; o.nope = true; return o; }));
    q = shuffle(q);
    /* never start on a "not for pigs" food */
    if (q[0].nope) { for (var j = 1; j < q.length; j++) if (!q[j].nope) { var t = q[0]; q[0] = q[j]; q[j] = t; break; } }
    return q;
  }

  var overlay = document.getElementById("overlay"), startBtn = document.getElementById("start-btn");
  var nopeBtn = document.getElementById("nope-btn"), foodEl = document.getElementById("food-line"), learnEl = document.getElementById("food-learn");
  var g;
  function fresh() { return { i: 0, score: 0, fed: 0, q: buildQueue(), mouth: 0, refuse: 0, chew: 0 }; }
  g = fresh();
  document.getElementById("best").textContent = CrittersPlay.getBest(KEY);
  function cur() { return g.q[Math.min(g.i, g.q.length - 1)]; }
  function hud() {
    document.getElementById("score").textContent = g.score;
    document.getElementById("fed").textContent = g.fed;
    document.getElementById("foods").textContent = Math.min(g.i, FOODS) + "/" + FOODS;
    var f = cur();
    if (foodEl) foodEl.innerHTML = g.i < FOODS ? '<span class="fl-e" aria-hidden="true">' + f.e + "</span> <b>" + f.name + "</b>" +
      (f.from ? ' <span class="fl-from">Leftovers from ' + f.from + "</span>" : (f.nope ? "" : ' <span class="fl-from">From the farm garden</span>')) : "All done!";
  }
  function learn(text) { if (learnEl) learnEl.textContent = text; }

  /* Wilbur trots back and forth behind his trough */
  var PEN_Y = 196;
  function pigX(t) { return 170 + Math.sin(t * 0.45) * 58; }
  var T = TossEngine({
    noPlayer: true, idealPower: 0.62,
    ball: function () { return cur().e; },
    target: function () { return { x: 170, y: PEN_Y - 18 }; }, /* swipe sideways to aim at where Wilbur is */
    update: function (dt, st) {
      g.mouth = st.ball && st.ball.k < 1 && st.ball.k > 0.45 ? 1 : Math.max(0, g.mouth - dt * 3);
      g.refuse = Math.max(0, g.refuse - dt); g.chew = Math.max(0, g.chew - dt);
    },
    judge: function (h, v, st) {
      var f = cur(), dx = st.ball.to.x - pigX(st.t), av = Math.abs(v);
      var hit = Math.abs(dx) < 28 && av < 30;
      if (!hit) return { hit: false, label: Math.abs(dx) >= 28 ? "Missed the trough" : (v > 0 ? "Too short" : "Too far"), f: f };
      if (f.nope) { g.refuse = 1.2; return { hit: false, nope: true, label: "Wilbur says no thanks!", f: f }; }
      g.chew = 1; return { hit: true, label: f.from ? "Yum! Thanks, Local GOATs" : "Chomp! Yum!", f: f };
    },
    onResult: function (r) {
      var f = r.f || cur();
      if (r.hit) { g.fed += 1; g.score += f.from ? 80 : 60; learn(f.why); }
      else if (r.nope) learn(f.name + ": " + f.why + " Next time tap \u201cNot for pigs.\u201d");
      else if (f.nope) learn(f.name + " missed the trough, phew! " + f.why);
      else learn("Tip: swipe a little softer or harder. Wilbur\u2019s trough moves with him.");
      next();
    },
    drawScene: function (e, st, W, H) {
      TossEngine.sky(e, W, H, "#f6d7a4", "#cfe0c6");
      /* barn, garden and the pen fence */
      e.fillStyle = "#b5382e"; e.fillRect(18, 120, 70, 56); e.beginPath(); e.moveTo(12, 122); e.lineTo(53, 96); e.lineTo(94, 122); e.closePath(); e.fill();
      e.fillStyle = "#f3eee4"; e.fillRect(42, 146, 22, 30);
      /* sign */
      e.fillStyle = "#6b4b2e"; e.fillRect(236, 112, 4, 40); e.fillRect(300, 112, 4, 40);
      e.fillStyle = "#f6f0e1"; e.fillRect(226, 100, 88, 26); e.strokeStyle = "#c9a227"; e.lineWidth = 2; e.strokeRect(226, 100, 88, 26);
      e.fillStyle = "#1f4d2b"; e.font = "700 10px Fraunces, Georgia, serif"; e.textAlign = "center"; e.textBaseline = "middle";
      e.fillText("SWINE & DINE", 270, 109); /* v22: Wilbur\u2019s restaurant renamed from "Wilbur\u2019s Diner" */ e.font = "600 7px 'DM Sans', sans-serif"; e.fillText("leftovers welcome", 270, 119);
      /* mud puddle */
      e.fillStyle = "#7a5a3a"; e.beginPath(); e.ellipse(80, 236, 54, 12, 0, 0, Math.PI * 2); e.fill();
      e.fillStyle = "rgba(255,255,255,0.12)"; e.beginPath(); e.ellipse(70, 233, 22, 4, 0, 0, Math.PI * 2); e.fill();
      /* Wilbur */
      var x = pigX(st.t), bob = Math.sin(st.t * 6) * (g.chew > 0 ? 1.6 : 0.6);
      drawPig(e, x, PEN_Y - 44 + bob, Math.cos(st.t * 0.45) > 0, g.mouth, g.refuse > 0, g.chew > 0);
      /* trough in front of him */
      e.fillStyle = "#7b5634"; e.beginPath(); e.moveTo(x - 34, PEN_Y - 18); e.lineTo(x + 34, PEN_Y - 18); e.lineTo(x + 28, PEN_Y); e.lineTo(x - 28, PEN_Y); e.closePath(); e.fill();
      e.fillStyle = "#5c3f24"; e.fillRect(x - 34, PEN_Y - 20, 68, 4);
      /* split-rail pen fence in front */
      e.strokeStyle = "#8a6a44"; e.lineWidth = 4;
      for (var i = 0; i < 9; i++) { e.beginPath(); e.moveTo(i * 42 + 6, 206); e.lineTo(i * 42 + 6, 232); e.stroke(); }
      e.lineWidth = 3; e.beginPath(); e.moveTo(0, 212); e.lineTo(W, 212); e.moveTo(0, 225); e.lineTo(W, 225); e.stroke();
      /* compost bin for "not for pigs" foods */
      e.fillStyle = "#3f5c33"; e.fillRect(282, 330, 46, 40); e.fillStyle = "#2c4224"; e.fillRect(279, 324, 52, 8);
      e.fillStyle = "#f6f0e1"; e.font = "700 7px 'DM Sans', sans-serif"; e.textAlign = "center"; e.fillText("COMPOST", 305, 352);
    }
  });

  /* Wilbur, full body, in the same pink farm-pig colours as his card art (players.js drawPig). */
  function drawPig(e, x, y, faceRight, mouth, refuse, chew) {
    var PINK = "#f2b3b4", PINK2 = "#e8999c", DEEP = "#c96f76", EDGE = "#a85860";
    e.save(); e.translate(x, y); e.lineJoin = "round"; e.lineCap = "round";
    /* body + legs + curly tail */
    e.fillStyle = PINK2;
    [-22, -10, 12, 24].forEach(function (lx) { e.fillRect(lx - 4, 18, 8, 16); });
    e.beginPath(); e.ellipse(0, 10, 40, 24, 0, 0, Math.PI * 2); e.fill(); e.strokeStyle = EDGE; e.lineWidth = 1.6; e.stroke();
    e.strokeStyle = EDGE; e.lineWidth = 2; e.beginPath();
    var tx = faceRight ? -40 : 40, s = faceRight ? -1 : 1;
    e.moveTo(tx, 4); e.bezierCurveTo(tx + s * 8, -4, tx + s * 12, 8, tx + s * 5, 8); e.bezierCurveTo(tx + s * 1, 8, tx + s * 4, 0, tx + s * 9, 1); e.stroke();
    /* head (front view, turned slightly) */
    e.translate(faceRight ? 10 : -10, -10);
    if (refuse) e.rotate(Math.sin(Date.now() / 60) * 0.18); /* head shake: no thanks */
    [-1, 1].forEach(function (sx) {
      e.save(); e.scale(sx, 1);
      e.beginPath(); e.moveTo(10, -14); e.quadraticCurveTo(20, -30, 26, -33); e.quadraticCurveTo(28, -20, 22, -9); e.closePath();
      e.fillStyle = PINK; e.fill(); e.strokeStyle = EDGE; e.lineWidth = 1.2; e.stroke();
      e.beginPath(); e.moveTo(14, -14); e.quadraticCurveTo(21, -25, 24, -28); e.quadraticCurveTo(25, -19, 21, -12); e.closePath();
      e.fillStyle = DEEP; e.globalAlpha = 0.5; e.fill(); e.globalAlpha = 1; e.restore();
    });
    e.beginPath(); e.ellipse(0, -2, 22, 20, 0, 0, Math.PI * 2); e.fillStyle = PINK; e.fill(); e.strokeStyle = EDGE; e.lineWidth = 1.4; e.stroke();
    e.fillStyle = "#2a1a1a";
    if (chew) { e.lineWidth = 1.6; e.strokeStyle = "#2a1a1a"; e.beginPath(); e.arc(-8, -8, 2.6, Math.PI, 0); e.stroke(); e.beginPath(); e.arc(8, -8, 2.6, Math.PI, 0); e.stroke(); }
    else { e.beginPath(); e.arc(-8, -8, 2.3, 0, Math.PI * 2); e.fill(); e.beginPath(); e.arc(8, -8, 2.3, 0, Math.PI * 2); e.fill(); }
    e.fillStyle = "rgba(226,96,110,0.35)"; e.beginPath(); e.ellipse(-14, 2, 4, 2.6, 0, 0, Math.PI * 2); e.fill(); e.beginPath(); e.ellipse(14, 2, 4, 2.6, 0, 0, Math.PI * 2); e.fill();
    e.beginPath(); e.ellipse(0, 4, 10, 7, 0, 0, Math.PI * 2); e.fillStyle = "#f7a9b0"; e.fill(); e.strokeStyle = EDGE; e.lineWidth = 1.2; e.stroke();
    e.fillStyle = "#8f3f4a"; e.beginPath(); e.ellipse(-3.4, 4, 1.7, 2.8, 0, 0, Math.PI * 2); e.fill(); e.beginPath(); e.ellipse(3.4, 4, 1.7, 2.8, 0, 0, Math.PI * 2); e.fill();
    if (mouth > 0.2) { e.fillStyle = "#7a3540"; e.beginPath(); e.ellipse(0, 14, 6, 2 + mouth * 3.5, 0, 0, Math.PI * 2); e.fill(); }
    else { e.strokeStyle = "#7a3540"; e.lineWidth = 1.4; e.beginPath(); e.arc(0, 10, 6, 0.4, Math.PI - 0.4); e.stroke(); }
    e.restore();
  }

  function next() {
    g.i += 1; hud();
    if (g.i >= FOODS) end();
  }
  nopeBtn.addEventListener("click", function () {
    if (!T.state.ready || T.state.ball || g.i >= FOODS) return;
    var f = cur();
    if (f.nope) { g.score += 50; T.state.msg = { text: "Good call!", t: 1.3, good: true }; learn(f.name + ": " + f.why); }
    else { T.state.msg = { text: "Wilbur wanted that!", t: 1.3 }; learn(f.name + " is pig-safe. " + f.why); }
    next();
  });
  function end() {
    T.setReady(false); nopeBtn.disabled = true;
    var r = CrittersPlay.applyResult({ key: KEY, game: "feed-wilbur", score: g.score, prior: CrittersPlay.getBest(KEY), spinAt: GOAL });
    document.getElementById("best").textContent = r.best;
    document.getElementById("overlay-title").textContent = "Wilbur ate " + g.fed + " leftovers!";
    document.getElementById("overlay-msg").textContent = "Score " + g.score + ". Pigs eat almost anything, but not chocolate, onions or garlic. Toss another round?";
    if (window.NameAnimal) NameAnimal.roundEnd(r.earned);
    startBtn.textContent = "Feed him again";
    overlay.classList.remove("hidden");
  }
  startBtn.addEventListener("click", function () {
    if (CrittersPlay.clearWin) CrittersPlay.clearWin();
    g = fresh(); hud(); learn("Swipe up to toss the food into Wilbur\u2019s trough."); overlay.classList.add("hidden"); nopeBtn.disabled = false; T.setReady(true);
  });
  hud();
})();
