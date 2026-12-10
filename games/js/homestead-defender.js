/* Homestead Defender: Night Watch. A big-hearted Great Pyrenees keeps the goats, chickens and ducks
   safe from dusk to dark. Predators are never hurt: barks, body blocks and fluffy charges send them home.
   Unlock order: Betty at the start, Gus at a best of 250, Sophie at a best of 500. */
(function () {
  var KEY = "coc-play-pyrenees-guard-best";
  /* Farm Star goal (fixed reward): 400 in one watch.
     Fox 100, raccoon 80, hawk 140, coyote 200, plus a little per wave. */
  var SPIN_AT = 400;
  var SELECT_KEY = "coc-play-pyrenees-selected";
  var W = 340, H = 440;

  var PREDS = {
    fox: { emoji: "🦊", label: "Fox", speed: 42, nerve: 1, pts: 100 },
    raccoon: { emoji: "🦝", label: "Raccoon", speed: 34, nerve: 1, pts: 80 },
    hawk: { emoji: "🦅", label: "Hawk", speed: 58, nerve: 1, pts: 140 },
    coyote: { emoji: "🐺", label: "Coyote", speed: 48, nerve: 2, pts: 200 }
  };
  var PRED_KEYS = ["fox", "raccoon", "hawk", "coyote"];
  var HERD = [
    { emoji: "🐐", label: "Kneepads", ox: -32, oy: -12 },
    { emoji: "🐐", label: "Sassy", ox: 0, oy: -16 },
    { emoji: "🐐", label: "mRNA", ox: 32, oy: -10 },
    { emoji: "🐔", label: "Spicy", ox: -28, oy: 14 },
    { emoji: "🦆", label: "Elon", ox: 4, oy: 18 },
    { emoji: "🐔", label: "Hen", ox: 32, oy: 12 },
    { emoji: "🦆", label: "Pekin", ox: -8, oy: 4 }
  ];
  var GUARDS = [
    { id: "betty", name: "Betty", kind: "Guardian Dog", role: "Biggest bark", img: "assets/betty.png", unlockAt: 0, speed: 145, bark: 100, blurb: "Bright white with biscuit ears. The smaller Pyr with the biggest bark reach." },
    { id: "gus", name: "Gus", kind: "Guardian Dog", role: "Faster on his feet", img: "assets/gus.png", unlockAt: 250, speed: 190, bark: 76, blurb: "The big masked guy: black mask, tan brows, white blaze. Quickest paws." },
    { id: "sophie", name: "Sophie", kind: "Guardian Angel", halo: true, role: "Balanced watch", img: "assets/sophie.png", unlockAt: 500, speed: 160, bark: 84, blurb: "Our Guardian Angel and logo dog. Creamy ivory, a little halo, all smiles, steady on watch." }
  ];

  var canvas = document.getElementById("canvas");
  var ctx = canvas.getContext("2d");
  var scoreEl = document.getElementById("score");
  var livesEl = document.getElementById("lives");
  var bestEl = document.getElementById("best");
  var waveEl = document.getElementById("wave");
  var msgEl = document.getElementById("msg");
  var overlay = document.getElementById("overlay");
  var overlayTitle = document.getElementById("overlay-title");
  var overlayMsg = document.getElementById("overlay-msg");
  var startBtn = document.getElementById("start-btn");
  var pickerEl = document.getElementById("picker");
  var blurbEl = document.getElementById("blurb");
  var controlsEl = document.getElementById("controls");
  var hintEl = document.getElementById("hint");

  canvas.width = W;
  canvas.height = H;

  var dogImg = null;
  var running = false;
  var state = null;
  var last = 0;
  var selectedId = "betty";
  try {
    var sel = localStorage.getItem(SELECT_KEY);
    if (sel && GUARDS.some(function (g) { return g.id === sel; })) selectedId = sel;
  } catch (e) {}

  bestEl.textContent = CrittersPlay.getBest(KEY);
  var runBest = CrittersPlay.getBest(KEY);
  if (CrittersPlay.noteSpin) CrittersPlay.noteSpin("pyrenees-guard", runBest, SPIN_AT);

  function currentGuard() {
    return GUARDS.find(function (g) { return g.id === selectedId; }) || GUARDS[0];
  }

  /* Unlocks come from this device's best score, so they stick once earned. */
  function isUnlocked(g) {
    return !!g && CrittersPlay.getBest(KEY) >= (g.unlockAt || 0);
  }
  if (!isUnlocked(currentGuard())) selectedId = "betty";

  var capNote = document.getElementById("cap-note");



  function updateCapNote() {
    if (!capNote || !window.CrittersPlay || !CrittersPlay.playsRemainingToday) return;
    var g = currentGuard();
    var left = CrittersPlay.playsRemainingToday(g.id);
    capNote.textContent = g.name + ": " + left + " play" + (left === 1 ? "" : "s") + " left today (max " + CrittersPlay.PLAYS_PER_CHAR_PER_DAY + "/day)";
  }











  function loadDog() {
    var g = currentGuard();
    var img = new Image();
    img.onload = function () { dogImg = img; };
    img.onerror = function () {
      var fb = new Image();
      fb.onload = function () { dogImg = fb; };
      fb.src = "../assets/brand/sheehan-homestead-emblem.png";
    };
    img.src = g.img;
  }

  function renderPicker() {
    if (!pickerEl) return;
    pickerEl.innerHTML = "";
    GUARDS.forEach(function (g) {
      var open = isUnlocked(g);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "guard-card" + (selectedId === g.id ? " selected" : "") + (open ? "" : " locked");
      btn.disabled = !open;
      btn.innerHTML =
        '<div class="guard-thumb-wrap' + (g.halo ? ' has-halo' : '') + '">' +
        '<img src="' + g.img + '" alt="' + g.name + '" class="guard-thumb" width="56" height="56" />' +
        "</div>" +
        '<p class="guard-name">' + g.name + "</p>" +
        '<p class="guard-kind' + (g.halo ? ' is-angel' : '') + '">' + g.kind + "</p>" +
        '<p class="guard-role">' + (open ? g.role : "🔒 Score " + g.unlockAt) + "</p>";
      btn.addEventListener("click", function () {
        if (!open) return;
        selectedId = g.id;
        try { localStorage.setItem(SELECT_KEY, selectedId); } catch (e) {}
        loadDog();
        renderPicker();
        if (blurbEl) blurbEl.textContent = "Playing as " + g.name + " — " + g.blurb;
        startBtn.textContent = running ? startBtn.textContent : "Start night watch with " + g.name;
        updateCapNote();
      });
      pickerEl.appendChild(btn);
    });
    var g = currentGuard();
    if (blurbEl) blurbEl.textContent = "Playing as " + g.name + " — " + g.blurb;
    if (!running) startBtn.textContent = "Start night watch with " + g.name;
  }

  function drawOak(e, t, n) {
    e.save();
    e.fillStyle = "#4a3420";
    e.beginPath();
    e.moveTo(t - 10, n + 20);
    e.quadraticCurveTo(t - 4, n - 20, t - 6, n - 55);
    e.lineTo(t + 8, n - 55);
    e.quadraticCurveTo(t + 6, n - 10, t + 12, n + 20);
    e.closePath();
    e.fill();
    e.strokeStyle = "#3d2a18";
    e.lineWidth = 6;
    e.lineCap = "round";
    e.beginPath();
    e.moveTo(t, n - 30);
    e.quadraticCurveTo(t + 35, n - 50, t + 48, n - 42);
    e.stroke();
    e.beginPath();
    e.moveTo(t - 2, n - 40);
    e.quadraticCurveTo(t - 40, n - 55, t - 55, n - 38);
    e.stroke();
    [
      { ox: 0, oy: -70, rx: 58, ry: 36, c: "#1e4a28" },
      { ox: -30, oy: -58, rx: 40, ry: 28, c: "#265c32" },
      { ox: 32, oy: -60, rx: 42, ry: 30, c: "#2a6638" },
      { ox: -10, oy: -82, rx: 36, ry: 24, c: "#347a42" },
      { ox: 18, oy: -78, rx: 34, ry: 22, c: "#2f7040" },
      { ox: 0, oy: -55, rx: 50, ry: 26, c: "#1a3f24" }
    ].forEach(function (r) {
      e.beginPath();
      e.ellipse(t + r.ox, n + r.oy, r.rx, r.ry, 0, 0, Math.PI * 2);
      e.fillStyle = r.c;
      e.fill();
    });
    e.restore();
  }

  function drawBarn(e, t, n, r, i) {
    e.save();
    var a = t - r / 2, o = n - i / 2;
    e.fillStyle = "rgba(0,0,0,0.25)";
    e.beginPath();
    e.ellipse(t + 8, n + i / 2 + 4, r * 0.55, 10, 0, 0, Math.PI * 2);
    e.fill();
    e.fillStyle = "#b91c1c";
    e.fillRect(a, o + i * 0.28, r, i * 0.72);
    e.fillStyle = "#f5f0e6";
    e.fillRect(a, o + i * 0.28, 5, i * 0.72);
    e.fillRect(a + r - 5, o + i * 0.28, 5, i * 0.72);
    e.fillStyle = "#a01818";
    e.beginPath();
    e.moveTo(a - 6, o + i * 0.32);
    e.lineTo(t, o);
    e.lineTo(a + r + 6, o + i * 0.32);
    e.closePath();
    e.fill();
    e.strokeStyle = "#3d2a18";
    e.lineWidth = 5;
    e.beginPath();
    e.moveTo(a - 10, o + i * 0.32);
    e.lineTo(t, o - 4);
    e.lineTo(a + r + 10, o + i * 0.32);
    e.stroke();
    e.fillStyle = "#2a1810";
    e.fillRect(t - 10, o + i * 0.34, 20, 22);
    e.strokeStyle = "#f5f0e6";
    e.lineWidth = 2;
    e.strokeRect(t - 10, o + i * 0.34, 20, 22);
    var s = r * 0.42, c = i * 0.42, l = o + i - c - 4;
    e.fillStyle = "#7f1d1d";
    e.fillRect(t - s / 2, l, s, c);
    e.strokeStyle = "#f5f0e6";
    e.lineWidth = 2.5;
    e.strokeRect(t - s / 2, l, s, c);
    e.beginPath();
    e.moveTo(t, l);
    e.lineTo(t, l + c);
    e.stroke();
    e.fillStyle = "#fde68a";
    e.fillRect(a + 12, o + i * 0.42, 16, 14);
    e.fillRect(a + r - 28, o + i * 0.42, 16, 14);
    e.strokeStyle = "#c9a227";
    e.lineWidth = 2;
    e.beginPath();
    e.moveTo(t, o - 4);
    e.lineTo(t, o - 18);
    e.stroke();
    e.fillStyle = "#c9a227";
    e.beginPath();
    e.moveTo(t, o - 18);
    e.lineTo(t + 12, o - 14);
    e.lineTo(t, o - 10);
    e.closePath();
    e.fill();
    e.restore();
  }

  function setMsg(m) {
    if (msgEl) msgEl.textContent = m || "";
  }

  /* ---------- Night Watch: wholesome, no-harm shooing ----------
     Predators never get hurt. Bark, body-block or fluff-charge them and they
     run back to the woods with a silly squeak. */
  var SHOO_LINES = ["Eep!", "Nope!", "Yikes!", "Too fluffy!", "Bye-bye!", "Not today!", "Fine, fine!", "Run away!"];
  var PRAISE = ["Good dog!", "Good dog!", "Such a good dog!", "Best floof!", "Good girl!", "Good boy!"];
  function praiseFor(g) {
    if (g.id === "gus") return Math.random() < 0.5 ? "Good boy, Gus!" : "Good dog!";
    return Math.random() < 0.5 ? "Good girl, " + g.name + "!" : "Good dog!";
  }

  function spawnPred() {
    var kind = PRED_KEYS[Math.floor(Math.random() * PRED_KEYS.length)];
    var n = PREDS[kind];
    var r, i;
    if (kind === "hawk") {
      r = 40 + Math.random() * (W - 80);
      i = -20;
    } else if (Math.random() < 0.5) {
      r = -20;
      i = 60 + H * 0.38 * Math.random();
    } else {
      r = W + 20;
      i = 60 + H * 0.38 * Math.random();
    }
    state.preds.push({
      id: state.idSeq++,
      kind: kind,
      x: r, y: i,
      speed: n.speed * (1 + (state.wave - 1) * 0.08),
      nerve: n.nerve,
      scared: false,
      scareT: 0, hop: 0, line: ""
    });
  }

  function shoo(p, pts, how) {
    p.scared = true;
    p.scareT = 1.4;
    p.hop = 0;
    p.line = SHOO_LINES[Math.floor(Math.random() * SHOO_LINES.length)];
    state.score += pts;
    state.shooed += 1;
    state.puffs.push({ x: p.x, y: p.y, t: 0.6 });
    scoreEl.textContent = String(state.score);
    CrittersPlay.setBest(KEY, state.score);
    bestEl.textContent = String(CrittersPlay.getBest(KEY));
  }

  function bark() {
    if (!state || state.over || !running) return;
    var g = currentGuard();
    state.barkPulse = 0.4;
    state.idle = 0;
    var reach = g.bark, hit = 0;
    for (var i = 0; i < state.preds.length; i++) {
      var p = state.preds[i];
      if (p.scared) continue;
      if (Math.hypot(p.x - state.dogX, p.y - state.dogY) < reach) {
        p.nerve -= 1;
        p.wobble = 0.35;
        if (p.nerve <= 0) { shoo(p, PREDS[p.kind].pts + state.wave * 10, "bark"); hit++; }
      }
    }
    if (hit > 1) { setMsg("Big woof! " + hit + " critters ran home."); praise(); }
    else if (hit) setMsg(["Shooed!", "Off you go!", "Back to the woods!"][Math.floor(Math.random() * 3)]);
    else setMsg("Woof! (get a little closer)");
  }

  /* Fluffy charge: a short happy dash. Anything it bumps runs off. */
  function charge() {
    if (!state || state.over || !running || state.chargeCd > 0) return;
    var dx = state.face, dy = 0;
    if (state.pointer) {
      var px = state.pointer.x - state.dogX, py = state.pointer.y - state.dogY, d = Math.hypot(px, py);
      if (d > 8) { dx = px / d; dy = py / d; }
    }
    state.charge = 0.35;
    state.chargeDir = { x: dx, y: dy };
    state.chargeCd = 2.5;
    state.idle = 0;
    setMsg("Fluffy charge!");
  }

  function praise() {
    var g = currentGuard();
    state.praise = { text: praiseFor(g), t: 1.8 };
  }

  function resetState() {
    var g = currentGuard();
    state = {
      dogX: W / 2, dogY: H * 0.55, face: 1,
      preds: [], score: 0, wave: 1, lives: 5,
      spawnAcc: 0, spawnEvery: 2800, waveAcc: 0,
      over: false, barkPulse: 0, keys: {}, pointer: null, idSeq: 1,
      time: 0, idle: 0, walk: 0, charge: 0, chargeCd: 0, chargeDir: { x: 1, y: 0 },
      puffs: [], praise: null, nuzzle: null, shooed: 0
    };
    scoreEl.textContent = "0";
    livesEl.textContent = "5";
    if (waveEl) waveEl.textContent = "1";
    setMsg("The sun is setting. " + g.name + " is on night watch!");
  }

  function endGame() {
    running = false;
    state.over = true;
    state.pointer = null;
    var g = currentGuard();
    var result = CrittersPlay.applyResult({
      key: KEY,
      game: "pyrenees-guard",
      score: state.score,
      prior: runBest,
      spinAt: SPIN_AT
    });
    bestEl.textContent = String(result.best);
    overlayTitle.textContent = "Sunrise! Good dog.";
    var newly = GUARDS.filter(function (x) { return x.unlockAt > 0 && runBest < x.unlockAt && result.best >= x.unlockAt; })
      .map(function (x) { return x.name; });
    overlayMsg.textContent = "Watch over. " + state.shooed + " critter" + (state.shooed === 1 ? "" : "s") + " shooed home. Score " + state.score + " · Best " + result.best + "." + (newly.length ? " " + newly.join(" and ") + " unlocked!" : "");
    startBtn.textContent = "Night watch again with " + g.name;
    overlay.classList.remove("hidden");
    if (pickerEl) pickerEl.style.display = "";
    if (blurbEl) blurbEl.style.display = "";
    if (controlsEl) controlsEl.style.display = "none";
    if (hintEl) hintEl.style.visibility = "hidden";
    renderPicker();
    updateCapNote();
  }

  function toCanvas(e) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (W / rect.width),
      y: (e.clientY - rect.top) * (H / rect.height)
    };
  }

  function update(dt) {
    var o = state;
    if (!running || !o || o.over) return;
    var g = currentGuard();
    o.time += dt;
    var n = 0, r = 0;
    var keys = o.keys;
    if (keys.arrowleft || keys.a) n -= 1;
    if (keys.arrowright || keys.d) n += 1;
    if (keys.arrowup || keys.w) r -= 1;
    if (keys.arrowdown || keys.s) r += 1;
    if (o.pointer) {
      var dx = o.pointer.x - o.dogX, dy = o.pointer.y - o.dogY;
      var d = Math.hypot(dx, dy);
      if (d > 8) { n = dx / d; r = dy / d; }
    }
    var moving = false;
    if (o.charge > 0) {
      o.charge -= dt;
      o.dogX = Math.max(32, Math.min(W - 32, o.dogX + o.chargeDir.x * g.speed * 3.2 * dt));
      o.dogY = Math.max(52, Math.min(H - 110, o.dogY + o.chargeDir.y * g.speed * 3.2 * dt));
      if (o.chargeDir.x > 0.1) o.face = 1;
      if (o.chargeDir.x < -0.1) o.face = -1;
      moving = true;
    } else if (n || r) {
      var len = Math.hypot(n, r) || 1;
      o.dogX = Math.max(32, Math.min(W - 32, o.dogX + (n / len) * g.speed * dt));
      o.dogY = Math.max(52, Math.min(H - 110, o.dogY + (r / len) * g.speed * dt));
      if (n > 0.1) o.face = 1;
      if (n < -0.1) o.face = -1;
      moving = true;
    }
    o.idle = moving ? 0 : o.idle + dt;
    o.walk += moving ? dt * 10 : 0;
    if (o.chargeCd > 0) o.chargeCd -= dt;

    var barnX = W * 0.58, barnY = H - 95;
    o.spawnAcc += dt * 1000;
    if (o.spawnAcc >= o.spawnEvery && !o.nuzzle) {
      o.spawnAcc = 0;
      spawnPred();
    }
    o.waveAcc += dt;
    if (o.waveAcc > 24) {
      o.waveAcc = 0;
      o.wave += 1;
      o.spawnEvery = Math.max(1200, o.spawnEvery - 120);
      if (waveEl) waveEl.textContent = String(o.wave);
      /* Wave break: the goats come over to say thanks */
      o.nuzzle = { t: 3.2 };
      praise();
      setMsg("Night watch " + (o.wave - 1) + " done. The goats came to say thanks!");
    }
    if (o.nuzzle) { o.nuzzle.t -= dt; if (o.nuzzle.t <= 0) { o.nuzzle = null; setMsg("Night watch " + o.wave + ". Stars are out!"); } }
    if (o.praise) { o.praise.t -= dt; if (o.praise.t <= 0) o.praise = null; }
    if (o.barkPulse > 0) o.barkPulse -= dt;
    o.puffs.forEach(function (pf) { pf.t -= dt; });
    o.puffs = o.puffs.filter(function (pf) { return pf.t > 0; });

    for (var i = 0; i < o.preds.length; i++) {
      var t = o.preds[i];
      if (t.wobble > 0) t.wobble -= dt;
      if (t.scared) {
        t.scareT -= dt;
        t.hop += dt * 14;
        var ang = Math.atan2(t.y - o.dogY, t.x - o.dogX);
        if (t.kind === "hawk") ang = -Math.PI / 2 + (t.x < W / 2 ? -0.5 : 0.5);
        t.x += Math.cos(ang) * 170 * dt;
        t.y += Math.sin(ang) * 170 * dt;
        continue;
      }
      var nx = barnX - t.x, ny = barnY - t.y;
      var dist = Math.hypot(nx, ny) || 1;
      var sp = o.nuzzle ? t.speed * 0.3 : t.speed;
      t.x += (nx / dist) * sp * dt;
      t.y += (ny / dist) * sp * dt;
      var near = Math.hypot(t.x - o.dogX, t.y - o.dogY);
      if (o.charge > 0 && near < 48) { shoo(t, PREDS[t.kind].pts + 20, "charge"); continue; }
      if (near < 42) {
        /* Body block: a big fluffy wall. The critter loses its nerve. */
        t.nerve -= dt * 1.6;
        t.wobble = 0.2;
        if (t.nerve <= 0) { shoo(t, PREDS[t.kind].pts, "block"); continue; }
      }
      if (dist < 55) {
        o.lives -= 1;
        livesEl.textContent = String(o.lives);
        t.scared = true;
        t.scareT = 1.2;
        t.line = "Hee hee!";
        setMsg("A " + PREDS[t.kind].label.toLowerCase() + " snuck close and spooked the hens! Everyone's okay.");
        if (o.lives <= 0) {
          CrittersPlay.setBest(KEY, o.score);
          endGame();
          return;
        }
      }
    }
    o.preds = o.preds.filter(function (e) {
      return !(e.scared && e.scareT <= 0) && e.x > -80 && e.x < W + 80 && e.y > -80 && e.y < H + 80;
    });
  }

  /* ---------- Art ---------- */
  function mix(a, b, k) {
    var pa = [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)];
    var pb = [parseInt(b.slice(1, 3), 16), parseInt(b.slice(3, 5), 16), parseInt(b.slice(5, 7), 16)];
    return "rgb(" + pa.map(function (v, i) { return Math.round(v + (pb[i] - v) * k); }).join(",") + ")";
  }
  /* 0 = dusk, 1 = deep night. Dusk fades over the first ~2 watches. */
  function nightK(o) { return Math.min(1, ((o.wave - 1) * 24 + o.waveAcc) / 48); }

  /* Coats matched to the real dogs (see exports/gold-games-v2/pyr-refs.png):
     Betty: bright white Pyr with cream/biscuit ear tips, the smaller one (~75-80 lb).
     Gus: the big masked tricolor (~100 lb): black head, ears and saddle, tan brows and cheeks,
          white blaze down the face, white chest, legs and tail tip.
     Sophie: the logo dog: soft cream-ivory with pink ears, black nose, happy pink tongue.
     v15: Sophie is our Guardian Angel (a soft halo over her head). Betty and Gus are Guardian Dogs. */
  var COATS = {
    betty: { scale: 0.9, fur: "#ffffff", shade: "#ebe7de", ear: "#e2c08f", earTip: "#d2a46a", tongue: false },
    gus: { scale: 1.12, fur: "#f6f3ec", shade: "#dcd3c2", ear: "#1d1a18", black: "#1d1a18", tan: "#b9844b", tongue: true },
    sophie: { scale: 1.0, fur: "#f6ecd7", shade: "#e7dcc1", ear: "#efd9bf", earTip: "#e8c9b0", tongue: true, halo: true }
  };

  /* A big fluffy Great Pyrenees, drawn in code. Head tilts when idle, tail wags. */
  function drawPyr(e, o, g) {
    var c = COATS[g.id] || COATS.betty;
    var t = o.time || 0;
    var tilt = o.idle > 1.2 ? Math.sin((o.idle - 1.2) * 2.2) * 0.32 : 0;
    var bob = Math.sin(o.walk || 0) * 1.6;
    var happy = !!(o.praise || o.nuzzle);
    var wag = Math.sin(t * (happy ? 16 : 7)) * (happy ? 0.7 : 0.35);
    e.save();
    e.translate(o.dogX, o.dogY);
    e.scale(c.scale * 1.3, c.scale * 1.3);
    if (o.face < 0) e.scale(-1, 1);
    if (o.charge > 0) e.rotate(0.12);
    e.beginPath(); e.ellipse(0, 30, 30, 7, 0, 0, Math.PI * 2); e.fillStyle = "rgba(0,0,0,0.28)"; e.fill();
    /* tail plume (Gus: black with a white tip) */
    e.save(); e.translate(-24, 2); e.rotate(-0.9 + wag);
    for (var k = 0; k < 4; k++) {
      e.beginPath(); e.arc(0, -k * 6, 7 - k, 0, Math.PI * 2);
      e.fillStyle = c.black ? (k === 3 ? c.fur : c.black) : (k % 2 ? c.shade : c.fur); e.fill();
    }
    e.restore();
    /* legs */
    e.fillStyle = c.shade;
    [-15, -6, 8, 16].forEach(function (lx, i) { e.fillRect(lx - 3, 14 + (i % 2 ? bob : -bob), 7, 14); });
    if (c.tan) { e.fillStyle = c.tan; [-15, -6, 8, 16].forEach(function (lx, i) { e.fillRect(lx - 3, 14 + (i % 2 ? bob : -bob), 7, 4); }); }
    /* fluffy body */
    [[-14, 4, 13], [0, 0, 15], [12, 4, 13], [-6, 10, 11], [8, 11, 11], [-18, -2, 9], [16, -3, 10]].forEach(function (p) {
      e.beginPath(); e.arc(p[0], p[1] + bob * 0.4, p[2], 0, Math.PI * 2); e.fillStyle = c.fur; e.fill();
    });
    if (c.black) {
      /* Gus's black saddle over the back */
      e.beginPath(); e.ellipse(-3, -5 + bob * 0.4, 19, 9, -0.08, 0, Math.PI * 2); e.fillStyle = c.black; e.fill();
      e.beginPath(); e.ellipse(-18, -1 + bob * 0.4, 7, 6, 0, 0, Math.PI * 2); e.fill();
    }
    /* head */
    e.save(); e.translate(20, -12 + bob * 0.5); e.rotate(tilt);
    e.beginPath(); e.arc(-6, 6, 9, 0, Math.PI * 2); e.fillStyle = c.fur; e.fill(); /* ruff / white chest */
    e.beginPath(); e.arc(0, 0, 13, 0, Math.PI * 2); e.fillStyle = c.black || c.fur; e.fill();
    if (c.black) {
      /* white blaze down the middle of the face */
      e.beginPath(); e.moveTo(2, -13); e.quadraticCurveTo(6, -4, 6, 4); e.lineTo(1, 4); e.quadraticCurveTo(1, -4, -1, -12); e.closePath();
      e.fillStyle = c.fur; e.fill();
      /* tan cheeks */
      e.beginPath(); e.ellipse(6, 5, 5, 3.5, 0, 0, Math.PI * 2); e.fillStyle = c.tan; e.fill();
    }
    /* floppy ears */
    e.fillStyle = c.ear;
    e.beginPath(); e.ellipse(-8, -2, 4.5, 8, 0.35, 0, Math.PI * 2); e.fill();
    if (c.earTip) { e.fillStyle = c.earTip; e.beginPath(); e.ellipse(-9.5, 3, 3, 3.5, 0.35, 0, Math.PI * 2); e.fill(); }
    /* snout (white muzzle on all three) */
    e.beginPath(); e.ellipse(10, 3, 7, 5.5, 0, 0, Math.PI * 2); e.fillStyle = c.fur; e.fill();
    e.beginPath(); e.arc(16, 1.5, 2.8, 0, Math.PI * 2); e.fillStyle = "#1b1714"; e.fill();
    /* eyes */
    e.strokeStyle = "#1b1714"; e.fillStyle = "#2a1c14"; e.lineWidth = 1.6;
    if (happy) { e.beginPath(); e.arc(4, -3, 2.4, Math.PI, 0); e.strokeStyle = c.black ? "#f6f3ec" : "#1b1714"; e.stroke(); }
    else {
      e.beginPath(); e.arc(4, -3, 1.9, 0, Math.PI * 2); e.fillStyle = c.black ? "#3a2616" : "#2a1c14"; e.fill();
      e.fillStyle = "#fff"; e.fillRect(4.3, -4.2, 0.9, 0.9);
    }
    if (c.tan) { e.fillStyle = c.tan; e.beginPath(); e.arc(4.5, -7.2, 1.8, 0, Math.PI * 2); e.fill(); } /* Gus's tan eyebrow dot */
    e.beginPath(); e.arc(11, 6, 3.2, 0.2, Math.PI - 0.6); e.strokeStyle = "#1b1714"; e.lineWidth = 1.2; e.stroke();
    if (o.barkPulse > 0 || happy || c.tongue) { e.beginPath(); e.ellipse(11, 9.5, 2, 3, 0, 0, Math.PI * 2); e.fillStyle = "#e88a9a"; e.fill(); }
    if (c.halo) { /* Sophie's halo: a soft gold ring floating over her head */
      var hb = Math.sin(t * 2.4) * 0.8;
      e.save(); e.lineCap = "round"; e.shadowColor = "rgba(255,230,130,0.9)"; e.shadowBlur = 6;
      e.strokeStyle = "#f1d572"; e.lineWidth = 2.4; e.beginPath(); e.ellipse(1, -19 + hb, 10, 3, -0.05, 0, Math.PI * 2); e.stroke();
      e.shadowBlur = 0; e.strokeStyle = "rgba(255,250,222,0.95)"; e.lineWidth = 0.8; e.beginPath(); e.ellipse(1, -19.4 + hb, 10, 3, -0.05, 0, Math.PI * 2); e.stroke();
      e.restore();
    }
    e.restore();
    e.restore();
    if (o.idle > 1.6 && !o.praise) {
      e.font = "bold 13px sans-serif"; e.textAlign = "center"; e.fillStyle = "rgba(253,230,138,0.85)";
      e.fillText("?", o.dogX + (o.face > 0 ? 26 : -26), o.dogY - 34 * c.scale);
    }
  }

  function drawSky(e, o) {
    var k = nightK(o);
    var sky = e.createLinearGradient(0, 0, 0, H * 0.6);
    sky.addColorStop(0, mix("#3b3a6b", "#0b1530", k));
    sky.addColorStop(0.55, mix("#c9758a", "#16264a", k));
    sky.addColorStop(1, mix("#f2b26b", "#1e3350", k));
    e.fillStyle = sky; e.fillRect(0, 0, W, H);
    /* stars fade in */
    e.fillStyle = "rgba(255,255,255," + (0.15 + k * 0.7) + ")";
    for (var i = 0; i < 34; i++) {
      var tw = 0.6 + 0.4 * Math.sin((o.time || 0) * 2 + i);
      e.globalAlpha = Math.max(0, k * tw);
      e.fillRect((i * 53) % W, 30 + (i * 31) % 150, i % 5 ? 1.5 : 2.5, i % 5 ? 1.5 : 2.5);
    }
    e.globalAlpha = 1;
    /* sun sets, moon rises */
    e.beginPath(); e.arc(W * 0.2, 150 + k * 120, 22, 0, Math.PI * 2); e.fillStyle = "rgba(255,200,120," + (1 - k) + ")"; e.fill();
    var my = 140 - k * 80;
    e.beginPath(); e.arc(W * 0.8, my, 16, 0, Math.PI * 2); e.fillStyle = "rgba(250,244,220," + (0.2 + k * 0.8) + ")"; e.fill();
    var mg = e.createRadialGradient(W * 0.8, my, 10, W * 0.8, my, 40);
    mg.addColorStop(0, "rgba(250,244,220," + (0.1 + k * 0.25) + ")"); mg.addColorStop(1, "rgba(250,244,220,0)");
    e.fillStyle = mg; e.fillRect(W * 0.8 - 40, my - 40, 80, 80);
    /* tree line */
    e.fillStyle = mix("#2c3a2a", "#0e1a14", k);
    for (var t = 0; t < 12; t++) { e.beginPath(); e.arc(t * 32, H * 0.55, 26 + (t % 3) * 6, Math.PI, 0); e.fill(); }
    /* pasture */
    e.fillStyle = mix("#4e6b3a", "#1c2e1e", k); e.fillRect(0, H * 0.55, W, H * 0.45);
    e.fillStyle = "rgba(255,255,255,0.05)";
    for (var j = 0; j < 40; j++) e.fillRect((j * 37) % W, H * 0.58 + ((j * 17) % (H * 0.35)), 2, 5);
    /* fireflies at night */
    if (k > 0.3) {
      for (var f = 0; f < 9; f++) {
        var fx = (f * 61 + Math.sin((o.time || 0) * 0.7 + f) * 18) % W, fy = H * 0.5 + (f * 37) % 160 + Math.cos((o.time || 0) + f) * 8;
        e.globalAlpha = (k - 0.3) * (0.5 + 0.5 * Math.sin((o.time || 0) * 3 + f * 2));
        e.beginPath(); e.arc(fx, fy, 1.8, 0, Math.PI * 2); e.fillStyle = "#f6f08a"; e.fill();
      }
      e.globalAlpha = 1;
    }
    return k;
  }

  function draw() {
    var o = state;
    if (!o) return;
    var e = ctx;
    var k = drawSky(e, o);
    drawOak(e, 60, H - 95);
    var bx = W * 0.58, by = H - 95;
    drawBarn(e, bx, by, 128, 100);
    /* warm lantern glow over the barn at night */
    var glow = e.createRadialGradient(bx, by - 20, 4, bx, by - 20, 90);
    glow.addColorStop(0, "rgba(255,196,110," + (0.12 + k * 0.28) + ")"); glow.addColorStop(1, "rgba(255,196,110,0)");
    e.fillStyle = glow; e.fillRect(bx - 100, by - 120, 200, 200);
    e.font = "bold 9px sans-serif"; e.fillStyle = "#fde68a"; e.textAlign = "center"; e.textBaseline = "bottom";
    e.fillText("🏮 NIGHT WATCH", bx, by - 58);
    e.textBaseline = "middle";

    var g = currentGuard();
    /* the herd: goats, chickens and ducks. Goats trot over to nuzzle the dog after each watch. */
    for (var h = 0; h < HERD.length; h++) {
      var an = HERD[h];
      var hx = bx + an.ox * 1.15, hy = by + 52 + an.oy * 0.45;
      if (o.nuzzle && an.emoji === "🐐") {
        var p = Math.min(1, (3.2 - o.nuzzle.t) / 0.9) * (o.nuzzle.t < 0.8 ? o.nuzzle.t / 0.8 : 1);
        var tx = o.dogX + (h - 1) * 18, ty = o.dogY + 22 + (h % 2) * 6;
        hx = hx + (tx - hx) * p; hy = hy + (ty - hy) * p + Math.sin((o.time || 0) * 12 + h) * 1.5 * p;
        if (p > 0.9) { e.font = "11px serif"; e.fillText("💛", hx + 6, hy - 14 - ((o.time * 20 + h * 7) % 10)); }
      }
      e.font = "18px serif"; e.fillText(an.emoji, hx, hy);
    }

    if (o.barkPulse > 0) {
      e.beginPath();
      e.arc(o.dogX, o.dogY, g.bark * (1 - o.barkPulse * 0.25), 0, Math.PI * 2);
      e.strokeStyle = "rgba(253,230,138," + o.barkPulse + ")";
      e.lineWidth = 3; e.setLineDash([6, 6]); e.stroke(); e.setLineDash([]);
    }

    /* predators: sneaky but cartoonish. Shooed ones hop away squeaking. */
    for (var q = 0; q < o.preds.length; q++) {
      var pr = o.preds[q];
      e.save();
      var yy = pr.y - (pr.scared ? Math.abs(Math.sin(pr.hop)) * 8 : 0);
      e.translate(pr.x + (pr.wobble > 0 ? Math.sin((o.time || 0) * 60) * 2 : 0), yy);
      if (pr.scared) { e.globalAlpha = Math.max(0, Math.min(1, pr.scareT)); var away = pr.x < o.dogX ? -1 : 1; e.scale(away, 1); }
      e.font = "26px serif"; e.textAlign = "center"; e.textBaseline = "middle";
      e.fillText(PREDS[pr.kind].emoji, 0, 0);
      e.restore();
      if (pr.scared && pr.line) {
        e.globalAlpha = Math.max(0, Math.min(1, pr.scareT));
        e.font = "bold 10px sans-serif"; e.fillStyle = "#fff8e6"; e.textAlign = "center";
        e.fillText(pr.line, pr.x, yy - 22);
        e.fillText("💨", pr.x + (pr.x < o.dogX ? 18 : -18), yy + 4);
        e.globalAlpha = 1;
      } else if (!pr.scared && pr.wobble > 0) {
        e.font = "bold 10px sans-serif"; e.fillStyle = "#fde68a"; e.textAlign = "center"; e.fillText("!?", pr.x, pr.y - 20);
      }
    }
    o.puffs.forEach(function (pf) {
      e.globalAlpha = pf.t / 0.6;
      e.beginPath(); e.arc(pf.x, pf.y, 10 + (0.6 - pf.t) * 30, 0, Math.PI * 2);
      e.fillStyle = "rgba(255,255,255,0.35)"; e.fill(); e.globalAlpha = 1;
    });

    /* charge streaks */
    if (o.charge > 0) {
      e.strokeStyle = "rgba(255,255,255,0.6)"; e.lineWidth = 2;
      for (var s = 0; s < 3; s++) { e.beginPath(); e.moveTo(o.dogX - o.face * (34 + s * 6), o.dogY - 8 + s * 8); e.lineTo(o.dogX - o.face * (52 + s * 6), o.dogY - 8 + s * 8); e.stroke(); }
    }
    drawPyr(e, o, g);
    if (o.barkPulse > 0.15) {
      e.fillStyle = "rgba(253,230,138," + o.barkPulse * 2 + ")";
      e.font = "bold 12px sans-serif"; e.textAlign = "center";
      e.fillText("WOOF!", o.dogX, o.dogY - 46);
    }
    if (o.praise) {
      var a = Math.min(1, o.praise.t / 0.4);
      e.globalAlpha = a;
      e.font = "bold 22px Fraunces, Georgia, serif"; e.textAlign = "center";
      e.lineWidth = 4; e.strokeStyle = "rgba(20,18,15,0.8)"; e.strokeText(o.praise.text, W / 2, H * 0.3);
      e.fillStyle = "#fde68a"; e.fillText(o.praise.text, W / 2, H * 0.3);
      e.font = "16px serif"; e.fillText("💛 🐾 💛", W / 2, H * 0.3 + 24);
      e.globalAlpha = 1;
    }

    e.fillStyle = "rgba(15,14,12,0.55)";
    e.fillRect(0, 0, W, 28);
    e.fillStyle = "#e8d48b";
    e.font = "bold 12px sans-serif";
    e.textAlign = "left";
    e.textBaseline = "alphabetic";
    e.fillText("Score " + o.score, 10, 18);
    e.textAlign = "center";
    e.fillText((k < 0.5 ? "🌅 Dusk" : "🌙 Night") + " watch " + o.wave, W / 2, 18);
    e.textAlign = "right";
    e.fillText("💛 " + o.lives, W - 10, 18);
    if (o.chargeCd > 0 && running) {
      e.fillStyle = "rgba(253,230,138,0.5)"; e.fillRect(10, 24, (1 - o.chargeCd / 2.5) * 60, 3);
    }
  }

  function loop(ts) {
    if (!last) last = ts;
    var dt = Math.min(0.05, (ts - last) / 1000);
    last = ts;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  function start() {
    var g = currentGuard();
    if (window.CrittersPlay && CrittersPlay.canStartPlay && !CrittersPlay.canStartPlay(g.id)) {
      setMsg(g.name + " is resting — " + CrittersPlay.PLAYS_PER_CHAR_PER_DAY + " plays/day used. Try another dog or come back tomorrow.");
      updateCapNote();
      return;
    }
    if (window.CrittersPlay && CrittersPlay.consumePlay && !CrittersPlay.consumePlay(g.id)) {
      setMsg(g.name + " is resting — daily play cap reached.");
      updateCapNote();
      return;
    }
    runBest = CrittersPlay.getBest(KEY);
    if (CrittersPlay.clearWin) CrittersPlay.clearWin();
    resetState();
    overlay.classList.add("hidden");
    running = true;
    last = 0;
    if (pickerEl) pickerEl.style.display = "none";
    if (blurbEl) blurbEl.style.display = "none";
    if (controlsEl) controlsEl.style.display = "grid";
    if (hintEl) {
      hintEl.style.visibility = "visible";
      hintEl.textContent = "Drag " + g.name + " · Space or tap the dog to bark · C to charge";
    }
    updateCapNote();
  }

  startBtn.addEventListener("click", start);

  var barkBtn = document.getElementById("bark-btn");
  if (barkBtn) barkBtn.addEventListener("click", bark);
  var chargeBtn = document.getElementById("charge-btn");
  if (chargeBtn) chargeBtn.addEventListener("click", charge);
  ["nudge-l", "nudge-r", "nudge-u", "nudge-d", "nudge-c"].forEach(function (id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("click", function () {
      if (!state || !running) return;
      if (id === "nudge-l") { state.dogX = Math.max(32, state.dogX - 28); state.face = -1; }
      if (id === "nudge-r") { state.dogX = Math.min(W - 32, state.dogX + 28); state.face = 1; }
      if (id === "nudge-u") state.dogY = Math.max(52, state.dogY - 28);
      if (id === "nudge-d") state.dogY = Math.min(H - 90, state.dogY + 28);
      if (id === "nudge-c") { state.dogX = W / 2; state.dogY = H * 0.5; }
    });
  });

  window.addEventListener("keydown", function (e) {
    var t = e.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", "arrowdown", " ", "w", "a", "s", "d", "b", "c"].indexOf(t) >= 0 || e.key === " ") {
      e.preventDefault();
    }
    if (state) state.keys[t === " " ? " " : t] = true;
    if (e.key === " " || t === "b") bark();
    if (t === "c" || e.key === "Shift") charge();
    if ((e.key === "Enter") && !running) start();
  });
  window.addEventListener("keyup", function (e) {
    var t = e.key.toLowerCase();
    if (state) state.keys[t === " " ? " " : t] = false;
  });

  canvas.addEventListener("pointerdown", function (e) {
    if (!running || !state) return;
    canvas.setPointerCapture(e.pointerId);
    state.pointer = toCanvas(e);
    var p = toCanvas(e);
    if (Math.hypot(p.x - state.dogX, p.y - state.dogY) < 58) bark();
  });
  canvas.addEventListener("pointermove", function (e) {
    if (!running || !state) return;
    if (e.buttons || e.pressure > 0) state.pointer = toCanvas(e);
  });
  canvas.addEventListener("pointerup", function () { if (state) state.pointer = null; });
  canvas.addEventListener("pointercancel", function () { if (state) state.pointer = null; });


  loadDog();
  renderPicker();
  updateCapNote();
  resetState();
  if (controlsEl) controlsEl.style.display = "none";
  draw();
  requestAnimationFrame(loop);
})();
