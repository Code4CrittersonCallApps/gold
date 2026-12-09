/* "Name the Animal" entry on the Charity Stripe end screen (Dec 9, 2026).
   Kid-facing: "You earned a naming entry! Show a grown-up." (no sales pitch to kids).
   Grown-ups: the existing birth-year parent gate (18+, same 15-minute session flag as the Gold hub,
   sessionStorage "gold_parent_until_v1") opens a small panel to email a name idea.
   Nothing from the form is stored on the device; "Send our entry" only opens a prefilled email. */
(function (global) {
  var PARENT_UNTIL = "gold_parent_until_v1";
  var PARENT_MS = 15 * 60 * 1000;
  var TO = "sheehanhomestead@gmail.com";
  var SUBJECT = "Name the Animal entry";
  var GAME_URL = "https://code4crittersoncallapps.github.io/gold/games/charity-stripe.html";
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
  /* Same rule as the Gold hub: a 4-digit birth year that makes the person 18+ this year. The year is not stored. */
  function passesBirthYear(raw) {
    var s = String(raw || "").trim();
    var y = parseInt(s, 10);
    var now = new Date().getFullYear();
    if (!/^\d{4}$/.test(s)) return false;
    if (y < 1900 || y > now) return false;
    return (now - y) >= 18;
  }

  var gate = $("na-gate"), panel = $("na-panel");
  if (!gate || !panel) return;

  function lockScroll(on) { document.body.classList.toggle("na-open", on); }
  function openGate() {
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

  /* Called by charity-stripe.js after each round. */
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

  global.NameAnimal = { onEnd: onEnd, isParent: isParent, passesBirthYear: passesBirthYear };
})(window);
