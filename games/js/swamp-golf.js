/* Swamp Golf: three-hole mini golf on the Swampstead green, ringed by the Critterglades (Dec 9, 2026).
   Pull back from the ball like a slingshot and let go: direction = aim, pull length = power.
   Water = one extra stroke, back to where you hit from. Fewer strokes = more points. 600 = Farm Star. */
(function () {
  var KEY = "coc-play-swamp-golf-best", GOAL = 600, MAX_STROKES = 6;
  var PTS = [0, 300, 240, 170, 110, 60, 30];
  var W = 340, H = 440, F = { x: 12, y: 112, w: 316, h: 318 }, CUP_R = 8, BALL_R = 5.5;
  var HOLES = [
    { name: "Cypress Straight", par: 2, tee: { x: 170, y: 398 }, cup: { x: 170, y: 150 },
      walls: [{ x: 104, y: 268, w: 132, h: 11 }], water: [{ k: "e", x: 52, y: 200, rx: 26, ry: 40 }, { k: "e", x: 290, y: 330, rx: 22, ry: 30 }], gator: 0 },
    { name: "Lily Pond Bend", par: 3, tee: { x: 58, y: 396 }, cup: { x: 278, y: 152 },
      walls: [{ x: 214, y: 210, w: 11, h: 110 }], water: [{ k: "e", x: 150, y: 262, rx: 56, ry: 46 }], gator: 0 },
    { name: "Gator Bridge", par: 3, tee: { x: 170, y: 404 }, cup: { x: 170, y: 146 },
      walls: [{ x: 132, y: 246, w: 8, h: 60 }, { x: 200, y: 246, w: 8, h: 60 }],
      water: [{ k: "r", x: 12, y: 250, w: 120, h: 52 }, { k: "r", x: 208, y: 250, w: 120, h: 52 }], gator: 1, bridge: { x: 140, y: 246, w: 60, h: 60 } }
  ];
  var canvas = document.getElementById("canvas");
  var ctx = window.CrittersPlay && CrittersPlay.hiDPI ? CrittersPlay.hiDPI(canvas, W, H) : canvas.getContext("2d");
  var overlay = document.getElementById("overlay"), startBtn = document.getElementById("start-btn");
  var g = fresh(), drag = null, msg = null, t = 0, last = 0, cache = {}, dprNow = 0;
  function fresh() { return { hole: 0, strokes: 0, total: 0, score: 0, ball: null, prev: null, ready: false, sinking: 0, cards: [] }; }
  document.getElementById("best").textContent = CrittersPlay.getBest(KEY);
  function hud() {
    document.getElementById("score").textContent = g.score;
    document.getElementById("hole").textContent = Math.min(g.hole + 1, 3) + "/3";
    document.getElementById("strokes").textContent = g.strokes;
  }
  function placeBall(p) { g.ball = { x: p.x, y: p.y, vx: 0, vy: 0, moving: false }; }
  function toCanvas(ev) { var r = canvas.getBoundingClientRect(); return { x: (ev.clientX - r.left) * W / r.width, y: (ev.clientY - r.top) * H / r.height }; }
  function inWater(x, y) {
    var w = HOLES[g.hole].water;
    for (var i = 0; i < w.length; i++) {
      var o = w[i];
      if (o.k === "e") { var dx = (x - o.x) / o.rx, dy = (y - o.y) / o.ry; if (dx * dx + dy * dy < 1) return true; }
      else if (x > o.x && x < o.x + o.w && y > o.y && y < o.y + o.h) return true;
    }
    return false;
  }
  function hitWall(x, y) {
    if (x < F.x + BALL_R || x > F.x + F.w - BALL_R || y < F.y + BALL_R || y > F.y + F.h - BALL_R) return true;
    var ws = HOLES[g.hole].walls;
    for (var i = 0; i < ws.length; i++) { var r = ws[i]; if (x > r.x - BALL_R && x < r.x + r.w + BALL_R && y > r.y - BALL_R && y < r.y + r.h + BALL_R) return true; }
    return false;
  }
  canvas.addEventListener("pointerdown", function (ev) {
    if (!g.ready || !g.ball || g.ball.moving || g.ball.splash || g.sinking) return;
    var p = toCanvas(ev);
    if (Math.hypot(p.x - g.ball.x, p.y - g.ball.y) < 70) { drag = { x: p.x, y: p.y, x0: p.x, y0: p.y }; canvas.setPointerCapture(ev.pointerId); ev.preventDefault(); }
  });
  canvas.addEventListener("pointermove", function (ev) { if (drag) { var p = toCanvas(ev); drag.x = p.x; drag.y = p.y; } });
  canvas.addEventListener("pointerup", function () {
    if (!drag) return;
    var dx = drag.x0 - drag.x, dy = drag.y0 - drag.y, len = Math.hypot(dx, dy); drag = null;
    if (len < 10) { msg = { text: "Pull back from the ball", t: 1.1 }; return; }
    var power = Math.min(len, 120) / 120;
    hit(dx / len * power * 470, dy / len * power * 470);
  });
  canvas.addEventListener("pointercancel", function () { drag = null; });
  function hit(vx, vy) {
    if (!g.ready || !g.ball || g.ball.moving || g.ball.splash || g.sinking) return false;
    g.prev = { x: g.ball.x, y: g.ball.y };
    g.ball.vx = vx; g.ball.vy = vy; g.ball.moving = true; g.strokes += 1; hud();
    return true;
  }
  function holeDone(sunk) {
    var pts = sunk ? PTS[Math.min(g.strokes, MAX_STROKES)] : 15;
    g.score += pts; g.total += g.strokes; g.cards.push(g.strokes);
    msg = { text: sunk ? (g.strokes === 1 ? "Hole in one!" : g.strokes <= HOLES[g.hole].par ? "In the cup! +" + pts : "In it goes! +" + pts) : "Nice try! Picked up. +15", t: 1.6, good: sunk };
    hud();
    setTimeout(function () {
      g.hole += 1;
      if (g.hole >= HOLES.length) { end(); return; }
      g.strokes = 0; placeBall(HOLES[g.hole].tee); g.sinking = 0; hud();
      msg = { text: "Hole " + (g.hole + 1) + ": " + HOLES[g.hole].name, t: 1.4 };
    }, 1300);
  }
  function update(dt) {
    t += dt;
    if (msg) { msg.t -= dt; if (msg.t <= 0) msg = null; }
    var b = g.ball; if (!b) return;
    if (g.sinking) { g.sinking += dt; return; }
    if (!b.moving) return;
    var steps = 4, h = dt / steps, cup = HOLES[g.hole].cup;
    for (var s = 0; s < steps; s++) {
      var nx = b.x + b.vx * h;
      if (hitWall(nx, b.y)) b.vx *= -0.72; else b.x = nx;
      var ny = b.y + b.vy * h;
      if (hitWall(b.x, ny)) b.vy *= -0.72; else b.y = ny;
      var k = Math.exp(-1.25 * h); b.vx *= k; b.vy *= k;
      var sp = Math.hypot(b.vx, b.vy);
      if (sp < 90) { var f = Math.max(0, 1 - 160 * h / Math.max(sp, 1)); b.vx *= f; b.vy *= f; }
      var dc = Math.hypot(b.x - cup.x, b.y - cup.y);
      if (dc < CUP_R && sp < 260) { b.x = cup.x; b.y = cup.y; b.moving = false; g.sinking = 0.001; holeDone(true); return; }
      if (dc < CUP_R + 10 && sp < 200) { b.vx += (cup.x - b.x) * 2.2 * h * 10; b.vy += (cup.y - b.y) * 2.2 * h * 10; } /* gentle lip pull */
      if (inWater(b.x, b.y)) {
        b.moving = false; g.strokes += 1; hud();
        msg = { text: "Splash! +1 stroke", t: 1.3 };
        var back = g.prev; setTimeout(function () { if (g.ball) placeBall(back); }, 500);
        b.splash = 0.001;
        if (g.strokes >= MAX_STROKES) { g.sinking = 0.001; holeDone(false); }
        return;
      }
      if (Math.hypot(b.vx, b.vy) < 6) { b.vx = b.vy = 0; b.moving = false; if (g.strokes >= MAX_STROKES) { g.sinking = 0.001; holeDone(false); } return; }
    }
  }
  /* ---------- drawing ---------- */
  function wood(e, x, y, w, h) {
    e.fillStyle = "#6b4a2b"; e.fillRect(x, y, w, h);
    e.fillStyle = "rgba(255,240,210,0.16)"; e.fillRect(x, y, w, Math.min(2, h));
    e.fillStyle = "rgba(0,0,0,0.18)"; for (var i = x + 14; i < x + w; i += 18) e.fillRect(i, y, 1, h);
  }
  function staticLayer(n) {
    var dpr = Math.min(3, window.devicePixelRatio || 1);
    if (cache[n] && dprNow === dpr) return cache[n];
    if (dprNow !== dpr) { cache = {}; dprNow = dpr; }
    var c = document.createElement("canvas"); c.width = W * dpr; c.height = H * dpr;
    var e = c.getContext("2d"); e.scale(dpr, dpr);
    var hole = HOLES[n];
    /* Critterglades backdrop band */
    var sky = e.createLinearGradient(0, 0, 0, 112); sky.addColorStop(0, "#c7d6c0"); sky.addColorStop(1, "#7f9d86");
    e.fillStyle = sky; e.fillRect(0, 0, W, 112);
    e.fillStyle = "#9fb8a3"; for (var hz = 0; hz < 9; hz++) { e.beginPath(); e.ellipse(hz * 42 + 10, 84, 30, 12, 0, 0, Math.PI * 2); e.fill(); }
    /* bald cypress: flared trunks, flat-topped canopies, hanging moss */
    [[22, 30], [150, 40], [258, 26], [330, 44]].forEach(function (c, i) {
      var tx = c[0], top = c[1];
      e.fillStyle = "#4f6b58"; e.beginPath(); e.moveTo(tx - 9, 104); e.quadraticCurveTo(tx - 2, 90, tx - 2, top + 12); e.lineTo(tx + 2, top + 12); e.quadraticCurveTo(tx + 2, 90, tx + 9, 104); e.fill();
      e.fillStyle = "#43685a"; [[-14, 0, 16, 7], [8, -4, 15, 7], [-2, -11, 13, 6]].forEach(function (b) { e.beginPath(); e.ellipse(tx + b[0], top + b[1] + 10, b[2], b[3], 0, 0, Math.PI * 2); e.fill(); });
      e.strokeStyle = "rgba(190,205,180,0.55)"; e.lineWidth = 0.8;
      for (var m = -2; m <= 2; m++) { e.beginPath(); e.moveTo(tx + m * 6, top + 14); e.lineTo(tx + m * 6 + 1, top + 24 + (m + i) % 3 * 3); e.stroke(); }
    });
    e.fillStyle = "#4e7462"; e.fillRect(0, 96, W, 16);
    /* marsh all around the green */
    e.fillStyle = "#3f6656"; e.fillRect(0, 104, W, H - 104);
    e.fillStyle = "rgba(255,255,255,0.06)"; for (var r = 0; r < 14; r++) e.fillRect((r * 53) % W, 108 + (r * 37) % 330, 22, 1.5);
    /* the green */
    e.fillStyle = "#2f6b3b"; e.fillRect(F.x, F.y, F.w, F.h);
    e.fillStyle = "rgba(255,255,255,0.035)"; for (var s = F.y; s < F.y + F.h; s += 24) e.fillRect(F.x, s, F.w, 12);
    /* painted wordmark */
    e.save(); e.translate(W / 2, F.y + F.h * 0.58); e.globalAlpha = 0.18; e.fillStyle = "#f6f0e1";
    e.font = "700 22px Fraunces, Georgia, serif"; e.textAlign = "center"; e.textBaseline = "middle"; e.fillText("THE SWAMPSTEAD", 0, 0); e.restore();
    /* water hazards */
    hole.water.forEach(function (o) {
      e.save(); e.beginPath();
      if (o.k === "e") e.ellipse(o.x, o.y, o.rx, o.ry, 0, 0, Math.PI * 2); else e.rect(o.x, o.y, o.w, o.h);
      var wg = e.createLinearGradient(0, (o.y || 0) - 40, 0, (o.y || 0) + 60); wg.addColorStop(0, "#5d8f86"); wg.addColorStop(1, "#3c6a64");
      e.fillStyle = wg; e.fill(); e.lineWidth = 3; e.strokeStyle = "#5a7d3c"; e.stroke(); e.clip();
      e.fillStyle = "rgba(255,255,255,0.12)"; for (var q = 0; q < 6; q++) e.fillRect((o.x || 0) + ((q * 29) % 90) - 30, (o.y || 0) + ((q * 17) % 40) - 14, 14, 1.4);
      e.fillStyle = "#6f9a4a"; e.beginPath(); e.arc((o.k === "e" ? o.x - o.rx * 0.35 : o.x + 24), (o.k === "e" ? o.y + o.ry * 0.35 : o.y + 34), 6, 0.4, Math.PI * 2 - 0.1); e.fill();
      e.restore();
      /* cattails on the bank */
      var cx = o.k === "e" ? o.x + o.rx * 0.7 : o.x + o.w - 16, cy = o.k === "e" ? o.y - o.ry * 0.8 : o.y + 4;
      for (var ct = 0; ct < 3; ct++) { e.strokeStyle = "#5f7d3a"; e.lineWidth = 1.4; e.beginPath(); e.moveTo(cx + ct * 5, cy + 8); e.lineTo(cx + ct * 5 + 1, cy - 8 - ct * 2); e.stroke(); e.fillStyle = "#6a4426"; e.fillRect(cx + ct * 5 - 1.2, cy - 14 - ct * 2, 3, 7); }
    });
    if (hole.bridge) { var bb = hole.bridge; e.fillStyle = "#8a6440"; e.fillRect(bb.x, bb.y, bb.w, bb.h); e.fillStyle = "rgba(0,0,0,0.18)"; for (var pl = bb.y + 6; pl < bb.y + bb.h; pl += 7) e.fillRect(bb.x, pl, bb.w, 1); }
    /* log walls */
    hole.walls.forEach(function (r) { wood(e, r.x, r.y, r.w, r.h); });
    /* rail border */
    e.strokeStyle = "#7a5634"; e.lineWidth = 5; e.strokeRect(F.x - 2.5, F.y - 2.5, F.w + 5, F.h + 5);
    e.strokeStyle = "rgba(255,240,210,0.2)"; e.lineWidth = 1; e.strokeRect(F.x - 4.5, F.y - 4.5, F.w + 9, F.h + 9);
    /* tee mat */
    e.fillStyle = "rgba(246,240,225,0.25)"; e.fillRect(hole.tee.x - 14, hole.tee.y - 9, 28, 18);
    /* little wooden DO NOT ENTER sign at the marsh edge */
    var sx = 206, sy = 80;
    e.fillStyle = "#5a3e26"; e.fillRect(sx - 1.5, sy, 3, 18);
    e.save(); e.translate(sx, sy); e.rotate(-0.06); wood(e, -24, -14, 48, 18); e.strokeStyle = "#3f2a18"; e.lineWidth = 1; e.strokeRect(-24, -14, 48, 18);
    e.fillStyle = "#f6f0e1"; e.font = "700 5.6px 'DM Sans', sans-serif"; e.textAlign = "center"; e.fillText("DO NOT", 0, -7); e.fillText("ENTER", 0, 0.5); e.restore();
    return c;
  }
  function draw() {
    var e = ctx, hole = HOLES[Math.min(g.hole, 2)];
    e.drawImage(staticLayer(Math.min(g.hole, 2)), 0, 0, W, H);
    /* gator eyes peeking from the hazard */
    var gw = hole.water[hole.gator || 0], gx = gw.k === "e" ? gw.x : gw.x + gw.w * 0.5, gy = gw.k === "e" ? gw.y : gw.y + gw.h * 0.5;
    var blink = (t % 4) > 3.82;
    e.fillStyle = "#2e4a2c"; e.beginPath(); e.ellipse(gx - 5, gy, 4, 3, 0, 0, Math.PI * 2); e.fill(); e.beginPath(); e.ellipse(gx + 5, gy, 4, 3, 0, 0, Math.PI * 2); e.fill();
    if (!blink) { e.fillStyle = "#e9d36a"; e.beginPath(); e.arc(gx - 5, gy - 0.5, 1.8, 0, Math.PI * 2); e.fill(); e.beginPath(); e.arc(gx + 5, gy - 0.5, 1.8, 0, Math.PI * 2); e.fill(); e.fillStyle = "#111"; e.fillRect(gx - 5.4, gy - 2, 0.9, 3); e.fillRect(gx + 4.6, gy - 2, 0.9, 3); }
    /* the cup + flag */
    var cp = hole.cup;
    e.fillStyle = "#16301c"; e.beginPath(); e.arc(cp.x, cp.y, CUP_R, 0, Math.PI * 2); e.fill();
    e.strokeStyle = "rgba(246,240,225,0.5)"; e.lineWidth = 1; e.stroke();
    e.strokeStyle = "#f6f0e1"; e.lineWidth = 1.6; e.beginPath(); e.moveTo(cp.x, cp.y); e.lineTo(cp.x, cp.y - 30); e.stroke();
    var wave = Math.sin(t * 3) * 1.5;
    e.fillStyle = "#c9a227"; e.beginPath(); e.moveTo(cp.x, cp.y - 30); e.lineTo(cp.x + 16, cp.y - 25 + wave); e.lineTo(cp.x, cp.y - 20); e.fill();
    /* aim arrow */
    var b = g.ball;
    if (drag && b) {
      var dx = drag.x0 - drag.x, dy = drag.y0 - drag.y, len = Math.min(120, Math.hypot(dx, dy)), a = Math.atan2(dy, dx);
      e.save(); e.strokeStyle = "rgba(253,230,138,0.85)"; e.lineWidth = 3; e.setLineDash([5, 5]);
      e.beginPath(); e.moveTo(b.x, b.y); e.lineTo(b.x + Math.cos(a) * len * 1.1, b.y + Math.sin(a) * len * 1.1); e.stroke(); e.setLineDash([]);
      e.fillStyle = "#fde68a"; e.translate(b.x + Math.cos(a) * len * 1.1, b.y + Math.sin(a) * len * 1.1); e.rotate(a);
      e.beginPath(); e.moveTo(7, 0); e.lineTo(-5, -5); e.lineTo(-5, 5); e.fill(); e.restore();
      /* power meter */
      e.fillStyle = "rgba(8,24,14,0.7)"; e.fillRect(W - 22, F.y + 40, 10, 100);
      var pw = len / 120; e.fillStyle = pw > 0.85 ? "#e8865a" : "#c9a227"; e.fillRect(W - 22, F.y + 140 - pw * 100, 10, pw * 100);
    }
    /* ball */
    if (b && b.splash) { b.splash += 1 / 60; e.strokeStyle = "rgba(246,240,225," + Math.max(0, 0.8 - b.splash) + ")"; e.lineWidth = 1.5; e.beginPath(); e.arc(b.x, b.y, 4 + b.splash * 30, 0, Math.PI * 2); e.stroke(); }
    else if (b) {
      var sz = g.sinking ? Math.max(0, BALL_R * (1 - g.sinking * 3)) : BALL_R;
      if (sz > 0) {
        e.fillStyle = "rgba(0,0,0,0.25)"; e.beginPath(); e.ellipse(b.x + 1.5, b.y + 2.5, sz, sz * 0.7, 0, 0, Math.PI * 2); e.fill();
        e.fillStyle = "#fbfaf4"; e.beginPath(); e.arc(b.x, b.y, sz, 0, Math.PI * 2); e.fill();
        e.strokeStyle = "rgba(0,0,0,0.25)"; e.lineWidth = 0.8; e.stroke();
      }
    }
    /* scoreboard band: sponsor board left, player right, hole name centre */
    if (window.GoldPlayers) { GoldPlayers.drawSponsor(e, 8, 6, 132, 34); GoldPlayers.drawPlayer(e, W - 70, 4, 62); }
    e.textAlign = "center"; e.fillStyle = "#14301c"; e.font = "600 12px Fraunces, Georgia, serif";
    e.fillText("Hole " + (Math.min(g.hole, 2) + 1) + " \u00b7 Par " + hole.par, 206, 24);
    e.font = "700 7px 'DM Sans', sans-serif"; e.fillStyle = "#1f4d2b"; e.fillText(hole.name.toUpperCase(), 206, 36);
    e.font = "700 6.5px 'DM Sans', sans-serif"; e.fillStyle = "rgba(20,48,28,0.8)"; e.fillText("THE CRITTERGLADES", 206, 50);
    if (msg) {
      e.globalAlpha = Math.min(1, msg.t * 2); e.font = "600 22px Fraunces, Georgia, serif"; e.textAlign = "center";
      e.lineWidth = 4; e.strokeStyle = "rgba(20,18,15,0.7)"; e.strokeText(msg.text, W / 2, H * 0.55);
      e.fillStyle = msg.good ? "#fde68a" : "#f3eee4"; e.fillText(msg.text, W / 2, H * 0.55); e.globalAlpha = 1;
    }
  }
  function loop(ts) { if (!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts; update(dt); draw(); requestAnimationFrame(loop); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { cache = {}; });
  window.addEventListener("resize", function () { cache = {}; });
  placeBall(HOLES[0].tee);
  requestAnimationFrame(loop);
  function end() {
    g.ready = false;
    var r = CrittersPlay.applyResult({ key: KEY, game: "swamp-golf", score: g.score, prior: CrittersPlay.getBest(KEY), spinAt: GOAL });
    document.getElementById("best").textContent = r.best;
    document.getElementById("overlay-title").textContent = g.total + " strokes for 3 holes";
    document.getElementById("overlay-msg").textContent = "Card: " + g.cards.join(" \u00b7 ") + ". Nice putting! Want to play the three holes again?";
    if (window.NameAnimal) NameAnimal.roundEnd(r.earned);
    startBtn.textContent = "Play 3 more holes";
    overlay.classList.remove("hidden");
  }
  startBtn.addEventListener("click", function () {
    if (CrittersPlay.clearWin) CrittersPlay.clearWin();
    g = fresh(); placeBall(HOLES[0].tee); g.ready = true; hud(); overlay.classList.add("hidden");
    msg = { text: "Hole 1: " + HOLES[0].name, t: 1.4 };
  });
  window.SwampGolf = { get state() { return g; }, holes: HOLES, hit: hit };
})();
