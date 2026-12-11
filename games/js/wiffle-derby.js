/* Wiffle Ball Home Run Derby: tap to swing, send it over the pallet fence into the garden. */
(function () {
  var KEY = "coc-play-wiffle-derby-best", GOAL = 600, PITCHES = 10;
  /* Fields (v13): each has a homemade pallet outfield fence. fenceX = how far the fence is from the plate
     (canvas units), fenceH = pallet stack height in canvas units. A home run = the ball passes fenceX above fenceH.
     dist = how far that fence is in feet, for the "ft" readout. mult = score boost for harder fields. */
  var FIELDS = [
    { id: "pasture", name: "Pasture Lot", desc: "Short and low. Easy homers.", fenceX: 236, fenceH: 50, pallets: 1, dist: 110, sky: ["#8ec5e6", "#f6e2b3"], ground: "#6f9a4f", mult: 1 },
    { id: "barnyard", name: "Barnyard", desc: "Medium fence, medium distance.", fenceX: 262, fenceH: 74, pallets: 2, dist: 150, sky: ["#9fc4dc", "#f3dcae"], ground: "#67914a", mult: 1.25 },
    { id: "swampstead", name: "The Swampstead Yard", desc: "Tall pallet stack, deeper yard.", fenceX: 284, fenceH: 92, pallets: 3, dist: 185, sky: ["#b9c9b4", "#efe0b0"], ground: "#4f7d45", mult: 1.5, carry: 1.12 },
    { id: "critterglades", name: "Critterglades Classic", desc: "Tallest fence, farthest yard, swamp at dusk.", fenceX: 302, fenceH: 106, pallets: 4, dist: 220, sky: ["#5d4a6e", "#e8a878"], ground: "#3f6b45", mult: 2, carry: 1.3 }
  ];
  var FIELD_KEY = "gold-wiffle-field-v1", field = FIELDS[1];
  try { var fid = localStorage.getItem(FIELD_KEY); FIELDS.forEach(function (f) { if (f.id === fid) field = f; }); } catch (e) {}
  var W = 340, H = 440, GROUND = 360, PLATE = 92;
  var FENCE_W = 50;
  function FENCE_X() { return field.fenceX - FENCE_W; } /* left (front) face of the pallet fence */
  function FENCE_TOP() { return GROUND - field.fenceH; }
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
    /* v13 fields: well-timed swings carry farther on the deeper fields, so every field's fence can be cleared */
    var carry = field.carry || 1; v *= carry;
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
      if (!b.passed && b.x >= FENCE_X()) {
        b.passed = true;
        if (b.y < FENCE_TOP()) { b.hr = true; var d = Math.round(field.dist + b.q * 70 + Math.random() * 20); g.score += Math.round((100 + (d - field.dist) * 0.6) * field.mult); say("Home run! " + d + " ft into the garden", true); }
        else { b.vx = -b.vx * 0.3; b.x = FENCE_X() - 1; say("Off the pallet fence", false); }
      }
      if (b.y >= GROUND - 4 || b.x > W + 20) {
        if (!b.hr && !b.passed) { g.score += 20; say(b.q > 0.7 ? "Line drive! Just short" : "Base hit", false); }
        done(b.hr ? "hr" : "hit");
      }
    }
  }
  /* Canada goose pitcher, side view facing left. (x, y) = feet on the ground. */
  function drawGoosePitcher(e, x, y, s, pitching) {
    e.save(); e.translate(x, y); e.scale(s, s);
    var BODY = "#8a7a63", BODY_DK = "#6e604d", BREAST = "#b3a48c", BLACK = "#161616", STRAP = "#f7f5ef";
    e.lineCap = "round"; e.lineJoin = "round";
    /* shadow */
    e.fillStyle = "rgba(0,0,0,0.18)"; e.beginPath(); e.ellipse(0, 1, 17, 3, 0, 0, 6.3); e.fill();
    /* legs and feet */
    e.strokeStyle = BLACK; e.lineWidth = 2; e.beginPath(); e.moveTo(-2, -8); e.lineTo(-3, -1); e.moveTo(4, -8); e.lineTo(4, -1); e.stroke();
    e.lineWidth = 1.6; e.beginPath(); e.moveTo(-3, -1); e.lineTo(-8, -0.5); e.moveTo(4, -1); e.lineTo(-1, -0.5); e.stroke();
    /* tail */
    e.fillStyle = "#3a332a"; e.beginPath(); e.moveTo(10, -20); e.quadraticCurveTo(20, -24, 22, -21); e.quadraticCurveTo(18, -15, 11, -13); e.closePath(); e.fill();
    /* body */
    e.fillStyle = BODY; e.beginPath(); e.ellipse(1, -16, 15, 9, -0.08, 0, 6.3); e.fill();
    /* breast / underside, lighter */
    e.fillStyle = BREAST; e.beginPath(); e.ellipse(-6, -13, 7, 5.5, 0.2, 0, 6.3); e.fill();
    /* folded wing with feather lines */
    e.fillStyle = BODY_DK; e.beginPath(); e.ellipse(3, -17, 10, 5.5, -0.12, 0, 6.3); e.fill();
    e.strokeStyle = "rgba(240,232,214,0.45)"; e.lineWidth = 0.8;
    for (var i = 0; i < 3; i++) { e.beginPath(); e.moveTo(-3 + i * 4, -19.5); e.quadraticCurveTo(2 + i * 4, -16, 8 + i * 3.2, -15.5); e.stroke(); }
    /* neck: long, slightly S-curved, black */
    e.strokeStyle = BLACK; e.lineWidth = 4.6; e.beginPath(); e.moveTo(-8, -20); e.quadraticCurveTo(-12, -30, -9, -38); e.stroke();
    /* head */
    e.fillStyle = BLACK; e.beginPath(); e.ellipse(-9.5, -40, 5.2, 4.2, -0.15, 0, 6.3); e.fill();
    /* bill */
    e.beginPath(); e.moveTo(-14, -41.5); e.lineTo(-20, -39.8); e.lineTo(-14, -38); e.closePath(); e.fill();
    /* white chinstrap: band from under the eye, down the cheek, across the throat */
    e.strokeStyle = STRAP; e.lineWidth = 2; e.beginPath(); e.moveTo(-12.6, -41.2); e.quadraticCurveTo(-10.5, -36.2, -6.2, -38.2); e.stroke();
    /* eye */
    e.fillStyle = "#e8e2d4"; e.beginPath(); e.arc(-11, -41.3, 0.9, 0, 6.3); e.fill();
    e.fillStyle = "#000"; e.beginPath(); e.arc(-11.1, -41.3, 0.5, 0, 6.3); e.fill();
    /* wing lifts a little on the pitch, holding a wiffle ball ready */
    e.fillStyle = "#fff"; e.beginPath(); e.arc(-12.5, pitching ? -19 : -17.5, 2.4, 0, 6.3); e.fill();
    e.fillStyle = "#bbb"; e.beginPath(); e.arc(-13.2, pitching ? -19.4 : -17.9, 0.5, 0, 6.3); e.fill();
    e.restore();
  }
  function draw() {
    var e = ctx;
    var FX = FENCE_X(), FT = FENCE_TOP();
    var sky = e.createLinearGradient(0, 0, 0, GROUND); sky.addColorStop(0, field.sky[0]); sky.addColorStop(1, field.sky[1]);
    e.fillStyle = sky; e.fillRect(0, 0, W, H);
    if (field.id === "critterglades") {
      /* swamp at dusk: cypress silhouettes, marsh water, gator eyes */
      e.fillStyle = "rgba(40,60,45,0.75)";
      [[250, 70], [300, 50], [330, 80]].forEach(function (c) { e.beginPath(); e.moveTo(c[0] - 7, 250); e.quadraticCurveTo(c[0] - 2, 200, c[0] - 2, c[1] + 14); e.lineTo(c[0] + 2, c[1] + 14); e.quadraticCurveTo(c[0] + 2, 200, c[0] + 7, 250); e.fill();
        [[-12, 4, 14, 6], [8, 0, 13, 6], [0, -8, 12, 6]].forEach(function (q) { e.beginPath(); e.ellipse(c[0] + q[0], c[1] + q[1] + 8, q[2], q[3], 0, 0, 6.3); e.fill(); }); });
      e.fillStyle = "rgba(70,110,100,0.8)"; e.fillRect(FX + 12, 262, W - FX, GROUND - 262);
      e.fillStyle = "#e9d36a"; var blink = (g.t % 4) > 3.8; if (!blink) { e.beginPath(); e.arc(FX + 24, 276, 2, 0, 6.3); e.arc(FX + 32, 276, 2, 0, 6.3); e.fill(); }
    } else {
      e.fillStyle = "rgba(255,255,255,0.8)"; e.beginPath(); e.arc(250, 60, 14, 0, 6.3); e.arc(270, 54, 18, 0, 6.3); e.arc(290, 62, 12, 0, 6.3); e.fill();
    }
    e.fillStyle = field.ground; e.fillRect(0, GROUND, W, H - GROUND);
    e.fillStyle = "#b08a5a"; e.beginPath(); e.ellipse(PLATE, GROUND + 6, 40, 8, 0, 0, 6.3); e.fill(); /* infield dirt */
    e.fillStyle = "#fff"; e.beginPath(); e.moveTo(PLATE - 7, GROUND + 4); e.lineTo(PLATE + 7, GROUND + 4); e.lineTo(PLATE + 7, GROUND + 8); e.lineTo(PLATE, GROUND + 11); e.lineTo(PLATE - 7, GROUND + 8); e.fill();
    /* beyond the fence */
    if (field.id !== "critterglades") {
      e.fillStyle = "#5b4630"; e.fillRect(FX + pw + 4, GROUND - 6, W - FX - pw, 10);
      ["\ud83c\udf45", "\ud83e\udd6c", "\ud83c\udf3d"].forEach(function (v, i) { if (FX + pw + 12 + i * 14 < W - 4) { e.font = "13px serif"; e.textAlign = "center"; e.fillText(v, FX + pw + 12 + i * 14, GROUND - 10); } });
    }
    /* homemade pallet fence, front view: each pallet = vertical deck boards on two horizontal stringers,
       stacked on top of each other (1 to 4 pallets high). The ball must clear the top of the stack. */
    var pw = FENCE_W, n = field.pallets, ph = field.fenceH / n, L = FX;
    e.fillStyle = "rgba(0,0,0,0.18)"; e.fillRect(L + 3, FT + 3, pw, GROUND - FT);
    for (var k = 0; k < n; k++) {
      var y0 = GROUND - (k + 1) * ph, y1 = GROUND - k * ph;
      var boards = 5, bw = (pw - 4) / boards;
      for (var bi = 0; bi < boards; bi++) {
        e.fillStyle = (bi + k) % 2 ? "#c79b62" : "#bd8f57";
        e.fillRect(L + 2 + bi * bw + 0.6, y0 + 1, bw - 1.2, ph - 2);
        e.fillStyle = "rgba(90,60,30,0.25)"; e.fillRect(L + 2 + bi * bw + bw * 0.5, y0 + 2, 0.8, ph - 4); /* grain */
      }
      e.fillStyle = "#9c7242"; /* horizontal stringers top + bottom of this pallet */
      e.fillRect(L, y0 + ph * 0.12, pw, Math.max(3, ph * 0.16));
      e.fillRect(L, y1 - ph * 0.28, pw, Math.max(3, ph * 0.16));
      e.fillStyle = "rgba(60,40,20,0.35)";
      e.fillRect(L, y0 + ph * 0.12 + Math.max(3, ph * 0.16) - 1, pw, 1);
      e.strokeStyle = "#6e4c2a"; e.lineWidth = 1.2; e.strokeRect(L, y0, pw, ph);
      e.fillStyle = "#4a3320"; /* nail heads */
      [L + 4, L + pw / 2, L + pw - 4].forEach(function (nx) { e.fillRect(nx - 0.7, y0 + ph * 0.12 + 1.5, 1.4, 1.4); e.fillRect(nx - 0.7, y1 - ph * 0.28 + 1.5, 1.4, 1.4); });
    }
    var lx = Math.max(60, Math.min(L + pw / 2, W - 62));
    e.fillStyle = field.id === "critterglades" ? "#f6e7c8" : "#3f2f1c"; e.textAlign = "center";
    e.font = "bold 8px 'DM Sans', sans-serif"; e.fillText(field.name.toUpperCase(), lx, FT - 8);
    e.font = "700 7px 'DM Sans', sans-serif"; e.fillText(field.dist + " FT", lx, FT - 18);
    /* v21: pitcher: a Canada goose (black head and neck, white chinstrap, brown-gray body), facing the batter.
       Drawn in canvas strokes like the other critters. It stands past the pallet fence; on the deepest field the strip past
       the fence is narrow, so the goose is scaled down to fit. */
    var right = FENCE_X() + FENCE_W, gap = W - right;
    if (gap > 24) {
      var gs = Math.min(1, gap / 40), gx = right + gap / 2 + 2 * gs;
      drawGoosePitcher(e, gx, GROUND, gs, g.ball && g.ball.mode === "pitch");
      if (gs > 0.8) {
        e.fillStyle = field.id === "critterglades" ? "#f6e7c8" : "#2f4a24"; e.textAlign = "center";
        e.font = "700 6px 'DM Sans', sans-serif"; e.fillText("EMILIO", gx - 2 * gs, GROUND - 50 * gs); /* v22: the Canada goose pitcher is Emilio */
      }
    }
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
  /* Field picker (start screen): four fields, all open. */
  var picker = document.createElement("div"); picker.className = "field-picker"; picker.setAttribute("role", "radiogroup"); picker.setAttribute("aria-label", "Pick a field");
  picker.innerHTML = '<p class="fp-title">Pick a field</p><div class="fp-grid">' + FIELDS.map(function (f) {
    return '<button type="button" class="fp-btn" role="radio" data-field="' + f.id + '"><b>' + f.name + '</b><span>' + f.dist + ' ft \u00b7 ' + f.pallets + ' pallet' + (f.pallets > 1 ? "s" : "") + ' high</span></button>';
  }).join("") + "</div>";
  startBtn.insertAdjacentElement("beforebegin", picker);
  function syncPicker() { picker.querySelectorAll(".fp-btn").forEach(function (b) { var on = b.getAttribute("data-field") === field.id; b.classList.toggle("on", on); b.setAttribute("aria-checked", on ? "true" : "false"); }); }
  picker.addEventListener("click", function (ev) {
    var b = ev.target.closest(".fp-btn"); if (!b) return;
    FIELDS.forEach(function (f) { if (f.id === b.getAttribute("data-field")) field = f; });
    try { localStorage.setItem(FIELD_KEY, field.id); } catch (e) {}
    syncPicker();
  });
  syncPicker();
  startBtn.addEventListener("click", function () {
    if (CrittersPlay.clearWin) CrittersPlay.clearWin();
    g = fresh(); hud(); overlay.classList.add("hidden"); running = true; last = 0;
  });
  window.Wiffle = { get state() { return g; }, swing: swing, PLATE: PLATE, fields: FIELDS, get field() { return field; } };
  requestAnimationFrame(loop);
})();
