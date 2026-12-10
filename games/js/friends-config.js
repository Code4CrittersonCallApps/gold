/* ============================================================================
   LOCAL GOATS (file name kept as friends-config.js): the one place to set up partners (Michael, edit here).
   Loaded before players.js on every Gold game page.

   1) partners ......... every partner: name, logo file, website.
                         src null = clean text wordmark (wordmark: ["LINE 1","LINE 2"]).
                         dir "brand" = assets/brand/, otherwise assets/sponsors/.
   2) critterPartners .. which critter each partner is tied to (one partner = one critter).
                         Critter ids: gus, betty, sophie, goat, clover, bunny, spicy, elon, peanut.
                         Critters not listed here wear the Sheehan Homestead home emblem.
   3) featuredByGame ... the partner shown on that game's court board and as the lead tile.
                         Games not listed use featuredDefault ("critters-on-call").
   4) rotateOthers ..... false = the other tiles keep the order below.
                         true  = the other tiles shuffle on each visit (featured tile stays first).
   5) localGoat ........ "Today's Local GOAT" courtesy shoutouts on the sports games.
                         Add { name: "Business name", url: "https://..." }. Empty list = hidden.
                         One is picked per visit.
   ============================================================================ */
window.FRIENDS_OF_THE_FARM = {
  heading: "Local GOATs",
  partners: {
    "critters-on-call": { name: "Critters on Call", src: "critters-on-call-plate.png", dir: "brand", url: "https://sheehanhomestead.com", ours: true },
    "callahan-pro": { name: "Callahan Pro Heating & Air", src: "callahan-pro-heating-air.png", url: "https://callahanprohvac.com/" },
    "wild-oak": { name: "Wild Oak Explorers", src: "wild-oak-explorers.jpg", url: "https://www.wildoakexplorers.com/" },
    "krackers": { name: "Krackers Boiled Peanuts", src: "krackers-boiled-peanuts.jpg", url: "https://krackers-boiled-peanuts.square.site/" },
    "native-irish": { name: "Native Irish", src: null, url: null, wordmark: ["NATIVE", "IRISH"] },
    /* 5&Why (Northeast Florida community hub). Logo from their own site 5andwhy.com (Dec 9, 2026). */
    "five-and-why": { name: "5&Why", src: "five-and-why.png", url: "https://5andwhy.com/" }
  },
  critterPartners: {
    "goat": "callahan-pro",
    "clover": "native-irish",
    "bunny": "wild-oak",
    "peanut": "krackers",
    "betty": "five-and-why"
  },
  featuredByGame: {
    "charity-stripe": "wild-oak"
  },
  featuredDefault: "critters-on-call",
  rotateOthers: false,
  localGoat: []
};
