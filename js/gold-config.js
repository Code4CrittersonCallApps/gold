/* Gold Games config. Edit this list to swap games; the page renders it.
   Live games, hosted inside Gold at /gold/games/ so they work offline and open in-app.
   Critter Match lives under Lessons (games/critter-match.html). Ducks to Bed stays in the free Critters Play arcade.
   Kids' rewards are fixed Farm Stars (no chance). The gift wheel is for grown-ups behind the parent gate. */
window.GOLD_PLAY = "games/";
/* Dec 9, 2026 (Michael, v12): Pigskin Toss (football) and Wiffle Ball Derby are back on the grid, and Gold adds
   soccer (Penalty Kicks) and mini golf (Swamp Golf). Hide a game by adding its id here, e.g. ["wiffle-derby"]. */
window.GOLD_HIDDEN = [];
window.GOLD_GAMES = [
  {
    id: "pyrenees",
    title: "Pyrenees Guard",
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
    solves: "For the kid who wants something calm and easy",
    note: "Help Socks shoo the sleepy snakes with a gentle paw-bop. No timer, no losing, just relaxing music.",
    href: "barn-cat.html",
    emoji: "🐈‍⬛",
    tone: "calm",
    status: "live"
  },
  {
    id: "evade-elon",
    title: "Evade Elon",
    problem: "Feed the farm",
    solves: "For the kid who loves animals and a gentle chase",
    note: "Feed the hungry critters without Elon the Muscovy catching you. Walk to a critter, share a treat, keep moving. About 2 minutes. 600 for a Farm Star.",
    href: "evade-elon.html",
    thumb: "games/assets/elon-muscovy.png", /* drawn Muscovy Elon (v13) */
    tone: "focus",
    status: "live"
  },
  {
    id: "charity-stripe",
    title: "Charity Stripe",
    problem: "Basketball game",
    solves: "Free throws on the Swampstead court",
    note: "Swipe up to shoot, right in front of the Critterglades. Make 6 of 10 for a Farm Star.",
    href: "charity-stripe.html",
    emoji: "🏀",
    tone: "give",
    status: "live"
  },
  {
    id: "penalty-kicks",
    title: "Penalty Kicks",
    problem: "Soccer game",
    solves: "Soccer on the Swampstead pitch",
    note: "Swipe up to kick past Goose, our critter goalie. 600 for a Farm Star.",
    href: "penalty-kicks.html",
    emoji: "⚽",
    tone: "give",
    status: "live"
  },
  {
    id: "swamp-golf",
    title: "Swamp Golf",
    problem: "Mini golf game",
    solves: "Three holes around the Critterglades",
    note: "Pull back and let go to putt. Mind the water! 600 for a Farm Star.",
    href: "swamp-golf.html",
    emoji: "⛳",
    tone: "give",
    status: "live"
  },
  {
    id: "pigskin-toss",
    title: "Pigskin Toss",
    problem: "Football game",
    solves: "Tire, poultry net, then between two geese",
    note: "Swipe to throw. Two hits moves you to the next target. 600 for a Farm Star.",
    href: "pigskin-toss.html",
    emoji: "🏈",
    tone: "give",
    status: "live"
  },
  {
    id: "wiffle-derby",
    title: "Wiffle Ball Derby",
    problem: "Baseball game",
    solves: "Over the pallet fence into the garden",
    note: "Tap to swing. Over the pallet fence is a homer. 600 for a Farm Star.",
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
