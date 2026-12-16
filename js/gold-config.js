/* Gold Games config. Edit this list to swap games; the page renders it.
   Live games, hosted inside Gold at /gold/games/ so they work offline and open in-app.
   Critter Match lives under Lessons (games/critter-match.html). Ducks to Bed stays in the free Critters Play arcade.
   Kids' rewards are fixed Farm Stars (no chance). The gift wheel is for grown-ups behind the parent gate. */
window.GOLD_PLAY = "games/";
/* Dec 9, 2026 (Michael, v12): Pigskin Toss (football) and Wiffle Ball Derby are back on the grid, and Gold adds
   soccer (Penalty Kicks) and mini golf (Swamp Golf). Hide a game by adding its id here, e.g. ["wiffle-derby"]. */
window.GOLD_HIDDEN = [];
/* v19 (Michael, Dec 10, 2026): games grouped by sponsor category, so each game sells to the right kind of business.
   The hub shows one section per category, in this order. Each game has category + lane (the sponsor types it fits).
   The full sales notes per game are in friends-config.js (targetSponsors) and exports/gold-animals-2026-12/target-sponsors-by-game.txt. */
/* v26 (Michael, Dec 16, 2026): Barncat Calm (the purr game with the barn cat) is the flagship, so its section comes first. */
window.GOLD_CATEGORIES = [
  { id: "animals", title: "Animal care & learning games", blurb: "Vets, pet stores, tutors and learning partners" },
  { id: "sports", title: "Sports games", blurb: "Little-league style sponsor spots" },
  { id: "food", title: "Food & feed games", blurb: "Restaurant, food and feed store partners" }
];
window.GOLD_GAMES = [
  {
    id: "barn-cat",
    title: "Barncat Calm",
    problem: "Calm-down game",
    solves: "For the kid who wants something calm and easy",
    note: "Help Socks shoo the sleepy snakes with a gentle paw-bop. No timer, no losing, just relaxing music.",
    href: "barn-cat.html",
    emoji: "🐈‍⬛",
    tone: "calm",
    status: "live",
    category: "animals", lane: "Pet stores & wellness"
  },
  {
    id: "pyrenees",
    title: "Pyrenees Guard",
    problem: "Earn game",
    solves: "For the kid who wants to earn something",
    note: "Night watch with a big fluffy Pyr. Start with Betty, unlock Gus at 250 and Sophie at 500. Beat 400 for a Farm Star.",
    href: "homestead-defender.html",
    thumb: "games/assets/betty.png",
    tone: "earn",
    status: "live",
    category: "animals", lane: "Vets & animal care"
  },
  {
    id: "feed-wilbur",
    title: "Feed Wilbur",
    problem: "Feed the pig",
    solves: "Toss leftovers to Wilbur, our marketing pig",
    note: "Swipe up to toss leftovers into his trough, and learn which foods aren\u2019t safe for pigs. 600 for a Farm Star.",
    href: "feed-wilbur.html",
    emoji: "\uD83D\uDC37",
    tone: "focus",
    status: "live",
    category: "food", lane: "Restaurants & food"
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
    status: "live",
    category: "food", lane: "Feed & farm stores"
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
    status: "live",
    category: "sports", lane: "Youth sports & community"
  },
  {
    id: "penalty-kicks",
    title: "Penalty Kicks",
    problem: "Soccer game",
    solves: "Soccer on the Swampstead pitch",
    note: "Swipe up to kick past Goose and the Goat, our two critter goalies. 600 for a Farm Star.",
    href: "penalty-kicks.html",
    emoji: "⚽",
    tone: "give",
    status: "live",
    category: "sports", lane: "Youth soccer, health & banks"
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
    status: "live",
    category: "sports", lane: "Golf, turf & landscaping"
  },
  {
    id: "pigskin-toss",
    title: "Pigskin Toss",
    problem: "Football game",
    solves: "Tire, poultry netting, then bantam and Serama defenders",
    note: "Swipe to throw. The gap gets smaller each level, down to the world\u2019s smallest chicken. 600 for a Farm Star.",
    href: "pigskin-toss.html",
    emoji: "🏈",
    tone: "give",
    status: "live",
    category: "sports", lane: "Tire, lube & auto"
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
    status: "live",
    category: "sports", lane: "Hardware, lumber & fencing"
  },
  {
    id: "hunter-shogun",
    title: "Hunter Shogun: Townhouse Patrol",
    problem: "Shiba game",
    solves: "A day in the life of a cat-like Shiba in a townhouse",
    note: "Run Hunter Shogun around the townhouse: bark off squirrels and sneaky raccoons, grab treats, catch the zoomies and nap in the sunbeam. 600 for a Farm Star.",
    href: "hunter-shogun.html",
    thumb: "games/assets/hunter-shogun.png",
    tone: "focus",
    status: "live",
    category: "animals", lane: "Pet stores, vets & home services"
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
    status: "live",
    category: "animals", lane: "Tutoring, libraries & schools"
  }
];
