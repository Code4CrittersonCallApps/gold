/* Evade Elon: Feed the Farm (v15). A gentle ~2-minute game.
   You walk the field with a bucket of treats and feed the hungry critters (goat, Clover, bunny, Spicy) before they wander off.
   Elon the Muscovy waddles around and, now and then, notices you and chases. Keep moving and he gives up.
   A bump with Elon only costs a heart (he then goes off to rest). The round ends at 2 minutes, or if all 5 hearts are used.
   Tap or drag to walk. Arrow keys / WASD work too. */
(function () {
  var KEY = "coc-play-evade-elon-feed-best";
  var SPIN_AT = 600; /* Farm Star goal */
  var SESSION = 120;
  var HEARTS = 5;
  var W = 340, H = 440;
  var PLAYER_R = 17, ELON_R = 25, CRITTER_R = 25;
  var PLAYER_SPEED = 120;      /* px/s: much quicker than Elon */
  var FEED_RANGE = 40, FEED_TIME = 0.35;
  var canvas = document.getElementById("canvas"), ctx = window.CrittersPlay && CrittersPlay.hiDPI ? CrittersPlay.hiDPI(canvas, W, H) : canvas.getContext("2d");
  var overlay = document.getElementById("overlay"), startBtn = document.getElementById("start-btn");
  var scoreEl = document.getElementById("score"), streakEl = document.getElementById("streak");
  var heartsEl = document.getElementById("hearts"), bestEl = document.getElementById("best"), goalEl = document.getElementById("goal");
  var running = false, last = 0, st = null;
  bestEl.textContent = CrittersPlay.getBest(KEY);

  /* Real critter art already in the repo. */
  var CRITTERS = [
    { id: "goat", name: "Goat", photo: "../assets/players/goat.jpg", treat: "\uD83C\uDF4E" },
    { id: "clover", name: "Clover", photo: "../assets/players/goat-black.jpg", treat: "\uD83C\uDF4E" },
    { id: "bunny", name: "Bunny", photo: "../assets/players/bunny-white.jpg", treat: "\uD83E\uDD55" },
    { id: "spicy", name: "Spicy", art: "serama", treat: "\uD83E\uDD6C" }
  ];
  var imgs = {};
  CRITTERS.forEach(function (c) { if (c.photo) { var im = new Image(); im.src = c.photo; imgs[c.id] = im; } });
  var homeImg = new Image(); homeImg.src = "../assets/brand/sheehan-homestead-emblem.png?v=2";

  /* Gentle ramp: Elon gets a little quicker, critters a little less patient. */
  var PHASES = [
    { until: 40, goal: "Feed the hungry critters \u00b7 keep away from Elon", chase: 62, chaseFor: 3.0, rest: 4.0, patience: 14, want: 3 },
    { until: 80, goal: "Keep feeding! Elon is waddling around", chase: 70, chaseFor: 3.4, rest: 3.4, patience: 12, want: 3 },
    { until: SESSION, goal: "Almost there. One more snack for everyone", chase: 78, chaseFor: 3.8, rest: 3.0, patience: 11, want: 3 }
  ];
  function phaseAt(t) { for (var i = 0; i < PHASES.length; i++) if (t < PHASES[i].until) return PHASES[i]; return PHASES[PHASES.length - 1]; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

  function reset() {
    st = {
      t: 0, score: 0, streak: 0, best: 0, fed: 0, hearts: HEARTS, bumps: 0, fx: [], phaseGoal: "",
      me: { x: W / 2, y: H - 90, tx: W / 2, ty: H - 90, inv: 0, face: 1, step: 0 },
      elon: { x: rnd(60, W - 60), y: 110, mode: "wander", tx: 200, ty: 160, timer: 0, cool: 6, wob: 0, nod: 0 },
      crit: [], spawnWait: 0.3, lastType: -1, keys: {}
    };
    pickWander();
    renderHud();
  }
  function renderHud() {
    scoreEl.textContent = st.score; streakEl.textContent = st.streak;
    heartsEl.textContent = new Array(st.hearts + 1).join("\u2665") || "\u2013";
    heartsEl.setAttribute("aria-label", st.hearts + " hearts left");
  }
  function pickWander() {
    var e = st.elon; e.tx = rnd(40, W - 40); e.ty = rnd(70, H - 120); e.timer = rnd(2.5, 5);
  }
  /* put a new hungry critter somewhere not on top of you, Elon or another critter */
  function spawnCritter() {
    var ph = phaseAt(st.t), type;
    do { type = Math.floor(Math.random() * CRITTERS.length); } while (type === st.lastType && CRITTERS.length > 1);
    st.lastType = type;
    for (var tries = 0; tries < 40; tries++) {
      var p = { x: rnd(40, W - 40), y: rnd(64, H - 70) };
      if (dist(p, st.me) < 110 || dist(p, st.elon) < 110) continue;
      if (st.crit.some(function (c) { return dist(p, c) < 80; })) continue;
      st.crit.push({ type: CRITTERS[type], x: p.x, y: p.y, age: 0, patience: ph.patience, prog: 0, state: "hungry", t: 0 });
      return;
    }
  }
  function say(text, x, y, big) { st.fx.push({ text: text, x: x, y: y, t: big ? 1.5 : 0.9, big: !!big }); }

  function feedDone(c) {
    var pts = 15 + Math.min(st.streak, 10) * 2;
    st.score += pts; st.fed += 1; st.streak += 1; st.best = Math.max(st.best, st.streak);
    c.state = "fed"; c.t = 0;
    say("+" + pts, c.x, c.y - 34);
    if (st.streak % 5 === 0) say("Yum! " + st.streak + " fed in a row!", W / 2, 56, true);
    renderHud();
  }
  function bump() {
    var me = st.me, e = st.elon;
    st.hearts -= 1; st.bumps += 1; st.streak = 0; me.inv = 2.2;
    e.mode = "rest"; e.timer = 6.5;
    var ax = e.x - me.x, ay = e.y - me.y, an = Math.hypot(ax, ay) || 1;     /* Elon waddles back a few steps */
    e.x = Math.max(30, Math.min(W - 30, e.x + ax / an * 45)); e.y = Math.max(60, Math.min(H - 60, e.y + ay / an * 45));
    say("Oops! Elon bumped you", me.x, me.y - 34);
    renderHud();
    if (st.hearts <= 0) finish(true);
  }
  function finish(tired) {
    running = false;
    var prior = CrittersPlay.getBest(KEY);
    var r = CrittersPlay.applyResult({ key: KEY, game: "evade-elon", score: st.score, prior: prior, spinAt: SPIN_AT });
    bestEl.textContent = r.best;
    document.getElementById("overlay-title").textContent = tired ? "Elon needs a snack break!" : "Everyone is fed!";
    document.getElementById("overlay-msg").textContent = "Score " + st.score + ". Critters fed: " + st.fed + ". Best run: " + st.best + " in a row. Elon waddled off for a nap.";
    startBtn.textContent = "Feed again?";
    overlay.classList.remove("hidden");
    goalEl.textContent = "Great feeding!";
  }

  function moveToward(o, tx, ty, speed, dt) {
    var dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy);
    if (d < 1) return 0;
    var s = Math.min(d, speed * dt);
    o.x += dx / d * s; o.y += dy / d * s;
    if (Math.abs(dx) > 1) o.face = dx > 0 ? 1 : -1;
    return s;
  }
  function update(dt) {
    st.t += dt;
    if (st.t >= SESSION) { finish(false); return; }
    var ph = phaseAt(st.t), me = st.me, e = st.elon;
    if (ph.goal !== st.phaseGoal) { st.phaseGoal = ph.goal; goalEl.textContent = ph.goal; }

    /* keyboard steering (desktop) */
    var k = st.keys, kx = (k.right ? 1 : 0) - (k.left ? 1 : 0), ky = (k.down ? 1 : 0) - (k.up ? 1 : 0);
    if (kx || ky) { me.tx = Math.max(PLAYER_R, Math.min(W - PLAYER_R, me.x + kx * 60)); me.ty = Math.max(46, Math.min(H - PLAYER_R, me.y + ky * 60)); }
    me.inv = Math.max(0, me.inv - dt);
    var moved = moveToward(me, me.tx, me.ty, PLAYER_SPEED, dt);
    me.step += moved * 0.12;

    /* Elon: wander, now and then notice you and chase, then rest. Never chases while you are bump-protected. */
    e.wob += dt * 5;
    e.timer -= dt; e.cool -= dt;
    var dme = dist(e, me);
    if (e.mode === "wander") {
      moveToward(e, e.tx, e.ty, 34, dt);
      if (e.timer <= 0 || dist(e, { x: e.tx, y: e.ty }) < 6) pickWander();
      if (e.cool <= 0 && dme < 125 && me.inv <= 0) { e.mode = "chase"; e.timer = ph.chaseFor; e.nod = 0.7; say("!", e.x, e.y - 40, true); goalEl.textContent = "Elon is on the move! Keep walking"; }
    } else if (e.mode === "chase") {
      moveToward(e, me.x, me.y, ph.chase, dt);
      if (e.timer <= 0 || me.inv > 0) { e.mode = "rest"; e.timer = ph.rest; goalEl.textContent = st.phaseGoal; }
    } else { /* rest: he stands there, fluffing his feathers */
      if (e.timer <= 0) { e.mode = "wander"; e.cool = rnd(2, 4); pickWander(); }
    }
    e.nod = Math.max(0, e.nod - dt);
    /* forgiving hitbox (smaller than the drawing). A resting Elon never bumps: he is napping. */
    if (me.inv <= 0 && e.mode !== "rest" && dist(e, me) < ELON_R * 0.55 + PLAYER_R * 0.55 + 5) bump();

    /* critters */
    st.crit.forEach(function (c) {
      c.t += dt;
      if (c.state === "hungry") {
        c.age += dt;
        if (dist(c, me) < FEED_RANGE) {
          c.prog += dt / FEED_TIME;
          if (c.prog >= 1) feedDone(c);
        } else c.prog = Math.max(0, c.prog - dt * 1.5);
        if (c.age >= c.patience) { c.state = "left"; c.t = 0; st.streak = 0; renderHud(); say("Maybe next time!", c.x, c.y - 34); }
      }
    });
    st.crit = st.crit.filter(function (c) { return !((c.state === "fed" && c.t > 1.1) || (c.state === "left" && c.t > 0.9)); });
    var hungry = st.crit.filter(function (c) { return c.state === "hungry"; }).length;
    if (hungry < ph.want) { st.spawnWait -= dt; if (st.spawnWait <= 0) { spawnCritter(); st.spawnWait = 0.8; } }

    st.fx.forEach(function (f) { f.t -= dt; f.y -= dt * 16; });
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

  function critterBadge(e, c, x, y, r, alpha) {
    e.save(); e.globalAlpha = alpha;
    e.save(); e.beginPath(); e.arc(x, y, r, 0, Math.PI * 2); e.clip();
    var im = imgs[c.type.id];
    if (c.type.art && window.GoldPlayers) { e.fillStyle = "#f3ecd8"; e.fillRect(x - r, y - r, r * 2, r * 2); GoldPlayers.drawArt(c.type.art, e, x, y, r); }
    else if (im && im.complete && im.naturalWidth) {
      var s = Math.min(im.naturalWidth, im.naturalHeight);
      e.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, x - r, y - r, r * 2, r * 2);
    } else { e.fillStyle = "#e7dcc0"; e.fillRect(x - r, y - r, r * 2, r * 2); }
    e.restore();
    e.strokeStyle = "#f6f0e1"; e.lineWidth = 3; e.beginPath(); e.arc(x, y, r, 0, Math.PI * 2); e.stroke();
    e.strokeStyle = "#c9a227"; e.lineWidth = 1.5; e.beginPath(); e.arc(x, y, r + 3, 0, Math.PI * 2); e.stroke();
    e.restore();
  }
  function heart(e, x, y, s, color) {
    e.fillStyle = color; e.beginPath();
    e.moveTo(x, y + s * 0.35); e.bezierCurveTo(x - s, y - s * 0.4, x - s * 0.35, y - s, x, y - s * 0.35);
    e.bezierCurveTo(x + s * 0.35, y - s, x + s, y - s * 0.4, x, y + s * 0.35); e.fill();
  }
  function drawField(e) {
    var g = e.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#27402d"); g.addColorStop(1, "#1d3223");
    e.fillStyle = g; e.fillRect(0, 0, W, H);
    /* mown stripes + a split-rail fence along the top */
    e.fillStyle = "rgba(255,255,255,0.025)";
    for (var i = 0; i < 8; i++) if (i % 2 === 0) e.fillRect(0, 40 + i * 50, W, 50);
    e.strokeStyle = "rgba(201,162,39,0.35)"; e.lineWidth = 2;
    e.beginPath(); e.moveTo(0, 34); e.lineTo(W, 34); e.moveTo(0, 26); e.lineTo(W, 26); e.stroke();
    for (var x = 8; x < W; x += 34) { e.beginPath(); e.moveTo(x, 22); e.lineTo(x, 38); e.stroke(); }
  }
  function drawMe(e, me, t) {
    var blink = me.inv > 0 && Math.floor(me.inv * 8) % 2 === 0;
    e.save(); e.globalAlpha = blink ? 0.45 : 1;
    var bob = Math.sin(me.step) * 1.5;
    e.fillStyle = "rgba(0,0,0,0.25)"; e.beginPath(); e.ellipse(me.x, me.y + PLAYER_R + 2, PLAYER_R * 0.9, 4, 0, 0, Math.PI * 2); e.fill();
    e.save(); e.beginPath(); e.arc(me.x, me.y + bob, PLAYER_R, 0, Math.PI * 2); e.clip();
    e.fillStyle = "#f6f0e1"; e.fillRect(me.x - PLAYER_R, me.y - PLAYER_R, PLAYER_R * 2, PLAYER_R * 2);
    if (homeImg.complete && homeImg.naturalWidth) e.drawImage(homeImg, me.x - PLAYER_R, me.y + bob - PLAYER_R, PLAYER_R * 2, PLAYER_R * 2);
    e.restore();
    e.strokeStyle = "#c9a227"; e.lineWidth = 2.5; e.beginPath(); e.arc(me.x, me.y + bob, PLAYER_R, 0, Math.PI * 2); e.stroke();
    /* little treat bucket, always in hand */
    var bx = me.x + 15 * me.face, by = me.y + bob + 9;
    e.fillStyle = "#b9822f"; e.beginPath(); e.moveTo(bx - 7, by - 6); e.lineTo(bx + 7, by - 6); e.lineTo(bx + 5, by + 6); e.lineTo(bx - 5, by + 6); e.closePath(); e.fill();
    e.strokeStyle = "#f3dc8a"; e.lineWidth = 1.2; e.stroke();
    e.font = "10px serif"; e.textAlign = "center"; e.textBaseline = "middle"; e.fillText("\uD83E\uDD55", bx, by - 8);
    e.restore();
  }
  function draw() {
    var e = ctx;
    drawField(e);
    if (!st) return;
    /* time: a calm thin bar, no ticking numbers */
    var p = Math.min(1, st.t / SESSION);
    e.fillStyle = "rgba(255,255,255,0.1)"; e.fillRect(20, 10, W - 40, 4);
    e.fillStyle = "rgba(232,212,140,0.75)"; e.fillRect(20, 10, (W - 40) * p, 4);
    /* walking target */
    if (running && Math.hypot(st.me.tx - st.me.x, st.me.ty - st.me.y) > 6) {
      e.strokeStyle = "rgba(246,240,225,0.35)"; e.lineWidth = 2; e.setLineDash([4, 4]);
      e.beginPath(); e.arc(st.me.tx, st.me.ty, 8, 0, Math.PI * 2); e.stroke(); e.setLineDash([]);
    }
    /* critters */
    st.crit.forEach(function (c) {
      var scale = c.state === "left" ? Math.max(0, 1 - c.t / 0.9) : Math.min(1, 0.55 + c.t * 3);
      var bob = c.state === "fed" ? -Math.min(6, c.t * 20) : 0;
      critterBadge(e, c, c.x, c.y + bob, CRITTER_R * scale, c.state === "left" ? scale : 1);
      if (c.state === "hungry") {
        var left = 1 - c.age / c.patience;
        e.strokeStyle = left > 0.3 ? "rgba(232,212,140,0.85)" : "rgba(236,150,120,0.9)"; e.lineWidth = 3;
        e.beginPath(); e.arc(c.x, c.y, CRITTER_R + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); e.stroke();
        /* speech bubble with the treat they want */
        var bw = 26, bx = c.x + 14, by = c.y - CRITTER_R - 18;
        e.fillStyle = "#fdfaf2"; rrect(e, bx - bw / 2, by - 12, bw, 24, 8); e.fill();
        e.beginPath(); e.moveTo(bx - 6, by + 11); e.lineTo(bx - 12, by + 19); e.lineTo(bx + 1, by + 11); e.closePath(); e.fill();
        e.font = "15px serif"; e.textAlign = "center"; e.textBaseline = "middle"; e.fillText(c.type.treat, bx, by + 1);
        if (c.prog > 0) { e.fillStyle = "#c9a227"; e.fillRect(c.x - 18, c.y + CRITTER_R + 10, 36 * Math.min(1, c.prog), 4); e.strokeStyle = "rgba(246,240,225,0.5)"; e.lineWidth = 1; e.strokeRect(c.x - 18, c.y + CRITTER_R + 10, 36, 4); }
      } else if (c.state === "fed") {
        for (var h = 0; h < 3; h++) heart(e, c.x - 14 + h * 14, c.y - CRITTER_R - 8 - (c.t * 18) - (h % 2) * 6, 6, "rgba(240,120,130," + Math.max(0, 1.2 - c.t) + ")");
      }
    });
    /* Elon */
    var el = st.elon, wob = Math.sin(el.wob) * (el.mode === "chase" ? 2.2 : 1);
    e.fillStyle = "rgba(0,0,0,0.25)"; e.beginPath(); e.ellipse(el.x, el.y + ELON_R + 3, ELON_R * 0.95, 5, 0, 0, Math.PI * 2); e.fill();
    drawElonBadge(e, el.x + wob, el.y, ELON_R, st.t);
    if (el.mode === "rest") { e.fillStyle = "rgba(246,240,225,0.8)"; e.font = "700 12px 'DM Sans', sans-serif"; e.textAlign = "center"; e.fillText("z z", el.x + 22, el.y - 26); }
    drawMe(e, st.me, st.t);
    st.fx.forEach(function (f) {
      e.globalAlpha = Math.min(1, f.t); e.fillStyle = f.text === "!" ? "#f3a58a" : "#e8d48c"; e.font = (f.big ? "600 20px Fraunces, Georgia, serif" : "bold 14px 'DM Sans', sans-serif");
      e.textAlign = "center"; e.fillText(f.text, f.x, f.y); e.globalAlpha = 1;
    });
  }
  function rrect(e, x, y, w, h, r) {
    e.beginPath(); e.moveTo(x + r, y); e.arcTo(x + w, y, x + w, y + h, r); e.arcTo(x + w, y + h, x, y + h, r); e.arcTo(x, y + h, x, y, r); e.arcTo(x, y, x + w, y, r); e.closePath();
  }
  function loop(ts) {
    if (!last) last = ts;
    var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
    if (running) update(dt);
    draw(); requestAnimationFrame(loop);
  }
  function aim(ev) {
    if (!running) return;
    var r = canvas.getBoundingClientRect();
    st.me.tx = Math.max(PLAYER_R, Math.min(W - PLAYER_R, (ev.clientX - r.left) * W / r.width));
    st.me.ty = Math.max(46, Math.min(H - PLAYER_R, (ev.clientY - r.top) * H / r.height));
  }
  var dragging = false;
  canvas.addEventListener("pointerdown", function (ev) { dragging = true; aim(ev); });
  canvas.addEventListener("pointermove", function (ev) { if (dragging) aim(ev); });
  window.addEventListener("pointerup", function () { dragging = false; });
  var KEYMAP = { ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right", ArrowUp: "up", w: "up", ArrowDown: "down", s: "down" };
  window.addEventListener("keydown", function (ev) { var k = KEYMAP[ev.key]; if (k && running) { st.keys[k] = true; ev.preventDefault(); } });
  window.addEventListener("keyup", function (ev) { var k = KEYMAP[ev.key]; if (k && st) { st.keys[k] = false; st.me.tx = st.me.x; st.me.ty = st.me.y; } });
  startBtn.addEventListener("click", function () {
    if (CrittersPlay.clearWin) CrittersPlay.clearWin();
    reset(); overlay.classList.add("hidden"); running = true; last = 0; goalEl.textContent = PHASES[0].goal;
  });
  reset();
  window.EvadeFocus = { get state() { return st; }, SESSION: SESSION, HEARTS: HEARTS };
  requestAnimationFrame(loop);
})();
