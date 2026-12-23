import type { SkillRecord } from "../data.ts";
import { method, pin, stage } from "./artisanKit.ts";
import { option } from "./optionKit.ts";

// Sources: https://runescape.wiki/w/Pay-to-play_Cooking_training, /w/Free-to-play_Cooking_training,
// /w/Ironman_Mode/Guide/Cooking and each fish's own page, read 2026-12-23.
const P2P = "Pay-to-play Cooking training";
const F2P = "Free-to-play Cooking training";
const IRON = "Ironman Mode/Guide/Cooking";

// Lumbridge Castle Cook-o-matic 25: Cook's Assistant needed; lower burn rate only for the foods on its Wiki page
// (crayfish, trout and salmon among ours), not tuna, lobster or swordfish.
const cookOMatic = pin(
  "Cook-o-matic 25, Lumbridge Castle",
  "Cooking range (Lumbridge Castle)",
  3212,
  3215,
  "Cook's Assistant",
);
// Kitchen map pin from the Pay-to-play guide's range table.
const kitchen = pin(
  "Kitchen, Fort Forinthry",
  "Kitchen",
  3316,
  3570,
  "Partial Murder on the Border",
);

const GAUNTLETS =
  "Cooking gauntlets (Family Crest) stop burns at a lower level";

const crayfish = method({
  id: "cook-crayfish",
  title: "Cook crayfish",
  wiki: "Raw crayfish",
  image: "Raw_crayfish.png",
  location: "Lumbridge Castle",
  method:
    "Fish crayfish at 1 Fishing and cook them on a bonfire or the Lumbridge Cook-o-matic 25.",
  benefit: "30 XP each; the Ironman guide takes crayfish from 1 to 30 Cooking.",
  requirements: ["1 Cooking", "1 Fishing"],
  supplies: ["Raw crayfish", "Logs and Tinderbox for a bonfire"],
  risks: "Raw fish can burn.",
  sites: [cookOMatic],
  pages: [F2P, IRON, "Raw crayfish"],
});
const trout = method({
  id: "trout",
  title: "Cook trout",
  wiki: "Raw trout",
  image: "Raw_trout.png",
  location: "Lumbridge Castle",
  method:
    "Fly-fish trout with feathers and cook them on a bonfire or the Cook-o-matic 25.",
  benefit: "70 XP each; stops burning at 49 Cooking (46 on the Cook-o-matic).",
  requirements: ["15 Cooking", "20 Fishing"],
  supplies: ["Raw trout"],
  risks: "Raw fish can burn.",
  sites: [cookOMatic],
  pages: [P2P, F2P, IRON, "Raw trout"],
});
const salmon = method({
  id: "salmon",
  title: "Cook salmon",
  wiki: "Raw salmon",
  image: "Raw_salmon.png",
  location: "Lumbridge Castle",
  method:
    "Fly-fish salmon at the same spots as trout and cook them on a bonfire or the Cook-o-matic 25.",
  benefit: "90 XP each; stops burning at 58 Cooking (55 on the Cook-o-matic).",
  requirements: ["25 Cooking", "30 Fishing"],
  supplies: ["Raw salmon"],
  risks: "Raw fish can burn.",
  sites: [cookOMatic],
  pages: [F2P, IRON, "Raw salmon"],
});
const sweetcorn = method({
  id: "sweetcorn",
  title: "Cook sweetcorn",
  wiki: "Cooked sweetcorn",
  image: "Sweetcorn.png",
  location: "Fort Forinthry",
  method:
    "Cook about 1,000 sweetcorn on a range or bonfire from 28 to 52 Cooking.",
  benefit: "104 XP each and stops burning at 53 Cooking.",
  requirements: ["28 Cooking"],
  supplies: ["Sweetcorn (Grand Exchange or 20 Farming allotment)"],
  members: true,
  account: "regular",
  sites: [kitchen],
  pages: [P2P, "Sweetcorn", "Cooked sweetcorn"],
});
const tuna = method({
  id: "tuna",
  title: "Cook tuna",
  wiki: "Raw tuna",
  image: "Raw_tuna.png",
  location: "Musa Point",
  method: "Harpoon tuna at Musa Point and cook them on a bonfire.",
  benefit: "100 XP each; a free-to-play step between salmon and lobster.",
  requirements: ["30 Cooking", "35 Fishing"],
  supplies: ["Raw tuna", "Logs and Tinderbox for a bonfire"],
  risks: "Raw fish can burn.",
  pages: [F2P, IRON, "Raw tuna"],
});
const lobster = method({
  id: "lobster",
  title: "Cook lobsters",
  wiki: "Raw lobster",
  image: "Raw_lobster.png",
  location: "Musa Point",
  method:
    "Catch lobsters with a cage at Musa Point and cook them on a bonfire or range.",
  benefit: `120 XP each; stops burning at 74 Cooking. ${GAUNTLETS} (64).`,
  requirements: ["40 Cooking", "40 Fishing"],
  supplies: ["Raw lobster", "Logs and Tinderbox for a bonfire"],
  risks: "Raw fish can burn.",
  pages: [F2P, IRON, "Raw lobster"],
});
const swordfish = method({
  id: "swordfish",
  title: "Cook swordfish",
  wiki: "Raw swordfish",
  image: "Raw_swordfish.png",
  location: "Musa Point",
  method:
    "Harpoon swordfish at Musa Point and cook them; the free-to-play route to 99 Cooking.",
  benefit: `140 XP each; stops burning at 86 Cooking. ${GAUNTLETS} (80).`,
  requirements: ["45 Cooking", "50 Fishing"],
  supplies: ["Raw swordfish", "Logs and Tinderbox for a bonfire"],
  risks: "The Wiki advises 60 Cooking first; burn rate is about 80% at 45.",
  pages: [P2P, F2P, IRON, "Raw swordfish"],
});
const desertSole = method({
  id: "desert-sole",
  title: "Cook desert sole",
  wiki: "Raw desert sole",
  image: "Raw_desert_sole.png",
  location: "Menaphos Port district",
  method: "Fish desert sole in the Menaphos Port district and cook them.",
  benefit:
    "142.5 XP each; stops burning at 81 Cooking with cooking gauntlets. A possible route to 99.",
  requirements: ["52 Cooking", "52 Fishing", "The Jack of Spades"],
  supplies: ["Raw desert sole", "Fishing rod and fishing bait"],
  members: true,
  sites: [
    pin(
      "Port district fishing spots",
      "Fishing spot (Menaphos)",
      3212,
      2625,
      "The Jack of Spades",
    ),
  ],
  pages: [P2P, "Raw desert sole", "Fishing spot (Menaphos)"],
});
const ghostlySole = method({
  id: "cook-ghostly-sole",
  title: "Cook ghostly sole",
  wiki: "Raw ghostly sole",
  image: "Raw_ghostly_sole.png",
  location: "City of Um",
  method:
    "Fish at the ghostly sole spot in the City of Um graveyard, which never moves, and cook the catch.",
  benefit: "160 XP each from a spot that stays put, so it suits low attention.",
  requirements: ["66 Cooking", "66 Fishing", "Necromancy!"],
  supplies: ["Raw ghostly sole", "Fishing rod and fishing bait"],
  members: true,
  sites: [
    pin(
      "Ghostly sole spot",
      "Ghostly sole spot",
      1134,
      1726,
      "Necromancy!",
      undefined,
      -1,
      1,
    ),
  ],
  pages: [P2P, "Raw ghostly sole", "Ghostly sole spot"],
});
const beltfish = method({
  id: "beltfish",
  title: "Cook beltfish",
  wiki: "Raw beltfish",
  image: "Raw_beltfish.png",
  location: "Menaphos Port district",
  method:
    "Fish beltfish in the Menaphos Port district and cook them, ideally with cooking gauntlets on a range.",
  benefit:
    "165 XP each (180 on a range); the Wiki suggests switching to sharks at 85 if cooking on a range with gauntlets.",
  requirements: ["72 Cooking", "72 Fishing", "The Jack of Spades"],
  supplies: ["Raw beltfish", "Fishing rod and fishing bait"],
  risks:
    "High burn rate without cooking gauntlets (Family Crest); stops burning at 90 with them.",
  members: true,
  sites: [
    pin(
      "Port district fishing spots",
      "Fishing spot (Menaphos)",
      3212,
      2625,
      "The Jack of Spades",
    ),
  ],
  pages: [P2P, "Raw beltfish", "Fishing spot (Menaphos)"],
});
const shark = method({
  id: "shark",
  title: "Cook sharks",
  wiki: "Raw shark",
  image: "Raw_shark.png",
  location: "Fort Forinthry",
  method:
    "Cook sharks in the Fort Forinthry kitchen with cooking gauntlets and bank the successful ones.",
  benefit:
    "210 XP each; about 1% burn at 93 Cooking with gauntlets, and no stop-burning level without them.",
  requirements: [
    "80 Cooking",
    "76 Fishing",
    "Family Crest (cooking gauntlets)",
  ],
  supplies: ["Raw shark"],
  risks: "Never stops burning without cooking gauntlets; 94 Cooking with them.",
  members: true,
  sites: [kitchen],
  pages: [P2P, IRON, "Raw shark"],
});
const giantCrayfish = method({
  id: "giant-crayfish",
  title: "Cook giant crayfish",
  wiki: "Giant crayfish",
  image: "Raw_giant_crayfish.png",
  location: "Fort Forinthry",
  method:
    "Catch giant crayfish in Havenhythe or at the Wendlewick fish farm and cook them with cooking gauntlets.",
  benefit:
    "212 XP each; the Ironman guide pairs it with sharks from 80 Cooking.",
  requirements: [
    "86 Cooking",
    "82 Fishing",
    "Family Crest (cooking gauntlets)",
  ],
  supplies: ["Raw giant crayfish", "Lobster pot"],
  risks: "Burns until 94 Cooking even with cooking gauntlets (Family Crest).",
  members: true,
  account: "ironman",
  sites: [kitchen],
  pages: [IRON, "Raw giant crayfish", "Giant crayfish"],
});
const rocktail = method({
  id: "rocktail",
  title: "Cook rocktails",
  wiki: "Raw rocktail",
  image: "Raw_rocktail.png",
  location: "Fort Forinthry",
  method: "Cook rocktails with cooking gauntlets and bank the successful ones.",
  benefit: "225 XP each; stops burning at 94 Cooking with gauntlets.",
  requirements: [
    "93 Cooking",
    "90 Fishing",
    "Family Crest (cooking gauntlets)",
  ],
  supplies: ["Raw rocktail"],
  risks: "Without cooking gauntlets you never stop burning rocktails.",
  members: true,
  account: "regular",
  sites: [kitchen],
  pages: [P2P, "Raw rocktail"],
});
const blueBlubber = method({
  id: "cook-blue-blubber",
  title: "Cook blue blubber jellyfish",
  wiki: "Raw blue blubber jellyfish",
  image: "Raw_blue_blubber_jellyfish.png",
  location: "Deep Sea Fishing hub",
  method:
    "Cook blue blubber jellyfish from the Deep Sea Fishing Hub with cooking gauntlets on a range.",
  benefit:
    "235 XP each; with gauntlets you burn very few from 95 and none from 98.",
  requirements: [
    "95 Cooking",
    "91 Fishing",
    "Family Crest (cooking gauntlets)",
  ],
  supplies: ["Raw blue blubber jellyfish"],
  members: true,
  account: "regular",
  pages: [P2P, "Raw blue blubber jellyfish", "Blue blubber jellyfish"],
});
const wine = option({
  id: "jugs-of-wine",
  title: "Make jugs of wine",
  wiki: "Jug of wine",
  image: "Jug_of_wine.png",
  free: true,
  account: "regular",
  how: "At a bank, use 14 grapes on 14 jugs of water. Bank the unfermented wine and start the next batch; it ferments in the bank.",
  why: "200 XP each and 700,000 XP an hour or more, the fastest Cooking XP here. You stop making bad wine at 68 Cooking.",
  needs: ["35 Cooking"],
  supplies: ["Grapes", "Jug of water"],
  risks: "Loses coins on every jug. Cooking urns do not fill from wine.",
  note: "Any bank; the Grand Exchange is handy for buying supplies.",
  src: [P2P, "Jug of wine"],
});
const creamCheese = option({
  id: "churn-cream-cheese",
  title: "Churn cream cheese",
  wiki: "Cream cheese",
  image: "Cream_cheese.png",
  free: true,
  where: ["Falador farm"],
  how: "Buy buckets of milk from the milk seller at Falador farm, 12 coins each, and churn them into cream cheese in the farmhouse nearby.",
  why: "80 XP each and about 50,000 XP an hour. Nothing burns and you need no fish. Members with elder cows and farm totems in two farm pens get four times the XP: over 215,000 an hour with a full sous chef's outfit.",
  needs: [
    "32 Cooking",
    "Partial completion of Chef's Assistant",
    "Four times XP: 71 Farming and 60 Construction (members)",
  ],
  supplies: ["Bucket of milk"],
  risks:
    "The milk shop holds 200 buckets on each world, so you may need to hop.",
  src: [F2P, IRON, "Cream cheese", "Milk seller"],
});

export const COOKING: SkillRecord = {
  name: "Cooking",
  category: "Artisan",
  icon: "Cooking-icon.png",
  goal: 99,
  maxLevel: 99,
  description:
    "Cook your catch into food. A fish's Cooking level is often lower than the Fishing level to catch it.",
  payoff: "Prepare food for combat and quests.",
  wiki: "Cooking",
  trainingWiki: "Free-to-play Cooking training",
  membersNote:
    "Free players cook salmon, tuna, lobster and swordfish to 99, make wine from 35 or churn cream cheese from 32. Members add sweetcorn, soles, beltfish, sharks and the fish above them. Sailfish need 99 Cooking, so they are not a training step.",
  stages: [
    stage(1, 15, "Crayfish", [crayfish]),
    stage(15, 28, "Trout and salmon", [trout, salmon]),
    stage(28, 52, "Sweetcorn, tuna and lobster", [
      sweetcorn,
      tuna,
      wine,
      lobster,
      creamCheese,
      swordfish,
    ]),
    stage(52, 66, "Desert sole", [
      desertSole,
      wine,
      swordfish,
      lobster,
      creamCheese,
    ]),
    stage(66, 80, "Ghostly sole", [ghostlySole, wine, swordfish, lobster]),
    stage(80, 90, "Beltfish and sharks", [
      beltfish,
      shark,
      giantCrayfish,
      wine,
      swordfish,
    ]),
    stage(90, 93, "Sharks", [shark, giantCrayfish, wine, swordfish]),
    stage(93, 95, "Rocktails", [
      rocktail,
      shark,
      giantCrayfish,
      wine,
      swordfish,
    ]),
    stage(95, 99, "Blue blubber jellyfish", [
      blueBlubber,
      rocktail,
      shark,
      giantCrayfish,
      wine,
      swordfish,
    ]),
  ],
};
