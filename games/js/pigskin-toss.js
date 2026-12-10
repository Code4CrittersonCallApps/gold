/* Pigskin Toss (football), v19: tire, then a gap in the poultry netting, then between two bantams,
   then between two Seramas (the tightest gap). The defenders get smaller as the gap gets smaller.
   The geese stay in soccer only (Goose the goalie). Each level shows one short line on why it is harder. */
(function () {
  var KEY = "coc-play-pigskin-toss-best", GOAL = 600, THROWS = 14;
  var LEVELS = [
    { name: "Tire", pts: 100, hitsToNext: 2,
      note: "Level 1 \u00b7 Tire: a big round target to warm up. Aim for the middle of the ring." },
    { name: "Poultry net", pts: 150, hitsToNext: 2,
      note: "Level 2 \u00b7 Poultry netting: its holes are tiny to keep foxes and raccoons out of the coop. We cut one small gap to test your aim." },
    { name: "Bantam gap", pts: 200, hitsToNext: 2,
      note: "Level 3 \u00b7 Bantams: mini chickens, about a quarter the size of a regular hen, so the gap between them is narrow." },
    { name: "Serama gap", pts: 250, hitsToNext: 99,
      note: "Level 4 \u00b7 Seramas: the smallest chicken breed in the world, so this is the tightest gap of all." }
  ];
  /* half-width of the gap a throw must fit through, per level (canvas units) */
  var GAP = [0, 16, 12, 8];
  var TGT = { x: 170, y: 140 };
  var overlay = document.getElementById("overlay"), startBtn = document.getElementById("start-btn");
  var noteEl = document.getElementById("level-note");
  var g;
  function fresh() { return { throws: 0, score: 0, level: 0, levelHits: 0, hits: 0, sway: 0 }; }
  g = fresh();
  document.getElementById("best").textContent = CrittersPlay.getBest(KEY);
  function hud() {
    document.getElementById("score").textContent = g.score;
    document.getElementById("target").textContent = LEVELS[g.level].name;
    document.getElementById("throws").textContent = g.throws + "/" + THROWS;
    if (noteEl) noteEl.textContent = LEVELS[g.level].note;
  }
  hud();
  function moving() { return g.level >= 2; }
  function gapCenter() { return moving() ? TGT.x + g.sway : TGT.x; }
  var T = TossEngine({
    ball: "\uD83C\uDFC8", idealPower: 0.75,
    target: function () { return TGT; },
    update: function (dt, st) { g.sway = Math.sin(st.t * (g.level === 3 ? 1.3 : 1.1)) * (g.level === 3 ? 34 : 40); },
    judge: function (h, v) {
      var lv = g.level, dx = (TGT.x + h) - gapCenter(), av = Math.abs(v);
      if (lv === 0) { var d = Math.hypot(dx, v); return d < 18 ? { hit: true, label: d < 8 ? "Dead center!" : "Through the tire!" } : { hit: false, label: d < 28 ? "Clanked the tire" : "Missed the tire" }; }
      if (lv === 1) return Math.abs(dx) < GAP[1] && av < 11 ? { hit: true, label: "Through the gap!" } : { hit: false, label: "Bounced off the netting" };
      if (lv === 2) return Math.abs(dx) < GAP[2] && av < 22 ? { hit: true, label: "Right between the bantams!" } : { hit: false, label: "Bawk! The bantams blocked it" };
      return Math.abs(dx) < GAP[3] && av < 18 ? { hit: true, label: "Threaded the Seramas!" } : { hit: false, label: "So close! Tiny gap" };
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
        e.fillStyle = "#5e7f4a"; e.fillRect(TGT.x - 18, TGT.y - 12, 36, 24); /* the gap in the netting */
        e.strokeStyle = "#fde68a"; e.lineWidth = 2; e.strokeRect(TGT.x - 18, TGT.y - 12, 36, 24);
      } else {
        /* two chicken defenders; the gap between them shrinks with the bird size */
        var c = gapCenter(), serama = lv === 3, half = GAP[lv] + (serama ? 9 : 14), size = serama ? 0.62 : 1;
        TossEngine.chicken(e, c - half, TGT.y + 14, false, size, serama ? "serama" : "bantam");
        TossEngine.chicken(e, c + half, TGT.y + 14, true, size, serama ? "serama" : "bantam");
        e.strokeStyle = "rgba(253,230,138,0.6)"; e.setLineDash([3, 4]); e.beginPath(); e.moveTo(c, TGT.y - 24); e.lineTo(c, TGT.y + 30); e.stroke(); e.setLineDash([]);
        e.font = "bold 8px 'DM Sans', sans-serif"; e.textAlign = "center"; e.fillStyle = "#fff8e1";
        e.fillText(serama ? "SERAMAS \u00b7 TIGHTEST GAP" : "BANTAMS \u00b7 NARROW GAP", c, TGT.y + 44);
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
