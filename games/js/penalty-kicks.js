/* Penalty Kicks: soccer on the Swampstead pitch, in front of the Critterglades (Dec 9, 2026).
   Swipe up from the ball: sideways = aim, swipe length = power. Get it past Goose, the critter goalie.
   10 kicks. Goal = 100, top-corner goal = 150, plus a streak bonus. 600 = Farm Star. */
(function () {
  var KEY = "coc-play-penalty-kicks-best", GOAL = 600, KICKS = 10;
  var GOAL_L = 100, GOAL_R = 240, BAR = 120, LINE = 198, MID = 170;
  var overlay = document.getElementById("overlay"), startBtn = document.getElementById("start-btn");
  var g = fresh();
  function fresh() { return { kicks: 0, goals: 0, score: 0, streak: 0, kx: MID, dive: null }; }
  document.getElementById("best").textContent = CrittersPlay.getBest(KEY);
  function hud() {
    document.getElementById("score").textContent = g.score;
    document.getElementById("goals").textContent = g.goals + "/" + KICKS;
    document.getElementById("streak").textContent = g.streak;
  }
  var T = TossEngine({
    ball: "\u26BD", idealPower: 0.72,
    target: function () { return { x: MID, y: 160 }; },
    onThrow: function (st) {
      /* Goose guesses: sometimes the right way, sometimes not. */
      var shotX = st.ball.to.x, side = Math.sign(shotX - g.kx) || 1;
      var dir = Math.random() < 0.38 ? side : -side; /* guesses the right way a bit over a third of the time */
      g.dive = { dir: dir, speed: 105 + Math.random() * 40 };
    },
    update: function (dt, st) {
      if (g.dive) { g.kx = Math.max(GOAL_L + 14, Math.min(GOAL_R - 14, g.kx + g.dive.dir * g.dive.speed * dt)); }
      else if (!st.ball) g.kx = MID + Math.sin(st.t * 1.6) * 34;
    },
    judge: function (h, v) {
      var x = MID + h, y = 160 - v;
      if (x < GOAL_L + 4 || x > GOAL_R - 4) return { hit: false, pts: 0, label: x < MID ? "Just wide left" : "Just wide right" };
      if (y < BAR + 2) return { hit: false, pts: 0, label: "Over the bar!" };
      if (v < -40) return { hit: false, pts: 0, label: "A gentle roller. Goose scoops it up" };
      if (Math.abs(x - g.kx) < 24 && y > BAR + 6) return { hit: false, pts: 0, label: "Saved by Goose!" };
      var corner = Math.abs(h) > 46 && y < BAR + 34;
      return { hit: true, pts: corner ? 150 : 100, label: corner ? "Top corner! GOAL!" : "GOAL!" };
    },
    onResult: function (r) {
      g.kicks += 1; g.dive = null;
      if (r.hit) { g.goals += 1; g.streak += 1; g.score += r.pts + (g.streak > 1 ? 15 * (g.streak - 1) : 0); }
      else g.streak = 0;
      hud();
      if (g.kicks >= KICKS) end();
    },
    drawScene: function (e, st, W, H) {
      if (window.SwampScene) SwampScene.draw(e, W, H, st.t, { court: "pitch", horizon: LINE + 6, signX: 254, gatorX: 70 });
      /* goal: cream posts, gold crossbar trim, net */
      e.fillStyle = "rgba(246,240,225,0.12)"; e.fillRect(GOAL_L, BAR, GOAL_R - GOAL_L, LINE - BAR);
      e.strokeStyle = "rgba(246,240,225,0.45)"; e.lineWidth = 1;
      for (var x = GOAL_L; x <= GOAL_R; x += 10) { e.beginPath(); e.moveTo(x, BAR); e.lineTo(x + (x - MID) * 0.06, LINE); e.stroke(); }
      for (var y = BAR; y <= LINE; y += 10) { e.beginPath(); e.moveTo(GOAL_L, y); e.lineTo(GOAL_R, y); e.stroke(); }
      e.fillStyle = "#f6f0e1"; e.fillRect(GOAL_L - 4, BAR - 4, 5, LINE - BAR + 4); e.fillRect(GOAL_R - 1, BAR - 4, 5, LINE - BAR + 4); e.fillRect(GOAL_L - 4, BAR - 4, GOAL_R - GOAL_L + 8, 5);
      e.fillStyle = "#c9a227"; e.fillRect(GOAL_L - 4, BAR - 5, GOAL_R - GOAL_L + 8, 1.5);
      /* Goose the goalie, in green gloves */
      e.save(); e.translate(g.kx, LINE - 14); e.scale(1.7, 1.7);
      TossEngine.goose(e, 0, 0, g.dive ? g.dive.dir < 0 : Math.sin(st.t) < 0);
      e.fillStyle = "#1f4d2b"; e.beginPath(); e.arc(-14, -6, 3.2, 0, 6.3); e.fill(); e.beginPath(); e.arc(14, -6, 3.2, 0, 6.3); e.fill();
      e.restore();
      e.font = "bold 8px 'DM Sans', sans-serif"; e.textAlign = "center"; e.fillStyle = "#f3dc8a"; e.fillText("GOOSE \u00b7 GOALIE", g.kx, LINE + 12);
    }
  });
  function end() {
    T.setReady(false);
    var r = CrittersPlay.applyResult({ key: KEY, game: "penalty-kicks", score: g.score, prior: CrittersPlay.getBest(KEY), spinAt: GOAL });
    document.getElementById("best").textContent = r.best;
    document.getElementById("overlay-title").textContent = g.goals + " goal" + (g.goals === 1 ? "" : "s") + " from " + KICKS + " kicks";
    document.getElementById("overlay-msg").textContent = "Nice kicking! Want to take 10 more?";
    if (window.NameAnimal) NameAnimal.roundEnd(r.earned);
    startBtn.textContent = "Kick 10 more";
    overlay.classList.remove("hidden");
  }
  startBtn.addEventListener("click", function () {
    if (CrittersPlay.clearWin) CrittersPlay.clearWin();
    g = fresh(); hud(); overlay.classList.add("hidden"); T.setReady(true);
  });
  window.PenaltyKicks = { get state() { return g; } };
})();
