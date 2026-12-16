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

  /* ---------- v26 (Michael, Dec 16, 2026): each field gets its own funny look ---------- */
  function wEmoji(e, ch, x, y, size) { e.save(); e.font = size + "px serif"; e.textAlign = "center"; e.textBaseline = "alphabetic"; e.fillText(ch, x, y); e.restore(); }
  function wSign(e, x, y, w, l1, l2, tilt) {
    e.save(); e.translate(x, y); e.rotate(tilt || 0);
    e.fillStyle = "#6a4a2c"; e.fillRect(-w / 2 + 5, 6, 3.5, 26 - Math.min(0, y - 200)); e.fillRect(w / 2 - 8, 6, 3.5, 26);
    e.fillStyle = "#c89a62"; e.fillRect(-w / 2, -14, w, 24); e.strokeStyle = "#6a4a2c"; e.lineWidth = 1.4; e.strokeRect(-w / 2, -14, w, 24);
    e.fillStyle = "#3f2a18"; e.textAlign = "center"; e.textBaseline = "middle";
    e.font = "800 6.5px 'DM Sans', sans-serif"; e.fillText(l1, 0, l2 ? -5.5 : -2);
    if (l2) { e.font = "700 5.5px 'DM Sans', sans-serif"; e.fillText(l2, 0, 4); }
    e.restore();
  }
  function wSunflower(e, x, base, h) {
    e.strokeStyle = "#3f7a32"; e.lineWidth = 1.6; e.beginPath(); e.moveTo(x, base); e.lineTo(x, base - h); e.stroke();
    e.fillStyle = "#f2c230"; for (var i = 0; i < 10; i++) { var a = i * 0.628; e.beginPath(); e.ellipse(x + Math.cos(a) * 5, base - h + Math.sin(a) * 5, 3, 1.6, a, 0, 6.3); e.fill(); }
    e.fillStyle = "#6b4426"; e.beginPath(); e.arc(x, base - h, 3, 0, 6.3); e.fill();
  }
  function drawFieldArt(e, FX, FT, t) {
    var id = field.id;
    if (id === "pasture") {
      /* sunny morning: smiling sun, rolling hills, hay bales, cows, butterflies */
      e.fillStyle = "#ffd84d"; e.beginPath(); e.arc(318, 150, 13, 0, 6.3); e.fill();
      e.strokeStyle = "#ffd84d"; e.lineWidth = 1.5; for (var i = 0; i < 10; i++) { var a = i * 0.628 + t * 0.2; e.beginPath(); e.moveTo(318 + Math.cos(a) * 16, 150 + Math.sin(a) * 16); e.lineTo(318 + Math.cos(a) * 20, 150 + Math.sin(a) * 20); e.stroke(); }
      e.fillStyle = "#5a3a10"; e.beginPath(); e.arc(314, 148, 1.3, 0, 6.3); e.arc(322, 148, 1.3, 0, 6.3); e.fill();
      e.strokeStyle = "#5a3a10"; e.lineWidth = 1; e.beginPath(); e.arc(318, 151, 5, 0.3, Math.PI - 0.3); e.stroke();
      e.fillStyle = "#8fbf6a"; e.beginPath(); e.ellipse(60, GROUND - 60, 110, 26, 0, Math.PI, 0); e.ellipse(250, GROUND - 62, 130, 24, 0, Math.PI, 0); e.fill();
      /* hay bales on the left, behind the batter */
      [[14, 12], [36, 10]].forEach(function (b) { e.fillStyle = "#d9b45a"; e.beginPath(); e.arc(b[0], GROUND - b[1] + 2, b[1], 0, 6.3); e.fill(); e.strokeStyle = "#b08a34"; e.lineWidth = 1; e.beginPath(); e.arc(b[0], GROUND - b[1] + 2, b[1] * 0.55, 0, 6.3); e.stroke(); });
      /* cows grazing in the outfield grass, left of the fence */
      wEmoji(e, "\ud83d\udc04", FX - 62, GROUND + 2, 20); wEmoji(e, "\ud83d\udc2e", FX - 36, GROUND + 2, 15);
      /* butterflies */
      for (var k = 0; k < 3; k++) { var bx = 120 + k * 40 + Math.sin(t * 0.8 + k) * 14, by = 200 + k * 22 + Math.cos(t * 1.3 + k) * 8; wEmoji(e, "\ud83e\udd8b", bx, by, 11); }
      wSign(e, 190, 128, 66, "WELCOME TO", "PASTURE LOT", -0.03);
    } else if (id === "barnyard") {
      /* late afternoon: red barn with a rooster on the roof, silo, pig in a puddle */
      e.fillStyle = "rgba(255,236,170,0.9)"; e.beginPath(); e.arc(318, 128, 14, 0, 6.3); e.fill();
      e.fillStyle = "#a8322a"; e.fillRect(6, GROUND - 118, 62, 58);
      e.fillStyle = "#7d221c"; e.beginPath(); e.moveTo(1, GROUND - 116); e.lineTo(37, GROUND - 142); e.lineTo(73, GROUND - 116); e.closePath(); e.fill();
      e.fillStyle = "#f3e6cc"; e.fillRect(27, GROUND - 90, 20, 30); e.strokeStyle = "#a8322a"; e.lineWidth = 1.6; e.beginPath(); e.moveTo(27, GROUND - 90); e.lineTo(47, GROUND - 60); e.moveTo(47, GROUND - 90); e.lineTo(27, GROUND - 60); e.stroke();
      wEmoji(e, "\ud83d\udc13", 37, GROUND - 138 + Math.sin(t * 4) * 1.2, 15);
      e.fillStyle = "#b9b3a6"; e.fillRect(76, GROUND - 126, 16, 66); e.fillStyle = "#8d877b"; e.beginPath(); e.ellipse(84, GROUND - 126, 8, 5, 0, Math.PI, 0); e.fill();
      /* pig cooling off in a mud puddle in front of the barn */
      e.fillStyle = "#6b4d33"; e.beginPath(); e.ellipse(22, GROUND - 2, 20, 5, 0, 0, 6.3); e.fill();
      wEmoji(e, "\ud83d\udc37", 22, GROUND + 1, 17);
      wEmoji(e, "\ud83d\udc07", FX - 30, GROUND + 1, 14);
      e.fillStyle = "#3f2a18"; e.font = "800 6.5px 'DM Sans', sans-serif"; e.textAlign = "center"; if (Math.sin(t * 1.5) > -0.2) e.fillText("COCK-A-DOODLE-DOO!", 60, GROUND - 150);
      wSign(e, 176, 190, 66, "BARNYARD", "NO PIGS ON BASES", 0.03);
    } else if (id === "swampstead") {
      /* golden hour: string lights, picnic table, donkey and bunny fans, laundry on a line */
      e.fillStyle = "#ffcf7a"; e.beginPath(); e.arc(300, 190, 18, 0, 6.3); e.fill();
      e.fillStyle = "#6e7f52"; e.beginPath(); e.ellipse(80, GROUND - 70, 120, 20, 0, Math.PI, 0); e.ellipse(270, GROUND - 72, 110, 18, 0, Math.PI, 0); e.fill();
      /* string lights from the left edge to a pole near the fence */
      e.strokeStyle = "#3a332a"; e.lineWidth = 1; e.beginPath(); e.moveTo(0, 120); e.quadraticCurveTo(FX / 2, 150, FX - 10, 118); e.stroke();
      for (var j = 1; j < 9; j++) { var u = j / 9, lx = u * (FX - 10), ly = (1 - u) * (1 - u) * 120 + 2 * (1 - u) * u * 150 + u * u * 118; e.fillStyle = ["#ffe27a", "#f6a6a6", "#a6d8f6"][j % 3]; e.globalAlpha = 0.7 + 0.3 * Math.abs(Math.sin(t * 2 + j)); e.beginPath(); e.arc(lx, ly + 4, 2.6, 0, 6.3); e.fill(); } e.globalAlpha = 1;
      e.fillStyle = "#5a4632"; e.fillRect(FX - 12, 116, 3, GROUND - 176);
      /* picnic table */
      e.fillStyle = "#8a5a34"; e.fillRect(6, GROUND - 16, 34, 3); e.fillRect(10, GROUND - 13, 2.5, 13); e.fillRect(33, GROUND - 13, 2.5, 13); e.fillRect(2, GROUND - 8, 42, 2.5);
      wEmoji(e, "\ud83e\udd64", 23, GROUND - 17, 9);
      wEmoji(e, "\ud83e\udd8c", FX - 50, GROUND + 2, 18); wEmoji(e, "\ud83d\udc07", FX - 26, GROUND + 1, 13);
      wSign(e, 168, 196, 76, "SWAMPSTEAD YARD", "PICNIC AFTER HOMERS", -0.02);
    } else if (id === "critterglades") {
      /* swamp at dusk: add a fan boat with a waving gator, Spanish moss, fireflies and a bleacher of critter fans */
      e.fillStyle = "rgba(196,206,176,0.55)"; for (var m = 0; m < 4; m++) { e.beginPath(); e.moveTo(238 + m * 3, 150); e.quadraticCurveTo(242 + m * 3, 162, 237 + m * 3, 174); e.lineWidth = 1.2; e.strokeStyle = "rgba(196,206,176,0.55)"; e.stroke(); }
      /* fan boat on the marsh water */
      var bob = Math.sin(t * 1.4) * 1.2;
      e.fillStyle = "#8a8f86"; e.beginPath(); e.arc(300, 262 + bob, 9, 0, 6.3); e.strokeStyle = "#4a4f48"; e.lineWidth = 1; e.stroke();
      e.fillStyle = "#6b5a3e"; e.beginPath(); e.moveTo(284, 268 + bob); e.lineTo(318, 268 + bob); e.lineTo(313, 274 + bob); e.lineTo(288, 274 + bob); e.closePath(); e.fill();
      wEmoji(e, "\ud83d\udc0a", 297, 269 + bob, 13);
      /* fireflies */
      for (var f = 0; f < 10; f++) { var fx = 20 + f * 32 + Math.sin(t * 0.7 + f) * 8, fy = 214 + (f % 3) * 18 + Math.cos(t * 0.9 + f * 2) * 6; e.fillStyle = "rgba(230,255,120," + (0.35 + 0.65 * Math.abs(Math.sin(t * 2 + f))).toFixed(2) + ")"; e.beginPath(); e.arc(fx, fy, 1.7, 0, 6.3); e.fill(); }
      /* bleacher with critter fans on the left */
      e.fillStyle = "#4a3b52"; e.fillRect(2, GROUND - 34, 52, 4); e.fillRect(6, GROUND - 22, 48, 4); e.fillRect(4, GROUND - 30, 2.5, 30); e.fillRect(50, GROUND - 30, 2.5, 30);
      ["\ud83d\udc10", "\ud83d\udc14", "\ud83e\udd86"].forEach(function (c, i) { wEmoji(e, c, 12 + i * 16, GROUND - 35 + Math.sin(t * 3 + i) * 1.2, 12); });
      wEmoji(e, "\ud83d\udc38", 30, GROUND - 23 + Math.sin(t * 3 + 2) * 1.2, 11);
      wSign(e, 120, 222, 78, "CRITTERGLADES", "GATORS BAT LAST", 0.02);
    }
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
    drawFieldArt(e, FX, FT, g.t);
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
