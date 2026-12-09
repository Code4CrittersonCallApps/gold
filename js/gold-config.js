/* Gold Games config. Edit this list to swap games; the page renders it.
   Three live games, hosted inside Gold at /gold/games/ so they work offline and open in-app.
   Critter Match lives under Lessons (games/critter-match.html). Ducks to Bed stays in the free Critters Play arcade.
   Kids' rewards are fixed Farm Stars (no chance). The gift wheel is for grown-ups behind the parent gate. */
window.GOLD_PLAY = "games/";
/* Dec 9, 2026 (Michael): Gold shows a five-game short list: Pyrenees Guard, Barncat, Evade Elon,
   Critter Match and the basketball game. Pigskin Toss and Wiffle Ball Derby are hidden from the grid
   (their files stay). Set GOLD_HIDDEN = [] to show everything again. */
window.GOLD_HIDDEN = ["pigskin-toss", "wiffle-derby"];
window.GOLD_GAMES = [
  {
    id: "pyrenees",
    title: "Homestead Defender",
    problem: "Earn game",
    solves: "For the kid who wants to earn something",
    note: "Night watch with a big fluffy Pyr. Start with Betty, unlock Gus at 250 and Sophie at 500. Beat 400 for a Farm Star.",
    href: "homestead-defender.html",
    thumb: "games/assets/betty.png",
    tone: "earn",
    status: "live"
  },
  {
    id: "barn-cat",
    title: "Barncat Calm",
    problem: "Calm-down game",
    solves: "For the kid who's upset or wound up",
    note: "Breathe with a purring barn cat: in for 4, out for 6. No timer, no losing. Fill the calm meter for a Farm Star.",
    href: "barn-cat.html",
    emoji: "🐈‍⬛",
    tone: "calm",
    status: "live"
  },
  {
    id: "evade-elon",
    title: "Evade Elon: Focus",
    problem: "Focus game",
    solves: "For the kid who needs to lock in and focus",
    note: "2 minutes, one goal at a time: tap the corn, skip Elon. Build a focus streak. 600 for a Farm Star.",
    href: "evade-elon.html",
    emoji: "🦆",
    tone: "focus",
    status: "live"
  },
  {
    id: "charity-stripe",
    title: "Charity Stripe",
    problem: "Play to give",
    solves: "Swampstead basketball free throws",
    note: "Swipe up to shoot. Every bucket fills the Giving Jar. Make 6 of 10 for a Farm Star.",
    href: "charity-stripe.html",
    emoji: "🏀",
    tone: "give",
    status: "live"
  },
  {
    id: "pigskin-toss",
    title: "Pigskin Toss",
    problem: "Play to give",
    solves: "Tire, poultry net, then between two geese",
    note: "Swipe to throw. Two hits moves you to the next target. Every hit fills the Giving Jar.",
    href: "pigskin-toss.html",
    emoji: "🏈",
    tone: "give",
    status: "live"
  },
  {
    id: "wiffle-derby",
    title: "Wiffle Ball Derby",
    problem: "Play to give",
    solves: "Over the pallet fence into the garden",
    note: "Tap to swing. Every homer fills the Giving Jar.",
    href: "wiffle-derby.html",
    emoji: "⚾",
    tone: "give",
    status: "live"
  },
  {
    id: "critter-match",
    title: "Critter Match",
    problem: "Matching lesson",
    solves: "Match our animals to learn their names and faces",
    note: "Tap a critter, then tap the matching name and fact.",
    href: "critter-match.html",
    emoji: "🎯",
    tone: "learn",
    status: "live"
  }
];
