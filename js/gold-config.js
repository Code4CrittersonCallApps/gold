/* Gold Games config. Edit this list to swap games; the page renders it.
   Three live games, hosted inside Gold at /gold/games/ so they work offline and open in-app.
   Critter Match lives under Lessons (games/critter-match.html). Ducks to Bed stays in the free Critters Play arcade.
   Kids' rewards are fixed Farm Stars (no chance). The gift wheel is for grown-ups behind the parent gate. */
window.GOLD_PLAY = "games/";
window.GOLD_GAMES = [
  {
    id: "pyrenees",
    title: "Homestead Defender",
    problem: "Earn game",
    solves: "For the kid who wants to earn something",
    note: "Start with Betty. Unlock Gus at 250 and Sophie at 500. Beat 400 in one run for a Farm Star.",
    href: "homestead-defender.html",
    thumb: "games/assets/betty.png",
    tone: "earn",
    status: "live"
  },
  {
    id: "barn-cat",
    title: "Barncat Defender",
    problem: "Calm-down game",
    solves: "For the kid who needs to calm down",
    note: "Slow, easy and gentle, with soft music. No rush. Beat 300 for a Farm Star.",
    href: "barn-cat.html?calm=1",
    emoji: "🐈‍⬛",
    tone: "calm",
    status: "live"
  },
  {
    id: "evade-elon",
    title: "Evade Elon",
    problem: "Focus game",
    solves: "For the kid who needs to lock in and focus",
    note: "The hard one. Feed the crew and dodge Elon. Beat 600 for a Farm Star.",
    href: "evade-elon.html",
    emoji: "🦆",
    tone: "focus",
    status: "live"
  }
];
