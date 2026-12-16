/* Penalty Kicks: soccer on the Swampstead pitch, in front of the Critterglades (Dec 9, 2026).
   Swipe up from the ball: sideways = aim, swipe length = power. Get it past Goose, the critter goalie.
   10 kicks. Goal = 100, top-corner goal = 150, plus a streak bonus. 600 = Farm Star. */
(function () {
  var KEY = "coc-play-penalty-kicks-best", GOAL = 600, KICKS = 10;
  var GOAL_L = 100, GOAL_R = 240, BAR = 120, LINE = 198, MID = 170;
  var overlay = document.getElementById("overlay"), startBtn = document.getElementById("start-btn");
  var g = fresh();
  /* v27 (Michael, Dec 16, 2026): ONE goalie in goal at a time. Goose and the Goat take turns, swapping after every kick. */
  var SWAP = 0.7; /* seconds for the quick swap between kicks */
  function fresh() { return { kicks: 0, goals: 0, score: 0, streak: 0, kx: MID, dive: null, hop: false, keeper: "goose", swap: null }; }
  function isGoat() { return g.keeper === "goat"; }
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
      g.hop = isGoat() && Math.random() < 0.5;
    },
    update: function (dt, st) {
      if (g.dive) {
        g.kx = Math.max(GOAL_L + 14, Math.min(GOAL_R - 14, g.kx + g.dive.dir * g.dive.speed * dt));
      } else if (!st.ball) {
        g.kx = MID + Math.sin(st.t * 1.6) * 34;
      }
      if (g.swap) { g.swap.t += dt; if (g.swap.t >= SWAP) g.swap = null; }
    },
    judge: function (h, v) {
      var x = MID + h, y = 160 - v;
      if (x < GOAL_L + 4 || x > GOAL_R - 4) return { hit: false, pts: 0, label: x < MID ? "Just wide left" : "Just wide right" };
      if (y < BAR + 2) return { hit: false, pts: 0, label: "Over the bar!" };
      if (v < -40) return { hit: false, pts: 0, label: isGoat() ? "A gentle roller. The Goat scoops it up" : "A gentle roller. Goose scoops it up" };
      if (Math.abs(x - g.kx) < 24 && y > BAR + 6) return { hit: false, pts: 0, label: isGoat() ? "Saved by the Goat! Baa-locked!" : "Saved by Goose!" };
      var corner = Math.abs(h) > 46 && y < BAR + 34;
      return { hit: true, pts: corner ? 150 : 100, label: corner ? "Top corner! GOAL!" : "GOAL!" };
    },
    onResult: function (r) {
      g.kicks += 1; g.dive = null;
      /* swap keepers between kicks (not after the last kick of the round) */
      if (g.kicks < KICKS) {
        var from = g.keeper;
        g.keeper = isGoat() ? "goose" : "goat";
        g.swap = { t: 0, from: from };
        g.kx = MID;
      }
      if (r.hit) { g.goals += 1; g.streak += 1; g.score += r.pts + (g.streak > 1 ? 15 * (g.streak - 1) : 0); }
      else g.streak = 0;
      hud();
      if (g.kicks >= KICKS) end();
    },
    drawScene: function (e, st, W, H) {
      drawStadium(e, W, H, st.t);
      /* goal: cream posts, gold crossbar trim, net */
      e.fillStyle = "rgba(246,240,225,0.12)"; e.fillRect(GOAL_L, BAR, GOAL_R - GOAL_L, LINE - BAR);
      e.strokeStyle = "rgba(246,240,225,0.45)"; e.lineWidth = 1;
      for (var x = GOAL_L; x <= GOAL_R; x += 10) { e.beginPath(); e.moveTo(x, BAR); e.lineTo(x + (x - MID) * 0.06, LINE); e.stroke(); }
      for (var y = BAR; y <= LINE; y += 10) { e.beginPath(); e.moveTo(GOAL_L, y); e.lineTo(GOAL_R, y); e.stroke(); }
      e.fillStyle = "#f6f0e1"; e.fillRect(GOAL_L - 4, BAR - 4, 5, LINE - BAR + 4); e.fillRect(GOAL_R - 1, BAR - 4, 5, LINE - BAR + 4); e.fillRect(GOAL_L - 4, BAR - 4, GOAL_R - GOAL_L + 8, 5);
      e.fillStyle = "#c9a227"; e.fillRect(GOAL_L - 4, BAR - 5, GOAL_R - GOAL_L + 8, 1.5);
      /* One keeper in goal: Goose (green gloves) or the Goat (gold gloves), normal single-goalie size */
      function drawKeeper(who, x, alpha) {
        e.save(); e.globalAlpha = alpha;
        if (who === "goat") {
          e.translate(x, LINE - 12);
          if (g.dive && g.hop) e.rotate(g.dive.dir * 0.35);
          e.scale(1.7, 1.7);
          drawGoatKeeper(e, 0, 0, g.dive ? g.dive.dir > 0 : Math.sin(st.t) > 0);
        } else {
          e.translate(x, LINE - 14); e.scale(1.7, 1.7);
          TossEngine.goose(e, 0, 0, g.dive ? g.dive.dir < 0 : Math.sin(st.t) < 0);
          e.fillStyle = "#1f4d2b"; e.beginPath(); e.arc(-14, -6, 3.2, 0, 6.3); e.fill(); e.beginPath(); e.arc(14, -6, 3.2, 0, 6.3); e.fill();
        }
        e.restore();
      }
      var label = isGoat() ? "THE GOAT · GOALIE" : "GOOSE · GOALIE";
      if (g.swap) {
        /* quick swap: the old keeper jogs out one side, then the new one jogs in; never two in the goal */
        var p = g.swap.t / SWAP, off = GOAL_R + 40;
        if (p < 0.5) { var q = p / 0.5; drawKeeper(g.swap.from, g.kx + (off - g.kx) * q * q, 1 - q * 0.3); label = g.swap.from === "goat" ? "THE GOAT · GOALIE" : "GOOSE · GOALIE"; }
        else { var q2 = (p - 0.5) / 0.5; drawKeeper(g.keeper, off - (off - g.kx) * (1 - (1 - q2) * (1 - q2)), 0.7 + q2 * 0.3); }
      } else drawKeeper(g.keeper, g.kx, 1);
      if (!g.swap) { e.font = "bold 8px 'DM Sans', sans-serif"; e.textAlign = "center"; e.fillStyle = "#f3dc8a"; e.fillText(label, g.kx, LINE + 12); }
      if (g.swap && g.swap.t > SWAP * 0.5) {
        /* short "Goat's in!" / "Goose's in!" banner above the bar */
        var txt = isGoat() ? "Goat's in!" : "Goose's in!";
        e.save(); e.globalAlpha = Math.min(1, (SWAP - g.swap.t) * 4 + 0.2);
        e.font = "700 13px Fraunces, Georgia, serif"; e.textAlign = "center";
        var tw = e.measureText(txt).width + 18;
        e.fillStyle = "rgba(22,56,40,0.88)"; e.fillRect(MID - tw / 2, BAR - 26, tw, 19);
        e.strokeStyle = "#b88a2e"; e.lineWidth = 1; e.strokeRect(MID - tw / 2, BAR - 26, tw, 19);
        e.fillStyle = "#f3dc8a"; e.fillText(txt, MID, BAR - 12);
        e.restore();
      }
    }
  });

  /* ---------- v26: stadiums (same four as Wiffle Derby's fields), each with its own funny look ---------- */
  var STADIUMS = [
    { id: "pasture", name: "Pasture Lot", sub: "Hay bales and nosy cows" },
    { id: "barnyard", name: "Barnyard", sub: "Red barn and a crowing rooster" },
    { id: "swampstead", name: "The Swampstead Yard", sub: "Classic pitch by the Critterglades" },
    { id: "critterglades", name: "Critterglades Classic", sub: "Night game, fireflies and fans" }
  ];
  var STADIUM_KEY = "gold-penalty-stadium-v1", stadium = STADIUMS[2];
  try { var sid = localStorage.getItem(STADIUM_KEY); STADIUMS.forEach(function (f) { if (f.id === sid) stadium = f; }); } catch (e) {}
  var HOR = LINE + 6;
  function emoji(e, ch, x, y, size) { e.font = size + "px serif"; e.textAlign = "center"; e.textBaseline = "alphabetic"; e.fillText(ch, x, y); }
  function woodenSign(e, x, y, w, l1, l2, tilt) {
    e.save(); e.translate(x, y); e.rotate(tilt || 0);
    e.fillStyle = "#6a4a2c"; e.fillRect(-w / 2 + 6, 8, 4, 30); e.fillRect(w / 2 - 10, 8, 4, 30);
    e.fillStyle = "#c89a62"; e.fillRect(-w / 2, -16, w, 28); e.strokeStyle = "#6a4a2c"; e.lineWidth = 1.5; e.strokeRect(-w / 2, -16, w, 28);
    e.fillStyle = "#3f2a18"; e.textAlign = "center"; e.textBaseline = "middle";
    e.font = "800 7px 'DM Sans', sans-serif"; e.fillText(l1, 0, l2 ? -7 : -2);
    if (l2) { e.font = "700 6px 'DM Sans', sans-serif"; e.fillText(l2, 0, 4); }
    e.restore();
  }
  function fence(e, col) { e.fillStyle = col; for (var f = 6; f < 340; f += 48) e.fillRect(f, HOR - 14, 4, 18); e.fillRect(0, HOR - 10, 340, 3); e.fillRect(0, HOR - 3, 340, 3); }
  function pitch(e, H, top, bot, line) {
    var c = e.createLinearGradient(0, HOR, 0, H); c.addColorStop(0, top); c.addColorStop(1, bot);
    e.fillStyle = c; e.fillRect(0, HOR, 340, H - HOR);
    e.fillStyle = "rgba(255,255,255,0.05)"; for (var s = HOR; s < H; s += 36) e.fillRect(0, s, 340, 18);
    e.strokeStyle = line; e.lineWidth = 1.5;
    e.beginPath(); e.moveTo(62, LINE); e.lineTo(40, 300); e.lineTo(300, 300); e.lineTo(278, LINE); e.stroke();
    e.fillStyle = line; e.beginPath(); e.ellipse(170, 330, 3, 1.6, 0, 0, 6.3); e.fill();
  }
  function crowd(e, y, t, cols) {
    for (var i = 0; i < 17; i++) { var x = 10 + i * 20, b = Math.sin(t * 3 + i) * 1.5; e.fillStyle = cols[i % cols.length]; e.beginPath(); e.arc(x, y + b, 6, Math.PI, 0); e.fill(); e.fillRect(x - 6, y + b, 12, 6); }
  }
  function drawStadium(e, W, H, t) {
    var id = stadium.id;
    if (id === "swampstead") {
      if (window.SwampScene) SwampScene.draw(e, W, H, t, { court: "pitch", horizon: HOR, signX: 254, gatorX: 70 });
      return;
    }
    if (id === "pasture") {
      var sky = e.createLinearGradient(0, 0, 0, HOR); sky.addColorStop(0, "#7cc0ea"); sky.addColorStop(1, "#e6f3d8");
      e.fillStyle = sky; e.fillRect(0, 0, W, HOR);
      e.fillStyle = "#ffe27a"; e.beginPath(); e.arc(300, 118, 16, 0, 6.3); e.fill();
      e.fillStyle = "rgba(255,255,255,0.9)"; [[236, 126, 1], [262, 150, 0.7]].forEach(function (c) { e.beginPath(); e.arc(c[0], c[1], 9 * c[2], 0, 6.3); e.arc(c[0] + 10, c[1] - 3, 11 * c[2], 0, 6.3); e.arc(c[0] + 20, c[1], 8 * c[2], 0, 6.3); e.fill(); });
      e.fillStyle = "#8fbf6a"; e.beginPath(); e.ellipse(80, HOR - 22, 120, 22, 0, Math.PI, 0); e.ellipse(260, HOR - 20, 130, 20, 0, Math.PI, 0); e.fill();
      e.fillStyle = "#79ad58"; e.fillRect(0, HOR - 22, W, 22);
      [[22, 1], [50, 0.8], [300, 0.9]].forEach(function (b) { var r = 13 * b[1], y = HOR - 4; e.fillStyle = "#d9b45a"; e.beginPath(); e.arc(b[0], y - r + 4, r, 0, 6.3); e.fill(); e.strokeStyle = "#b08a34"; e.lineWidth = 1; e.beginPath(); e.arc(b[0], y - r + 4, r * 0.55, 0, 6.3); e.stroke(); });
      emoji(e, "\ud83d\udc04", 78, HOR - 14, 22); emoji(e, "\ud83d\udc2e", 112, HOR - 13, 18);
      emoji(e, "\ud83d\udc14", 300, HOR - 24, 14);
      woodenSign(e, 236, HOR - 50, 84, "PASTURE LOT", "COWS WATCH FREE", 0.03);
      fence(e, "#8a6840");
      pitch(e, H, "#4f8a3e", "#3c6f31", "rgba(246,240,225,0.55)");
    } else if (id === "barnyard") {
      var sky2 = e.createLinearGradient(0, 0, 0, HOR); sky2.addColorStop(0, "#f4a86a"); sky2.addColorStop(0.6, "#f8d7a0"); sky2.addColorStop(1, "#f6e8c0");
      e.fillStyle = sky2; e.fillRect(0, 0, W, HOR);
      e.fillStyle = "#a8322a"; e.fillRect(10, HOR - 78, 92, 70);
      e.fillStyle = "#7d221c"; e.beginPath(); e.moveTo(4, HOR - 76); e.lineTo(56, HOR - 112); e.lineTo(108, HOR - 76); e.closePath(); e.fill();
      e.fillStyle = "#f3e6cc"; e.fillRect(42, HOR - 44, 28, 36); e.strokeStyle = "#a8322a"; e.lineWidth = 2; e.beginPath(); e.moveTo(42, HOR - 44); e.lineTo(70, HOR - 8); e.moveTo(70, HOR - 44); e.lineTo(42, HOR - 8); e.stroke();
      e.fillStyle = "#f3e6cc"; e.fillRect(48, HOR - 72, 16, 14);
      emoji(e, "\ud83d\udc13", 56, HOR - 106 + Math.sin(t * 4) * 1.2, 18);
      e.fillStyle = "#3f2a18"; e.font = "800 7px 'DM Sans', sans-serif"; e.textAlign = "left"; e.fillText("COCK-A-DOODLE-GOAL!", 72, HOR - 112);
      e.fillStyle = "#b9b3a6"; e.fillRect(110, HOR - 92, 20, 84); e.fillStyle = "#8d877b"; e.beginPath(); e.ellipse(120, HOR - 92, 10, 6, 0, Math.PI, 0); e.fill();
      emoji(e, "\ud83d\udc37", 160, HOR - 10, 16); emoji(e, "\ud83d\udc07", 196, HOR - 12, 15);
      woodenSign(e, 232, HOR - 50, 92, "BARNYARD", "NO GOATS ON ROOF", -0.03);
      fence(e, "#7a5a3a");
      pitch(e, H, "#5b8a3a", "#456e2c", "rgba(246,240,225,0.6)");
    } else if (id === "critterglades") {
      var sky3 = e.createLinearGradient(0, 0, 0, HOR); sky3.addColorStop(0, "#141a3a"); sky3.addColorStop(0.7, "#3a3566"); sky3.addColorStop(1, "#6b4f78");
      e.fillStyle = sky3; e.fillRect(0, 0, W, HOR);
      e.fillStyle = "#f6f0d0"; e.beginPath(); e.arc(300, 128, 11, 0, 6.3); e.fill(); e.fillStyle = "#3a3566"; e.beginPath(); e.arc(305, 124, 10, 0, 6.3); e.fill();
      e.fillStyle = "#ffffff"; [[170, 122], [200, 140], [250, 112], [330, 150], [150, 150], [225, 160]].forEach(function (p, i) { e.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(t * 1.5 + i)); e.fillRect(p[0], p[1], 1.5, 1.5); }); e.globalAlpha = 1;
      e.fillStyle = "#0f1f1a"; [[20, 120], [64, 90], [290, 100], [326, 130]].forEach(function (c) { e.fillRect(c[0] - 3, HOR - c[1], 6, c[1]); e.beginPath(); e.ellipse(c[0], HOR - c[1] + 8, 20, 10, 0, 0, 6.3); e.ellipse(c[0], HOR - c[1] + 22, 16, 8, 0, 0, 6.3); e.fill(); });
      e.fillStyle = "#2a2440"; e.fillRect(96, HOR - 44, 150, 30);
      crowd(e, HOR - 32, t, ["#d9b84a", "#c9c2b0", "#a8703f", "#e8e2d4"]);
      [[90, 0], [250, 0]].forEach(function (p) { e.fillStyle = "#555"; e.fillRect(p[0] - 1.5, HOR - 80, 3, 66); e.fillStyle = "#fff6c8"; e.fillRect(p[0] - 9, HOR - 88, 18, 9); e.fillStyle = "rgba(255,246,200,0.08)"; e.beginPath(); e.moveTo(p[0] - 9, HOR - 80); e.lineTo(p[0] - 50, HOR); e.lineTo(p[0] + 50, HOR); e.lineTo(p[0] + 9, HOR - 80); e.fill(); });
      woodenSign(e, 170, HOR - 62, 98, "CRITTERGLADES", "HOME OF THE HONK", 0);
      for (var i = 0; i < 9; i++) { var fx = 20 + i * 36 + Math.sin(t * 0.7 + i) * 8, fy = HOR - 4 + Math.cos(t * 0.9 + i * 2) * 6; e.fillStyle = "rgba(230,255,120," + (0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))).toFixed(2) + ")"; e.beginPath(); e.arc(fx, fy, 1.8, 0, 6.3); e.fill(); }
      emoji(e, "\ud83d\udc0a", 312, HOR - 4, 18);
      fence(e, "#4a3a2a");
      pitch(e, H, "#24502f", "#163828", "rgba(246,240,225,0.5)");
    }
  }
  /* v26: the Goat goalie, front view, arms out in gold gloves. (x, y) = middle of the body. */
  function drawGoatKeeper(e, x, y, lookRight) {
    e.save(); e.translate(x, y);
    var COAT = "#c9b79a", COAT_DK = "#a8957a", FACE = "#e6dcc8", HORN = "#8a7656", EDGE = "#5e4d36";
    e.lineCap = "round"; e.lineJoin = "round";
    e.fillStyle = "rgba(0,0,0,0.18)"; e.beginPath(); e.ellipse(0, 15, 14, 3, 0, 0, 6.3); e.fill();
    e.strokeStyle = COAT_DK; e.lineWidth = 3; e.beginPath(); e.moveTo(-5, 6); e.lineTo(-6, 14); e.moveTo(5, 6); e.lineTo(6, 14); e.stroke();
    e.strokeStyle = COAT; e.lineWidth = 4; e.beginPath(); e.moveTo(-7, -3); e.lineTo(-16, -8); e.moveTo(7, -3); e.lineTo(16, -8); e.stroke();
    e.fillStyle = COAT; e.beginPath(); e.ellipse(0, 1, 10, 9, 0, 0, 6.3); e.fill();
    e.fillStyle = "#d9b84a"; e.beginPath(); e.ellipse(0, 2, 7.5, 7, 0, 0, 6.3); e.fill();
    e.strokeStyle = "#1f4d2b"; e.lineWidth = 1; e.stroke();
    e.strokeStyle = HORN; e.lineWidth = 2.6; e.beginPath(); e.moveTo(-3, -19); e.quadraticCurveTo(-8, -25, -11, -21); e.moveTo(3, -19); e.quadraticCurveTo(8, -25, 11, -21); e.stroke();
    e.fillStyle = COAT_DK; e.beginPath(); e.ellipse(-9, -15, 5, 2.2, -0.4, 0, 6.3); e.ellipse(9, -15, 5, 2.2, 0.4, 0, 6.3); e.fill();
    e.fillStyle = FACE; e.beginPath(); e.ellipse(0, -13, 6.5, 7.5, 0, 0, 6.3); e.fill(); e.strokeStyle = EDGE; e.lineWidth = 0.8; e.stroke();
    var dx = lookRight ? 0.8 : -0.8;
    e.fillStyle = "#f2c14e"; e.fillRect(-4.2 + dx * 0.3, -15.5, 3, 2); e.fillRect(1.2 + dx * 0.3, -15.5, 3, 2);
    e.fillStyle = "#111"; e.fillRect(-3.6 + dx, -15.3, 1.8, 1.6); e.fillRect(1.8 + dx, -15.3, 1.8, 1.6);
    e.fillStyle = "#6b5640"; e.fillRect(-1.2, -10, 2.4, 1);
    e.fillStyle = "#efe6d4"; e.beginPath(); e.moveTo(-2.5, -8); e.lineTo(2.5, -8); e.lineTo(0, -3.5); e.closePath(); e.fill();
    e.fillStyle = "#d9b84a"; e.beginPath(); e.arc(-17, -8.5, 3.4, 0, 6.3); e.arc(17, -8.5, 3.4, 0, 6.3); e.fill();
    e.strokeStyle = "#1f4d2b"; e.lineWidth = 0.8; e.beginPath(); e.arc(-17, -8.5, 3.4, 0, 6.3); e.stroke(); e.beginPath(); e.arc(17, -8.5, 3.4, 0, 6.3); e.stroke();
    e.restore();
  }
  var picker = document.createElement("div"); picker.className = "field-picker"; picker.setAttribute("role", "radiogroup"); picker.setAttribute("aria-label", "Pick a stadium");
  picker.innerHTML = '<p class="fp-title">Pick a stadium</p><div class="fp-grid">' + STADIUMS.map(function (f) {
    return '<button type="button" class="fp-btn" role="radio" data-stadium="' + f.id + '"><b>' + f.name + '</b><span>' + f.sub + '</span></button>';
  }).join("") + "</div>";
  startBtn.insertAdjacentElement("beforebegin", picker);
  function syncPicker() { picker.querySelectorAll(".fp-btn").forEach(function (b) { var on = b.getAttribute("data-stadium") === stadium.id; b.classList.toggle("on", on); b.setAttribute("aria-checked", on ? "true" : "false"); }); }
  picker.addEventListener("click", function (ev) {
    var b = ev.target.closest(".fp-btn"); if (!b) return;
    STADIUMS.forEach(function (f) { if (f.id === b.getAttribute("data-stadium")) stadium = f; });
    try { localStorage.setItem(STADIUM_KEY, stadium.id); } catch (e) {}
    syncPicker();
  });
  syncPicker();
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
  window.PenaltyKicks = { get state() { return g; }, get engine() { return T.state; }, stadiums: STADIUMS, get stadium() { return stadium; } };
})();
