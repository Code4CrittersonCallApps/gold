/* Gold in-app games: shared scores, daily play caps and fixed Farm Star rewards.
   Kids' side only: no prize wheel, no chance, no outside links, no contact buttons.
   Everything is stored in this device's localStorage. Nothing is sent anywhere. */
(function (global) {
  var STARS_KEY = "gold_farm_stars_v1";
  var CAPS_KEY = "coc_play_caps_v1";
  var PLAYS_PER_CHAR_PER_DAY = 3;
  var FACTS = [
    "Goats have rectangular pupils and can see almost all the way around.",
    "Muscovy ducks hiss more than they quack.",
    "Chickens dream. They have REM sleep, just like us.",
    "Pigs are quick learners and can come when called.",
    "A rabbit can see nearly all around without turning its head.",
    "Rhode Island Red hens are hardy birds that lay brown eggs.",
    "Great Pyrenees were bred to watch flocks through the night.",
    "Barn cats keep mice and snakes out of the hay.",
    "Toulouse geese are big gray geese with a loud honk.",
    "Nigerian Dwarf goats are small and love to climb."
  ];
  var NAMES = { "pyrenees-guard": "Homestead Defender", "barn-cat": "Barncat Defender", "evade-elon": "Evade Elon", "critter-match": "Critter Match", "hunter-shogun": "Hunter Shogun" };

  function getBest(key) {
    try { var v = parseInt(localStorage.getItem(key), 10); return isNaN(v) ? 0 : v; } catch (e) { return 0; }
  }
  function setBest(key, score) {
    var best = getBest(key);
    if (score > best) { try { localStorage.setItem(key, String(score)); } catch (e) {} return score; }
    return best;
  }
  function learnFact() { return FACTS[Math.floor(Math.random() * FACTS.length)]; }

  function readStars() {
    try { var o = JSON.parse(localStorage.getItem(STARS_KEY) || "{}"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; }
  }
  function addStar(game) {
    var s = readStars();
    var first = !s[game];
    s[game] = { count: ((s[game] && s[game].count) || 0) + 1, at: new Date().toISOString().slice(0, 10) };
    try { localStorage.setItem(STARS_KEY, JSON.stringify(s)); } catch (e) {}
    return { first: first, count: s[game].count };
  }

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function readCaps() {
    var obj;
    try { obj = JSON.parse(localStorage.getItem(CAPS_KEY) || "null"); } catch (e) { obj = null; }
    if (!obj || typeof obj !== "object" || obj.date !== todayKey()) obj = { date: todayKey(), plays: {}, spinClaims: 0 };
    if (!obj.plays || typeof obj.plays !== "object") obj.plays = {};
    return obj;
  }
  function writeCaps(o) { try { localStorage.setItem(CAPS_KEY, JSON.stringify(o)); } catch (e) {} }

  /* Sponsor-prize card. OFF for now: Michael said no prizes from anyone but us (Dec 9, 2026).
     Sponsors are branding only. Set PRIZE_ENABLED = true and PRIZE_SPONSOR only if he changes that. */
  var PRIZE_ENABLED = false;
  var PRIZE_SPONSOR = "";
  function hideReward() {
    var r = document.getElementById("win-reward");
    if (r) { r.hidden = true; r.textContent = ""; }
  }
  function clearWin() {
    var line = document.getElementById("win-line");
    if (line) { line.hidden = true; line.textContent = ""; }
    hideReward();
    var learnEl = document.getElementById("learn-prompt");
    if (learnEl) learnEl.textContent = learnFact();
  }

  /* Fixed reward: beat the game's goal in one run and you always get a Farm Star. No chance involved. */
  function applyResult(opts) {
    opts = opts || {};
    var score = opts.score || 0;
    var prior = typeof opts.prior === "number" ? opts.prior : getBest(opts.key);
    var best = opts.key ? setBest(opts.key, score) : Math.max(prior, score);
    var goal = typeof opts.spinAt === "number" ? opts.spinAt : null;
    var earned = goal !== null && score >= goal;
    var line = document.getElementById("win-line");
    var reward = document.getElementById("win-reward");
    if (line) {
      line.hidden = goal === null;
      line.textContent = earned ? "Score " + score + ". You did it!" : (goal !== null ? "Score " + score + ". Reach " + goal + " to earn a Farm Star." : "");
    }
    if (earned && reward) {
      var s = addStar(opts.game || opts.key || "play");
      reward.innerHTML = 'Show a grown-up!' +
        '<div class="parent-claim"><button type="button" class="pc-btn" data-pclaim>&#128274; Grown-ups: claim this reward</button><div class="pc-body" hidden></div></div>' +
        (PRIZE_ENABLED && PRIZE_SPONSOR ?
          '<div class="prize-card"><div class="pz-title">You won a free slice!</div>' +
          '<div class="pz-by">Courtesy of <b>' + PRIZE_SPONSOR + "</b></div></div>" : "");
      reward.hidden = false;
    } else hideReward();
    return { beat: score > prior && score > 0, earned: earned, best: best, spinAt: goal };
  }

  /* v25 Families guard: any outside link (website, phone, text, email, sponsor sites) needs the grown-up check first, even on the kids' game pages. */
  (function () {
    var KEY = "gold_parent_until_v1", overlay = null, pendingEl = null, ans = 0;
    function isP() { try { return Date.now() < parseInt(sessionStorage.getItem(KEY) || "0", 10); } catch (e) { return false; } }
    function isOutside(h) {
      if (!/^(https?:|mailto:|tel:|sms:|whatsapp:)/i.test(h)) return false;
      if (h.indexOf(location.origin + "/gold/") === 0) return false;
      return true;
    }
    function build() {
      overlay = document.createElement("div");
      overlay.setAttribute("style", "position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(10,9,7,.82)");
      overlay.hidden = true;
      overlay.innerHTML = '<form autocomplete="off" role="dialog" aria-modal="true" aria-labelledby="pgd-t" style="width:min(22rem,100%);background:#1c1a16;color:#f5f0e6;border:1px solid rgba(255,248,230,.15);border-radius:18px;padding:20px 16px;text-align:center;font:16px/1.4 \'DM Sans\',system-ui,sans-serif"><h2 id="pgd-t" style="margin:0 0 6px;font-size:1.25rem">Grown-ups only</h2><p style="margin:0 0 8px;color:#a89f8c;font-size:.9rem">Ask a grown-up to solve this to open the link.</p><div id="pgd-q" style="font-size:1.6rem;color:#c9a227;margin:6px 0 10px"></div><input id="pgd-in" type="text" inputmode="numeric" maxlength="4" aria-label="Answer" style="width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid rgba(255,248,230,.3);background:#0f0e0c;color:#f5f0e6;font:inherit;text-align:center" /><p id="pgd-e" hidden style="color:#e88a7a;font-size:.85rem;margin:8px 0 0">Not quite. Here is a new one.</p><button type="submit" style="width:100%;margin-top:10px;min-height:48px;border-radius:12px;border:0;background:#c9a227;color:#14120f;font:inherit;font-weight:700">Continue</button><button type="button" id="pgd-x" style="width:100%;margin-top:8px;min-height:44px;border-radius:12px;border:0;background:transparent;color:#a89f8c;font:inherit">Back to the game</button></form>';
      document.body.appendChild(overlay);
      overlay.querySelector("#pgd-x").addEventListener("click", function () { overlay.hidden = true; pendingEl = null; });
      overlay.querySelector("form").addEventListener("submit", function (ev) {
        ev.preventDefault();
        var v = overlay.querySelector("#pgd-in");
        if (parseInt(v.value, 10) === ans) {
          try { sessionStorage.setItem(KEY, String(Date.now() + 15 * 60 * 1000)); } catch (er) {}
          overlay.hidden = true; var el = pendingEl; pendingEl = null; if (el) el.click();
        } else { overlay.querySelector("#pgd-e").hidden = false; ask(); }
      });
    }
    function ask() {
      var x = 12 + Math.floor(Math.random() * 8), y = 4 + Math.floor(Math.random() * 6), z = 11 + Math.floor(Math.random() * 29);
      ans = x * y + z; overlay.querySelector("#pgd-q").innerHTML = x + " &times; " + y + " + " + z + " = ?"; overlay.querySelector("#pgd-in").value = "";
    }
    document.addEventListener("click", function (e) {
      var a = e.target && e.target.closest && e.target.closest("a[href]");
      if (!a || isP() || !isOutside(a.getAttribute("href") || "")) return;
      e.preventDefault(); e.stopPropagation();
      if (!overlay) build();
      pendingEl = a; overlay.querySelector("#pgd-e").hidden = true; ask(); overlay.hidden = false;
      try { overlay.querySelector("#pgd-in").focus(); } catch (er) {}
    }, true);
  })();

  /* v25: grown-up claim. Links and phone sit behind a short math check (same 15-minute session flag as the Gold hub). */
  var PC_KEY = "gold_parent_until_v1";
  function pcIsParent() { try { return Date.now() < parseInt(sessionStorage.getItem(PC_KEY) || "0", 10); } catch (e) { return false; } }
  function pcShowLinks(body) {
    body.innerHTML = 'Claim this Sheehan Homestead reward: <a href="https://sheehanhomestead.com/booking-help" target="_blank" rel="noopener">sheehanhomestead.com/booking-help</a> · call or text <a href="tel:+19142631311">914-263-1311</a>';
    body.hidden = false;
  }
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest && e.target.closest("[data-pclaim]");
    if (!b) return;
    var body = b.parentNode.querySelector(".pc-body");
    if (!body.hidden) return;
    if (pcIsParent()) { pcShowLinks(body); return; }
    var x = 12 + Math.floor(Math.random() * 8), y = 4 + Math.floor(Math.random() * 6), z = 11 + Math.floor(Math.random() * 29);
    body.innerHTML = '<label>Grown-ups: ' + x + ' &times; ' + y + ' + ' + z + ' = ? </label><input type="text" inputmode="numeric" maxlength="4" class="pc-in" aria-label="Answer" /> <button type="button" class="pc-go">Go</button><span class="pc-err" hidden> Try again.</span>';
    body.hidden = false;
    var inp = body.querySelector(".pc-in");
    function go() {
      if (parseInt(inp.value, 10) === x * y + z) { try { sessionStorage.setItem(PC_KEY, String(Date.now() + 15 * 60 * 1000)); } catch (er) {} pcShowLinks(body); }
      else { body.querySelector(".pc-err").hidden = false; inp.value = ""; }
    }
    body.querySelector(".pc-go").addEventListener("click", go);
    inp.addEventListener("keydown", function (ev) { if (ev.key === "Enter") go(); });
    try { inp.focus(); } catch (er2) {}
  });

  /* Sharp canvases (Dec 9, 2026): the game draws in fixed logical units (e.g. 340x440) but the
     backing store is scaled by devicePixelRatio, so logos and art stay crisp on phones (DPR 2-3).
     CSS size is unchanged (the stage CSS sets width:100%). */
  function hiDPI(canvas, W, H) {
    var ctx = canvas.getContext("2d");
    function fit() {
      var dpr = Math.min(3, Math.max(1, global.devicePixelRatio || 1));
      var bw = Math.round(W * dpr), bh = Math.round(H * dpr);
      if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
      ctx.setTransform(bw / W, 0, 0, bh / H, 0, 0);
      ctx.imageSmoothingEnabled = true;
      try { ctx.imageSmoothingQuality = "high"; } catch (e) {}
    }
    fit();
    global.addEventListener("resize", fit);
    return ctx;
  }

  var CP = global.CrittersPlay || (global.CrittersPlay = {});
  CP.getBest = getBest;
  CP.setBest = setBest;
  CP.learnFact = learnFact;
  CP.clearWin = clearWin;
  CP.applyResult = applyResult;
  CP.hiDPI = hiDPI;
  CP.noteSpin = function () {};
  CP.paintGates = function () {};
  CP.spinReady = function () { return false; };
  CP.readStars = readStars;
  CP.GAME_NAMES = NAMES;
  CP.PLAYS_PER_CHAR_PER_DAY = PLAYS_PER_CHAR_PER_DAY;
  CP.playsRemainingToday = function (id) {
    var c = readCaps(); return Math.max(0, PLAYS_PER_CHAR_PER_DAY - (c.plays[String(id || "").toLowerCase()] || 0));
  };
  CP.canStartPlay = function (id) { return CP.playsRemainingToday(id) > 0; };
  CP.consumePlay = function (id) {
    var k = String(id || "").toLowerCase(); var c = readCaps(); var used = c.plays[k] || 0;
    if (used >= PLAYS_PER_CHAR_PER_DAY) return false;
    c.plays[k] = used + 1; writeCaps(c); return true;
  };

  var learnEl = document.getElementById("learn-prompt");
  if (learnEl) learnEl.textContent = learnFact();
})(window);
