/* Pigskin Toss (football): through a tire, then a poultry net, then between two geese. */
(function () {
  var KEY = "coc-play-pigskin-toss-best", GOAL = 600, THROWS = 12;
  var LEVELS = [
    { name: "Tire", pts: 100, hitsToNext: 2 },
    { name: "Poultry net", pts: 150, hitsToNext: 2 },
    { name: "Geese gap", pts: 200, hitsToNext: 99 }
  ];
  var TGT = { x: 170, y: 140 };
  var overlay = document.getElementById("overlay"), startBtn = document.getElementById("start-btn");
  var g;
  function fresh() { return { throws: 0, score: 0, level: 0, levelHits: 0, hits: 0, geeseX: 0 }; }
  g = fresh();
  document.getElementById("best").textContent = CrittersPlay.getBest(KEY);
  function hud() {
    document.getElementById("score").textContent = g.score;
    document.getElementById("target").textContent = LEVELS[g.level].name;
    document.getElementById("throws").textContent = g.throws + "/" + THROWS;
  }
  function gapCenter() { return g.level === 2 ? TGT.x + g.geeseX : TGT.x; }
  var T = TossEngine({
    ball: "🏈", idealPower: 0.75,
    target: function () { return TGT; },
    update: function (dt, st) { g.geeseX = Math.sin(st.t * 1.1) * 40; },
    judge: function (h, v) {
      var lv = g.level, dx = (TGT.x + h) - gapCenter(), av = Math.abs(v);
      if (lv === 0) { var d = Math.hypot(dx, v); return d < 18 ? { hit: true, label: d < 8 ? "Dead center!" : "Through the tire!" } : { hit: false, label: d < 28 ? "Clanked the tire" : "Missed the tire" }; }
      if (lv === 1) return Math.abs(dx) < 16 && av < 11 ? { hit: true, label: "Through the net!" } : { hit: false, label: "Bounced off the net" };
      return Math.abs(dx) < 15 && av < 26 ? { hit: true, label: "Right between the geese!" } : { hit: false, label: "Honk! The geese say nope" };
    },
    onResult: function (r) {
      g.throws += 1;
      if (r.hit) {
        g.hits += 1; g.levelHits += 1; g.score += LEVELS[g.level].pts;
        if (g.levelHits >= LEVELS[g.level].hitsToNext && g.level < LEVELS.length - 1) { g.level += 1; g.levelHits = 0; T.state.msg = { text: "Next: " + LEVELS[g.level].name, t: 1.4, good: true }; }
      }
      hud();
      if (g.throws >= THROWS) end();
    },
    drawScene: function (e, st, W, H) {
      TossEngine.sky(e, W, H, "#f3c58e", "#cfe0c6");
      /* pasture fence + barn far away */
      e.fillStyle = "#b5382e"; e.fillRect(250, 150, 60, 44); e.fillStyle = "#f3eee4"; e.fillRect(272, 170, 16, 24);
      e.strokeStyle = "#8a6a44"; e.lineWidth = 3; for (var i = 0; i < 9; i++) { e.beginPath(); e.moveTo(i * 42, 196); e.lineTo(i * 42, 214); e.stroke(); }
      e.beginPath(); e.moveTo(0, 202); e.lineTo(W, 202); e.stroke();
      var lv = g.level;
      if (lv === 0) {
        e.strokeStyle = "#6b4b2e"; e.lineWidth = 2; e.beginPath(); e.moveTo(TGT.x, 40); e.lineTo(TGT.x, TGT.y - 26); e.stroke();
        e.strokeStyle = "#1e1e1e"; e.lineWidth = 9; e.beginPath(); e.ellipse(TGT.x, TGT.y, 24, 26, 0, 0, Math.PI * 2); e.stroke();
      } else if (lv === 1) {
        e.fillStyle = "#6b4b2e"; e.fillRect(TGT.x - 70, TGT.y - 40, 5, 110); e.fillRect(TGT.x + 66, TGT.y - 40, 5, 110);
        e.strokeStyle = "rgba(240,240,240,0.65)"; e.lineWidth = 1;
        for (var x = TGT.x - 66; x < TGT.x + 66; x += 8) { e.beginPath(); e.moveTo(x, TGT.y - 38); e.lineTo(x + 8, TGT.y + 60); e.stroke(); e.beginPath(); e.moveTo(x + 8, TGT.y - 38); e.lineTo(x, TGT.y + 60); e.stroke(); }
        e.fillStyle = "#5e7f4a"; e.fillRect(TGT.x - 18, TGT.y - 12, 36, 24); /* the gap in the net */
        e.strokeStyle = "#fde68a"; e.lineWidth = 2; e.strokeRect(TGT.x - 18, TGT.y - 12, 36, 24);
      } else {
        var c = gapCenter();
        TossEngine.goose(e, c - 26, TGT.y + 10, false); TossEngine.goose(e, c + 26, TGT.y + 10, true);
        e.strokeStyle = "rgba(253,230,138,0.6)"; e.setLineDash([3, 4]); e.beginPath(); e.moveTo(c, TGT.y - 30); e.lineTo(c, TGT.y + 26); e.stroke(); e.setLineDash([]);
      }
    }
  });
  function end() {
    T.setReady(false);
    var r = CrittersPlay.applyResult({ key: KEY, game: "pigskin-toss", score: g.score, prior: CrittersPlay.getBest(KEY), spinAt: GOAL });
    document.getElementById("best").textContent = r.best;
    document.getElementById("overlay-title").textContent = g.hits + " hits · reached the " + LEVELS[g.level].name.toLowerCase();
    document.getElementById("overlay-msg").textContent = "Score " + g.score + ". Swipe up to toss another round.";
    if (window.NameAnimal) NameAnimal.roundEnd(r.earned); /* naming entry + Sophie unlock at the Farm Star */
    startBtn.textContent = "Toss again";
    overlay.classList.remove("hidden");
  }
  startBtn.addEventListener("click", function () {
    if (CrittersPlay.clearWin) CrittersPlay.clearWin();
    g = fresh(); hud(); overlay.classList.add("hidden"); T.setReady(true);
  });
})();
