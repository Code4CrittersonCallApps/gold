/* ============================================================================
   PARTNERS: the one place to set up every partner, tier, critter pairing and game (Michael, edit here).
   Loaded before players.js on every Gold game page. (File and variable names are kept from earlier versions.)

   THREE TIERS, shown in this order under the court (a tier with no partners in the current game is hidden):
     "posse"      = On-Call Brands & Posse: our own brands (Critters on Call, STEM on Call, Sheehan Homestead)
                    plus the inner circle. Add friends and family here with tier: "posse".
     "cosponsor"  = Co-Sponsors: the paid tier. Empty for now, so its heading stays hidden.
                    To add one, copy any partner below and set tier: "cosponsor".
     "goat"       = Local GOATs: the free tier. Every current outside partner.

   EACH PARTNER (under "partners"):
     tier ....... "posse", "cosponsor" or "goat".
     name, url .. shown on the tile and linked. url null = no link.
     src ........ logo file (assets/sponsors/, or assets/brand/ when dir: "brand"). src null = text wordmark (set wordmark: ["LINE 1","LINE 2"]).
     critters ... which critters represent them: their jersey patch and the "<critter>'s friend" line on the picker card.
                  One partner per critter. Critters: gus, betty, sophie, goat, clover, bunny, spicy, elon, peanut.
                  Critters with no partner wear the Sheehan Homestead emblem.
     games ...... where the partner shows (tile in the row, jersey patch, court board). Use game ids such as "penalty-kicks",
                  group names from gameGroups below (such as "sports"), or "*" for every game that has a partner row.
                  TO STRETCH A PARTNER TO ANOTHER GAME LATER: add that game's id to its games list. That's all.
                  (The game page must load friends-config.js and players.js. Barn Cat and Evade Elon never show the partner row.)

   featuredByGame ... the partner on that game's court board and highlighted in its tier. Games not listed use featuredDefault.
   rotateOthers ..... false = tiles keep the order below. true = Local GOATs shuffle on each visit (featured stays first).
   localGoat ........ "Today's Local GOAT" courtesy shoutouts: { name: "Business name", url: "https://..." }. Empty list = hidden.
   ============================================================================ */
window.FRIENDS_OF_THE_FARM = {
  tiers: [
    { id: "posse", heading: "On-Call Brands & Posse", cols: 3 },
    { id: "cosponsor", heading: "Co-Sponsors" },
    { id: "goat", heading: "Local GOATs" }
  ],
  gameGroups: {
    sports: ["charity-stripe", "penalty-kicks", "swamp-golf", "pigskin-toss", "wiffle-derby"]
  },
  partners: {
    /* ---- On-Call Brands & Posse ---- */
    "critters-on-call": { tier: "posse", name: "Critters on Call", src: "critters-on-call-plate.png", dir: "brand", url: "https://sheehanhomestead.com", ours: true, critters: [], games: ["sports"] },
    "stem-on-call": { tier: "posse", name: "STEM on Call", src: "stem-on-call-badge.png", dir: "brand", url: "https://sheehanhomestead.com", ours: true, critters: [], games: ["sports"] },
    "sheehan-homestead": { tier: "posse", name: "Sheehan Homestead", src: "sheehan-homestead-emblem.png?v=2", dir: "brand", url: "https://sheehanhomestead.com", ours: true, critters: [], games: ["sports"] },

    /* ---- Co-Sponsors (paid tier, none yet) ---- */

    /* ---- Local GOATs (free tier) ---- */
    "callahan-pro": { tier: "goat", name: "Callahan Pro Heating & Air", src: "callahan-pro-heating-air.png", url: "https://callahanprohvac.com/", critters: ["goat"], games: ["sports"] },
    "wild-oak": { tier: "goat", name: "Wild Oak Explorers", src: "wild-oak-explorers.jpg", url: "https://www.wildoakexplorers.com/", critters: ["bunny"], games: ["sports"] },
    "krackers": { tier: "goat", name: "Krackers Boiled Peanuts", src: "krackers-boiled-peanuts.jpg", url: "https://krackers-boiled-peanuts.square.site/", critters: ["peanut"], games: ["sports"] },
    "native-irish": { tier: "goat", name: "Native Irish", src: null, url: null, wordmark: ["NATIVE", "IRISH"], critters: ["clover"], games: ["sports"] },
    /* 5&Why (Northeast Florida community hub). Logo from their own site 5andwhy.com (Dec 9, 2026). */
    "five-and-why": { tier: "goat", name: "5&Why", src: "five-and-why.png", url: "https://5andwhy.com/", critters: ["betty"], games: ["sports"] },
    /* Local Postal (shipping hub, 542103 US Hwy 1, Callahan FL 32011). Logo from their own site localpostal.com (Dec 9, 2026). */
    "local-postal": { tier: "goat", name: "Local Postal", src: "local-postal.png", url: "https://localpostal.com/", critters: ["gus"], games: ["sports"] },
    /* Callahan Feed (feed & farm supply, 618367 Dr M.L.K. Jr. Ave, Callahan FL 32011). Their site logo is cut off at both edges,
       so a clean text wordmark is used instead. */
    "callahan-feed": { tier: "goat", name: "Callahan Feed", src: null, url: "https://www.callahanfeed.com/", wordmark: ["CALLAHAN", "FEED"], critters: ["spicy"], games: ["sports"] }
  },
  featuredByGame: {
    "charity-stripe": "wild-oak"
  },
  featuredDefault: "critters-on-call",
  rotateOthers: false,
  localGoat: []
};
