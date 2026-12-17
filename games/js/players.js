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
  /* v21: the hub (index.html) loads this file too, for the sponsor strip at the bottom of #games. Paths are relative to the page. */
  var HUB = !/\/games\//.test(location.pathname);
  var ASSET_ROOT = HUB ? "" : "../";
  var PHOTO_DIR = ASSET_ROOT + "assets/players/", LOGO_DIR = ASSET_ROOT + "assets/sponsors/", BRAND_DIR = ASSET_ROOT + "assets/brand/";

  /* ---------- Partners in three tiers (config: games/js/friends-config.js) ---------- */
  function pageGameEarly() { var m = location.pathname.match(/\/([a-z-]+)\.html/); return m ? m[1] : ""; }
  var FF = global.FRIENDS_OF_THE_FARM || { tiers: [], gameGroups: {}, partners: {}, featuredByGame: {}, featuredDefault: null, rotateOthers: false, localGoat: [] };
  var TIERS = FF.tiers && FF.tiers.length ? FF.tiers : [{ id: "goat", heading: "Local GOATs" }];
  var TIER_HEADING = {}; TIERS.forEach(function (t) { TIER_HEADING[t.id] = t.heading; });
  var LOGOS = FF.partners;
  Object.keys(LOGOS).forEach(function (k) { LOGOS[k].id = k; });
  var PAGE_GAME = pageGameEarly();
  function partnerSrc(lg) { return lg && lg.src ? (lg.dir === "brand" ? BRAND_DIR : LOGO_DIR) + lg.src : null; }
  /* a partner shows in this game when its games list has "*", this game's id, or a group (such as "sports") that includes it */
  /* v26 (Michael, Dec 16, 2026): by default only Michael's own brands (Critters on Call, STEM on Call, Sheehan Homestead) show.
     Outside partners (Local GOATs such as Krackers Boiled Peanuts) show only on demand:
       ?sponsor=all        shows every partner, as before
       ?sponsor=<id>       shows every partner and features that one (e.g. ?sponsor=krackers)
     A small "Show partner sponsors" link under the sponsor row toggles the same thing. Remembered for this browser tab only. */
  var SPONSOR_MODE = (function () {
    var q = null;
    try { q = new URLSearchParams(location.search).get("sponsor"); } catch (e) {}
    if (q !== null) {
      q = String(q).toLowerCase();
      try { if (!q || q === "ours" || q === "off" || q === "default") sessionStorage.removeItem("gold-sponsor-show"); else sessionStorage.setItem("gold-sponsor-show", q); } catch (e) {}
      return (!q || q === "ours" || q === "off" || q === "default") ? null : q;
    }
    try { return sessionStorage.getItem("gold-sponsor-show") || null; } catch (e) { return null; }
  })();
  var SHOW_PARTNERS = !!SPONSOR_MODE;
  function outsideShown(pid) {
    if (!SHOW_PARTNERS) return false;
    return true;
  }
  function partnerHere(pid) {
    var lg = LOGOS[pid]; if (!lg) return false;
    if (!lg.ours && !outsideShown(pid)) return false;
    var list = lg.games || ["*"];
    for (var i = 0; i < list.length; i++) {
      var g = list[i];
      if (g === "*" || g === PAGE_GAME) return true;
      var grp = (FF.gameGroups || {})[g];
      if (grp && grp.indexOf(PAGE_GAME) >= 0) return true;
    }
    return false;
  }
  function tierHeading(pid) { var lg = LOGOS[pid]; return (lg && TIER_HEADING[lg.tier]) || ""; }
  /* partner id <-> critter ids, only for partners that are active in this game */
  var PARTNER_OF_CRITTER = {}, CRITTERS_OF_PARTNER = {};
  Object.keys(LOGOS).forEach(function (pid) {
    if (!partnerHere(pid)) return;
    (LOGOS[pid].critters || []).forEach(function (cid) { PARTNER_OF_CRITTER[cid] = pid; (CRITTERS_OF_PARTNER[pid] = CRITTERS_OF_PARTNER[pid] || []).push(cid); });
  });
  /* v26: default featured brand rotates through our three brands, one per game. */
  var OWN_ROTATION = {
    "charity-stripe": "critters-on-call", "penalty-kicks": "stem-on-call", "swamp-golf": "sheehan-homestead",
    "pigskin-toss": "critters-on-call", "wiffle-derby": "stem-on-call", "feed-wilbur": "sheehan-homestead",
    "evade-elon": "critters-on-call", "hunter-shogun": "stem-on-call", "critter-match": "sheehan-homestead"
  };
  function featuredId() {
    if (SHOW_PARTNERS && SPONSOR_MODE !== "all" && LOGOS[SPONSOR_MODE]) return SPONSOR_MODE;
    if (!SHOW_PARTNERS) { var o = OWN_ROTATION[PAGE_GAME] || "critters-on-call"; return LOGOS[o] ? o : null; }
    if (SHOW_PARTNERS && SPONSOR_MODE === "all") { var d = OWN_ROTATION[PAGE_GAME] || "critters-on-call"; var fb = (FF.featuredByGame || {})[PAGE_GAME]; return fb && LOGOS[fb] ? fb : d; }
    var f = (FF.featuredByGame || {})[PAGE_GAME] || FF.featuredDefault;
    return f && LOGOS[f] ? f : null;
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* Row: one block per tier, in tier order. A tier with no partners in this game (Co-Sponsors for now) is left out,
     heading and all. Within a tier the featured partner comes first. */
  function tierPartners(tid) {
    var feat = featuredId();
    var ids = Object.keys(LOGOS).filter(function (k) { return LOGOS[k].tier === tid && partnerHere(k); });
    if (tid === "goat" && FF.rotateOthers) ids = shuffle(ids);
    if (feat && ids.indexOf(feat) > 0) { ids.splice(ids.indexOf(feat), 1); ids.unshift(feat); }
    return ids;
  }
  function rowTiers() {
    return TIERS.map(function (t) { return { tier: t, ids: tierPartners(t.id) }; }).filter(function (x) { return x.ids.length; });
  }
  function friendLine(cid) {
    var pid = PARTNER_OF_CRITTER[cid]; if (!pid || !LOGOS[pid]) return "";
    var c = BY_ID[cid], who = c.name === "Goat" ? "The Goat" : c.name;
    if (c.mascotOf === pid) return "Mascot of " + LOGOS[pid].name + (LOGOS[pid].aka ? " \u00b7 aka " + LOGOS[pid].aka : "");
    return who + "\u2019s friend: " + LOGOS[pid].name;
  }
  function critterNames(pid) {
    return (CRITTERS_OF_PARTNER[pid] || []).filter(function (cid) { return BY_ID[cid]; }).map(function (cid) { return BY_ID[cid].name; });
  }
  /* v21 (Michael, Dec 10, 2026): sponsor tiles in the bottom strip show only the sponsor's logo and name.
     The old caption ("Gus \u00d7 Local Postal") is gone; critter names stay inside the gameplay (player card, jersey, court board). */
  function tileCaption(pid) { return ""; }

  /* Michael's own brands (Dec 9, 2026): real logo files only.
     Sheehan Homestead emblem (Sophie and friends in the gold ring), cropped from the Gold membership card art.
     STEM on Call badge, from the STEM on Call brochure. Home-team players wear the Sheehan Homestead emblem. */
  var HOUSE = {
    "sheehan": { src: BRAND_DIR + "sheehan-homestead-emblem.png?v=2", name: "Sheehan Homestead" },
    "stem": { src: BRAND_DIR + "stem-on-call-nocamp.png", name: "STEM on Call" }
  };

  /* "Did you know?" line on the picker card (Dec 9, 2026). One short, checked fact per critter.
     Sources for every line are in assets/players/FACT-SOURCES.txt. Keep new facts to claims a vet, breed club or university page backs up. */
  var FACTS = {
    gus: "Livestock guardian dogs are bred to live with their herd and keep watch over it.",
    betty: "Great Pyrenees have double dewclaws: small extra toes on each back leg.",
    sophie: "Great Pyrenees have guarded flocks in the Pyrenees mountains for centuries.",
    goat: "Goats have rectangular pupils that give them a very wide view of the pasture.",
    mrna: "Nigerian Dwarf goats are miniature dairy goats that came from West Africa.",
    bunny: "A rabbit\u2019s front teeth never stop growing, so chewing hay keeps them just the right size.",
    spicy: "The Serama is the smallest chicken breed in the world. It comes from Malaysia.",
    elon: "Muscovy ducks come from Central and South America, and wild ones nest in holes in trees.",
    peanut: "Peanuts are legumes, not true nuts. The flowers bloom above ground, then the peanuts grow underground.",
    wilbur: "Pigs have very few sweat glands, so they roll in mud to cool off. The mud also helps stop sunburn.",
    hunter: "Shiba Inus are the smallest of Japan\u2019s native dog breeds, and they groom themselves so much they\u2019re known for being as clean as cats."
  };
  /* v19 (Michael, Dec 10, 2026): a short player bio on every critter card: what kind of animal it is, in one or two lines.
     Shown with the "Did you know?" fact under the card. Sources: assets/players/FACT-SOURCES.txt. */
  var BIOS = {
    gus: "Gus is a Great Pyrenees mix, a livestock guardian dog. His job is to live with the herd and watch over it.",
    betty: "Betty is a Great Pyrenees, a big, fluffy guardian dog breed that protects goats and chickens.",
    sophie: "Sophie is a Great Pyrenees and the dog in the Sheehan Homestead logo. Pyrenees are calm, gentle guardian dogs.",
    goat: "The Goat is a farm goat. Goats are ruminants: their stomach has four parts to help digest hay and leaves.",
    mrna: "Mrna (say it \u201cMyrna\u201d) is a Nigerian Dwarf goat, a small, friendly dairy goat breed that loves to climb.",
    bunny: "Bunny is a farm rabbit. Rabbits are herbivores, so they eat hay, leafy greens and a few veggies.",
    spicy: "Spicy is a frizzle Serama rooster. Frizzle means his feathers curl outward instead of lying flat.",
    elon: "Elon is a Muscovy duck. Most farm ducks come from wild mallards, but Muscovies come from a different wild duck.",
    peanut: "Peanut isn\u2019t an animal at all! He\u2019s a boiled peanut, a favorite Southern snack and our team mascot.",
    wilbur: "Wilbur is a farm pig and our marketing pig. Pigs are omnivores, so they eat plants and lots of other foods.",
    hunter: "Hunter Shogun is a Shiba Inu, a small, fox-like dog from Japan. Shibas are proud, selective and a little cat-like: aloof until they choose you. When Hunter Shogun picks you, you\u2019re family. He\u2019s the mascot of Native Irish, and he watches over the team from above."
  };

  /* jersey.top: small line on the chest (null for team jerseys). jersey.lines: the main credit. */
  var ROSTER = [
    { id: "gus", name: "Gus", role: "Guardian Dog", breed: "Pyrenees mix", fact: FACTS.gus, photo: "gus.jpg", num: 7, jersey: { lines: ["CRITTERS", "ON CALL"] }, house: "sheehan" },
    { id: "betty", name: "Betty", role: "Guardian Dog", breed: "Great Pyrenees", fact: FACTS.betty, photo: "betty.jpg", num: 3, jersey: { lines: ["CRITTERS", "ON CALL"] }, house: "sheehan" },
    { id: "sophie", name: "Sophie", role: "Guardian Angel", breed: "Great Pyrenees", halo: true, fact: FACTS.sophie, photo: "sophie.jpg", num: 1, jersey: { lines: ["CRITTERS", "ON CALL"] }, house: "sheehan" },
    { id: "goat", name: "Goat", role: "Farm goat", fact: FACTS.goat, photo: "goat.jpg", num: 8,
      jersey: { lines: ["CALLAHAN PRO", "HEATING & AIR"] }, logo: "callahan-pro" },
    /* Second goat (Nigerian Dwarf, from the herd photo): Mrna, Michael's real goat (v19). Say it "Myrna"; spelled like mRNA. */
    { id: "mrna", name: "Mrna", role: "Nigerian Dwarf goat", say: "Myrna", fact: FACTS.mrna, photo: "goat-black.jpg", num: 6,
      jersey: { lines: ["NATIVE", "IRISH"] }, logo: "native-irish" },
    { id: "bunny", name: "Bunny", role: "Farm bunny", fact: FACTS.bunny, photo: "bunny-white.jpg", num: 4,
      jersey: { lines: ["WILD OAK", "EXPLORERS"] }, logo: "wild-oak" },
    { id: "spicy", name: "Spicy", role: "Frizzle Serama rooster", fact: FACTS.spicy, photo: null, glyph: "S", num: 5, jersey: { lines: [] }, house: "sheehan", art: "serama" },
    /* PLACEHOLDER photo: no photo of Elon (a Muscovy duck) exists on the box. Drop one in assets/players/elon.jpg and set photo. */
    { id: "elon", name: "Elon", role: "Muscovy duck", fact: FACTS.elon, photo: null, glyph: "\uD83E\uDD86", num: 9, jersey: { lines: [] }, house: "sheehan", art: "muscovy" },
    /* Peanut is a drawn cartoon peanut (Michael, Dec 9, 2026: "make the peanut look like a peanut"). */
    { id: "peanut", name: "Peanut", role: "Boiled peanut", fact: FACTS.peanut, photo: null, glyph: "P", num: 2, art: "peanut",
      jersey: { lines: ["KRACKERS", "BOILED PEANUTS"] }, logo: "krackers" },
    /* v19: Wilbur, the marketing pig (Michael, Dec 10, 2026). Drawn in code like Spicy, Elon and Peanut; no photo of him on the box or Drive yet.
       Real Wilbur: just under a year old, about 100 lb, pen next to the goats (MORNING_FEED_SOP). */
    { id: "wilbur", name: "Wilbur", role: "Marketing pig", breed: "Farm pig", fact: FACTS.wilbur, photo: null, glyph: "W", num: 10, jersey: { lines: [] }, house: "sheehan", art: "pig" },
    /* v23 (Michael, Dec 12, 2026): Hunter Shogun, a red/sesame Shiba Inu (his brother's dog, passed away), mascot of Native Irish
       (aka Sheehan Townstead). Drawn in code like the others, with Sophie's halo. Dark jersey wordmark = Native Irish. */
    { id: "hunter", name: "Hunter Shogun", role: "Guardian Angel", breed: "Shiba Inu", halo: true, mascotOf: "native-irish", fact: FACTS.hunter, photo: null, glyph: "H", num: 11,
      jersey: { lines: ["NATIVE", "IRISH"] }, logo: "native-irish", art: "shiba" }
  ];
  ROSTER.forEach(function (p) { p.bio = BIOS[p.id] || ""; });
  var BY_ID = {}; ROSTER.forEach(function (p) { BY_ID[p.id] = p; });

  /* Sophie unlock (Charity Stripe only, Dec 9, 2026): Sophie is the dog in the Sheehan Homestead logo.
     She joins the jersey picker after the kid earns the Farm Star (600+ in one round). Stored on this device only. */
  var SOPHIE_KEY = "gold_sophie_unlocked_v1";
  var SOPHIE_GATE = ["charity-stripe", "penalty-kicks", "swamp-golf", "pigskin-toss", "wiffle-derby"].indexOf(pageGameEarly()) >= 0;
  function sophieUnlocked() {
    if (!SOPHIE_GATE) return true;
    try { return localStorage.getItem(SOPHIE_KEY) === "1"; } catch (e) { return false; }
  }
  /* v17: a game whose starting critter is Sophie (mini golf) always lets you play Sophie, so the default is never locked. */
  function isLocked(id) { return id === "sophie" && !sophieUnlocked() && DEFAULTS[pageGameEarly()] !== "sophie"; }


  /* v17 (Michael, Dec 10, 2026): each game opens on its own critter. Each is that game's featured partner's critter
     (featuredByGame in friends-config.js), so the starting critter and the featured sponsor match. */
  var DEFAULTS = { "charity-stripe": "bunny", /* Bunny x Wild Oak */ "penalty-kicks": "betty", /* Betty x 5&Why */
    "swamp-golf": "sophie", /* Sophie x Sweet As Cyn */ "pigskin-toss": "goat", /* Goat x Callahan Pro */
    "wiffle-derby": "gus", /* Gus x Local Postal */ "barn-cat": "betty",
    "evade-elon": "spicy", "homestead-defender": "betty", "feed-wilbur": "wilbur" /* v19 */ };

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

  function pageGame() {
    var m = location.pathname.match(/\/([a-z-]+)\.html/); var g = m ? m[1] : "";
    return g === "homestead-defender" ? "homestead-defender" : g;
  }
  /* v17: a pick is remembered per game (gold-player-v1:<game>), so picking a critter in one game no longer makes every
     game open on it. The old shared key gold-player-v1 is no longer read. */
  function storeKey() { var g = pageGame(); return g ? STORE + ":" + g : STORE; }
  function getStored() { try { return localStorage.getItem(storeKey()); } catch (e) { return null; } }
  function gameDefault() { return DEFAULTS[pageGame()] || "betty"; }
  var currentId = (function () { var s = getStored(); var id = BY_ID[s] ? s : gameDefault(); return (isLocked(id) && id !== gameDefault()) ? gameDefault() : id; })();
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

  /* ---------- drawn characters (Dec 9, 2026) ----------
     All three are drawn in code in the game's flat illustrated style. No AI art.
     Each takes (c, cx, cy, r): a circle of radius r centred at cx, cy (the caller clips). */
  function artBg(c, cx, cy, r, a, b) {
    var bg = c.createRadialGradient(cx, cy - r * 0.3, r * 0.2, cx, cy, r * 1.1);
    bg.addColorStop(0, a); bg.addColorStop(1, b);
    c.fillStyle = bg; c.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  function blobs(c, pts, fill) {
    c.fillStyle = fill; c.beginPath();
    pts.forEach(function (b) { c.moveTo(b[0] + b[2], b[1]); c.arc(b[0], b[1], b[2], 0, 6.2832); });
    c.fill();
  }

  /* Elon, a real Muscovy at the Swampstead. Matched to the photo of him in the Emilio blog post
     (exports/blogs-2026-12/emilio/emilio-with-chickens-pumpkin-muscovy.jpg): glossy black plumage with a
     green sheen, a few white feathers on the wing edge and chest, red warty caruncles on the face. */
  function drawMuscovy(c, cx, cy, r) {
    c.save();
    artBg(c, cx, cy, r, "#cfe3d2", "#7fa58a");
    c.translate(cx, cy + r * 0.06); c.scale(r / 80, r / 80);
    var BLACK = "#16181a", SHEEN = "rgba(60,140,110,0.55)", SHEEN2 = "rgba(110,90,170,0.35)", WHITE = "#f3f1ea";
    c.lineJoin = "round";
    /* body */
    c.beginPath();
    c.moveTo(-90, 100); c.lineTo(-86, 52); c.bezierCurveTo(-80, 24, -54, 12, -28, 14);
    c.lineTo(20, 16); c.bezierCurveTo(44, 20, 54, 42, 56, 100); c.closePath();
    c.fillStyle = BLACK; c.fill();
    /* green / violet sheen on the wing */
    c.save(); c.clip();
    c.fillStyle = SHEEN; c.beginPath(); c.ellipse(-40, 46, 46, 16, -0.25, 0, 6.2832); c.fill();
    c.fillStyle = SHEEN2; c.beginPath(); c.ellipse(-58, 70, 30, 9, -0.2, 0, 6.2832); c.fill();
    /* wing feather lines */
    c.strokeStyle = "rgba(255,255,255,0.10)"; c.lineWidth = 1.4;
    for (var i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-84 + i * 10, 62 + i * 3); c.quadraticCurveTo(-50 + i * 6, 44 + i * 4, -18 + i * 3, 40 + i * 6); c.stroke(); }
    c.restore();
    /* small white patch on the wing edge + chest flecks (as in the photo) */
    c.fillStyle = WHITE;
    c.beginPath(); c.moveTo(-26, 40); c.quadraticCurveTo(-12, 36, -4, 44); c.quadraticCurveTo(-16, 50, -28, 48); c.closePath(); c.fill();
    blobs(c, [[30, 70, 3.2], [38, 82, 2.6], [26, 88, 2.4]], WHITE);
    /* neck: black with sheen */
    c.beginPath();
    c.moveTo(-22, 28); c.bezierCurveTo(-26, 2, -22, -14, -16, -28);
    c.lineTo(20, -30); c.bezierCurveTo(16, -12, 22, 4, 26, 28); c.closePath();
    c.fillStyle = BLACK; c.fill();
    c.fillStyle = SHEEN; c.beginPath(); c.ellipse(6, 4, 7, 22, 0.05, 0, 6.2832); c.fill();
    /* crest */
    c.fillStyle = BLACK;
    [[-22, -62, -50, -66], [-18, -68, -44, -78], [-10, -71, -30, -86]].forEach(function (t) {
      c.beginPath(); c.moveTo(t[0], t[1] - 5);
      c.quadraticCurveTo((t[0] + t[2]) / 2, (t[1] + t[3]) / 2 - 6, t[2], t[3]);
      c.quadraticCurveTo((t[0] + t[2]) / 2 + 4, (t[1] + t[3]) / 2 + 6, t[0] + 8, t[1] + 5); c.closePath(); c.fill();
    });
    /* head: black */
    c.beginPath();
    c.moveTo(-32, -30);
    c.bezierCurveTo(-42, -54, -26, -72, -2, -72);
    c.bezierCurveTo(20, -72, 34, -58, 34, -42);
    c.bezierCurveTo(34, -32, 30, -24, 24, -20);
    c.bezierCurveTo(8, -14, -18, -14, -32, -30);
    c.closePath();
    c.fillStyle = BLACK; c.fill();
    c.fillStyle = SHEEN; c.beginPath(); c.ellipse(-10, -54, 16, 8, -0.3, 0, 6.2832); c.fill();
    /* red caruncles: connected bumpy mask over the face */
    blobs(c, [[26, -40, 11], [18, -50, 9], [8, -55, 7.5], [30, -30, 9], [22, -26, 8], [12, -24, 7], [4, -30, 6.5], [4, -44, 6.5], [34, -36, 7]], "#c8372c");
    blobs(c, [[30, -46, 3], [24, -36, 3.2], [14, -32, 2.8], [10, -50, 2.6], [34, -30, 2.6]], "#a82a22");
    blobs(c, [[28, -48.5, 1.4], [22, -38.5, 1.5], [12, -34.5, 1.3], [8, -52.5, 1.2], [32, -32.5, 1.2], [18, -52, 1.3], [4, -36, 1.2]], "#e2604f");
    /* eye */
    c.beginPath(); c.arc(20, -48, 5.2, 0, 6.2832); c.fillStyle = "#f1d36b"; c.fill();
    c.beginPath(); c.arc(20, -48, 3.2, 0, 6.2832); c.fillStyle = "#1a1210"; c.fill();
    c.beginPath(); c.arc(21.2, -49.4, 1.2, 0, 6.2832); c.fillStyle = "#fff"; c.fill();
    /* bill: pink with dark nail */
    c.beginPath();
    c.moveTo(30, -34);
    c.bezierCurveTo(46, -38, 62, -37, 72, -31);
    c.quadraticCurveTo(75, -27, 70, -25);
    c.bezierCurveTo(56, -21, 42, -20, 30, -21); c.closePath();
    c.fillStyle = "#d9776c"; c.fill();
    c.save(); c.clip();
    c.beginPath(); c.moveTo(61, -42); c.lineTo(80, -42); c.lineTo(80, -16); c.lineTo(59, -16); c.closePath();
    c.fillStyle = "#2a1c1a"; c.fill();
    c.restore();
    c.strokeStyle = "rgba(70,15,10,0.5)"; c.lineWidth = 1.1; c.beginPath(); c.moveTo(33, -27.5); c.bezierCurveTo(46, -26.8, 58, -26.5, 71, -28); c.stroke();
    c.beginPath(); c.ellipse(36, -38, 7.5, 5, -0.2, 0, 6.2832); c.fillStyle = "#b8403a"; c.fill();
    c.restore();
  }

  /* Spicy Jalapeno, the Sheehan Homestead Serama rooster. Matched to frames of him on TV with Ann-Marie
     (Industry Champions, Daily News Network, youtube.com/watch?v=s3kPYtrQ6-Q): a tiny black frizzle Serama
     with curly black body feathers (green sheen), gold-and-rust frizzled neck hackles, a red single comb
     and wattles, an upright Serama stance with a tall tail, and yellow legs. */
  function drawSerama(c, cx, cy, r) {
    c.save();
    artBg(c, cx, cy, r, "#f4e4c4", "#d9b98a");
    c.translate(cx, cy + r * 0.04); c.scale(r / 80, r / 80);
    var BLACK = "#141516", GOLD1 = "#c9862e", GOLD2 = "#e3b056", RUST = "#9a4a1f";
    c.lineJoin = "round"; c.lineCap = "round";
    /* legs */
    c.strokeStyle = "#e3b23c"; c.lineWidth = 5;
    c.beginPath(); c.moveTo(-6, 52); c.lineTo(-10, 84); c.moveTo(10, 52); c.lineTo(12, 84); c.stroke();
    c.lineWidth = 3; c.beginPath(); c.moveTo(-10, 84); c.lineTo(-22, 88); c.moveTo(-10, 84); c.lineTo(-4, 89); c.moveTo(12, 84); c.lineTo(0, 89); c.moveTo(12, 84); c.lineTo(20, 89); c.stroke();
    /* tall tail: black sickles with green sheen, swept up behind */
    [[30, 10, 46, -64, 8], [36, 16, 60, -48, 7], [40, 24, 70, -26, 6], [26, 6, 32, -72, 6]].forEach(function (t) {
      c.strokeStyle = BLACK; c.lineWidth = t[4] * 1.6;
      c.beginPath(); c.moveTo(t[0], t[1]); c.quadraticCurveTo(t[2] + 10, (t[1] + t[3]) / 2, t[2], t[3]); c.stroke();
      c.strokeStyle = "rgba(70,150,110,0.55)"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(t[0] + 2, t[1] - 4); c.quadraticCurveTo(t[2] + 8, (t[1] + t[3]) / 2, t[2] - 1, t[3] + 6); c.stroke();
    });
    /* body: puffed, upright (Serama V-shape), frizzled outline */
    c.beginPath();
    c.moveTo(-34, -8); c.bezierCurveTo(-46, 14, -38, 46, -8, 56);
    c.bezierCurveTo(14, 62, 38, 48, 42, 22); c.bezierCurveTo(44, 4, 30, -6, 14, -6); c.closePath();
    c.fillStyle = BLACK; c.fill();
    /* frizzle curls on the body: little outward-curling feather tips */
    function curls(list, col, w) {
      c.strokeStyle = col; c.lineWidth = w;
      list.forEach(function (f) {
        var x = f[0], y = f[1], a = f[2];
        c.beginPath(); c.moveTo(x, y);
        c.quadraticCurveTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9, x + Math.cos(a - 1.2) * 7 + Math.cos(a) * 6, y + Math.sin(a - 1.2) * 7 + Math.sin(a) * 6);
        c.stroke();
      });
    }
    curls([[-40, 8, 3.4], [-42, 22, 3.2], [-38, 36, 2.8], [-28, 48, 2.3], [-14, 56, 1.9], [4, 58, 1.6], [22, 54, 1.2], [36, 40, 0.8], [42, 24, 0.4], [-30, 20, 3], [-20, 34, 2.4], [-6, 44, 2], [10, 46, 1.4], [24, 36, 1], [0, 26, 1.8], [16, 22, 1.2]], BLACK, 5);
    curls([[-30, 20, 3], [-20, 34, 2.4], [-6, 44, 2], [10, 46, 1.4], [24, 36, 1]], "rgba(70,150,110,0.6)", 1.6);
    /* gold and rust frizzled hackle (neck) and saddle */
    c.beginPath();
    c.moveTo(-30, -48); c.bezierCurveTo(-46, -30, -48, -6, -34, 8);
    c.bezierCurveTo(-18, 14, 6, 10, 18, -2); c.bezierCurveTo(10, -24, 0, -44, -14, -52); c.closePath();
    c.fillStyle = RUST; c.fill();
    curls([[-40, -30, 3.6], [-44, -16, 3.4], [-42, -2, 3.1], [-34, 8, 2.6], [-22, 12, 2.2], [-8, 12, 1.8], [6, 8, 1.4], [16, -2, 1.0], [-30, -20, 3.2], [-24, -6, 2.6], [-12, 0, 2.2], [0, -4, 1.6], [-20, -34, 3.4], [-8, -18, 2.4], [4, -14, 1.6]], GOLD1, 5);
    curls([[-36, -24, 3.4], [-28, -10, 3], [-16, -4, 2.4], [-4, -10, 1.8], [-14, -26, 3], [-30, 0, 2.8]], GOLD2, 3);
    /* saddle gold behind the back */
    curls([[18, 2, 0.2], [26, 6, 0.1], [22, 12, 0.4]], GOLD1, 4);
    /* head */
    c.beginPath(); c.arc(-24, -54, 15, 0, 6.2832); c.fillStyle = RUST; c.fill();
    curls([[-34, -46, 2.6], [-14, -44, 1.2], [-30, -40, 2.2]], GOLD1, 4);
    /* single comb */
    c.fillStyle = "#d42a2a";
    c.beginPath(); c.moveTo(-38, -64);
    c.lineTo(-38, -76); c.lineTo(-32, -68); c.lineTo(-28, -82); c.lineTo(-22, -70); c.lineTo(-16, -84); c.lineTo(-12, -70); c.lineTo(-6, -76); c.lineTo(-8, -62);
    c.quadraticCurveTo(-22, -66, -38, -64); c.closePath(); c.fill();
    /* wattles + red face */
    c.beginPath(); c.ellipse(-36, -50, 7, 6, 0, 0, 6.2832); c.fill();
    c.beginPath(); c.ellipse(-38, -38, 5, 8, 0.1, 0, 6.2832); c.fill();
    c.beginPath(); c.ellipse(-31, -37, 4, 7, -0.1, 0, 6.2832); c.fill();
    /* beak */
    c.fillStyle = "#e9c24a"; c.beginPath(); c.moveTo(-40, -56); c.lineTo(-52, -52); c.lineTo(-40, -48); c.closePath(); c.fill();
    /* eye */
    c.beginPath(); c.arc(-32, -56, 3.6, 0, 6.2832); c.fillStyle = "#e07a1f"; c.fill();
    c.beginPath(); c.arc(-32.6, -56, 2, 0, 6.2832); c.fillStyle = "#151010"; c.fill();
    c.beginPath(); c.arc(-33.2, -57, 0.8, 0, 6.2832); c.fillStyle = "#fff"; c.fill();
    c.restore();
  }

  /* Peanut: a cute cartoon peanut (a nod to Krackers Boiled Peanuts): tan ridged shell with a waist pinch,
     eyes, a smile, little arms and legs. */
  function drawPeanut(c, cx, cy, r) {
    c.save();
    artBg(c, cx, cy, r, "#e9f2d8", "#a9c48a");
    c.translate(cx, cy + r * 0.02); c.scale(r / 80, r / 80);
    c.lineJoin = "round"; c.lineCap = "round";
    var SHELL = "#d9b277", DARK = "#a77d45", EDGE = "#7a5a2e";
    /* legs + shoes */
    c.strokeStyle = EDGE; c.lineWidth = 5;
    c.beginPath(); c.moveTo(-12, 56); c.lineTo(-16, 76); c.moveTo(12, 56); c.lineTo(16, 76); c.stroke();
    c.fillStyle = "#1f4d2b"; c.beginPath(); c.ellipse(-20, 78, 9, 5, 0, 0, 6.2832); c.fill(); c.beginPath(); c.ellipse(20, 78, 9, 5, 0, 0, 6.2832); c.fill();
    /* arms: one waving */
    c.strokeStyle = EDGE; c.lineWidth = 5;
    c.beginPath(); c.moveTo(-28, 14); c.quadraticCurveTo(-46, 22, -50, 38); c.stroke();
    c.beginPath(); c.moveTo(28, 6); c.quadraticCurveTo(46, -4, 50, -22); c.stroke();
    c.fillStyle = "#f6f0e1"; c.beginPath(); c.arc(-50, 40, 6, 0, 6.2832); c.fill(); c.beginPath(); c.arc(50, -24, 6, 0, 6.2832); c.fill();
    c.strokeStyle = EDGE; c.lineWidth = 1.5; c.beginPath(); c.arc(-50, 40, 6, 0, 6.2832); c.stroke(); c.beginPath(); c.arc(50, -24, 6, 0, 6.2832); c.stroke();
    /* shell: two lobes with a waist pinch */
    function shellPath() {
      c.beginPath();
      c.moveTo(0, -66);
      c.bezierCurveTo(26, -66, 36, -46, 32, -28);
      c.bezierCurveTo(29, -16, 22, -10, 24, 0);     /* waist */
      c.bezierCurveTo(26, 10, 38, 18, 36, 38);
      c.bezierCurveTo(34, 60, 16, 66, 0, 66);
      c.bezierCurveTo(-16, 66, -34, 60, -36, 38);
      c.bezierCurveTo(-38, 18, -26, 10, -24, 0);
      c.bezierCurveTo(-22, -10, -29, -16, -32, -28);
      c.bezierCurveTo(-36, -46, -26, -66, 0, -66);
      c.closePath();
    }
    shellPath();
    var g = c.createLinearGradient(-36, -66, 36, 66); g.addColorStop(0, "#ecc98e"); g.addColorStop(1, SHELL);
    c.fillStyle = g; c.fill();
    c.save(); shellPath(); c.clip();
    /* ridges: a net of soft lines, like a real peanut shell */
    c.strokeStyle = "rgba(167,125,69,0.55)"; c.lineWidth = 2;
    for (var x = -30; x <= 30; x += 12) { c.beginPath(); c.moveTo(x, -70); c.bezierCurveTo(x * 1.25, -30, x * 0.7, 0, x * 1.25, 70); c.stroke(); }
    c.lineWidth = 1.4;
    for (var y = -56; y <= 60; y += 11) { c.beginPath(); c.moveTo(-40, y); c.quadraticCurveTo(0, y + 5, 40, y); c.stroke(); }
    /* dimples */
    c.fillStyle = "rgba(122,90,46,0.25)";
    [[-14, -44], [12, -38], [-6, -22], [16, 24], [-16, 30], [4, 46], [-20, 50]].forEach(function (d) { c.beginPath(); c.arc(d[0], d[1], 2, 0, 6.2832); c.fill(); });
    /* soft shading on the right side */
    c.fillStyle = "rgba(122,90,46,0.18)"; c.beginPath(); c.ellipse(30, 10, 14, 70, 0, 0, 6.2832); c.fill();
    c.restore();
    shellPath(); c.strokeStyle = EDGE; c.lineWidth = 2.4; c.stroke();
    /* face on the top lobe */
    c.fillStyle = "#fff"; c.beginPath(); c.ellipse(-11, -36, 7, 8, 0, 0, 6.2832); c.fill(); c.beginPath(); c.ellipse(11, -36, 7, 8, 0, 0, 6.2832); c.fill();
    c.fillStyle = "#2a1c10"; c.beginPath(); c.arc(-10, -35, 4, 0, 6.2832); c.fill(); c.beginPath(); c.arc(12, -35, 4, 0, 6.2832); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(-8.6, -36.6, 1.4, 0, 6.2832); c.fill(); c.beginPath(); c.arc(13.4, -36.6, 1.4, 0, 6.2832); c.fill();
    c.fillStyle = "rgba(226,112,96,0.45)"; c.beginPath(); c.ellipse(-20, -24, 5, 3, 0, 0, 6.2832); c.fill(); c.beginPath(); c.ellipse(20, -24, 5, 3, 0, 0, 6.2832); c.fill();
    c.strokeStyle = "#5a3a1a"; c.lineWidth = 2.6; c.beginPath(); c.arc(0, -26, 9, 0.2, Math.PI - 0.2); c.stroke();
    c.restore();
  }
  /* v19: Wilbur the pig, flat illustrated style to match the others: pink farm pig, front view, upright ears,
     round snout with two nostrils, rosy cheeks and a happy grin. */
  function drawPig(c, cx, cy, r) {
    c.save();
    artBg(c, cx, cy, r, "#e9f2d8", "#9fc08a");
    c.translate(cx, cy + r * 0.06); c.scale(r / 80, r / 80);
    c.lineJoin = "round"; c.lineCap = "round";
    var PINK = "#f2b3b4", PINK2 = "#e8999c", DEEP = "#c96f76", EDGE = "#a85860";
    /* shoulders / body */
    c.beginPath(); c.ellipse(0, 92, 78, 50, 0, 0, 6.2832); c.fillStyle = PINK2; c.fill();
    /* ears: upright triangles with a darker inside */
    [-1, 1].forEach(function (sx) {
      c.save(); c.scale(sx, 1);
      c.beginPath(); c.moveTo(26, -40); c.quadraticCurveTo(52, -80, 62, -86); c.quadraticCurveTo(66, -54, 52, -26); c.closePath();
      c.fillStyle = PINK; c.fill(); c.strokeStyle = EDGE; c.lineWidth = 2; c.stroke();
      c.beginPath(); c.moveTo(34, -40); c.quadraticCurveTo(52, -68, 58, -74); c.quadraticCurveTo(60, -52, 50, -34); c.closePath();
      c.fillStyle = DEEP; c.globalAlpha = 0.55; c.fill(); c.globalAlpha = 1;
      c.restore();
    });
    /* head */
    c.beginPath(); c.ellipse(0, -6, 56, 50, 0, 0, 6.2832);
    var g = c.createRadialGradient(-14, -26, 8, 0, -6, 60); g.addColorStop(0, "#f8c9c9"); g.addColorStop(1, PINK);
    c.fillStyle = g; c.fill(); c.strokeStyle = EDGE; c.lineWidth = 2.2; c.stroke();
    /* little forehead tuft */
    c.strokeStyle = EDGE; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-6, -54); c.quadraticCurveTo(-2, -62, 2, -55); c.quadraticCurveTo(6, -63, 9, -54); c.stroke();
    /* eyes */
    [-22, 22].forEach(function (ex) {
      c.fillStyle = "#2a1a1a"; c.beginPath(); c.ellipse(ex, -18, 5.4, 6.4, 0, 0, 6.2832); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(ex + 1.8, -20.4, 1.8, 0, 6.2832); c.fill();
    });
    /* cheeks */
    c.fillStyle = "rgba(226,96,110,0.35)";
    c.beginPath(); c.ellipse(-36, 6, 9, 6, 0, 0, 6.2832); c.fill(); c.beginPath(); c.ellipse(36, 6, 9, 6, 0, 0, 6.2832); c.fill();
    /* snout */
    c.beginPath(); c.ellipse(0, 10, 24, 17, 0, 0, 6.2832); c.fillStyle = "#f7a9b0"; c.fill(); c.strokeStyle = EDGE; c.lineWidth = 2.2; c.stroke();
    c.fillStyle = "#8f3f4a";
    c.beginPath(); c.ellipse(-8, 10, 4, 6.5, 0.15, 0, 6.2832); c.fill(); c.beginPath(); c.ellipse(8, 10, 4, 6.5, -0.15, 0, 6.2832); c.fill();
    /* grin */
    c.strokeStyle = "#7a3540"; c.lineWidth = 2.6; c.beginPath(); c.arc(0, 26, 14, 0.35, Math.PI - 0.35); c.stroke();
    c.restore();
  }
  /* v23: Hunter Shogun, a red/sesame Shiba Inu (Michael's brother's dog). Flat illustrated style to match the others, front view:
     warm cinnamon coat with darker sable shading on the forehead and ears, cream cheeks / muzzle / chin / chest (urajiro),
     pale "four-eyes" brow spots, erect triangular ears, dark almond eyes, black nose, a calm closed-mouth look,
     and a thick curled tail showing behind his shoulder. The halo is added by the card (p.halo). */
  function drawShiba(c, cx, cy, r) {
    c.save();
    artBg(c, cx, cy, r, "#fbf1dc", "#e0bd8c");
    c.translate(cx, cy + r * 0.02); c.scale(r / 100, r / 100);
    c.lineJoin = "round"; c.lineCap = "round";
    var RED = "#cf8744", RED2 = "#e39d58", SABLE = "#8f4d22", CREAM = "#f8eedb", CREAM2 = "#efdcb8", EDGE = "#7d4220";
    /* tail: thick, fluffy, curled up over the back, seen behind his right shoulder */
    (function () {
      var tx = 66, ty = 64;
      c.beginPath();
      c.moveTo(tx - 22, ty + 14); c.bezierCurveTo(tx - 30, ty - 10, tx - 16, ty - 30, tx + 4, ty - 32);
      c.lineTo(tx + 10, ty - 40); c.lineTo(tx + 16, ty - 30); c.lineTo(tx + 28, ty - 34); c.lineTo(tx + 28, ty - 20);
      c.bezierCurveTo(tx + 40, ty - 6, tx + 34, ty + 22, tx + 12, ty + 30); c.closePath();
      c.fillStyle = RED; c.fill(); c.strokeStyle = EDGE; c.lineWidth = 2.4; c.stroke();
      c.beginPath(); c.moveTo(tx - 12, ty + 10); c.bezierCurveTo(tx - 20, ty - 8, tx - 8, ty - 20, tx + 6, ty - 20);
      c.strokeStyle = CREAM; c.lineWidth = 8; c.stroke();
      c.strokeStyle = "rgba(125,66,32,0.4)"; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(tx + 18, ty - 18); c.quadraticCurveTo(tx + 24, ty, tx + 14, ty + 18); c.stroke();
    })();
    /* shoulders and chest */
    c.beginPath(); c.ellipse(0, 112, 74, 50, 0, 0, 6.2832); c.fillStyle = RED; c.fill(); c.strokeStyle = EDGE; c.lineWidth = 2.4; c.stroke();
    c.save(); c.beginPath(); c.ellipse(0, 112, 74, 50, 0, 0, 6.2832); c.clip();
    c.fillStyle = "rgba(143,77,34,0.5)"; c.beginPath(); c.ellipse(-58, 100, 20, 42, 0.3, 0, 6.2832); c.fill(); c.beginPath(); c.ellipse(58, 100, 20, 42, -0.3, 0, 6.2832); c.fill();
    c.restore();
    /* cream chest bib with soft fur points */
    c.beginPath(); c.moveTo(-30, 52); c.quadraticCurveTo(-40, 74, -26, 92); c.lineTo(-18, 84); c.lineTo(-10, 100); c.lineTo(0, 88); c.lineTo(10, 100); c.lineTo(18, 84); c.lineTo(26, 92);
    c.quadraticCurveTo(40, 74, 30, 52); c.closePath(); c.fillStyle = CREAM; c.fill();
    /* ears: erect triangles, sable at the back, fluffy cream inside */
    [-1, 1].forEach(function (sx) {
      c.save(); c.scale(sx, 1);
      c.beginPath(); c.moveTo(18, -46); c.quadraticCurveTo(26, -80, 50, -90); c.quadraticCurveTo(62, -62, 58, -28); c.closePath();
      c.fillStyle = RED; c.fill(); c.strokeStyle = EDGE; c.lineWidth = 2.4; c.stroke();
      c.beginPath(); c.moveTo(30, -48); c.quadraticCurveTo(38, -72, 49, -80); c.quadraticCurveTo(54, -62, 51, -42); c.closePath();
      c.fillStyle = CREAM2; c.fill();
      c.beginPath(); c.moveTo(34, -54); c.quadraticCurveTo(40, -70, 47, -76); c.quadraticCurveTo(48, -62, 46, -52); c.closePath();
      c.fillStyle = "#e4a98c"; c.fill();
      c.beginPath(); c.moveTo(50, -90); c.quadraticCurveTo(62, -62, 58, -28); c.lineTo(52, -36); c.quadraticCurveTo(56, -62, 50, -90); c.closePath(); c.fillStyle = SABLE; c.fill();
      c.restore();
    });
    /* head: wide Shiba face with cheek tufts */
    function head() {
      c.beginPath();
      c.moveTo(0, -62);
      c.bezierCurveTo(34, -62, 58, -40, 62, -6);
      c.lineTo(68, 8); c.lineTo(58, 12); c.lineTo(64, 28); c.lineTo(50, 28); c.lineTo(52, 42);
      c.bezierCurveTo(40, 58, 18, 66, 0, 66);
      c.bezierCurveTo(-18, 66, -40, 58, -52, 42);
      c.lineTo(-50, 28); c.lineTo(-64, 28); c.lineTo(-58, 12); c.lineTo(-68, 8); c.lineTo(-62, -6);
      c.bezierCurveTo(-58, -40, -34, -62, 0, -62);
      c.closePath();
    }
    head();
    var hg = c.createRadialGradient(-10, -40, 8, 0, -6, 76); hg.addColorStop(0, RED2); hg.addColorStop(1, RED);
    c.fillStyle = hg; c.fill();
    c.save(); head(); c.clip();
    /* sable shading over the forehead and down the nose bridge */
    var sg = c.createLinearGradient(0, -62, 0, 0); sg.addColorStop(0, "rgba(143,77,34,0.6)"); sg.addColorStop(1, "rgba(143,77,34,0)");
    c.fillStyle = sg; c.fillRect(-70, -64, 140, 66);
    c.fillStyle = "rgba(143,77,34,0.28)"; c.beginPath(); c.moveTo(-5, -50); c.lineTo(5, -50); c.lineTo(9, -8); c.lineTo(-9, -8); c.closePath(); c.fill();
    /* cream cheeks, muzzle and chin (urajiro) */
    c.beginPath(); c.moveTo(-70, 4); c.quadraticCurveTo(-48, -4, -26, 0); c.quadraticCurveTo(-12, -6, 0, -4); c.quadraticCurveTo(12, -6, 26, 0); c.quadraticCurveTo(48, -4, 70, 4);
    c.lineTo(70, 80); c.lineTo(-70, 80); c.closePath(); c.fillStyle = CREAM; c.fill();
    /* cheek fur edge scallops */
    c.strokeStyle = "rgba(143,77,34,0.35)"; c.lineWidth = 1.8;
    [[-54, 14, -44, 24], [-48, 30, -38, 40], [54, 14, 44, 24], [48, 30, 38, 40]].forEach(function (f) { c.beginPath(); c.moveTo(f[0], f[1]); c.quadraticCurveTo((f[0] + f[2]) / 2 + 4, (f[1] + f[3]) / 2 - 3, f[2], f[3]); c.stroke(); });
    c.restore();
    head(); c.strokeStyle = EDGE; c.lineWidth = 2.6; c.stroke();
    /* pale brow spots */
    [-1, 1].forEach(function (sx) {
      c.beginPath(); c.ellipse(sx * 26, -27, 8, 4.6, sx * 0.2, 0, 6.2832); c.fillStyle = "#f1d7a6"; c.fill();
    });
    /* eyes: dark almond, calm and a little aloof */
    [-1, 1].forEach(function (sx) {
      c.save(); c.translate(sx * 26, -11); c.rotate(sx * -0.2);
      c.beginPath(); c.ellipse(0, 0, 7.2, 5.4, 0, 0, 6.2832); c.fillStyle = "#1c120d"; c.fill();
      c.beginPath(); c.arc(2 * sx, -1.8, 1.9, 0, 6.2832); c.fillStyle = "#fff"; c.fill();
      c.beginPath(); c.arc(-2 * sx, 1.6, 0.9, 0, 6.2832); c.fillStyle = "rgba(255,255,255,0.7)"; c.fill();
      c.restore();
    });
    /* muzzle */
    c.beginPath(); c.ellipse(0, 24, 25, 19, 0, 0, 6.2832); c.fillStyle = "#fcf6e8"; c.fill();
    /* nose */
    c.beginPath(); c.moveTo(-9, 9); c.quadraticCurveTo(0, 3, 9, 9); c.quadraticCurveTo(8, 18, 0, 19); c.quadraticCurveTo(-8, 18, -9, 9); c.closePath(); c.fillStyle = "#1a1210"; c.fill();
    c.beginPath(); c.ellipse(-3, 9, 3, 1.5, -0.2, 0, 6.2832); c.fillStyle = "rgba(255,255,255,0.55)"; c.fill();
    /* mouth: soft, closed, gently smiling */
    c.strokeStyle = "#3a231a"; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(0, 19); c.lineTo(0, 27); c.moveTo(-14, 31); c.quadraticCurveTo(-7, 35, 0, 27); c.quadraticCurveTo(7, 35, 14, 31); c.stroke();
    /* whisker dots */
    c.fillStyle = "rgba(125,66,32,0.4)";
    [[-16, 22], [-12, 26], [-18, 27], [16, 22], [12, 26], [18, 27]].forEach(function (d) { c.beginPath(); c.arc(d[0], d[1], 1.1, 0, 6.2832); c.fill(); });
    c.restore();
  }
  var ART = { muscovy: drawMuscovy, serama: drawSerama, peanut: drawPeanut, pig: drawPig, shiba: drawShiba };

  /* Clean text wordmark for a sponsor with no confirmed logo file (Native Irish). */
  function wordmark(c, lg, x, y, w, h, color) {
    var lines = lg.wordmark || [lg.name.toUpperCase()];
    c.save(); c.fillStyle = color; c.textAlign = "center"; c.textBaseline = "middle";
    var lh = h / (lines.length + 0.35);
    lines.forEach(function (ln, i) {
      var size = Math.min(lh * 0.92, 40);
      c.font = "700 " + size + "px Fraunces, Georgia, serif";
      while (c.measureText(ln).width > w && size > 6) { size -= 1; c.font = "700 " + size + "px Fraunces, Georgia, serif"; }
      c.fillText(ln, x + w / 2, y + lh * (i + 0.6));
    });
    c.strokeStyle = GOLD; c.lineWidth = Math.max(1, h * 0.03);
    c.beginPath(); c.moveTo(x + w * 0.25, y + h - 2); c.lineTo(x + w * 0.75, y + h - 2); c.stroke();
    c.restore();
  }

  function drawBust(p, W, photo) {
    var u = W / 200, cv = document.createElement("canvas"), dpr = Math.min(3, Math.max(2, global.devicePixelRatio || 1));
    cv.width = Math.round(W * dpr); cv.height = Math.round(W * 1.45 * dpr);
    var c = cv.getContext("2d"); c.scale(u * dpr, u * dpr); c.imageSmoothingEnabled = true; try { c.imageSmoothingQuality = "high"; } catch (e) {}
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
    var j = p.jersey, lg = partnerOf(p.id);
    var px = 51, py = 178, pw = 98, ph = 70;
    c.save();
    c.shadowColor = "rgba(0,0,0,0.35)"; c.shadowBlur = 5; c.shadowOffsetY = 2;
    c.fillStyle = "#fdfaf2"; rr(c, px, py, pw, ph, 8); c.fill();
    c.restore();
    c.strokeStyle = GOLD; c.lineWidth = 2.5; rr(c, px, py, pw, ph, 8); c.stroke();
    var topH = 0;
    if (lg) {
      var chestLabel = tierHeading(lg.id).toUpperCase();
      c.fillStyle = GREEN; c.font = "700 " + (chestLabel.length > 13 ? 6 : 8) + "px " + SANS; c.textBaseline = "alphabetic";
      spaced(c, chestLabel, 100, py + 11, chestLabel.length > 13 ? 0.2 : 0.4);
      topH = 13;
    }
    /* v19 fix: a partner logo that is still loading leaves the patch blank (label only) and marks the bust "pending", so it is
       redrawn as soon as the logo arrives. Before, the first draw fell through to the house emblem and that bust stayed cached. */
    var img = lg && lg.src ? want(partnerSrc(lg)) : null;
    if (lg && lg.src && !(img && img.complete && img.naturalWidth)) cv._pending = true;
    if (lg && !lg.src) {
      wordmark(c, lg, px + 6, py + topH + 3, pw - 12, ph - topH - 8, GREEN);
    } else if (lg && img && img.complete && img.naturalWidth) {
      var aw = pw - 10, ah = ph - topH - 7;
      var k = Math.min(aw / img.naturalWidth, ah / img.naturalHeight);
      var iw = img.naturalWidth * k, ih = img.naturalHeight * k;
      c.drawImage(img, 100 - iw / 2, py + topH + 3 + (ah - ih) / 2, iw, ih);
    } else if (!lg) {
      /* home-team jersey: Michael's real logo (Sheehan Homestead emblem, or the STEM on Call badge) on the cream patch */
      var hs = HOUSE[p.house || "sheehan"];
      var himg = want(hs.src);
      if (!(himg && himg.complete && himg.naturalWidth)) cv._pending = true;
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
    } else if (p.art && ART[p.art]) {
      ART[p.art](c, cx, cy, r);
    } else {
      var g = c.createLinearGradient(0, cy - r, 0, cy + r); g.addColorStop(0, "#fbf7ec"); g.addColorStop(1, "#e7dcc0");
      c.fillStyle = g; c.fillRect(cx - r, cy - r, r * 2, r * 2);
      c.fillStyle = GREEN; c.textAlign = "center"; c.textBaseline = "middle";
      if (p.glyph && p.glyph.length > 1) { c.font = "84px serif"; c.fillText(p.glyph, cx, cy + 4); }
      else { c.font = "700 92px " + DISP; c.fillText(p.glyph || p.name[0], cx, cy + 4); }
    }
    c.restore();
    if (p.halo) drawHalo(c, 100, 12, 40, 8.5, 5);
    return cv;
  }
  /* Sophie's halo (Guardian Angel): a soft gold ring floating above her head, with a gentle glow. */
  function drawHalo(c, cx, cy, rx, ry, lw) {
    c.save();
    c.lineCap = "round";
    c.shadowColor = "rgba(255,230,130,0.9)"; c.shadowBlur = 9;
    c.strokeStyle = "#f1d572"; c.lineWidth = lw;
    c.beginPath(); c.ellipse(cx, cy, rx, ry, -0.05, 0, 6.2832); c.stroke();
    c.shadowBlur = 0; c.strokeStyle = "rgba(255,250,222,0.95)"; c.lineWidth = lw * 0.32;
    c.beginPath(); c.ellipse(cx, cy - lw * 0.12, rx, ry, -0.05, 0, 6.2832); c.stroke();
    c.restore();
  }
  function bust(id, W, cb) {
    var p = BY_ID[id], key = id + "@" + W;
    if (busts[key]) return busts[key];
    var url = p.photo ? PHOTO_DIR + p.photo : null;
    var ok = !p.photo || (imgCache[url] && imgCache[url].done);
    var photo = url ? (ok ? imgCache[url].img : loadImg(url, function () { delete busts[key]; cb && cb(); })) : null;
    var cv = drawBust(p, W, ok ? photo : null);
    if (ok && fontsReady && !cv._pending) busts[key] = cv;
    return cv;
  }
  /* a logo finished loading: drop cached busts and redraw the card (and any game canvas listening) */
  function logoArrived() { busts = {}; if (cardEl) renderCard(); listeners.forEach(function (f) { f(); }); }
  /* an image that is already loaded is returned as is (no callback, so no redraw loop); otherwise load it and redraw when it lands */
  function want(src) { var c = imgCache[src]; if (c && c.done) return c.img; if (c && c.cbs.indexOf(logoArrived) >= 0) return c.img; return loadImg(src, logoArrived); }
  var fontsReady = false;
  function ready(cb) {
    if (!document.fonts || !document.fonts.load) { fontsReady = true; return cb(); }
    Promise.all([document.fonts.load("700 20px Fraunces"), document.fonts.load("700 10px 'DM Sans'")]).then(function () { fontsReady = true; busts = {}; cb(); }, function () { fontsReady = true; cb(); });
  }

  /* ---------- sponsor placements ---------- */
  function partnerOf(id) { var pid = PARTNER_OF_CRITTER[id || currentId]; return pid && LOGOS[pid] ? LOGOS[pid] : null; }
  function sponsorOf(id) { return partnerOf(id); }
  /* Court board shows the game's featured partner (config), not the picked critter's partner. */
  function featuredLogo() { var f = featuredId(); return f ? LOGOS[f] : null; }
  /* Court board, top-left. Always shows Michael's Sheehan Homestead emblem first.
     Under it: the game's featured Local GOATs partner (config friends-config.js). */
  function drawSponsor(e, x, y, w, h) {
    var lg = featuredLogo();
    var home = loadImg(HOUSE.sheehan.src);
    var sp = lg && lg.src ? loadImg(partnerSrc(lg)) : null;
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
    spaced2(e, "SHEEHAN HOMESTEAD", x + 53, y + 19, 0.6);
    e.fillStyle = "#f6f0e1"; e.font = "700 13px Fraunces, Georgia, serif";
    e.fillText("Sheehan", x + 53, y + 32);
    e.fillText("Homestead", x + 53, y + 45);
    if (lg) {
      e.strokeStyle = "rgba(201,162,39,0.55)"; e.lineWidth = 1; e.beginPath(); e.moveTo(x + 8, y + 51); e.lineTo(x + w - 8, y + 51); e.stroke();
      e.fillStyle = "#f3dc8a"; e.font = "700 6.5px 'DM Sans', sans-serif";
      if (lg.ours) {
        /* our brand plate is wide: put the small label above it, centered, so the plate can span the board */
        e.textAlign = "center"; e.fillText(tierHeading(lg.id).toUpperCase(), x + w / 2, y + 59);
      } else {
        spaced2(e, tierHeading(lg.id).toUpperCase(), x + 8, y + 68, 0.3);
      }
      var cid = (CRITTERS_OF_PARTNER[featuredId()] || [])[0];
      if (cid && BY_ID[cid] && !lg.ours) { e.font = "600 6px 'DM Sans', sans-serif"; e.fillStyle = "rgba(243,220,138,0.85)"; spaced2(e, "with " + BY_ID[cid].name, x + 8, y + 80, 0.2); }
      if (lg && !lg.src) {
        e.fillStyle = CREAM; rr(e, x + w - 60, y + 55, 54, 34, 4); e.fill();
        wordmark(e, lg, x + w - 58, y + 58, 50, 28, GREEN);
      } else if (sp && sp.complete && sp.naturalWidth) {
        var maxW = lg.ours ? w - 14 : 66, maxH = lg.ours ? 27 : 34;
        var k = Math.min(maxW / sp.naturalWidth, maxH / sp.naturalHeight);
        var iw = sp.naturalWidth * k, ih = sp.naturalHeight * k;
        if (lg.ours) {
          var px0 = x + (w - iw) / 2, py0 = y + 62 + (maxH - ih) / 2;
          e.fillStyle = CREAM; rr(e, px0 - 3, py0 - 2, iw + 6, ih + 4, 4); e.fill();
          e.drawImage(sp, px0, py0, iw, ih);
        } else {
          e.fillStyle = CREAM; rr(e, x + w - iw - 12, y + 55 + (maxH - ih) / 2, iw + 8, ih + 4, 4); e.fill();
          e.drawImage(sp, x + w - iw - 8, y + 57 + (maxH - ih) / 2, iw, ih);
        }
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
    info.appendChild(el("p", "pc-role" + (p.halo ? " pc-role-angel" : ""), p.role + (p.breed ? ' <span class="pc-breed">\u00b7 ' + p.breed + "</span>" : "")));
    if (lg) {
      info.appendChild(el("div", "pc-patch pc-friend", '<span>' + tierHeading(lg.id) + '</span><b>' + friendLine(p.id) + "</b>"));
    } else {
      var hs = HOUSE[p.house || "sheehan"];
      info.appendChild(el("div", "pc-patch team pc-patch-logo", '<img src="' + hs.src + '" alt="' + hs.name + ' logo" /><span class="pc-patch-text"><span>' + (TIER_HEADING.posse || "Sheehan Homestead") + '</span><b>' + hs.name + "</b></span>"));
    }
    card.appendChild(info);
    card.appendChild(el("div", "pcard-sheen"));
    tilt(card);
    cardEl.appendChild(card);
    /* v19: player bio (what kind of animal) + the checked "Did you know?" fact */
    if (p.bio || p.fact) cardEl.appendChild(el("div", "pc-bio", (p.bio ? '<p class="pc-bio-line"><b>Player bio</b> ' + p.bio + "</p>" : "") + (p.fact ? '<p class="pc-bio-fact"><b>Did you know?</b> ' + p.fact + "</p>" : "")));
    var rail = el("div", "pc-rail"); rail.setAttribute("role", "list");
    ROSTER.forEach(function (q) {
      var locked = isLocked(q.id);
      var b = el("button", "pc-mini" + (q.id === currentId ? " on" : "") + (locked ? " locked" : "") + (q.halo && !locked ? " has-halo" : "")); b.type = "button";
      b.setAttribute("aria-label", locked ? q.name + " locked. Earn a Farm Star (600 points) to unlock Sophie." : q.name + " number " + q.num);
      var ph = el("span", "pc-mini-photo");
      if (q.photo) { var im = new Image(); im.src = PHOTO_DIR + q.photo; im.alt = ""; ph.appendChild(im); }
      else if (q.art && ART[q.art]) { var mc = document.createElement("canvas"); mc.width = mc.height = 160; var mg = mc.getContext("2d"); mg.beginPath(); mg.arc(80, 80, 80, 0, 6.2832); mg.clip(); ART[q.art](mg, 80, 80, 80); ph.appendChild(mc); }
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
  function plate(lg) {
    return lg.src ? '<span class="sb-plate"><img class="sb-logo" src="' + partnerSrc(lg) + '" alt="' + lg.name + ' logo" /></span>'
      : '<span class="sb-plate sb-plate-word"><b>' + (lg.wordmark || [lg.name]).join("<br>") + "</b></span>";
  }
  /* v21: open sponsor slot. Tappable: opens an email to Sheehan Homestead with the subject "Sponsor a Gold game". */
  var SPONSOR_MAIL = "mailto:sheehanhomestead@gmail.com?subject=" + encodeURIComponent("Sponsor a Gold game") +
    "&body=" + encodeURIComponent("Hi Michael,\n\nI'd like to put our brand on a Gold game.\n\nBusiness name:\nGame we'd like to sponsor:\n\nThanks!");
  function openSlot() {
    return '<a class="sr-tile sr-open" href="' + SPONSOR_MAIL + '" aria-label="Your brand here. Sponsor a Gold game: email Sheehan Homestead, or text or call 914-263-1311">' +
      '<span class="sr-open-kicker">Sponsor slot</span>' +
      '<span class="sr-open-q" aria-hidden="true">?</span>' +
      '<span class="sr-open-text">Your brand here</span>' +
      '<span class="sr-open-sub">Email us \u00b7 or text or call 914-263-1311</span></a>';
  }
  function tile(lg, cls, label) {
    var inner = (label ? '<span class="sb-label">' + label + "</span>" : "") + plate(lg) + '<span class="sb-name">' + lg.name + (lg.url ? '&nbsp;<i aria-hidden="true">\u2197</i>' : "") + "</span>" + (lg.aka ? '<span class="sb-aka">aka ' + lg.aka + "</span>" : "");
    return lg.url
      ? '<a class="' + cls + '" href="' + lg.url + '" target="_blank" rel="noopener sponsored" aria-label="' + lg.name + ' website (opens in a new tab)">' + inner + "</a>"
      : '<div class="' + cls + '">' + inner + "</div>";
  }
  var HOME_URL = "https://sheehanhomestead.com";
  var LOCAL_GOAT_PAGE = "https://code4crittersoncallapps.github.io/critters-on-call/collateral/local-goat/";
  /* v13: the strip between the scoreboard and the court is gone, so the Local GOATs row
     under the court is the only partner row on the page. */
  function renderBar() {
    if (barEl) { barEl.hidden = true; barEl.innerHTML = ""; }
    renderRow();
  }
  /* Partner row under the court: one block per tier (Our Brands & On-Call Posse, Co-Sponsors, Local GOATs).
     A tier with no partners in this game is hidden, heading and all. Featured partner first within its tier. */
  var rowEl = null;
  function renderRow() {
    if (!rowEl) return;
    var feat = featuredId();
    function tierBlock(t) {
      var cols = t.tier.cols || 2;
      return '<div class="sr-tier sr-tier-' + t.tier.id + '"><p class="sr-title">' + t.tier.heading + '</p><div class="sr-grid sr-cols-' + cols + '">' +
        t.ids.map(function (k) { return tile(LOGOS[k], "sr-tile" + (k === feat ? " is-featured" : ""), tileCaption(k)); }).join("") + "</div></div>";
    }
    var tiers = rowTiers();
    /* Michael's own brands (Our Brands & On-Call Posse) first, then the other brands underneath them */
    var html = tiers.filter(function (t) { return t.tier.id === "posse"; }).map(tierBlock).join("");
    html += otherBrandsBlock();
    /* Co-Sponsors (paid tier) only when partner sponsors are switched on, as before */
    html += tiers.filter(function (t) { return t.tier.id !== "posse" && t.tier.id !== "goat"; }).map(tierBlock).join("");
    var goats = (FF.localGoat || []).filter(function (g) { return g && g.name; });
    if (goats.length) {
      var g = goats[Math.floor(Math.random() * goats.length)];
      var inner = '<span class="lg-kicker">Today\u2019s Local GOAT</span><b>' + String(g.name).replace(/[<>&]/g, "") + "</b>";
      html += g.url ? '<a class="local-goat" href="' + g.url + '" target="_blank" rel="noopener">' + inner + "</a>" : '<div class="local-goat">' + inner + "</div>";
    }
    /* v21: open "Your brand here" slot */
    html += '<div class="sr-tier sr-tier-open"><div class="sr-grid sr-cols-1">' + openSlot() + "</div></div>";
    /* v27 (Michael, Dec 17, 2026): the Local GOATs sit underneath the Gold sponsor slot, on every game, by default */
    html += localGoatsBlock();
    rowEl.innerHTML = html + sponsorToggle();
  }
  /* v27: other brands under Michael's logos. Same brand list as the teaser slide 8 "other brands" strip
     (Critters on Call, Local & Community GOAT, Sheehan Homestead, Magic / Bouncy House / Music / Trivia on Call),
     minus the three logos already shown in the row above (Critters on Call, STEM on Call, Sheehan Homestead). */
  var OTHER_BRANDS = [
    { name: "Local & Community GOAT", src: null, wordmark: ["LOCAL &", "COMMUNITY GOAT"], url: LOCAL_GOAT_PAGE },
    { name: "Magic on Call", src: null, wordmark: ["MAGIC", "ON CALL"], url: null, soon: true },
    { name: "Bouncy House on Call", src: null, wordmark: ["BOUNCY HOUSE", "ON CALL"], url: null, soon: true },
    { name: "Music on Call", src: null, wordmark: ["MUSIC", "ON CALL"], url: null, soon: true },
    { name: "Trivia on Call", src: null, wordmark: ["TRIVIA", "ON CALL"], url: null, soon: true }
  ];
  function otherBrandsBlock() {
    return '<div class="sr-tier sr-tier-other"><p class="sr-title">Other brands</p><div class="sr-grid sr-cols-5">' +
      OTHER_BRANDS.map(function (b) {
        var inner = plate(b) + '<span class="sb-name">' + b.name + (b.url ? '&nbsp;<i aria-hidden="true">\u2197</i>' : "") + "</span>" +
          (b.soon ? '<span class="sb-aka">In discussions</span>' : "");
        return b.url
          ? '<a class="sr-tile sr-other" href="' + b.url + '" target="_blank" rel="noopener" aria-label="' + b.name.replace(/&/g, "&amp;") + ' (opens in a new tab)">' + inner + "</a>"
          : '<div class="sr-tile sr-other">' + inner + "</div>";
      }).join("") + "</div></div>";
  }
  /* v27: Local GOATs under the Gold sponsor slot. Uses this game's own verified Local GOAT partners from friends-config.js;
     a game with none listed (Barncat Calm, Critter Match, Hunter Shogun) shows every verified Local GOAT. */
  function goatIdsHere() {
    function listed(lg) {
      var list = lg.games || ["*"];
      for (var i = 0; i < list.length; i++) {
        var g = list[i];
        if (g === "*" || g === PAGE_GAME) return true;
        var grp = (FF.gameGroups || {})[g];
        if (grp && grp.indexOf(PAGE_GAME) >= 0) return true;
      }
      return false;
    }
    var all = Object.keys(LOGOS).filter(function (k) { return LOGOS[k].tier === "goat"; });
    var here = all.filter(function (k) { return listed(LOGOS[k]); });
    return here.length ? here : all;
  }
  function localGoatsBlock() {
    var ids = goatIdsHere();
    if (!ids.length) return "";
    return '<div class="sr-tier sr-tier-goat sr-tier-goat-under"><p class="sr-title"><a class="sr-title-link" href="' + LOCAL_GOAT_PAGE + '" target="_blank" rel="noopener">Local GOATs&nbsp;<i aria-hidden="true">\u2197</i></a></p><div class="sr-grid sr-cols-3">' +
      ids.map(function (k) { return tile(LOGOS[k], "sr-tile", ""); }).join("") + "</div></div>";
  }
  /* v26: small grown-up link to show or hide partner sponsors (same as ?sponsor=all / ?sponsor=ours). */
  function sponsorToggle() {
    var u = new URL(location.href);
    u.searchParams.set("sponsor", SHOW_PARTNERS ? "ours" : "all");
    var label = SHOW_PARTNERS ? "Show only our brands" : "Show partner sponsors";
    return '<p class="sr-toggle" style="text-align:center;margin:.6rem 0 0;font-size:.72rem;opacity:.75"><a href="' + u.pathname + u.search + u.hash + '" style="color:inherit">' + label + "</a></p>";
  }
  /* v21: hub (#games) sponsor strip. Every partner across all games, grouped by tier, plus the open slot.
     No critter names on the tiles. */
  function renderHub() {
    var host = document.getElementById("hub-sponsors"); if (!host) return;
    host.className = "sponsor-row hub-sponsors"; host.setAttribute("aria-label", "Sponsors and Local GOATs");
    var html = TIERS.map(function (t) {
      var ids = Object.keys(LOGOS).filter(function (k) { return LOGOS[k].tier === t.id && (LOGOS[k].ours || SHOW_PARTNERS); });
      if (!ids.length) return "";
      return '<div class="sr-tier sr-tier-' + t.id + '"><p class="sr-title">' + t.heading + '</p><div class="sr-grid sr-cols-' + (t.cols || 2) + '">' +
        ids.map(function (k) { return tile(LOGOS[k], "sr-tile", ""); }).join("") + "</div></div>";
    }).join("");
    host.innerHTML = html + '<div class="sr-tier sr-tier-open"><div class="sr-grid sr-cols-1">' + openSlot() + "</div></div>" + sponsorToggle();
  }
  function step(d) {
    var i = ROSTER.findIndex(function (q) { return q.id === currentId; });
    select(ROSTER[(i + d + ROSTER.length) % ROSTER.length].id, true);
  }
  function select(id, store) {
    if (!BY_ID[id] || isLocked(id)) return;
    currentId = id;
    if (store) { try { localStorage.setItem(storeKey(), id); } catch (e) {} }
    renderCard();
    listeners.forEach(function (f) { f(BY_ID[id]); });
  }
  function mount() {
    if (HUB) { renderHub(); return; }
    var shell = document.querySelector(".game-shell"); if (!shell) return;
    var noCard = document.body.hasAttribute("data-no-player-card");
    if (!noCard) {
      cardEl = el("section", "player-card"); cardEl.setAttribute("aria-label", "Your player");
      var lede = shell.querySelector(".game-lede");
      if (lede) lede.insertAdjacentElement("afterend", cardEl); else shell.insertBefore(cardEl, shell.firstChild);
      var hud = shell.querySelector(".game-hud");
      barEl = el("div", "sponsor-bar"); barEl.hidden = true;
      if (hud) hud.insertAdjacentElement("afterend", barEl); else cardEl.insertAdjacentElement("afterend", barEl);
    }
    var stage = shell.querySelector(".game-stage");
    /* v16: a page without the player card (Evade Elon: Feed the Farm) can still show the partner row,
       as long as a partner in the config lists this game. Barn Cat lists none, so it stays without a row. */
    if (stage && !document.body.hasAttribute("data-no-sponsor-row")) { /* v27: every game gets the brand / sponsor / Local GOAT strip */
      rowEl = el("section", "sponsor-row"); rowEl.setAttribute("aria-label", "Partners");
      var after = shell.querySelector(".game-hint") || stage;
      after.insertAdjacentElement("afterend", rowEl);
    }
    if (!noCard) renderCard(); else renderBar();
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
    sophieUnlocked: sophieUnlocked, unlockSophie: unlockSophie, isLocked: isLocked,
    drawArt: function (kind, c, cx, cy, r) { if (ART[kind]) ART[kind](c, cx, cy, r); }, logos: LOGOS, homeURL: HOME_URL,
    partnersHere: function () { return Object.keys(LOGOS).filter(partnerHere).map(function (k) { return LOGOS[k]; }); }
  };
  ready(function () {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
  });
  if (document.readyState === "loading") { /* mount after fonts */ }
  /* v19: warm up every partner logo used in this game, plus the house emblem, as early as possible */
  Object.keys(LOGOS).forEach(function (k) { if (partnerHere(k) && LOGOS[k].src) want(partnerSrc(LOGOS[k])); });
  want(HOUSE.sheehan.src);
})(window);
