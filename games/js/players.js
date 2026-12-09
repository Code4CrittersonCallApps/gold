/* Gold players: real homestead animals in team jerseys.
   - One roster, one jersey renderer (canvas 2D), shared by every game.
   - Jersey = forest green #1f4d2b, gold #c9a227 trim, cream #f6f0e1 type.
   - A player card (above the scoreboard) lets kids pick who plays.
   - Sponsor logos live in product-placement spots (scoreboard strip + a board on the field),
     never on the jersey. The jersey text is the main credit.

   TO FILL A PLACEHOLDER: edit the ROSTER below. Search this file for "PLACEHOLDER". */
(function (global) {
  var GREEN = "#1f4d2b", GOLD = "#c9a227", CREAM = "#f6f0e1";
  var STORE = "gold-player-v1";
  var PHOTO_DIR = "../assets/players/", LOGO_DIR = "../assets/sponsors/", BRAND_DIR = "../assets/brand/";

  var LOGOS = {
    "wild-oak": { src: "wild-oak-explorers.jpg", name: "Wild Oak Explorers", ratio: 1.0 },
    "callahan-pro": { src: "callahan-pro-heating-air.png", name: "Callahan Pro Heating & Air", ratio: 1.5 },
    "krackers": { src: "krackers-boiled-peanuts.jpg", name: "Krackers Boiled Peanuts", ratio: 1.0 }
  };
  /* Michael's own brands (Dec 9, 2026): real logo files only.
     Sheehan Homestead emblem (Sophie and friends in the gold ring), cropped from the Gold membership card art.
     STEM on Call badge, from the STEM on Call brochure. Home-team players wear the Sheehan Homestead emblem. */
  var HOUSE = {
    "sheehan": { src: BRAND_DIR + "sheehan-homestead-emblem.png", name: "Sheehan Homestead" },
    "stem": { src: BRAND_DIR + "stem-on-call-badge.png", name: "STEM on Call" }
  };

  /* jersey.top: small line on the chest (null for team jerseys). jersey.lines: the main credit. */
  var ROSTER = [
    { id: "gus", name: "Gus", role: "Pyrenees mix", photo: "gus.jpg", num: 7, jersey: { lines: ["CRITTERS", "ON CALL"] }, house: "sheehan" },
    { id: "betty", name: "Betty", role: "Great Pyrenees", photo: "betty.jpg", num: 3, jersey: { lines: ["CRITTERS", "ON CALL"] }, house: "sheehan" },
    { id: "sophie", name: "Sophie", role: "Great Pyrenees", photo: "sophie.jpg", num: 1, jersey: { lines: ["CRITTERS", "ON CALL"] }, house: "sheehan" },
    { id: "goat", name: "Goat", role: "Farm goat", photo: "goat.jpg", num: 8,
      jersey: { top: "SPONSORED BY", lines: ["CALLAHAN PRO", "HEATING & AIR"] }, logo: "callahan-pro" },
    { id: "bunny", name: "Bunny", role: "Farm bunny", photo: "bunny-white.jpg", num: 4,
      jersey: { top: "SPONSORED BY", lines: ["WILD OAK", "EXPLORERS"] }, logo: "wild-oak" },
    { id: "spicy", name: "Spicy", role: "Serama rooster", photo: "rooster.jpg", num: 5, jersey: { lines: ["STEM", "ON CALL"] }, house: "stem" },
    /* PLACEHOLDER photo: no photo of Elon (a Muscovy duck) exists on the box. Drop one in assets/players/elon.jpg and set photo. */
    { id: "elon", name: "Elon", role: "Muscovy duck", photo: null, glyph: "\uD83E\uDD86", num: 9, jersey: { lines: ["STEM", "ON CALL"] }, house: "stem", art: "muscovy" },
    /* PLACEHOLDER photo: no source on the box says what animal Peanut is. Drop a photo in assets/players/peanut.jpg and set photo. */
    { id: "peanut", name: "Peanut", role: "Homestead critter", photo: null, glyph: "P", num: 2,
      jersey: { top: "SPONSORED BY", lines: ["KRACKERS", "BOILED PEANUTS"] }, logo: "krackers" }
  ];
  var BY_ID = {}; ROSTER.forEach(function (p) { BY_ID[p.id] = p; });

  /* Sophie unlock (Charity Stripe only, Dec 9, 2026): Sophie is the dog in the Sheehan Homestead logo.
     She joins the jersey picker after the kid earns the Farm Star (600+ in one round). Stored on this device only. */
  var SOPHIE_KEY = "gold_sophie_unlocked_v1";
  var SOPHIE_GATE = pageGameEarly() === "charity-stripe";
  function pageGameEarly() { var m = location.pathname.match(/\/([a-z-]+)\.html/); return m ? m[1] : ""; }
  function sophieUnlocked() {
    if (!SOPHIE_GATE) return true;
    try { return localStorage.getItem(SOPHIE_KEY) === "1"; } catch (e) { return false; }
  }
  function isLocked(id) { return id === "sophie" && !sophieUnlocked(); }


  var DEFAULTS = { "charity-stripe": "goat", "pigskin-toss": "bunny", "wiffle-derby": "gus", "barn-cat": "betty",
    "evade-elon": "spicy", "homestead-defender": "betty" };

  var imgCache = {};
  function loadImg(src, cb) {
    var c = imgCache[src];
    if (c && c.done) { cb && cb(c.img); return c.img; }
    if (!c) {
      c = imgCache[src] = { img: new Image(), done: false, cbs: [] };
      c.img.onload = function () { c.done = true; c.cbs.forEach(function (f) { f(c.img); }); c.cbs = []; };
      c.img.src = src;
    }
    if (cb) c.cbs.push(cb);
    return c.img;
  }

  function getStored() { try { return localStorage.getItem(STORE); } catch (e) { return null; } }
  function pageGame() {
    var m = location.pathname.match(/\/([a-z-]+)\.html/); var g = m ? m[1] : "";
    return g === "homestead-defender" ? "homestead-defender" : g;
  }
  var currentId = (function () { var s = getStored(); var id = BY_ID[s] ? s : (DEFAULTS[pageGame()] || "betty"); return isLocked(id) ? "betty" : id; })();
  var listeners = [];

  /* ---------- jersey bust (200 x 290 design units) ---------- */
  var busts = {};
  function fit(c, text, maxW, size, weight, face) {
    var s = size;
    do { c.font = weight + " " + s + "px " + face; if (c.measureText(text).width <= maxW) break; s -= 0.5; } while (s > 8);
    return s;
  }
  function spaced(c, text, x, y, sp) {
    var w = 0, i; for (i = 0; i < text.length; i++) w += c.measureText(text[i]).width + sp; w -= sp;
    var cx = x - w / 2; c.textAlign = "left";
    for (i = 0; i < text.length; i++) { c.fillText(text[i], cx, y); cx += c.measureText(text[i]).width + sp; }
  }

  /* Elon the Muscovy duck: a clean drawn side-profile portrait in the game's illustrated style
     (no real photo of Elon on the box). Profile facing right: black-and-white plumage, black
     swept-back crest, white neck, red warty caruncles (connected bumpy skin) over the face and
     around the eye, broad pink bill with a dark nail at the tip and a knob at the base. */
  function drawMuscovy(c, cx, cy, r) {
    c.save();
    var bg = c.createRadialGradient(cx, cy - r * 0.3, r * 0.2, cx, cy, r * 1.1);
    bg.addColorStop(0, "#bfe0f2"); bg.addColorStop(1, "#6fa6c4");
    c.fillStyle = bg; c.fillRect(cx - r, cy - r, r * 2, r * 2);
    c.translate(cx, cy + r * 0.06); c.scale(r / 80, r / 80);
    var BLACK = "#1b1b1f", WHITE = "#f5f2ea";
    c.lineJoin = "round";
    function blob(pts, fill) { /* pts: [x, y, radius] ; union of circles */
      c.fillStyle = fill; c.beginPath();
      pts.forEach(function (b) { c.moveTo(b[0] + b[2], b[1]); c.arc(b[0], b[1], b[2], 0, 6.2832); });
      c.fill();
    }
    /* body: black */
    c.beginPath();
    c.moveTo(-90, 100); c.lineTo(-86, 52); c.bezierCurveTo(-80, 24, -54, 12, -28, 14);
    c.lineTo(20, 16); c.bezierCurveTo(44, 20, 54, 42, 56, 100); c.closePath();
    c.fillStyle = BLACK; c.fill();
    /* white wing patch across the back */
    c.beginPath(); c.moveTo(-88, 44); c.bezierCurveTo(-70, 30, -44, 26, -20, 32);
    c.bezierCurveTo(-40, 40, -64, 52, -86, 66); c.closePath();
    c.fillStyle = WHITE; c.fill();
    /* white breast */
    c.beginPath(); c.moveTo(20, 32); c.bezierCurveTo(40, 38, 50, 62, 50, 100); c.lineTo(12, 100);
    c.bezierCurveTo(16, 72, 14, 48, 20, 32); c.closePath();
    c.fillStyle = WHITE; c.fill();
    /* neck: white */
    c.beginPath();
    c.moveTo(-22, 28); c.bezierCurveTo(-26, 2, -22, -14, -16, -28);
    c.lineTo(20, -30); c.bezierCurveTo(16, -12, 22, 4, 26, 28); c.closePath();
    c.fillStyle = WHITE; c.fill();
    /* crest feathers swept back from the crown */
    c.fillStyle = BLACK;
    [[-22, -62, -50, -66], [-18, -68, -44, -78], [-10, -71, -30, -86]].forEach(function (t) {
      c.beginPath(); c.moveTo(t[0], t[1] - 5);
      c.quadraticCurveTo((t[0] + t[2]) / 2, (t[1] + t[3]) / 2 - 6, t[2], t[3]);
      c.quadraticCurveTo((t[0] + t[2]) / 2 + 4, (t[1] + t[3]) / 2 + 6, t[0] + 8, t[1] + 5); c.closePath(); c.fill();
    });
    /* head: white base, rounded duck skull */
    c.beginPath();
    c.moveTo(-32, -30);
    c.bezierCurveTo(-42, -54, -26, -72, -2, -72);
    c.bezierCurveTo(20, -72, 34, -58, 34, -42);
    c.bezierCurveTo(34, -32, 30, -24, 24, -20);
    c.bezierCurveTo(8, -14, -18, -14, -32, -30);
    c.closePath();
    c.fillStyle = WHITE; c.fill();
    /* black crown and nape */
    c.save(); c.clip();
    c.beginPath(); c.moveTo(-60, -90); c.lineTo(60, -90); c.lineTo(60, -56);
    c.bezierCurveTo(34, -60, 10, -58, -6, -50); c.bezierCurveTo(-20, -44, -28, -30, -36, -12); c.lineTo(-60, -12); c.closePath();
    c.fillStyle = BLACK; c.fill();
    c.restore();
    /* red caruncles: one connected bumpy mask over the front of the face, with a bare white cheek behind.
       Built from overlapping circles of slightly varied red for a warty look. */
    var car = [[26, -40, 11], [18, -50, 9], [8, -55, 7.5], [30, -30, 9], [22, -26, 8], [12, -24, 7], [4, -30, 6.5], [4, -44, 6.5], [34, -36, 7]];
    blob(car, "#c8372c");
    /* small warts: darker rim dots and lighter highlights scattered on the mask */
    blob([[30, -46, 3], [24, -36, 3.2], [14, -32, 2.8], [10, -50, 2.6], [34, -30, 2.6]], "#a82a22");
    blob([[28, -48.5, 1.4], [22, -38.5, 1.5], [12, -34.5, 1.3], [8, -52.5, 1.2], [32, -32.5, 1.2], [18, -52, 1.3], [4, -36, 1.2]], "#e2604f");
    /* eye set in the red skin */
    c.beginPath(); c.arc(20, -48, 5.2, 0, 6.2832); c.fillStyle = "#241410"; c.fill();
    c.beginPath(); c.arc(21.4, -49.6, 1.6, 0, 6.2832); c.fillStyle = "#fff"; c.fill();
    /* bill: broad and flat, pink, dark nail at tip, slight droop */
    c.beginPath();
    c.moveTo(30, -34);
    c.bezierCurveTo(46, -38, 62, -37, 72, -31);
    c.quadraticCurveTo(75, -27, 70, -25);
    c.bezierCurveTo(56, -21, 42, -20, 30, -21); c.closePath();
    c.fillStyle = "#d4655c"; c.fill();
    c.save(); c.clip();
    c.beginPath(); c.moveTo(61, -42); c.lineTo(80, -42); c.lineTo(80, -16); c.lineTo(59, -16); c.closePath();
    c.fillStyle = BLACK; c.fill();
    c.restore();
    c.strokeStyle = "rgba(70,15,10,0.5)"; c.lineWidth = 1.1; c.beginPath(); c.moveTo(33, -27.5); c.bezierCurveTo(46, -26.8, 58, -26.5, 71, -28); c.stroke();
    /* knob at the base of the bill */
    c.beginPath(); c.ellipse(36, -38, 7.5, 5, -0.2, 0, 6.2832); c.fillStyle = "#b8403a"; c.fill();
    c.restore();
  }

  function drawBust(p, W, photo) {
    var u = W / 200, cv = document.createElement("canvas"), dpr = 2;
    cv.width = Math.round(W * dpr); cv.height = Math.round(W * 1.45 * dpr);
    var c = cv.getContext("2d"); c.scale(u * dpr, u * dpr);
    var DISP = "Fraunces, Georgia, serif", SANS = "'DM Sans', system-ui, sans-serif";
    /* torso */
    c.save();
    c.shadowColor = "rgba(0,0,0,0.28)"; c.shadowBlur = 10; c.shadowOffsetY = 3;
    c.beginPath();
    c.moveTo(8, 290); c.lineTo(10, 196); c.quadraticCurveTo(14, 158, 52, 148); c.lineTo(80, 138);
    c.lineTo(100, 176); c.lineTo(120, 138); c.lineTo(148, 148); c.quadraticCurveTo(186, 158, 190, 196); c.lineTo(192, 290); c.closePath();
    c.fillStyle = GREEN; c.fill(); c.restore();
    c.save(); c.clip();
    c.beginPath();
    c.moveTo(8, 290); c.lineTo(10, 196); c.quadraticCurveTo(14, 158, 52, 148); c.lineTo(80, 138);
    c.lineTo(100, 176); c.lineTo(120, 138); c.lineTo(148, 148); c.quadraticCurveTo(186, 158, 190, 196); c.lineTo(192, 290); c.closePath(); c.clip();
    /* side panels + sleeve bands (gold trim) */
    c.fillStyle = "rgba(255,255,255,0.05)"; c.fillRect(0, 140, 200, 150);
    [[44, 150, 6], [150, 150, 6]].forEach(function (s) {
      c.fillStyle = GOLD; c.fillRect(s[0], s[1], s[2], 150);
      c.fillStyle = CREAM; c.fillRect(s[0] + s[2] + 2, s[1], 1.6, 150);
    });
    c.fillStyle = GOLD; c.fillRect(0, 202, 14, 5); c.fillRect(186, 202, 14, 5);
    c.fillStyle = CREAM; c.fillRect(0, 209, 14, 1.6); c.fillRect(186, 209, 14, 1.6);
    c.fillStyle = GOLD; c.fillRect(0, 280, 200, 10);
    c.restore();
    /* V collar */
    c.save();
    c.lineJoin = "round"; c.lineCap = "round";
    c.beginPath(); c.moveTo(80, 138); c.lineTo(100, 176); c.lineTo(120, 138);
    c.strokeStyle = GOLD; c.lineWidth = 9; c.stroke();
    c.strokeStyle = CREAM; c.lineWidth = 2; c.stroke();
    c.restore();
    /* chest: brand logo patch (real sponsor logo, or our house wordmark) + number.
       The logo is the main credit; it is drawn large so it stays legible on the court. */
    var j = p.jersey, lg = p.logo ? LOGOS[p.logo] : null;
    var px = 51, py = 178, pw = 98, ph = 70;
    c.save();
    c.shadowColor = "rgba(0,0,0,0.35)"; c.shadowBlur = 5; c.shadowOffsetY = 2;
    c.fillStyle = "#fdfaf2"; rr(c, px, py, pw, ph, 8); c.fill();
    c.restore();
    c.strokeStyle = GOLD; c.lineWidth = 2.5; rr(c, px, py, pw, ph, 8); c.stroke();
    var topH = 0;
    if (lg) {
      c.fillStyle = GREEN; c.font = "700 8px " + SANS; c.textBaseline = "alphabetic";
      spaced(c, "SPONSORED BY", 100, py + 11, 1.2);
      topH = 13;
    }
    var img = lg ? loadImg(LOGO_DIR + lg.src, function () { busts = {}; listeners.forEach(function (f) { f(); }); }) : null;
    if (lg && img && img.complete && img.naturalWidth) {
      var aw = pw - 10, ah = ph - topH - 7;
      var k = Math.min(aw / img.naturalWidth, ah / img.naturalHeight);
      var iw = img.naturalWidth * k, ih = img.naturalHeight * k;
      c.drawImage(img, 100 - iw / 2, py + topH + 3 + (ah - ih) / 2, iw, ih);
    } else {
      /* home-team jersey: Michael's real logo (Sheehan Homestead emblem, or the STEM on Call badge) on the cream patch */
      var hs = HOUSE[p.house || "sheehan"];
      var himg = loadImg(hs.src, function () { busts = {}; listeners.forEach(function (f) { f(); }); });
      if (himg && himg.complete && himg.naturalWidth) {
        var haw = pw - 8, hah = ph - 8;
        var hk = Math.min(haw / himg.naturalWidth, hah / himg.naturalHeight);
        var hiw = himg.naturalWidth * hk, hih = himg.naturalHeight * hk;
        c.drawImage(himg, 100 - hiw / 2, py + (ph - hih) / 2, hiw, hih);
      }
    }
    /* number */
    c.font = "700 34px " + DISP; c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.lineJoin = "round"; c.lineWidth = 4; c.strokeStyle = GOLD; c.strokeText(String(p.num), 100, 278);
    c.fillStyle = CREAM; c.fillText(String(p.num), 100, 278);
    /* head: photo in a gold-ringed circle */
    var cx = 100, cy = 88, r = 76;
    c.save();
    c.shadowColor = "rgba(0,0,0,0.3)"; c.shadowBlur = 10; c.shadowOffsetY = 3;
    c.beginPath(); c.arc(cx, cy, r + 5, 0, 6.2832); c.fillStyle = GOLD; c.fill(); c.restore();
    c.beginPath(); c.arc(cx, cy, r + 1.5, 0, 6.2832); c.fillStyle = CREAM; c.fill();
    c.save(); c.beginPath(); c.arc(cx, cy, r - 1, 0, 6.2832); c.clip();
    if (photo) {
      var s = Math.min(photo.width, photo.height);
      c.drawImage(photo, (photo.width - s) / 2, (photo.height - s) / 2, s, s, cx - r, cy - r, r * 2, r * 2);
    } else if (p.art === "muscovy") {
      drawMuscovy(c, cx, cy, r);
    } else {
      var g = c.createLinearGradient(0, cy - r, 0, cy + r); g.addColorStop(0, "#fbf7ec"); g.addColorStop(1, "#e7dcc0");
      c.fillStyle = g; c.fillRect(cx - r, cy - r, r * 2, r * 2);
      c.fillStyle = GREEN; c.textAlign = "center"; c.textBaseline = "middle";
      if (p.glyph && p.glyph.length > 1) { c.font = "84px serif"; c.fillText(p.glyph, cx, cy + 4); }
      else { c.font = "700 92px " + DISP; c.fillText(p.glyph || p.name[0], cx, cy + 4); }
    }
    c.restore();
    return cv;
  }
  function bust(id, W, cb) {
    var p = BY_ID[id], key = id + "@" + W;
    if (busts[key]) return busts[key];
    var url = p.photo ? PHOTO_DIR + p.photo : null;
    var ok = !p.photo || (imgCache[url] && imgCache[url].done);
    var photo = url ? (ok ? imgCache[url].img : loadImg(url, function () { delete busts[key]; cb && cb(); })) : null;
    var cv = drawBust(p, W, ok ? photo : null);
    if (ok && fontsReady) busts[key] = cv;
    return cv;
  }
  var fontsReady = false;
  function ready(cb) {
    if (!document.fonts || !document.fonts.load) { fontsReady = true; return cb(); }
    Promise.all([document.fonts.load("700 20px Fraunces"), document.fonts.load("700 10px 'DM Sans'")]).then(function () { fontsReady = true; busts = {}; cb(); }, function () { fontsReady = true; cb(); });
  }

  /* ---------- sponsor placements ---------- */
  function sponsorOf(id) { var p = BY_ID[id || currentId]; return p && p.logo ? LOGOS[p.logo] : null; }
  /* Court board, top-left. Always shows Michael's Sheehan Homestead emblem first (home team).
     When the chosen player wears a sponsor jersey, the sponsor logo sits under it with "Sponsored by". */
  function drawSponsor(e, x, y, w, h) {
    var lg = sponsorOf();
    var home = loadImg(HOUSE.sheehan.src);
    var sp = lg ? loadImg(LOGO_DIR + lg.src) : null;
    e.save();
    var bh = lg ? 92 : 50;
    var g = e.createLinearGradient(x, y, x, y + bh); g.addColorStop(0, "#143820"); g.addColorStop(1, "#08180e");
    e.shadowColor = "rgba(201,162,39,0.55)"; e.shadowBlur = 10;
    e.fillStyle = g; e.strokeStyle = GOLD; e.lineWidth = 1.5; rr(e, x, y, w, bh, 7); e.fill(); e.stroke();
    e.shadowBlur = 0;
    e.fillStyle = "rgba(255,255,255,0.05)"; for (var i = 3; i < bh - 2; i += 4) e.fillRect(x + 3, y + i, w - 6, 1); /* LED scanlines */
    /* home team row */
    if (home && home.complete && home.naturalWidth) e.drawImage(home, x + 5, y + 4, 42, 42);
    e.fillStyle = "#f3dc8a"; e.font = "700 6.5px 'DM Sans', sans-serif"; e.textAlign = "left"; e.textBaseline = "alphabetic";
    spaced2(e, "HOME TEAM", x + 53, y + 19, 1);
    e.fillStyle = "#f6f0e1"; e.font = "700 13px Fraunces, Georgia, serif";
    e.fillText("Sheehan", x + 53, y + 32);
    e.fillText("Homestead", x + 53, y + 45);
    if (lg) {
      e.strokeStyle = "rgba(201,162,39,0.55)"; e.lineWidth = 1; e.beginPath(); e.moveTo(x + 8, y + 51); e.lineTo(x + w - 8, y + 51); e.stroke();
      e.fillStyle = "#f3dc8a"; e.font = "700 6.5px 'DM Sans', sans-serif";
      spaced2(e, "SPONSORED BY", x + 8, y + 74, 0.8);
      if (sp && sp.complete && sp.naturalWidth) {
        var maxW = 66, maxH = 34;
        var k = Math.min(maxW / sp.naturalWidth, maxH / sp.naturalHeight);
        var iw = sp.naturalWidth * k, ih = sp.naturalHeight * k;
        e.fillStyle = CREAM; rr(e, x + w - iw - 12, y + 55 + (maxH - ih) / 2, iw + 8, ih + 4, 4); e.fill();
        e.drawImage(sp, x + w - iw - 8, y + 57 + (maxH - ih) / 2, iw, ih);
      }
    }
    e.restore();
  }
  function spaced2(c, text, x, y, sp) {
    c.textAlign = "left";
    for (var i = 0; i < text.length; i++) { c.fillText(text[i], x, y); x += c.measureText(text[i]).width + sp; }
  }
  function rr(e, x, y, w, h, r) {
    e.beginPath(); e.moveTo(x + r, y); e.arcTo(x + w, y, x + w, y + h, r); e.arcTo(x + w, y + h, x, y + h, r);
    e.arcTo(x, y + h, x, y, r); e.arcTo(x, y, x + w, y, r); e.closePath();
  }
  function drawPlayer(e, x, y, w) {
    var cv = bust(currentId, 200); /* high-res cache */
    e.drawImage(cv, x, y, w, w * 1.45);
  }

  /* ---------- DOM: player card + sponsor strip ---------- */
  var cardEl = null, barEl = null;
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function renderCard() {
    if (!cardEl) return;
    var p = BY_ID[currentId], lg = sponsorOf(), idx = ROSTER.indexOf(p);
    var cv = bust(currentId, 200, renderCard); cv.className = "pc-bust"; cv.setAttribute("aria-label", p.name + " in a #" + p.num + " jersey");
    cardEl.innerHTML = "";
    var card = el("div", "pcard"); card.setAttribute("data-tilt", "");
    card.appendChild(el("div", "pcard-num", pad2(p.num)));
    var left = el("div", "pcard-hero"); left.appendChild(cv); card.appendChild(left);
    var info = el("div", "pcard-info");
    info.appendChild(el("p", "pc-kicker", "Critter roster \u00b7 " + pad2(idx + 1) + "/" + pad2(ROSTER.length)));
    info.appendChild(el("h2", "pc-name", p.name));
    info.appendChild(el("p", "pc-role", p.role));
    if (lg) {
      info.appendChild(el("div", "pc-patch", '<span>Sponsored by</span><b>' + lg.name + "</b>"));
    } else {
      var hs = HOUSE[p.house || "sheehan"];
      info.appendChild(el("div", "pc-patch team pc-patch-logo", '<img src="' + hs.src + '" alt="' + hs.name + ' logo" /><span class="pc-patch-text"><span>Home team</span><b>' + hs.name + "</b></span>"));
    }
    card.appendChild(info);
    card.appendChild(el("div", "pcard-sheen"));
    tilt(card);
    cardEl.appendChild(card);
    var rail = el("div", "pc-rail"); rail.setAttribute("role", "list");
    ROSTER.forEach(function (q) {
      var locked = isLocked(q.id);
      var b = el("button", "pc-mini" + (q.id === currentId ? " on" : "") + (locked ? " locked" : "")); b.type = "button";
      b.setAttribute("aria-label", locked ? q.name + " locked. Earn a Farm Star (600 points) to unlock Sophie." : q.name + " number " + q.num);
      var ph = el("span", "pc-mini-photo");
      if (q.photo) { var im = new Image(); im.src = PHOTO_DIR + q.photo; im.alt = ""; ph.appendChild(im); }
      else if (q.art) { var mc = document.createElement("canvas"); mc.width = mc.height = 160; var mg = mc.getContext("2d"); mg.beginPath(); mg.arc(80, 80, 80, 0, 6.2832); mg.clip(); drawMuscovy(mg, 80, 80, 80); ph.appendChild(mc); }
      else ph.appendChild(el("i", "", q.glyph));
      b.appendChild(ph); b.appendChild(el("em", "", locked ? "\uD83D\uDD12 600" : "#" + q.num));
      b.onclick = function () { select(q.id, true); };
      rail.appendChild(b);
    });
    cardEl.appendChild(rail);
    var on = rail.querySelector(".on"); if (on && rail.scrollTo) rail.scrollLeft = Math.max(0, on.offsetLeft - 120);
    renderBar();
  }
  function tilt(card) {
    function move(ev) {
      var r = card.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      card.style.setProperty("--rx", ((0.5 - y) * 8).toFixed(2) + "deg"); card.style.setProperty("--ry", ((x - 0.5) * 10).toFixed(2) + "deg");
      card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
    }
    function rest() { card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); }
    card.addEventListener("pointermove", move); card.addEventListener("pointerleave", rest); card.addEventListener("pointerup", rest);
  }
  function renderBar() {
    if (!barEl) return;
    var lg = sponsorOf();
    barEl.hidden = false;
    barEl.innerHTML =
      '<div class="sb-home"><img class="sb-home-logo" src="' + HOUSE.sheehan.src + '" alt="Sheehan Homestead logo" />' +
      '<span class="sb-home-text"><span class="sb-label">Home team</span><b>Sheehan Homestead</b></span></div>' +
      (lg ? '<div class="sb-sponsor"><span class="sb-label">Sponsored by</span><span class="sb-plate"><img class="sb-logo" src="' + LOGO_DIR + lg.src + '" alt="' + lg.name + ' logo" /></span><span class="sb-name">' + lg.name + "</span></div>" : "");
  }
  function step(d) {
    var i = ROSTER.findIndex(function (q) { return q.id === currentId; });
    select(ROSTER[(i + d + ROSTER.length) % ROSTER.length].id, true);
  }
  function select(id, store) {
    if (!BY_ID[id] || isLocked(id)) return;
    currentId = id;
    if (store) { try { localStorage.setItem(STORE, id); } catch (e) {} }
    renderCard();
    listeners.forEach(function (f) { f(BY_ID[id]); });
  }
  function mount() {
    var shell = document.querySelector(".game-shell"); if (!shell) return;
    if (document.body.hasAttribute("data-no-player-card")) return;
    cardEl = el("section", "player-card"); cardEl.setAttribute("aria-label", "Your player");
    var lede = shell.querySelector(".game-lede");
    if (lede) lede.insertAdjacentElement("afterend", cardEl); else shell.insertBefore(cardEl, shell.firstChild);
    var hud = shell.querySelector(".game-hud");
    barEl = el("div", "sponsor-bar"); barEl.hidden = true;
    if (hud) hud.insertAdjacentElement("afterend", barEl); else cardEl.insertAdjacentElement("afterend", barEl);
    renderCard();
  }

  function unlockSophie() {
    var was = sophieUnlocked();
    try { localStorage.setItem(SOPHIE_KEY, "1"); } catch (e) {}
    if (!was) renderCard();
    return !was;
  }
  global.GoldPlayers = {
    roster: ROSTER, get: function (id) { return BY_ID[id || currentId]; }, current: function () { return BY_ID[currentId]; },
    select: function (id) { select(id, false); }, onChange: function (f) { listeners.push(f); },
    bust: bust, drawPlayer: drawPlayer, drawSponsor: drawSponsor, sponsor: sponsorOf, photoURL: function (id) { var p = BY_ID[id]; return p && p.photo ? PHOTO_DIR + p.photo : null; },
    jerseyColors: { green: GREEN, gold: GOLD, cream: CREAM },
    sophieUnlocked: sophieUnlocked, unlockSophie: unlockSophie, isLocked: isLocked
  };
  ready(function () {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
  });
  if (document.readyState === "loading") { /* mount after fonts */ }
  loadImg(LOGO_DIR + "wild-oak-explorers.jpg"); loadImg(LOGO_DIR + "callahan-pro-heating-air.png"); loadImg(LOGO_DIR + "krackers-boiled-peanuts.jpg");
})(window);
