/* ============================================================================
   PARTNERS: the one place to set up every partner, tier, critter pairing and game (Michael, edit here).
   Loaded before players.js on every Gold game page. (File and variable names are kept from earlier versions.)

   THREE TIERS, shown in this order under the court (a tier with no partners in the current game is hidden):
     "posse"      = Our Brands & On-Call Posse: our own brands (Critters on Call, STEM on Call, Sheehan Homestead)
                    plus the inner circle. Add friends and family here with tier: "posse".
     "cosponsor"  = Co-Sponsors: the paid tier. Empty for now, so its heading stays hidden.
                    To add one, copy any partner below and set tier: "cosponsor".
     "goat"       = Local GOATs: the free tier. Every current outside partner.

   EACH PARTNER (under "partners"):
     tier ....... "posse", "cosponsor" or "goat".
     name, url .. shown on the tile and linked. url null = no link.
     src ........ logo file (assets/sponsors/, or assets/brand/ when dir: "brand"). src null = text wordmark (set wordmark: ["LINE 1","LINE 2"]).
     critters ... which critters represent them: their jersey patch and the "<critter>'s friend" line on the picker card.
                  One partner per critter. Critters: gus, betty, sophie, goat, mrna, bunny, spicy, elon, peanut, wilbur.
                  Critters with no partner wear the Sheehan Homestead emblem.
     games ...... where the partner shows (tile in the row, jersey patch, court board). Use game ids such as "penalty-kicks",
                  group names from gameGroups below (such as "sports"), or "*" for every game that has a partner row.
                  TO STRETCH A PARTNER TO ANOTHER GAME LATER: add that game's id to its games list. That's all.
                  (The game page must load friends-config.js and players.js. v16: Evade Elon / Feed the Farm now shows the partner row too;
                  only Barn Cat has none, because no partner lists it.)

   featuredByGame ... the partner on that game's court board and highlighted in its tier. Games not listed use featuredDefault.
                      v16: only the sports games have featured partners; Feed the Farm shows all three feed stores, none highlighted.
   rotateOthers ..... false = tiles keep the order below. true = Local GOATs shuffle on each visit (featured stays first).
   targetSponsors ... INTERNAL sales planning only (little-league style sponsor categories per game, based on what is in each game).
                      Never shown to players. The readable version is the sales sheet exports/gold-animals-2026-12/target-sponsors-by-game.txt.
   leftovers ........ v19, Feed Wilbur only: the foods this partner "sends" for Wilbur, e.g. [{ e: "\uD83E\uDD55", name: "Carrot ends" }].
                      Any partner whose games list has "feed-wilbur" and that has leftovers shows up in Feed Wilbur and its partner row.
                      Keep it pig-safe: fruit, veggies, a little plain bread. Never chocolate, onions, garlic, salty food or meat bones.
                      TO ADD A RESTAURANT: copy the template at the bottom of the Local GOATs list, fill in name/src/url, set leftovers.
   localGoat ........ "Today's Local GOAT" courtesy shoutouts: { name: "Business name", url: "https://..." }. Empty list = hidden.
   ============================================================================ */
window.FRIENDS_OF_THE_FARM = {
  tiers: [
    { id: "posse", heading: "Our Brands & On-Call Posse", cols: 3 },
    { id: "cosponsor", heading: "Co-Sponsors" },
    { id: "goat", heading: "Local GOATs" }
  ],
  gameGroups: {
    sports: ["charity-stripe", "penalty-kicks", "swamp-golf", "pigskin-toss", "wiffle-derby"],
    food: ["feed-wilbur"] /* v19: restaurants and food businesses */
  },
  partners: {
    /* ---- Our Brands & On-Call Posse ---- */
    "critters-on-call": { tier: "posse", name: "Critters on Call", src: "critters-on-call-plate.png", dir: "brand", url: "https://sheehanhomestead.com", ours: true, critters: [], games: ["sports"] },
    "stem-on-call": { tier: "posse", name: "STEM on Call", src: "stem-on-call-badge.png", dir: "brand", url: "https://sheehanhomestead.com", ours: true, critters: [], games: ["sports"] },
    "sheehan-homestead": { tier: "posse", name: "Sheehan Homestead", src: "sheehan-homestead-emblem.png?v=2", dir: "brand", url: "https://sheehanhomestead.com", ours: true, critters: [], games: ["sports"] },

    /* ---- Co-Sponsors (paid tier, none yet) ---- */

    /* ---- Local GOATs (free tier) ---- */
    "callahan-pro": { tier: "goat", name: "Callahan Pro Heating & Air", src: "callahan-pro-heating-air.png", url: "https://callahanprohvac.com/", critters: ["goat"], games: ["sports"] },
    "wild-oak": { tier: "goat", name: "Wild Oak Explorers", src: "wild-oak-explorers.jpg", url: "https://www.wildoakexplorers.com/", critters: ["bunny"], games: ["sports"] },
    "krackers": { tier: "goat", name: "Krackers Boiled Peanuts", src: "krackers-boiled-peanuts.jpg", url: "https://krackers-boiled-peanuts.square.site/", critters: ["peanut"], games: ["sports", "food"],
      /* pig-safe version of their food: shelled and unsalted (vets say no shells and no salty food for pigs) */
      leftovers: [{ e: "\uD83E\uDD5C", name: "Plain peanuts (shelled, no salt)" }] },
    /* v23 (Michael, Dec 12, 2026): Native Irish is also called Sheehan Townstead; Hunter Shogun the Shiba Inu is its mascot. */
    "native-irish": { tier: "goat", name: "Native Irish", aka: "Sheehan Townstead", src: null, url: null, wordmark: ["NATIVE", "IRISH"], critters: ["mrna", "hunter"], games: ["sports", "hunter-shogun"] },
    /* 5&Why (Northeast Florida community hub). Logo from their own site 5andwhy.com (Dec 9, 2026). */
    "five-and-why": { tier: "goat", name: "5&Why", src: "five-and-why.png", url: "https://5andwhy.com/", critters: ["betty"], games: ["sports"] },
    /* Local Postal (shipping hub, 542103 US Hwy 1, Callahan FL 32011). Logo from their own site localpostal.com (Dec 9, 2026). */
    "local-postal": { tier: "goat", name: "Local Postal", src: "local-postal.png", url: "https://localpostal.com/", critters: ["gus"], games: ["sports"] },
    /* Callahan Feed (feed & farm supply, 618367 Dr M.L.K. Jr. Ave, Callahan FL 32011). Their site logo is cut off at both edges,
       so a clean text wordmark is used instead. */
    /* v18: real logo file (the original upload on their own site, 1588x1644, transparent). The earlier "clipped" look was just the
       brush-stroke lettering; every letter of CALLAHAN, the tagline and the phone number are complete. Replaces the text wordmark. */
    "callahan-feed": { tier: "goat", name: "Callahan Feed", src: "callahan-feed.png", url: "https://www.callahanfeed.com/", critters: ["spicy"], games: ["sports", "evade-elon"] },
    /* v16: Feed the Farm (evade-elon) feed stores, added Dec 10, 2026. Sources in assets/sponsors/SOURCES.txt.
       Standard Feed & Seed (feed, seed & garden store since 1946, 1236 Kings Rd, Jacksonville FL 32204). Logo: their site og:image.
       North Florida Feed & Farm Supply (9123 W Beaver St, Jacksonville FL 32220, formerly Circle K Feed & Fertilizer). Logo: their Facebook page picture. */
    "standard-feed": { tier: "goat", name: "Standard Feed & Seed", src: "standard-feed-seed.jpg", url: "https://www.standardfeedandseed.com/", critters: [], games: ["evade-elon"] },
    "north-florida-feed": { tier: "goat", name: "North Florida Feed & Farm Supply", src: "north-florida-feed.jpg", url: "https://northfloridafeed.com/", critters: [], games: ["evade-elon"] },
    /* v16: Sweet As Cyn Coffee House & Donuts (542432 US Hwy 1, Callahan FL 32011, opened 2019). Michael called it
       "Sweet as Cyn Can Be". Paired with Sophie (Guardian Angel). Logo: their own site's header logo (sweetascyn.net). */
    "sweet-as-cyn": { tier: "goat", name: "Sweet As Cyn Coffee House & Donuts", src: "sweet-as-cyn.jpg", url: "https://sweetascyn.net/", critters: ["sophie"], games: ["sports", "food"],
      /* bakery treat, only a small bite (pigs should get very little sugar); no coffee (caffeine is bad for pigs) */
      leftovers: [{ e: "\uD83C\uDF69", name: "A small bite of day-old donut" }] },
    /* v18 (Michael, Dec 10, 2026): Micah's Place (Fernandina Beach / Nassau County nonprofit; Sheehan Homestead served at their
       Community Care Day). Local GOAT on Charity Stripe only, beside the featured Wild Oak. Paired with Elon (no partner before).
       Logo: their Facebook profile picture (facebook.com/micahs.place), dove + "MICAH'S PLACE"; the small subtitle line under the
       name was cropped off so the game only shows the organization's name. */
    "micahs-place": { tier: "goat", name: "Micah's Place", src: "micahs-place.png", url: "https://www.micahsplace.org/", critters: ["elon"], games: ["charity-stripe"] }
    /* v20 (Michael, Dec 10, 2026): two local pizza places added as Local GOAT restaurant partners for Feed Wilbur only.
       Not attached to any critter. Tile icons are our own drawings (a long New York-style slice, a square Sicilian slice), not their logos.
       DeCicco's Pizzeria (New York-style pizza, Crossings at Wildlight, 76000 William Burgess Blvd Unit 8, Yulee FL 32097, 904-468-5115).
         Michael called it "Cicco's"; the real name is DeCicco's Pizzeria. Site https://deciccospizzeria.com/ (Facebook facebook.com/430060320181093).
       Vito's Pizza & Restaurant (1531 Monument Rd Ste 7, Jacksonville FL 32225, 904-527-3177). Site https://vitospizzajax.wordpress.com/
         (Facebook facebook.com/Vitospizzajacksonville, which calls its food "really Italian / Sicilian"). */
    , "deciccos": { tier: "goat", name: "DeCicco's Pizzeria", src: "deciccos-ny-slice.png", url: "https://deciccospizzeria.com/", critters: [], games: ["food"],
      leftovers: [{ e: "\uD83C\uDF55", name: "A plain pizza crust bite", why: "Plain bread crust is fine for pigs as a small treat. No cheese, sauce or toppings needed." }] }
    , "vitos": { tier: "goat", name: "Vito's Pizza & Restaurant", src: "vitos-sicilian-slice.png", url: "https://vitospizzajax.wordpress.com/", critters: [], games: ["food"],
      leftovers: [{ e: "\uD83C\uDF55", name: "A plain Sicilian crust bite", why: "Plain bread crust is fine for pigs as a small treat. No cheese, sauce or toppings needed." }] }
    /* RESTAURANT SLOT (ready for another Local GOAT restaurant; nothing is shown until it is filled in and uncommented):
    , "restaurant-3": { tier: "goat", name: "Restaurant name", src: "restaurant-logo.png", url: "https://restaurant-site.com/", critters: [], games: ["food"],
      leftovers: [{ e: "\uD83E\uDD6C", name: "Lettuce and veggie trimmings" }, { e: "\uD83C\uDF5E", name: "Day-old bread crusts" }] } */
  },
  targetSponsors: {
    "hunter-shogun": { game: "Hunter Shogun: Townhouse Patrol", hooks: ["a Shiba Inu running a townhouse", "treats, squeaky toys and a food bowl", "sunbeam naps", "vacuum, bath time and rain puddles"],
      categories: ["Pet stores and pet food", "Vets and groomers", "Home services, cleaning and townhouse communities", "Realtors and home builders"] },
    "evade-elon": { game: "Evade Elon: Feed the Farm", hooks: ["feed bucket and treats", "goats, bunny, rooster", "pasture and split-rail fence", "Muscovy duck"],
      categories: ["Feed, seed and farm supply stores", "Tractor, equipment and livestock-supply dealers", "Local farms and nurseries", "Vets and animal health"] },
    "feed-wilbur": { game: "Feed Wilbur", hooks: ["Wilbur the marketing pig", "leftovers tossed into his trough", "each food shows the partner it came from", "pig-safe food lesson (what pigs should not eat)"],
      categories: ["Restaurants, diners and cafes", "Bakeries, donut and coffee shops", "Grocery stores and produce stands", "Food trucks and caterers"] },
    "pigskin-toss": { game: "Pigskin Toss", hooks: ["hanging tire target", "poultry netting gap", "bantam and Serama chicken defenders", "pasture fence and barn", "football"],
      categories: ["Tire and lube shops", "Local tire sellers", "Auto dealers and repair shops", "Sporting goods and youth football leagues", "Farm fencing and netting"] },
    "wiffle-derby": { game: "Wiffle Derby", hooks: ["homemade pallet outfield fence", "wiffle ball and bat", "four homemade fields", "garden beyond the fence"],
      categories: ["Pallet and lumber dealers", "Hardware, home improvement and building supply", "Fencing companies", "Baseball and softball leagues and sporting goods"] },
    "charity-stripe": { game: "Charity Stripe", hooks: ["basketball hoop", "free-throw line (charity stripe)", "swamp and gator scene"],
      categories: ["Youth basketball leagues and rec centers", "Sporting goods stores", "Gyms and fitness studios", "Car dealers and local youth-sports sponsors"] },
    "penalty-kicks": { game: "Penalty Kicks", hooks: ["soccer goal", "soccer ball", "goose goalie", "pasture"],
      categories: ["Youth soccer clubs and leagues", "Sporting goods stores", "Sports medicine and physical therapy", "Local banks and credit unions that sponsor youth teams"] },
    "swamp-golf": { game: "Swamp Golf", hooks: ["mini golf holes", "cup and flag", "water hazard", "swamp and gators"],
      categories: ["Golf courses, driving ranges and mini golf", "Golf shops and club fitters", "Golf cart dealers", "Landscaping and turf companies"] },
    "homestead-defender": { game: "Homestead Defender (Pyrenees Guard)", hooks: ["Great Pyrenees guardian dogs", "red barn", "goats, chickens and ducks", "night sky"],
      categories: ["Vets and animal hospitals", "Feed and farm supply stores", "Livestock guardian breeders and dog trainers", "Farm fencing and barn builders"] },
    "barn-cat": { game: "Barncat Calm", hooks: ["barn cat Socks", "hay bales and holes", "sleepy snakes", "calm music"],
      categories: ["Vets and cat clinics", "Pet supply and pet food stores", "Hay and feed dealers", "Yoga, wellness and music studios"] },
    "critter-match": { game: "Critter Match", hooks: ["matching critters to names and facts", "farm animals"],
      categories: ["Libraries and bookstores", "Tutoring, STEM and learning centers", "Schools and homeschool groups", "Petting zoos and animal encounters"] }
  },
  /* v17 (Michael, Dec 10, 2026): each sports game features a different Local GOAT, matching its starting critter
     (DEFAULTS in players.js). Evade Elon / Feed the Farm keeps its three feed stores, none highlighted. */
  featuredByGame: {
    "hunter-shogun": "native-irish", /* v24: Hunter Shogun is the Native Irish mascot */
    "charity-stripe": "wild-oak",       /* Bunny */
    "penalty-kicks": "five-and-why",    /* Betty */
    "swamp-golf": "sweet-as-cyn",       /* Sophie */
    "pigskin-toss": "callahan-pro",     /* Goat */
    "wiffle-derby": "local-postal"      /* Gus */
  },
  featuredDefault: "critters-on-call",
  rotateOthers: false,
  localGoat: []
};
