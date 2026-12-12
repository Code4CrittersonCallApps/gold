/* Hunter Shogun: Townhouse Patrol (Gold v24).
   A cat-like, loyal Shiba Inu runs his townhouse: guard the front stoop from squirrels and sneaky raccoons, grab treats and
   squeaky toys, build up SHIBA ZOOMIES (up and down the stairs), take a sunbeam nap on the rug, and dodge the vacuum,
   bath time and rain puddles. 90 seconds, 3 hearts, levels every 140 points. Drawn in code, sounds generated with Web Audio.
   Touch: tap or drag to run, tap Hunter or hit the Bark button. Keys: arrows / WASD to run, Space or B to bark. */
(function () {
  var W = 340, H = 440, KEY = "gold-hunter-shogun-best-v1", SPIN_AT = 600, GAME_SECS = 90, MAX_HEARTS = 3;
  var canvas = document.getElementById("canvas");
  var ctx = window.CrittersPlay && CrittersPlay.hiDPI ? CrittersPlay.hiDPI(canvas, W, H) : canvas.getContext("2d");
  var overlay = document.getElementById("overlay"), startBtn = document.getElementById("start-btn");
  var barkBtn = document.getElementById("bark-btn"), sndBtn = document.getElementById("snd-btn");
  var scoreEl = document.getElementById("score"), timeEl = document.getElementById("time"), heartsEl = document.getElementById("hearts"), bestEl = document.getElementById("best");
  var goalEl = document.getElementById("goal");
  var PREF = "gold-hunter-sound-v1";
  var RED = "#cf8744", RED2 = "#e39d58", SABLE = "#8f4d22", CREAM = "#f8eedb", EDGE = "#7d4220", GOLD = "#f1d572";
  var TAU = 6.2832;

  /* ---------- state ---------- */
  var running = false, last = 0, T = 0;
  var score, timeLeft, hearts, level, zoom, meter, hunter, items, critters, vacs, baths, puddles, pops, parts, rings, keys, sun, bark, spawn, shake, flash, stairSide;
  var pointerActive = false, soundOn = true;
  try { soundOn = localStorage.getItem(PREF) !== "off"; } catch (e) {}
  var SUN_SPOTS = [{ x: 74, y: 282 }, { x: 214, y: 292 }];
  var BOWL = { x: 168, y: 386 };

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function dist(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return Math.sqrt(dx * dx + dy * dy); }

  function reset() {
    score = 0; timeLeft = GAME_SECS; hearts = MAX_HEARTS; level = 1; zoom = 0; meter = 0;
    hunter = { x: 120, y: 296, tx: 120, ty: 296, dir: 1, step: 0, moving: false, inv: 0, nap: 0, napping: false, bark: 0 };
    items = []; critters = []; vacs = []; baths = []; puddles = []; pops = []; parts = []; rings = [];
    keys = { l: 0, r: 0, u: 0, d: 0 }; sun = { i: 0, cool: 0 }; bark = { cd: 0 }; shake = 0; flash = 0; stairSide = 0;
    spawn = { item: 0.4, crit: 1.2, rac: 12, vac: 9, bath: 14 };
    pointerActive = false;
    hud();
  }
  function hud() {
    scoreEl.textContent = score;
    timeEl.textContent = Math.max(0, Math.ceil(timeLeft));
    var h = ""; for (var i = 0; i < MAX_HEARTS; i++) h += i < hearts ? "\u2665" : "\u2661"; heartsEl.textContent = h;
    bestEl.textContent = CrittersPlay.getBest(KEY);
  }

  /* ---------- sound (Web Audio, generated) + haptics ---------- */
  var actx = null;
  function audio() {
    if (!soundOn) return null;
    if (!actx) { var AC = window.AudioContext || window.webkitAudioContext; if (AC) actx = new AC(); }
    if (actx && actx.state === "suspended" && actx.resume) actx.resume();
    return actx;
  }
  function tone(type, f0, f1, dur, vol, delay) {
    var a = audio(); if (!a) return;
    var t0 = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.03);
  }
  function noise(dur, vol, cutoff, delay) {
    var a = audio(); if (!a) return;
    var t0 = a.currentTime + (delay || 0), len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var s = a.createBufferSource(); s.buffer = buf;
    var f = a.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = cutoff;
    var g = a.createGain(); g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t0);
  }
  function sBark() { tone("sawtooth", 520, 260, 0.14, 0.12); noise(0.12, 0.18, 1800); tone("sawtooth", 560, 280, 0.12, 0.1, 0.16); }
  function sSqueak() { tone("sine", 700, 1500, 0.09, 0.16); tone("sine", 900, 1700, 0.08, 0.12, 0.1); }
  function sCrunch() { noise(0.08, 0.2, 2600); noise(0.06, 0.16, 2200, 0.07); }
  function sBonk() { tone("sine", 220, 80, 0.22, 0.25); }
  function sChime() { tone("sine", 660, 660, 0.18, 0.12); tone("sine", 880, 880, 0.2, 0.12, 0.14); tone("sine", 1320, 1320, 0.3, 0.1, 0.28); }
  function sZoom() { tone("triangle", 300, 900, 0.35, 0.14); tone("triangle", 450, 1200, 0.35, 0.1, 0.1); }
  function sWhirr() { tone("sawtooth", 110, 150, 0.5, 0.06); }
  function sSplash() { noise(0.35, 0.22, 1400); }
  function sYip() { tone("square", 1100, 500, 0.1, 0.06); }
  function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

  /* ---------- helpers ---------- */
  function pop(x, y, text, color) { pops.push({ x: x, y: y, t: 0, text: text, color: color || "#fff" }); }
  function puff(x, y, n, color) { for (var i = 0; i < n; i++) parts.push({ x: x, y: y, vx: rnd(-40, 40), vy: rnd(-70, -10), t: 0, life: rnd(0.35, 0.7), r: rnd(1.5, 3.5), c: color || "#fff" }); }
  function add(n, label, x, y) {
    var pts = n * (zoom > 0 ? 2 : 1); score += pts; pop(x, y, "+" + pts + (label ? " " + label : ""), zoom > 0 ? GOLD : "#fff"); return pts;
  }
  function addMeter(v) {
    if (zoom > 0) return;
    meter = Math.min(1, meter + v);
    if (meter >= 1) { zoom = 6; flash = 0.35; sZoom(); buzz([20, 30, 20]); pop(hunter.x, hunter.y - 56, "ZOOMIES!", GOLD); }
  }
  function inSun() { var s = SUN_SPOTS[sun.i]; var dx = (hunter.x - s.x) / 44, dy = (hunter.y - s.y) / 16; return sun.cool <= 0 && dx * dx + dy * dy < 1; }
  function inPuddle() { for (var i = 0; i < puddles.length; i++) { var p = puddles[i], dx = (hunter.x - p.x) / p.rx, dy = (hunter.y - p.y) / p.ry; if (dx * dx + dy * dy < 1) return true; } return false; }
  function hurt(msg) {
    if (hunter.inv > 0 || zoom > 0 || !running) return;
    hearts--; hunter.inv = 1.6; shake = 0.3; sBonk(); buzz(70); pop(hunter.x, hunter.y - 54, msg, "#ff9a9a"); puff(hunter.x, hunter.y - 14, 8, "#ffd2d2");
    hunter.nap = 0; hud();
    if (hearts <= 0) end(false);
  }

  /* ---------- bark ---------- */
  function doBark() {
    if (!running || bark.cd > 0) return;
    bark.cd = 0.7; hunter.bark = 0.3; sBark(); buzz(25);
    rings.push({ x: hunter.x, y: hunter.y - 20, t: 0 });
    hunter.nap = 0;
    critters.forEach(function (c) {
      if (c.gone || dist(c.x, c.y, hunter.x, hunter.y) > 92) return;
      if (c.kind === "squirrel") scare(c);
      else if (c.kind === "raccoon" && c.mode !== "flee") {
        c.hp--; c.eat = 0; c.startle = 0.4;
        if (c.hp <= 0) { c.mode = "flee"; c.vx = (c.x < W / 2 ? -1 : 1) * 120; add(40, "Raccoon off!", c.x, c.y - 30); addMeter(0.15); sYip(); }
        else pop(c.x, c.y - 30, "!", "#ffe27a");
      }
    });
  }
  function scare(c) {
    if (c.mode === "flee") return;
    c.mode = "flee"; c.vx = (c.x < hunter.x ? -1 : 1) * (150 + level * 8); sYip();
    add(15, "", c.x, c.y - 24); addMeter(0.1); puff(c.x, c.y - 8, 5, "#d8c8a8");
  }

  /* ---------- spawning ---------- */
  function spawnItem() {
    var toy = Math.random() < 0.28, indoor = Math.random() < 0.8, x = rnd(26, W - 26), y;
    if (indoor) y = Math.random() < 0.45 ? rnd(138, 170) : rnd(236, 308); else y = rnd(352, 420);
    if (dist(x, y, hunter.x, hunter.y) < 40) return;
    items.push({ kind: toy ? "toy" : "treat", x: x, y: y, t: 0, life: toy ? 9 : 12 });
  }
  function spawnSquirrel() {
    var fromL = Math.random() < 0.5;
    critters.push({ kind: "squirrel", x: fromL ? -14 : W + 14, y: rnd(352, 418), vx: (fromL ? 1 : -1) * (46 + level * 6), mode: "run", pause: rnd(0.8, 2), wait: 0, t: 0 });
  }
  function spawnRaccoon() {
    var fromL = Math.random() < 0.5;
    critters.push({ kind: "raccoon", x: fromL ? -18 : W + 18, y: rnd(388, 408), vx: (fromL ? 1 : -1) * (26 + level * 3), mode: "sneak", hp: 2, eat: 0, startle: 0, t: 0 });
    pop(fromL ? 30 : W - 30, 372, "Sneaky raccoon!", "#ffe27a");
  }
  function spawnVac() {
    var up = Math.random() < 0.4;
    vacs.push({ x: W + 40, y: up ? rnd(146, 172) : rnd(248, 306), vx: -(42 + level * 5), warn: 1.3, t: 0 });
    sWhirr();
  }
  function spawnBath() {
    baths.push({ x: clamp(hunter.x + rnd(-50, 50), 40, W - 40), y: clamp(hunter.y + rnd(-26, 26), 130, 304), warn: 1.5, splash: 0, hit: false });
  }

  /* ---------- update ---------- */
  function update(dt) {
    timeLeft -= dt; T += dt;
    if (timeLeft <= 0) { timeLeft = 0; hud(); end(true); return; }
    level = Math.min(6, 1 + Math.floor(score / 140));
    if (level >= 3 && puddles.length < 2) { puddles.push({ x: 64, y: 408, rx: 30, ry: 8 }, { x: 262, y: 372, rx: 26, ry: 7 }); pop(W / 2, 330, "Rain puddles!", "#bfe6ff"); }
    if (level >= 5 && puddles.length < 3) puddles.push({ x: 126, y: 360, rx: 24, ry: 7 });

    /* keyboard run */
    var kx = keys.r - keys.l, ky = keys.d - keys.u;
    if (kx || ky) { hunter.tx = clamp(hunter.x + kx * 40, 14, W - 14); hunter.ty = clamp(hunter.y + ky * 40, 118, 426); }
    /* movement */
    var sp = 112 * (zoom > 0 ? 1.9 : 1) * (inPuddle() ? 0.5 : 1);
    var dx = hunter.tx - hunter.x, dy = hunter.ty - hunter.y, d = Math.sqrt(dx * dx + dy * dy);
    if (d > 3) {
      var st = Math.min(d, sp * dt); hunter.x += dx / d * st; hunter.y += dy / d * st;
      if (Math.abs(dx) > 2) hunter.dir = dx > 0 ? 1 : -1;
      hunter.step += dt * (zoom > 0 ? 22 : 13); hunter.moving = true; hunter.nap = 0; hunter.napping = false;
      if (zoom > 0 && Math.random() < 0.5) parts.push({ x: hunter.x - hunter.dir * 12, y: hunter.y - 2, vx: -hunter.dir * 20, vy: rnd(-20, -5), t: 0, life: 0.4, r: rnd(2, 4), c: "rgba(255,240,200,0.8)" });
    } else hunter.moving = false;
    hunter.x = clamp(hunter.x, 14, W - 14); hunter.y = clamp(hunter.y, 118, 426);
    if (hunter.inv > 0) hunter.inv -= dt;
    if (hunter.bark > 0) hunter.bark -= dt;
    if (bark.cd > 0) bark.cd -= dt;
    if (sun.cool > 0) sun.cool -= dt;

    /* stairs: zoomies across the stair gap on the right */
    var side = hunter.y < 181 ? -1 : 1;
    if (hunter.x > 240 && hunter.x < 326 && hunter.y > 150 && hunter.y < 215) {
      if (stairSide && side !== stairSide && zoom > 0) { add(20, "Stairs!", hunter.x, hunter.y - 56); buzz(15); }
      stairSide = side;
    } else if (hunter.y < 150 || hunter.y > 215 || hunter.x <= 240) stairSide = 0;

    /* zoomies timer */
    if (zoom > 0) { zoom -= dt; meter = Math.max(0, zoom / 6); if (zoom <= 0) { zoom = 0; meter = 0; } }

    /* sunbeam nap */
    if (!hunter.moving && !pointerActive && !(keys.l || keys.r || keys.u || keys.d) && inSun()) {
      hunter.napping = true; hunter.nap += dt;
      if (hunter.nap >= 2.4) {
        hunter.nap = 0; hunter.napping = false; add(60, "Nap!", hunter.x, hunter.y - 56); sChime(); buzz(20);
        if (hearts < MAX_HEARTS) { hearts++; pop(hunter.x, hunter.y - 74, "+1 heart", "#ffb3c1"); hud(); }
        sun.i = 1 - sun.i; sun.cool = 5;
      }
    } else if (!hunter.moving) { hunter.napping = false; }

    /* spawns */
    spawn.item -= dt; if (spawn.item <= 0) { if (items.length < 6) spawnItem(); spawn.item = Math.max(0.8, 1.6 - level * 0.12); }
    spawn.crit -= dt; if (spawn.crit <= 0) { if (critters.filter(function (c) { return c.kind === "squirrel"; }).length < 2 + (level > 3 ? 1 : 0)) spawnSquirrel(); spawn.crit = Math.max(1.6, 3.4 - level * 0.28); }
    if (level >= 2) { spawn.rac -= dt; if (spawn.rac <= 0) { if (!critters.some(function (c) { return c.kind === "raccoon"; })) spawnRaccoon(); spawn.rac = Math.max(9, 17 - level * 1.5); } }
    spawn.vac -= dt; if (spawn.vac <= 0) { if (!vacs.length) spawnVac(); spawn.vac = Math.max(7, 14 - level * 1.4); }
    if (level >= 2) { spawn.bath -= dt; if (spawn.bath <= 0) { if (!baths.length) spawnBath(); spawn.bath = Math.max(5, 11 - level); } }

    /* items */
    for (var i = items.length - 1; i >= 0; i--) {
      var it = items[i]; it.t += dt;
      if (it.t > it.life) { items.splice(i, 1); continue; }
      if (dist(it.x, it.y, hunter.x, hunter.y - 10) < 21) {
        if (it.kind === "toy") { add(25, "Squeak!", it.x, it.y - 18); addMeter(0.4); sSqueak(); buzz(15); }
        else { add(10, "", it.x, it.y - 18); addMeter(0.2); sCrunch(); buzz(8); }
        puff(it.x, it.y - 6, 6, it.kind === "toy" ? "#ffe27a" : "#f2d9a6");
        items.splice(i, 1); hud();
      }
    }

    /* critters */
    critters.forEach(function (c) {
      c.t += dt;
      if (c.kind === "squirrel") {
        if (c.mode === "run") {
          if (c.pause > 0) { c.pause -= dt; if (c.pause <= 0) c.wait = rnd(0.5, 1.1); }
          else if (c.wait > 0) { c.wait -= dt; if (c.wait <= 0) c.pause = rnd(1, 2.2); }
          else c.x += c.vx * dt;
          if (dist(c.x, c.y, hunter.x, hunter.y) < 26) scare(c);
        } else c.x += c.vx * dt;
        if (c.x < -30 || c.x > W + 30) c.gone = true;
      } else {
        if (c.startle > 0) c.startle -= dt;
        if (c.mode === "sneak") {
          var bx = BOWL.x - c.x;
          if (Math.abs(bx) > 14 && c.startle <= 0) c.x += Math.sign(bx) * Math.abs(c.vx) * dt;
          else if (Math.abs(bx) <= 14) {
            c.eat += dt;
            if (c.eat >= 1.8) { var lost = Math.min(score, 30); score -= lost; pop(BOWL.x, BOWL.y - 34, "Snacks stolen! -" + lost, "#ff9a9a"); sBonk(); buzz(50); c.mode = "flee"; c.vx = (c.x < BOWL.x ? -1 : 1) * 110; hud(); }
          }
        } else c.x += c.vx * dt;
        if (c.x < -34 || c.x > W + 34) c.gone = true;
      }
    });
    critters = critters.filter(function (c) { return !c.gone; });

    /* vacuums */
    vacs.forEach(function (v) {
      v.t += dt;
      if (v.warn > 0) { v.warn -= dt; return; }
      v.x += v.vx * dt;
      if (Math.abs(hunter.x - v.x) < 28 && Math.abs(hunter.y - v.y) < 15) hurt("Vacuum!");
      if (v.x < -60) v.gone = true;
    });
    vacs = vacs.filter(function (v) { return !v.gone; });

    /* bath time */
    baths.forEach(function (b) {
      if (b.warn > 0) { b.warn -= dt; if (b.warn <= 0) { b.splash = 0.5; sSplash(); puff(b.x, b.y - 8, 10, "#bfe6ff"); } }
      else if (b.splash > 0) {
        b.splash -= dt;
        if (!b.hit && dist(hunter.x, hunter.y, b.x, b.y) < 36) { b.hit = true; hurt("Bath time!"); }
      } else b.gone = true;
    });
    baths = baths.filter(function (b) { return !b.gone; });

    /* fx */
    pops.forEach(function (p) { p.t += dt; p.y -= 22 * dt; });
    pops = pops.filter(function (p) { return p.t < 1.1; });
    parts.forEach(function (p) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 80 * dt; });
    parts = parts.filter(function (p) { return p.t < p.life; });
    rings.forEach(function (r) { r.t += dt; });
    rings = rings.filter(function (r) { return r.t < 0.4; });
    if (shake > 0) shake -= dt;
    if (flash > 0) flash -= dt;
    hud();
  }

  /* ---------- drawing ---------- */
  function ell(c, x, y, rx, ry, fill, stroke, lw) {
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1.5; c.stroke(); }
  }
  function rect(c, x, y, w, h, fill, r) {
    c.beginPath();
    if (r && c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
    c.fillStyle = fill; c.fill();
  }
  var bg = null;
  function buildScene() {
    var dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
    bg = document.createElement("canvas"); bg.width = Math.round(W * dpr); bg.height = Math.round(H * dpr);
    var c = bg.getContext("2d"); c.scale(dpr, dpr);
    /* sky */
    var sk = c.createLinearGradient(0, 0, 0, 330); sk.addColorStop(0, "#9fd3ea"); sk.addColorStop(1, "#e4f4f8"); c.fillStyle = sk; c.fillRect(0, 0, W, H);
    /* neighbor townhouses (row feel) */
    rect(c, 0, 30, 8, 292, "#a65a43"); rect(c, W - 8, 30, 8, 292, "#a65a43");
    for (var by = 36; by < 320; by += 12) { c.fillStyle = "rgba(255,255,255,0.12)"; c.fillRect(0, by, 8, 1.5); c.fillRect(W - 8, by, 8, 1.5); }
    /* roof */
    c.beginPath(); c.moveTo(4, 56); c.lineTo(W / 2, 8); c.lineTo(W - 4, 56); c.closePath(); c.fillStyle = "#4a5068"; c.fill();
    c.strokeStyle = "rgba(255,255,255,0.1)"; c.lineWidth = 1;
    for (var ry = 16; ry < 56; ry += 8) { c.beginPath(); c.moveTo(W / 2 - (ry - 8) * 1.1 - 10, ry); c.lineTo(W / 2 + (ry - 8) * 1.1 + 10, ry); c.stroke(); }
    rect(c, 262, 14, 18, 34, "#8d4b3a"); rect(c, 258, 10, 26, 6, "#6f3a2d");
    /* brick frame + interior */
    rect(c, 8, 52, W - 16, 274, "#b9674b");
    rect(c, 14, 56, W - 28, 120, "#f4e7cf");   /* upstairs wall */
    rect(c, 14, 186, W - 28, 126, "#f0dfc0");  /* living room wall */
    /* upstairs details */
    c.fillStyle = "rgba(201,162,39,0.35)"; c.fillRect(14, 64, W - 28, 2);
    rect(c, 124, 74, 56, 40, "#bfe0ee", 3); c.strokeStyle = "#fff"; c.lineWidth = 3; c.strokeRect(124, 74, 56, 40); c.beginPath(); c.moveTo(152, 74); c.lineTo(152, 114); c.moveTo(124, 94); c.lineTo(180, 94); c.stroke();
    rect(c, 206, 76, 26, 32, "#d9b98a", 2); rect(c, 210, 80, 18, 24, "#9bb59a", 1);
    /* tub (bath time) */
    rect(c, 18, 138, 78, 36, "#ffffff", 10); c.strokeStyle = "#c7d4dc"; c.lineWidth = 2; c.beginPath(); c.roundRect ? c.roundRect(18, 138, 78, 36, 10) : c.rect(18, 138, 78, 36); c.stroke();
    ell(c, 40, 142, 9, 4, "#dff3fb"); ell(c, 62, 140, 7, 3.5, "#dff3fb"); ell(c, 78, 143, 6, 3, "#dff3fb");
    c.fillStyle = "#9aa7ad"; c.fillRect(24, 174, 6, 4); c.fillRect(84, 174, 6, 4);
    c.fillStyle = "rgba(60,90,110,0.55)"; c.font = "700 8px 'DM Sans', sans-serif"; c.textAlign = "center"; c.fillText("BATH", 57, 132);
    /* upstairs floor */
    rect(c, 14, 176, W - 28, 10, "#a9743f"); c.strokeStyle = "rgba(0,0,0,0.15)"; c.lineWidth = 1;
    for (var fx = 30; fx < W; fx += 34) { c.beginPath(); c.moveTo(fx, 176); c.lineTo(fx, 186); c.stroke(); }
    rect(c, 110, 177, 110, 6, "#7da07f", 3);
    /* living room: bay window */
    rect(c, 18, 208, 106, 78, "#8d6a43", 4);
    var wg = c.createLinearGradient(0, 214, 0, 282); wg.addColorStop(0, "#bfe3f3"); wg.addColorStop(1, "#d9efd0"); c.fillStyle = wg; c.fillRect(24, 214, 94, 66);
    c.strokeStyle = "#fff"; c.lineWidth = 3; c.strokeRect(24, 214, 94, 66); c.beginPath(); c.moveTo(55, 214); c.lineTo(55, 280); c.moveTo(87, 214); c.lineTo(87, 280); c.stroke();
    ell(c, 98, 248, 18, 14, "#6da86c"); ell(c, 40, 262, 14, 10, "#7cb87a");
    rect(c, 14, 286, 114, 8, "#a0753f", 3);
    c.fillStyle = "#c44f4f"; c.beginPath(); c.moveTo(18, 208); c.quadraticCurveTo(30, 240, 20, 284); c.lineTo(30, 284); c.quadraticCurveTo(38, 240, 28, 208); c.fill();
    c.beginPath(); c.moveTo(124, 208); c.quadraticCurveTo(112, 240, 122, 284); c.lineTo(112, 284); c.quadraticCurveTo(104, 240, 114, 208); c.fill();
    /* sofa */
    rect(c, 134, 256, 74, 40, "#5f7f9a", 8); rect(c, 130, 270, 12, 34, "#4d6a82", 5); rect(c, 200, 270, 12, 34, "#4d6a82", 5); rect(c, 142, 280, 58, 18, "#7a9bb5", 5);
    /* front door + sidelight */
    rect(c, 216, 232, 40, 80, "#2f5d46", 4); ell(c, 246, 274, 2.4, 2.4, GOLD); rect(c, 222, 240, 28, 22, "#cfe9d8", 3);
    /* stairs (right) */
    for (var s = 0; s < 8; s++) {
      var sx = 258 + s * 8.5, sy = 310 - s * 15.5;
      rect(c, sx, sy, 330 - sx, 312 - sy, s % 2 ? "#c79a62" : "#b98a52");
      c.fillStyle = "#e8c995"; c.fillRect(sx, sy, 8.6, 3);
    }
    c.strokeStyle = "#5b3a22"; c.lineWidth = 3; c.beginPath(); c.moveTo(254, 296); c.lineTo(326, 168); c.stroke();
    for (var p = 0; p < 6; p++) { c.beginPath(); c.moveTo(262 + p * 12, 288 - p * 21); c.lineTo(262 + p * 12, 300 - p * 21); c.stroke(); }
    /* living room floor + rug */
    rect(c, 14, 312, W - 28, 12, "#9a6a37"); c.fillStyle = "rgba(0,0,0,0.12)"; for (var gx = 30; gx < W; gx += 34) c.fillRect(gx, 312, 1, 12);
    ell(c, 74, 290, 62, 15, "#c76b52"); ell(c, 74, 290, 50, 11, "#e9c39a"); ell(c, 74, 290, 34, 7, "#c76b52");
    /* outside: lawn, stoop, street */
    var lg = c.createLinearGradient(0, 326, 0, H); lg.addColorStop(0, "#8cc272"); lg.addColorStop(1, "#6fa95c"); c.fillStyle = lg; c.fillRect(0, 326, W, 84);
    rect(c, 0, 408, W, 32, "#6e7380"); c.fillStyle = "#4e5360"; c.fillRect(0, 406, W, 4);
    c.fillStyle = "#f0d26a"; for (var dx = 6; dx < W; dx += 40) c.fillRect(dx, 424, 22, 3);
    rect(c, 120, 324, 108, 12, "#c9c5bb"); rect(c, 134, 336, 80, 12, "#bdb9af"); rect(c, 148, 348, 52, 10, "#b1ada3");
    /* mailbox */
    rect(c, 26, 350, 4, 24, "#6b4a2b"); rect(c, 14, 338, 30, 15, "#3d6fa8", 6); c.fillStyle = "#e04d4d"; c.fillRect(40, 332, 3, 12);
    /* tree + hedge */
    rect(c, 300, 340, 8, 34, "#6b4a2b"); ell(c, 304, 332, 26, 22, "#4f8f4a"); ell(c, 290, 344, 16, 12, "#5da457"); ell(c, 318, 346, 14, 11, "#5da457");
    ell(c, 90, 376, 16, 9, "#4a8a47"); ell(c, 108, 380, 14, 8, "#58a054");
    c.fillStyle = "#fff"; c.font = "600 8px 'DM Sans', sans-serif"; c.textAlign = "left"; c.fillStyle = "rgba(255,255,255,0.75)"; c.fillText("FRONT STOOP", 150, 357);
    /* sunbeams (static ellipses are drawn live; here a soft window light on the wall) */
  }

  function drawHunter(c, x, y, o) {
    var dir = o.dir;
    c.save(); c.translate(x, y);
    ell(c, 0, 1, 17, 4.5, "rgba(0,0,0,0.2)");
    c.scale(dir, 1);
    if (o.zoom) {
      c.strokeStyle = "rgba(255,246,210,0.8)"; c.lineWidth = 2; c.lineCap = "round";
      for (var i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-18 - i * 3, -8 - i * 7); c.lineTo(-34 - i * 5, -8 - i * 7); c.stroke(); }
      c.shadowColor = GOLD; c.shadowBlur = 12;
    }
    if (o.nap) {
      ell(c, 0, -8, 18, 9, RED, EDGE, 1.6);
      ell(c, -2, -3, 12, 4.5, CREAM);
      c.beginPath(); c.arc(-14, -14, 8, 0.3, 5.2); c.strokeStyle = EDGE; c.lineWidth = 6.5; c.stroke(); c.strokeStyle = RED; c.lineWidth = 4.5; c.stroke();
      ell(c, 12, -9, 8.5, 7.5, RED, EDGE, 1.6); ell(c, 15, -6, 5, 3.4, CREAM);
      ell(c, 20, -8, 1.8, 1.4, "#1a1210");
      c.beginPath(); c.moveTo(8, -11); c.quadraticCurveTo(11, -9, 14, -11); c.strokeStyle = "#1a1210"; c.lineWidth = 1.3; c.stroke();
      c.beginPath(); c.moveTo(4, -15); c.lineTo(6, -23); c.lineTo(11, -16); c.closePath(); c.fillStyle = RED; c.fill(); c.strokeStyle = EDGE; c.stroke();
      halo(c, 10, -30);
    } else {
      var sw = Math.sin(o.step) * (o.moving ? 5 : 0);
      c.lineCap = "round"; c.lineWidth = 4.2;
      c.strokeStyle = RED2; c.beginPath(); c.moveTo(-10, -9); c.lineTo(-10 + sw, -1); c.moveTo(11, -9); c.lineTo(11 + sw, -1); c.stroke();
      c.strokeStyle = RED; c.beginPath(); c.moveTo(-5, -9); c.lineTo(-5 - sw, -1); c.moveTo(15, -9); c.lineTo(15 - sw, -1); c.stroke();
      c.fillStyle = CREAM; [[-10 + sw, -1], [-5 - sw, -1], [11 + sw, -1], [15 - sw, -1]].forEach(function (p) { ell(c, p[0] + 1, p[1], 3, 1.8, CREAM); });
      var wag = Math.sin(T * (o.moving ? 14 : 6)) * 2;
      c.beginPath(); c.arc(-14, -22 + wag * 0.3, 8, 0.5, 5.4); c.strokeStyle = EDGE; c.lineWidth = 8.5; c.stroke(); c.strokeStyle = RED; c.lineWidth = 6; c.stroke();
      c.beginPath(); c.arc(-14, -22 + wag * 0.3, 5, 3.3, 5.0); c.strokeStyle = CREAM; c.lineWidth = 2.4; c.stroke();
      ell(c, 0, -16, 16, 9, RED, EDGE, 1.6); ell(c, 0, -21, 12, 4, SABLE); ell(c, 1, -11, 11, 4.5, CREAM); ell(c, 12, -16, 5.5, 7, CREAM);
      c.beginPath(); c.moveTo(11, -34); c.lineTo(11, -45); c.lineTo(18, -35); c.closePath(); c.fillStyle = RED; c.fill(); c.strokeStyle = EDGE; c.lineWidth = 1.4; c.stroke();
      c.beginPath(); c.moveTo(16, -34); c.lineTo(21, -44); c.lineTo(24, -32); c.closePath(); c.fillStyle = RED; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(12.5, -36); c.lineTo(12.5, -42); c.lineTo(16, -36); c.closePath(); c.fillStyle = "#e4a98c"; c.fill();
      ell(c, 15, -26, 9.5, 8.5, RED, EDGE, 1.6); ell(c, 19, -23, 8, 5.5, CREAM); ell(c, 23, -23.5, 5.2, 3.8, "#fcf6e8");
      ell(c, 27.5, -25, 2, 1.6, "#1a1210");
      ell(c, 18.5, -29, 1.6, 1.8, "#1a1210"); ell(c, 19, -29.6, 0.5, 0.5, "#fff"); ell(c, 18.6, -32.4, 2.2, 1.1, "#f1d7a6");
      if (o.bark) { c.beginPath(); c.moveTo(24, -20); c.quadraticCurveTo(27, -15, 30, -19); c.fillStyle = "#6b1f24"; c.fill(); }
      else { c.beginPath(); c.moveTo(23, -20.5); c.quadraticCurveTo(25.5, -18.5, 27, -20.5); c.strokeStyle = "#3a231a"; c.lineWidth = 1; c.stroke(); }
      halo(c, 15, -50);
    }
    c.restore();
  }
  function halo(c, x, y) {
    c.save(); c.shadowColor = "rgba(255,230,130,0.95)"; c.shadowBlur = 8; c.strokeStyle = GOLD; c.lineWidth = 2.2; c.lineCap = "round";
    c.beginPath(); c.ellipse(x, y, 9, 2.9, -0.05, 0, TAU); c.stroke();
    c.shadowBlur = 0; c.strokeStyle = "rgba(255,250,222,0.9)"; c.lineWidth = 0.8; c.beginPath(); c.ellipse(x, y - 0.4, 9, 2.9, -0.05, 0, TAU); c.stroke(); c.restore();
  }
  function drawSquirrel(c, s) {
    var dir = s.vx >= 0 ? 1 : -1, hop = s.mode === "flee" || (s.pause <= 0 && s.wait <= 0) ? Math.abs(Math.sin(s.t * 14)) * 4 : 0;
    c.save(); c.translate(s.x, s.y - hop); c.scale(dir, 1);
    ell(c, 0, hop + 1, 11, 3, "rgba(0,0,0,0.18)");
    c.beginPath(); c.arc(-9, -14, 9, 0.6, 5.2); c.strokeStyle = "#7d6a58"; c.lineWidth = 8; c.lineCap = "round"; c.stroke(); c.strokeStyle = "#a69581"; c.lineWidth = 4.5; c.stroke();
    ell(c, 0, -9, 10, 6.5, "#8a7763", "#5e4e3f", 1.2); ell(c, 2, -6, 6, 3.4, "#e9dcc6");
    ell(c, 9, -16, 5.5, 5.2, "#8a7763", "#5e4e3f", 1.2);
    c.beginPath(); c.moveTo(6, -20); c.lineTo(7, -25); c.lineTo(10, -20); c.closePath(); c.fillStyle = "#8a7763"; c.fill();
    ell(c, 11, -17, 1.2, 1.2, "#111"); ell(c, 14, -15.5, 1.2, 1, "#111");
    if (s.mode === "run" && s.pause > 0) { ell(c, 12, -9, 2.2, 2.2, "#c9a46a"); }
    c.restore();
  }
  function drawRaccoon(c, r) {
    var dir = r.vx >= 0 ? 1 : -1, wob = Math.sin(r.t * 10) * (r.mode === "flee" ? 3 : 1);
    c.save(); c.translate(r.x, r.y - Math.abs(wob)); c.scale(dir, 1);
    ell(c, 0, Math.abs(wob) + 1, 15, 3.6, "rgba(0,0,0,0.2)");
    c.lineCap = "round";
    c.beginPath(); c.moveTo(-13, -14); c.quadraticCurveTo(-30, -16, -28, -6); c.strokeStyle = "#6c6f78"; c.lineWidth = 8; c.stroke();
    c.strokeStyle = "#2b2d33"; c.lineWidth = 8; c.setLineDash([3, 4]); c.stroke(); c.setLineDash([]);
    ell(c, 0, -11, 15, 8, "#7d8089", "#4a4d55", 1.3); ell(c, 2, -8, 9, 4, "#a6a9b1");
    ell(c, 14, -17, 7.5, 6.5, "#8d9099", "#4a4d55", 1.3);
    c.beginPath(); c.moveTo(10, -22); c.lineTo(11, -28); c.lineTo(15, -22); c.closePath(); c.fillStyle = "#8d9099"; c.fill();
    rect(c, 9, -20, 12, 5, "#23252b", 3); ell(c, 12.5, -18, 1.5, 1.2, "#fff"); ell(c, 18, -18, 1.5, 1.2, "#fff");
    ell(c, 21.5, -15.5, 1.7, 1.4, "#111");
    c.strokeStyle = "#4a4d55"; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-6, -4); c.lineTo(-6, 0); c.moveTo(8, -4); c.lineTo(8, 0); c.stroke();
    if (r.mode === "sneak" && Math.abs(BOWL.x - r.x) <= 14) { c.restore(); c.save(); c.translate(r.x, r.y); c.fillStyle = "rgba(0,0,0,0.5)"; c.fillRect(-16, -42, 32, 5); c.fillStyle = "#ff8a5c"; c.fillRect(-16, -42, 32 * clamp(r.eat / 1.8, 0, 1), 5); }
    else if (r.startle > 0) { c.restore(); c.save(); c.translate(r.x, r.y); c.fillStyle = "#ffe27a"; c.font = "800 16px 'DM Sans', sans-serif"; c.textAlign = "center"; c.fillText("!", 0, -34); }
    c.restore();
  }
  function drawVac(c, v) {
    if (v.warn > 0) {
      var a = 0.5 + 0.5 * Math.sin(T * 16);
      c.save(); c.globalAlpha = 0.5 + 0.5 * a; c.fillStyle = "#e0483c"; c.beginPath(); c.moveTo(W - 6, v.y - 30); c.lineTo(W - 28, v.y - 8); c.lineTo(W - 6, v.y - 8); c.closePath(); c.fill();
      c.fillStyle = "#fff"; c.font = "800 13px 'DM Sans', sans-serif"; c.textAlign = "center"; c.fillText("!", W - 12, v.y - 11); c.restore();
      return;
    }
    c.save(); c.translate(v.x, v.y);
    ell(c, 0, 1, 24, 4, "rgba(0,0,0,0.2)");
    rect(c, -22, -22, 36, 20, "#d9423a", 8); rect(c, -22, -22, 36, 6, "#ef6a5f", 4);
    ell(c, -14, -2, 6, 6, "#333"); ell(c, 8, -2, 6, 6, "#333"); ell(c, -14, -2, 2.4, 2.4, "#aaa"); ell(c, 8, -2, 2.4, 2.4, "#aaa");
    c.strokeStyle = "#444"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(-22, -14); c.quadraticCurveTo(-36, -30, -30, -12); c.stroke();
    rect(c, -42, -8, 14, 8, "#555", 3);
    c.strokeStyle = "rgba(255,255,255,0.7)"; c.lineWidth = 1.4; for (var i = 0; i < 3; i++) { var o = ((T * 40 + i * 12) % 30); c.beginPath(); c.moveTo(-44 - o, -4 - i * 2); c.lineTo(-52 - o, -4 - i * 2); c.stroke(); }
    c.fillStyle = "#fff"; c.font = "800 8px 'DM Sans', sans-serif"; c.textAlign = "center"; c.fillText("WHIRR", -2, -9);
    c.restore();
  }
  function drawBath(c, b) {
    c.save(); c.translate(b.x, b.y);
    if (b.warn > 0) {
      var k = 1 - b.warn / 1.5; c.setLineDash([5, 4]); ell(c, 0, 0, 36, 14, "rgba(120,190,230," + (0.15 + 0.25 * k) + ")", "rgba(70,150,210,0.9)", 2); c.setLineDash([]);
      c.fillStyle = "#fff"; c.font = "700 10px 'DM Sans', sans-serif"; c.textAlign = "center"; c.fillText("BATH TIME!", 0, -3);
      ell(c, 0, 0, 36 * k, 14 * k, null, "rgba(70,150,210,0.8)", 1.5);
    } else {
      ell(c, 0, 0, 38, 15, "rgba(140,205,240,0.7)", "#5aa8dc", 2);
      for (var i = 0; i < 7; i++) { var a = i * 0.9 + T * 3; ell(c, Math.cos(a) * 22, -8 - Math.abs(Math.sin(a * 1.3)) * 18, 3, 3, "#dff3fb"); }
    }
    c.restore();
  }
  function drawItem(c, it) {
    var bob = Math.sin(it.t * 5) * 2, fade = it.life - it.t < 2.5 ? (Math.sin(it.t * 18) > 0 ? 1 : 0.35) : 1;
    c.save(); c.globalAlpha = fade; c.translate(it.x, it.y - 8 + bob);
    ell(c, 0, 9 - bob, 9, 2.6, "rgba(0,0,0,0.18)");
    if (it.kind === "treat") {
      c.rotate(-0.4); rect(c, -9, -3.5, 18, 7, "#f2d9a6", 3.5); ell(c, -9, -3, 4, 3.6, "#f2d9a6"); ell(c, -9, 3, 4, 3.6, "#f2d9a6"); ell(c, 9, -3, 4, 3.6, "#f2d9a6"); ell(c, 9, 3, 4, 3.6, "#f2d9a6");
      c.strokeStyle = "#b98a52"; c.lineWidth = 1; c.strokeRect(-9, -3.5, 18, 7);
    } else {
      ell(c, 0, 0, 9, 8, "#ffd93a", "#c99a12", 1.4); ell(c, 8, -3, 4, 3, "#ffd93a", "#c99a12", 1.2); c.beginPath(); c.moveTo(11, -3); c.lineTo(16, -2); c.lineTo(11, -1); c.closePath(); c.fillStyle = "#f08a24"; c.fill();
      ell(c, 8, -4, 0.9, 0.9, "#222"); c.beginPath(); c.arc(-1, 2, 5, 0.2, 2.9); c.strokeStyle = "#e0b020"; c.lineWidth = 1.2; c.stroke();
    }
    c.restore();
  }
  function drawSun(c) {
    var s = SUN_SPOTS[sun.i];
    if (sun.cool > 0) return;
    var p = 0.55 + 0.15 * Math.sin(T * 2);
    c.save(); c.beginPath(); c.moveTo(s.x - 36, 222); c.lineTo(s.x - 10, 222); c.lineTo(s.x + 48, s.y + 10); c.lineTo(s.x - 44, s.y + 10); c.closePath();
    var g = c.createLinearGradient(0, 222, 0, s.y + 10); g.addColorStop(0, "rgba(255,240,170,0)"); g.addColorStop(1, "rgba(255,240,170," + (0.35 * p) + ")"); c.fillStyle = g; c.fill();
    ell(c, s.x, s.y, 44, 16, "rgba(255,238,150," + (0.5 * p) + ")", "rgba(255,214,90,0.9)", 1.6);
    c.fillStyle = "rgba(120,80,10,0.8)"; c.font = "800 8px 'DM Sans', sans-serif"; c.textAlign = "center"; c.fillText("SUNBEAM NAP", s.x, s.y + 3);
    if (hunter.napping) { c.fillStyle = "rgba(0,0,0,0.45)"; c.fillRect(s.x - 24, s.y + 18, 48, 5); c.fillStyle = "#ffd24a"; c.fillRect(s.x - 24, s.y + 18, 48 * clamp(hunter.nap / 2.4, 0, 1), 5); }
    c.restore();
  }
  function drawBowl(c) {
    c.save(); c.translate(BOWL.x, BOWL.y);
    ell(c, 0, 4, 15, 4, "rgba(0,0,0,0.2)"); rect(c, -12, -8, 24, 11, "#c0392b", 5); ell(c, 0, -8, 12, 3.6, "#e85c4c"); ell(c, 0, -9, 9, 2.6, "#7a4a22");
    for (var i = 0; i < 5; i++) ell(c, -6 + i * 3, -10.5 + (i % 2), 1.6, 1.4, "#c98a4a");
    c.fillStyle = "#fff"; c.font = "800 7px 'DM Sans', sans-serif"; c.textAlign = "center"; c.fillText("SNACKS", 0, 12);
    c.restore();
  }
  function drawPuddle(c, p) {
    ell(c, p.x, p.y, p.rx, p.ry, "rgba(120,170,215,0.7)", "rgba(80,130,190,0.9)", 1.3);
    var k = (T * 0.8 + p.x) % 1; ell(c, p.x, p.y, p.rx * (0.3 + 0.5 * k), p.ry * (0.3 + 0.5 * k), null, "rgba(255,255,255," + (0.6 * (1 - k)) + ")", 1);
  }

  function render() {
    var c = ctx;
    c.save();
    if (shake > 0) c.translate(rnd(-2, 2), rnd(-2, 2));
    if (bg) c.drawImage(bg, 0, 0, W, H);
    puddles.forEach(function (p) { drawPuddle(c, p); });
    drawSun(c); drawBowl(c);
    baths.forEach(function (b) { drawBath(c, b); });
    /* depth sort by y */
    var list = [];
    items.forEach(function (it) { list.push({ y: it.y, f: function () { drawItem(c, it); } }); });
    critters.forEach(function (cr) { list.push({ y: cr.y, f: function () { cr.kind === "squirrel" ? drawSquirrel(c, cr) : drawRaccoon(c, cr); } }); });
    vacs.forEach(function (v) { list.push({ y: v.y, f: function () { drawVac(c, v); } }); });
    list.push({ y: hunter.y, f: function () {
      if (hunter.inv > 0 && Math.floor(hunter.inv * 14) % 2 === 0) c.globalAlpha = 0.45;
      drawHunter(c, hunter.x, hunter.y, { dir: hunter.dir, step: hunter.step, moving: hunter.moving, nap: hunter.napping, bark: hunter.bark > 0, zoom: zoom > 0 });
      c.globalAlpha = 1;
    } });
    list.sort(function (a, b) { return a.y - b.y; }).forEach(function (o) { o.f(); });
    rings.forEach(function (r) { var k = r.t / 0.4; ell(c, r.x, r.y, 20 + 70 * k, 12 + 40 * k, null, "rgba(255,240,170," + (0.9 * (1 - k)) + ")", 3); });
    parts.forEach(function (p) { c.globalAlpha = clamp(1 - p.t / p.life, 0, 1); ell(c, p.x, p.y, p.r, p.r, p.c); }); c.globalAlpha = 1;
    pops.forEach(function (p) {
      c.globalAlpha = clamp(1.1 - p.t, 0, 1); c.font = "800 13px 'DM Sans', sans-serif"; c.textAlign = "center"; c.lineWidth = 3; c.strokeStyle = "rgba(0,0,0,0.65)"; c.strokeText(p.text, clamp(p.x, 40, W - 40), p.y); c.fillStyle = p.color; c.fillText(p.text, clamp(p.x, 40, W - 40), p.y);
    }); c.globalAlpha = 1;
    /* zoomies meter + level on the roof */
    c.fillStyle = "rgba(0,0,0,0.4)"; rect(c, 12, 12, 130, 14, "rgba(0,0,0,0.4)", 7);
    var mw = 126 * clamp(meter, 0, 1); if (mw > 0) rect(c, 14, 14, mw, 10, zoom > 0 ? "#ffd24a" : "#e9a23b", 5);
    c.fillStyle = "#fff"; c.font = "800 8px 'DM Sans', sans-serif"; c.textAlign = "left"; c.fillText(zoom > 0 ? "ZOOMIES!" : "ZOOMIES METER", 20, 22);
    c.textAlign = "right"; c.font = "800 10px 'DM Sans', sans-serif"; c.fillText("LEVEL " + level, W - 14, 24);
    if (flash > 0) { c.fillStyle = "rgba(255,240,170," + (flash * 1.4) + ")"; c.fillRect(0, 0, W, H); }
    if (timeLeft <= 10 && running) { c.fillStyle = "rgba(255,255,255,0.9)"; c.font = "800 11px 'DM Sans', sans-serif"; c.textAlign = "center"; c.fillText("Final seconds!", W / 2, 40); }
    c.restore();
  }

  /* ---------- loop / end ---------- */
  function loop(ts) {
    if (!running) return;
    if (!last) last = ts;
    var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
    update(dt);
    if (running) { render(); requestAnimationFrame(loop); }
  }
  function end(timeUp) {
    running = false; render();
    var prior = CrittersPlay.getBest(KEY);
    var r = CrittersPlay.applyResult({ key: KEY, game: "hunter-shogun", score: score, prior: prior, spinAt: SPIN_AT });
    document.getElementById("overlay-title").textContent = timeUp ? "Good boy, Hunter Shogun!" : "Hunter needs a sunbeam nap!";
    document.getElementById("overlay-msg").textContent = (timeUp ? "Patrol complete. " : "The house got the best of him. ") + "Score " + score + (r.beat ? " \u00b7 new best!" : "") + ". Loyal, nimble and a little bit cat-like.";
    startBtn.textContent = "Patrol again";
    overlay.classList.remove("hidden"); hud();
  }
  function start() {
    reset(); overlay.classList.add("hidden"); running = true; last = 0; audio();
    if (goalEl) goalEl.textContent = "Guard the stoop \u00b7 grab treats \u00b7 build Zoomies \u00b7 nap in the sunbeam";
    requestAnimationFrame(loop);
  }

  /* ---------- input ---------- */
  function setTarget(e) {
    var r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
    hunter.tx = clamp(x, 14, W - 14); hunter.ty = clamp(y + 6, 118, 426);
    return { x: x, y: y };
  }
  canvas.addEventListener("pointerdown", function (e) {
    if (!running) return;
    e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
    var p = setTarget(e); pointerActive = true;
    if (dist(p.x, p.y, hunter.x, hunter.y - 20) < 22) { hunter.tx = hunter.x; hunter.ty = hunter.y; doBark(); }
  });
  canvas.addEventListener("pointermove", function (e) { if (running && pointerActive) setTarget(e); });
  function up() { pointerActive = false; }
  canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up); canvas.addEventListener("pointerleave", up);
  function keyMap(e, v) {
    var k = e.key;
    if (k === "ArrowLeft" || k === "a" || k === "A") keys.l = v; else if (k === "ArrowRight" || k === "d" || k === "D") keys.r = v;
    else if (k === "ArrowUp" || k === "w" || k === "W") keys.u = v; else if (k === "ArrowDown" || k === "s" || k === "S") keys.d = v; else return false;
    return true;
  }
  window.addEventListener("keydown", function (e) {
    if (!running) return;
    if (e.key === " " || e.key === "b" || e.key === "B") { e.preventDefault(); doBark(); return; }
    if (keyMap(e, 1)) e.preventDefault();
  });
  window.addEventListener("keyup", function (e) { if (running && keyMap(e, 0)) { /* stop where we are */ hunter.tx = hunter.x; hunter.ty = hunter.y; } });
  barkBtn.addEventListener("click", doBark);
  startBtn.addEventListener("click", start);
  function syncSound() { sndBtn.textContent = soundOn ? "Sound on" : "Sound off"; sndBtn.setAttribute("aria-pressed", soundOn ? "true" : "false"); }
  sndBtn.addEventListener("click", function () { soundOn = !soundOn; try { localStorage.setItem(PREF, soundOn ? "on" : "off"); } catch (e) {} syncSound(); if (soundOn) tone("sine", 600, 900, 0.1, 0.1); });
  syncSound();
  document.addEventListener("visibilitychange", function () { last = 0; });

  /* start screen: Hunter's portrait (the same drawn Shiba as his player card) with his halo */
  function paintPortrait() {
    var cv = document.getElementById("hunter-portrait"); if (!cv) return;
    var d = CrittersPlay.hiDPI ? CrittersPlay.hiDPI(cv, 112, 128) : cv.getContext("2d");
    d.clearRect(0, 0, 112, 128);
    d.save(); d.beginPath(); d.arc(56, 76, 46, 0, TAU); d.fillStyle = "#c9a227"; d.fill(); d.beginPath(); d.arc(56, 76, 43.5, 0, TAU); d.clip();
    if (window.GoldPlayers && GoldPlayers.drawArt) GoldPlayers.drawArt("shiba", d, 56, 76, 43); d.restore();
    halo(d, 56, 24);
  }
  buildScene(); reset(); paintPortrait();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { buildScene(); paintPortrait(); });
  render();
})();
