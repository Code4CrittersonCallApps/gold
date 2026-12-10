/* Charity Stripe: free throws on the Swampstead court, in front of the Critterglades. */
(function () {
  var KEY = "coc-play-charity-stripe-best", GOAL = 600, SHOTS = 10;
  var RIM = { x: 170, y: 128 };
  var overlay = document.getElementById("overlay"), startBtn = document.getElementById("start-btn");
  var g = { shots: 0, makes: 0, score: 0, streak: 0 };
  document.getElementById("best").textContent = CrittersPlay.getBest(KEY);
  function hud() {
    document.getElementById("score").textContent = g.score;
    document.getElementById("makes").textContent = g.makes + "/" + SHOTS;
    document.getElementById("streak").textContent = g.streak;
  }
  var T = TossEngine({
    ball: "🏀", idealPower: 0.75,
    target: function () { return RIM; },
    judge: function (h, v) {
      var ah = Math.abs(h), av = Math.abs(v);
      if (ah < 6 && av < 7) return { hit: true, pts: 150, label: "Swish!" };
      if (ah < 13 && av < 16) return { hit: true, pts: 100, label: "Bucket!" };
      if (ah < 20 && av < 24) return { hit: false, pts: 0, label: "Rimmed out" };
      if (v > 0) return { hit: false, pts: 0, label: "Long, off the back iron" };
      if (v < -24) return { hit: false, pts: 0, label: "A little short" };
      return { hit: false, pts: 0, label: h > 0 ? "Wide right" : "Wide left" };
    },
    onResult: function (r) {
      g.shots += 1;
      if (r.hit) { g.makes += 1; g.streak += 1; g.score += r.pts + (g.streak > 1 ? 20 * (g.streak - 1) : 0); }
      else g.streak = 0;
      hud();
      if (g.shots >= SHOTS) end();
    },
    drawScene: function (e, st, W, H) {
      /* The Swampstead court in front of the Critterglades (shared scene, drawn once and cached) */
      if (window.SwampScene) SwampScene.draw(e, W, H, st.t, { court: "hoops", horizon: 210, signX: 246, gatorX: 96 });
      else TossEngine.sky(e, W, H, "#9fb7a8", "#c9d8c0");
      e.fillStyle = "rgba(246,240,225,0.95)"; e.fillRect(W / 2 - 70, H - 82, 140, 4); /* the charity stripe */
      e.font = "bold 10px 'DM Sans', sans-serif"; e.textAlign = "center"; e.fillStyle = "#f3dc8a"; e.fillText("CHARITY STRIPE", W / 2, H - 88);
      /* hoop on a post */
      e.fillStyle = "#5a3e26"; e.fillRect(RIM.x - 4, RIM.y - 10, 8, 104);
      e.fillStyle = "#f6f0e1"; e.fillRect(RIM.x - 34, RIM.y - 56, 68, 46);
      e.strokeStyle = "#c9a227"; e.lineWidth = 2; e.strokeRect(RIM.x - 34, RIM.y - 56, 68, 46);
      e.strokeStyle = "#1f4d2b"; e.strokeRect(RIM.x - 14, RIM.y - 36, 28, 22);
      e.font = "bold 8px 'DM Sans', sans-serif"; e.fillStyle = "#1f4d2b"; e.fillText("SWAMPSTEAD", RIM.x, RIM.y - 44);
    },
    drawFront: function (e) {
      e.strokeStyle = "#e0662f"; e.lineWidth = 3; e.beginPath(); e.ellipse(RIM.x, RIM.y, 16, 4, 0, 0, Math.PI * 2); e.stroke();
      e.strokeStyle = "rgba(255,255,255,0.7)"; e.lineWidth = 1;
      for (var i = -2; i <= 2; i++) { e.beginPath(); e.moveTo(RIM.x + i * 7, RIM.y + 2); e.lineTo(RIM.x + i * 4, RIM.y + 20); e.stroke(); }
    }
  });
  function end() {
    T.setReady(false);
    var r = CrittersPlay.applyResult({ key: KEY, game: "charity-stripe", score: g.score, prior: CrittersPlay.getBest(KEY), spinAt: GOAL });
    document.getElementById("best").textContent = r.best;
    document.getElementById("overlay-title").textContent = g.makes + " for " + SHOTS + " at the stripe";
    document.getElementById("overlay-msg").textContent = "Swipe up from the ball to shoot again.";
    if (window.NameAnimal) NameAnimal.roundEnd(r.earned); /* naming entry + Sophie unlock at the Farm Star */
    startBtn.textContent = "Shoot another 10";
    overlay.classList.remove("hidden");
  }
  startBtn.addEventListener("click", function () {
    if (CrittersPlay.clearWin) CrittersPlay.clearWin();
    g = { shots: 0, makes: 0, score: 0, streak: 0 }; hud(); overlay.classList.add("hidden"); T.setReady(true);
  });
})();
