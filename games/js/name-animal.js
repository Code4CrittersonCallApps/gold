/* "Name the Animal" entry on the end screen of the Gold sports games (Dec 9, 2026).
   Kid-facing: "You earned a naming entry! Show a grown-up." (no sales pitch to kids).
   Grown-ups: the existing birth-year parent gate (18+, same 15-minute session flag as the Gold hub,
   sessionStorage "gold_parent_until_v1") opens a small panel to email a name idea.
   Nothing from the form is stored on the device; "Send our entry" only opens a prefilled email. */
(function (global) {
  var PARENT_UNTIL = "gold_parent_until_v1";
  var PARENT_MS = 15 * 60 * 1000;
  var TO = "sheehanhomestead@gmail.com";
  var SUBJECT = "Name the Animal entry";
  var GOLD_BASE = "https://code4crittersoncallapps.github.io/gold/games/";
  var PAGE = (location.pathname.match(/([a-z-]+\.html)$/) || [])[1] || "charity-stripe.html";
  var GAME_URL = GOLD_BASE + PAGE;
  var SHARE_TEXT = "My kid just entered to name a baby animal at Sheehan Homestead! Play the game:";
  var KID_LINE = "You earned a naming entry! Show a grown-up.";

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function isParent() {
    try { return Date.now() < parseInt(sessionStorage.getItem(PARENT_UNTIL) || "0", 10); } catch (e) { return false; }
  }
  function setParent() {
    try { sessionStorage.setItem(PARENT_UNTIL, String(Date.now() + PARENT_MS)); } catch (e) {}
  }
  /* v25: same short math check as the Gold hub (replaces the birth-year entry). Nothing typed is stored. */
  var gateExpect = 0;
  function passesBirthYear(raw) {
    var s = String(raw || "").trim();
    return /^\d{1,4}$/.test(s) && parseInt(s, 10) === gateExpect;
  }

  /* Pages other than Charity Stripe don't carry the markup; build the same gate + panel here. */
  if (!$("na-gate")) {
    var holder = document.createElement("div");
    holder.innerHTML = `<div class="na-sheet" id="na-gate" hidden>
  <form class="na-card na-gate-card" id="na-gate-form" autocomplete="off" role="dialog" aria-modal="true" aria-labelledby="na-gate-title">
    <h2 id="na-gate-title">Grown-ups only</h2>
    <label class="na-gate-q" for="na-gate-answer">Grown-ups: solve this to continue.</label>
    <input class="na-input" id="na-gate-answer" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" />
    <p class="na-err" id="na-gate-err" role="alert" hidden>Please ask a grown-up to help with this part.</p>
    <button class="na-btn na-btn-primary" type="submit">Continue</button>
    <button class="na-btn na-btn-plain" type="button" id="na-gate-cancel">Back to the kids' side</button>
  </form>
</div>
<div class="na-sheet" id="na-panel" hidden>
  <div class="na-card" role="dialog" aria-modal="true" aria-labelledby="na-title">
    <button class="na-x" type="button" id="na-close" aria-label="Close">×</button>
    <p class="na-kicker">Name the Animal</p>
    <h2 id="na-title">Name our newest baby animal.</h2>
    <label class="na-label" for="na-idea">Kid's name idea</label>
    <input class="na-input" id="na-idea" type="text" maxlength="40" autocomplete="off" />
    <label class="na-label" for="na-kid">Kid's first name <span>(optional)</span></label>
    <input class="na-input" id="na-kid" type="text" maxlength="30" autocomplete="off" />
    <label class="na-label" for="na-email">Parent's email</label>
    <input class="na-input" id="na-email" type="email" inputmode="email" maxlength="80" autocomplete="off" />
    <a class="na-btn na-btn-primary" id="na-send" href="mailto:sheehanhomestead@gmail.com?subject=Name%20the%20Animal%20entry">Send our entry</a>
    <button class="na-btn na-btn-secondary" type="button" id="na-share">Share with friends</button>
    <p class="na-status" id="na-status" role="status"></p>
    <p class="na-fine">Each month we post the top names on our Facebook page for a vote. The winning family meets the animal on their next visit. No purchase needed. Grown-ups 18+ submit.</p>
    <p class="na-book"><a href="https://www.sheehanhomestead.com/booking-help" target="_blank" rel="noopener">Book a visit</a></p>
  </div>
</div>`;
    while (holder.firstChild) document.body.appendChild(holder.firstChild);
  }
  var gate = $("na-gate"), panel = $("na-panel");
  if (!gate || !panel) return;

  function lockScroll(on) { document.body.classList.toggle("na-open", on); }
  function openGate() {
    var x = 12 + Math.floor(Math.random() * 8), y = 4 + Math.floor(Math.random() * 6), z = 11 + Math.floor(Math.random() * 29);
    gateExpect = x * y + z;
    var q = document.querySelector("label.na-gate-q"); if (q) q.textContent = "Grown-ups: " + x + " \u00d7 " + y + " + " + z + " = ?";
    $("na-gate-answer").value = "";
    $("na-gate-err").hidden = true;
    gate.hidden = false; panel.hidden = true; lockScroll(true);
    setTimeout(function () { try { $("na-gate-answer").focus(); } catch (e) {} }, 30);
  }
  function openPanel() {
    gate.hidden = true; panel.hidden = false; lockScroll(true);
    $("na-status").textContent = "";
  }
  function closeAll() {
    gate.hidden = true; panel.hidden = true; lockScroll(false);
    /* leave nothing typed behind on the device */
    ["na-idea", "na-kid", "na-email", "na-gate-answer"].forEach(function (id) { $(id).value = ""; });
  }

  /* Called at the end of each round (see roundEnd below). */
  function onEnd(earned) {
    var reward = $("win-reward");
    if (!reward) return;
    if (!earned) { reward.hidden = true; reward.innerHTML = ""; return; }
    reward.innerHTML = '<button type="button" class="na-kid-btn" id="na-open">' + esc(KID_LINE) + "</button>";
    reward.hidden = false;
  }

  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest && e.target.closest("#na-open");
    if (!t) return;
    e.preventDefault();
    if (isParent()) openPanel(); else openGate();
  });

  $("na-gate-form").addEventListener("submit", function (e) {
    e.preventDefault();
    if (passesBirthYear($("na-gate-answer").value)) {
      setParent();
      $("na-gate-answer").value = "";
      openPanel();
    } else {
      $("na-gate-err").hidden = false;
      $("na-gate-answer").value = "";
    }
  });
  $("na-gate-cancel").addEventListener("click", closeAll);
  $("na-close").addEventListener("click", closeAll);
  [gate, panel].forEach(function (el) {
    el.addEventListener("click", function (e) { if (e.target === el) closeAll(); });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeAll(); });

  function mailto() {
    var idea = $("na-idea").value.trim();
    var kid = $("na-kid").value.trim();
    var email = $("na-email").value.trim();
    var body = "Name idea: " + idea + "\n" +
      "Kid's first name: " + (kid || "(not given)") + "\n" +
      "Parent email: " + email + "\n";
    return "mailto:" + TO + "?subject=" + encodeURIComponent(SUBJECT) + "&body=" + encodeURIComponent(body);
  }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

  $("na-send").addEventListener("click", function (e) {
    var idea = $("na-idea").value.trim(), email = $("na-email").value.trim();
    if (!idea) { e.preventDefault(); $("na-status").textContent = "Please type a name idea first."; $("na-idea").focus(); return; }
    if (!validEmail(email)) { e.preventDefault(); $("na-status").textContent = "Please add the parent's email so we can reach you."; $("na-email").focus(); return; }
    $("na-status").textContent = "Your email app should open with the entry filled in. Tap Send there.";
    this.href = mailto();
  });

  $("na-share").addEventListener("click", async function () {
    var text = SHARE_TEXT + " " + GAME_URL;
    try {
      if (navigator.share) { await navigator.share({ title: "Name the Animal", text: text }); $("na-status").textContent = "Thanks for sharing!"; return; }
    } catch (err) { if (err && err.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(text); $("na-status").textContent = "Copied. Paste it in a text to share."; }
    catch (e2) { global.prompt("Copy this:", text); }
  });

  /* One call at the end of every round in the Gold sports games: naming entry + Sophie unlock at the Farm Star. */
  function roundEnd(earned) {
    onEnd(earned);
    var su = $("sophie-unlock");
    if (!su) {
      var wr = $("win-reward");
      if (!wr) return;
      su = document.createElement("p"); su.className = "sophie-unlock"; su.id = "sophie-unlock"; su.setAttribute("role", "status"); su.hidden = true;
      wr.insertAdjacentElement("afterend", su);
    }
    su.hidden = true;
    if (earned && global.GoldPlayers && GoldPlayers.unlockSophie) {
      var first = GoldPlayers.unlockSophie();
      su.innerHTML = '<span class="halo-wrap"><img src="../assets/players/sophie.jpg" alt="Sophie" /></span><span><b>' + (first ? "Sophie unlocked!" : "Sophie is in your jersey picker!") +
        "</b> Our Guardian Angel is in the row of critters.</span>";
      su.hidden = false;
      if (first) { su.classList.remove("pop"); void su.offsetWidth; su.classList.add("pop"); }
    }
  }
  global.NameAnimal = { onEnd: onEnd, roundEnd: roundEnd, isParent: isParent, passesBirthYear: passesBirthYear };
})(window);
