import type { SkillRecord } from "../data.ts";
import { method, stage } from "./artisanKit.ts";

// Sources: https://runescape.wiki/w/Pay-to-play_Fletching_training, /w/Free-to-play_Fletching_training,
// /w/Ironman_Mode/Guide/Fletching and each product's own page, read 2026-12-23.
const P2P = "Pay-to-play Fletching training";
const F2P = "Free-to-play Fletching training";
const IRON = "Ironman Mode/Guide/Fletching";
const ANYWHERE =
  "Fletch at any bank or open space; no fixed resource node is needed.";

// Cut the unstrung bow, or string it: both give the same XP. Longbows beat shortbows once unlocked.
const bow = (
  id: string,
  title: string,
  image: string,
  logs: string,
  level: number,
  xp: string,
  extra: Partial<Parameters<typeof method>[0]> = {},
) =>
  method({
    id,
    title,
    wiki: title.replace(/s$/, ""),
    image,
    location: "Lumbridge Castle",
    method: `Use a Knife on ${logs} to make unstrung bows, then string them with Bowstring. Either step gives the same XP.`,
    benefit: `${xp} XP per cut or strung bow.`,
    requirements: [`${level} Fletching`],
    supplies: [logs, "Knife", "Bowstring"],
    locationNote: ANYWHERE,
    pages: [P2P, F2P, IRON],
    ...extra,
  });

const shafts = method({
  id: "shafts",
  title: "Arrow shafts",
  wiki: "Shaft",
  image: "Shaft_5.png",
  location: "Lumbridge Castle",
  method: "Use a Knife on Logs to cut arrow shafts.",
  benefit:
    "5 XP per log, which makes 15 shafts. Keep them for headless shafts.",
  requirements: ["1 Fletching"],
  supplies: ["Logs", "Knife"],
  locationNote: ANYWHERE,
  pages: [F2P, IRON, "Shaft"],
});
const headlessShafts = method({
  id: "headless-shafts",
  title: "Headless shafts",
  wiki: "Headless shaft",
  image: "Headless_shaft_5.png",
  location: "Lumbridge Castle",
  method: "Add Feathers to arrow shafts, in sets of 15.",
  benefit:
    "15 XP a set, about 40,500 XP an hour. The free-to-play guide's fastest way to 25, and arrows need the headless shafts later.",
  requirements: ["1 Fletching"],
  supplies: ["Shaft", "Feather"],
  locationNote: ANYWHERE,
  pages: [F2P, IRON, "Headless shaft"],
});
const templeOfIkov = {
  ...method({
    id: "temple-of-ikov",
    title: "Temple of Ikov",
    wiki: "Temple of Ikov",
    image: "Temple_of_Ikov.png",
    location: "",
    method:
      "Complete the Temple of Ikov quest. Speak to Lucien in the Flying Horse Inn, north-west East Ardougne, to start.",
    benefit:
      "8,000 Fletching XP; done at level 1, it takes you straight to level 25.",
    requirements: ["40 Ranged", "42 Thieving"],
    members: true,
    locationNote: "Starts in East Ardougne, at the Flying Horse Inn.",
    pages: [IRON, "Temple of Ikov"],
  }),
  // East Ardougne has no location card.
  locations: [],
};
const longbow = bow("longbow", "Longbows", "Longbow.png", "Logs", 5, "7.5");
const oakShort = bow(
  "oak-shortbow",
  "Oak shortbows",
  "Oak_shortbow.png",
  "Oak logs",
  10,
  "10",
);
const oakLong = bow(
  "oak-longbow",
  "Oak longbows",
  "Oak_longbow.png",
  "Oak logs",
  15,
  "14.7",
);
const willowShort = bow(
  "willow-shortbow",
  "Willow shortbows",
  "Willow_shortbow.png",
  "Willow logs",
  20,
  "16.5",
);
const willowLong = bow(
  "willow-longbow",
  "Willow longbows",
  "Willow_longbow.png",
  "Willow logs",
  25,
  "25",
);
const mapleShort = bow(
  "maple-shortbow",
  "Maple shortbows",
  "Maple_shortbow.png",
  "Maple logs",
  40,
  "41.5",
);
const mapleLong = bow(
  "maple-longbow",
  "Maple longbows",
  "Maple_longbow.png",
  "Maple logs",
  45,
  "46",
);
const acadiaShort = bow(
  "acadia-shortbow",
  "Acadia shortbows",
  "Acadia_shortbow.png",
  "Acadia logs",
  50,
  "50",
);
const acadiaLong = bow(
  "acadia-longbow",
  "Acadia longbows",
  "Acadia_longbow.png",
  "Acadia logs",
  55,
  "58.3",
  {
    benefit:
      "58.3 XP per cut or strung bow; the free-to-play route from 55 to 99.",
  },
);
const yewShort = bow(
  "yew-shortbow",
  "Yew shortbows",
  "Yew_shortbow.png",
  "Yew logs",
  70,
  "75",
  { members: true },
);
const yewLong = bow(
  "yew-longbow",
  "Yew longbows",
  "Yew_longbow.png",
  "Yew logs",
  75,
  "80",
  { members: true },
);
const magicShort = bow(
  "magic-shortbow",
  "Magic shortbows",
  "Magic_shortbow.png",
  "Magic logs",
  80,
  "83.3",
  { members: true },
);
const magicLong = bow(
  "magic-longbow",
  "Magic longbows",
  "Magic_longbow.png",
  "Magic logs",
  85,
  "91.5",
  { members: true },
);
const elderShort = bow(
  "elder-shortbow",
  "Elder shortbows",
  "Elder_shortbow.png",
  "Elder logs",
  90,
  "101.2",
  { members: true },
);
const elderLong = bow(
  "elder-longbow",
  "Elder longbows",
  "Elder_longbow.png",
  "Elder logs",
  95,
  "116.4",
  { members: true },
);

const runeArrows = method({
  id: "rune-arrows",
  title: "Rune arrows",
  wiki: "Rune arrow",
  image: "Rune_arrow_5.png",
  location: "Lumbridge Castle",
  method:
    "Tip headless arrows with rune arrowheads, up to 20 sets of 15 at once.",
  benefit:
    "12.5 XP per arrow (187.5 a set), faster than bows but it costs coins. Free to play.",
  requirements: ["50 Fletching"],
  supplies: ["Rune arrowheads", "Headless arrows"],
  account: "regular",
  locationNote: ANYWHERE,
  pages: [P2P, F2P, "Rune arrow"],
});
const runeBolts = method({
  id: "rune-bolts",
  title: "Rune bolts",
  wiki: "Rune bolts",
  image: "Rune_bolts_5.png",
  location: "Lumbridge Castle",
  method: "Add Feathers to unfinished rune bolts, in sets of 10.",
  benefit: "10 XP per bolt; a fast free-to-play method that costs coins.",
  requirements: ["53 Fletching"],
  supplies: ["Rune bolts (unf)", "Feather"],
  account: "regular",
  locationNote: ANYWHERE,
  pages: [F2P, "Rune bolts"],
});
const adamantDarts = method({
  id: "adamant-darts",
  title: "Adamant darts",
  wiki: "Adamant dart",
  image: "Adamant_dart.png",
  location: "Lumbridge Castle",
  method:
    "Add Feathers to adamant dart tips, in sets of 10, up to 20 sets at once.",
  benefit:
    "15 XP per dart, about 810,000 to 900,000 XP an hour with full attention; the fastest free-to-play method until rune darts at 81.",
  requirements: ["67 Fletching"],
  supplies: ["Adamant dart tips", "Feather"],
  account: "regular",
  locationNote: ANYWHERE,
  risks: "Extremely expensive.",
  pages: [F2P, P2P, "Adamant dart"],
});
const dragonDarts = method({
  id: "dragon-darts",
  title: "Dragon darts",
  wiki: "Dragon dart",
  image: "Dragon_dart.png",
  location: "Lumbridge Castle",
  method:
    "Add Feathers to dragon dart tips, in sets of 10, up to 20 sets at once.",
  benefit:
    "25 XP per dart, about 1.35 million XP an hour with full attention; darts are the Wiki guide's fastest and most expensive ammunition.",
  requirements: ["95 Fletching"],
  supplies: ["Dragon dart tips", "Feather"],
  members: true,
  account: "regular",
  locationNote: ANYWHERE,
  risks: "Extremely expensive, with constant clicking.",
  pages: [P2P, "Dragon dart"],
});
const runeDarts = method({
  id: "rune-darts",
  title: "Rune darts",
  wiki: "Rune dart",
  image: "Rune_dart.png",
  location: "Lumbridge Castle",
  method:
    "Add Feathers to rune dart tips, in sets of 10, up to 20 sets at once.",
  benefit:
    "18.8 XP per dart, about 1 million XP an hour with full attention; the fastest free-to-play method and the most expensive.",
  requirements: ["81 Fletching"],
  supplies: ["Rune dart tips", "Feather"],
  account: "regular",
  locationNote: ANYWHERE,
  pages: [F2P, "Rune dart"],
});
const broadArrows = method({
  id: "broad-arrows",
  title: "Broad arrows",
  wiki: "Broad arrow",
  image: "Broad_arrow_5.png",
  location: "Lumbridge Castle",
  method: "Tip headless arrows with broad arrowheads bought from Slayer shops.",
  benefit:
    "15 XP per arrow (225 a set), about 250,000 XP an hour once you count making the headless shafts. The Ironman guide's pick from 52; the arrowhead stock restocks weekly.",
  requirements: [
    "52 Fletching",
    "Smoking Kills",
    "300 Slayer points to learn the recipe",
  ],
  supplies: ["Broad arrowheads", "Headless arrows"],
  members: true,
  account: "ironman",
  locationNote: ANYWHERE,
  risks:
    "Three shop stocks of 21,000 arrowheads a week cap it at 63,000 (945,000 XP). One of them, Bandit Duty Free, is in the Wilderness and serves only skulled players.",
  pages: [IRON, P2P, "Broad arrow"],
});
const fenmoor = method({
  id: "fenmoor-totems",
  title: "Fenmoor Totems",
  wiki: "Fenmoor Totems",
  image: "Fenmoor_Totems.png",
  location: "Fenmoor Totems",
  method:
    "Carve totems from petrified roots, bark and wood cut in the activity, after speaking to Mossteeth.",
  benefit:
    "Trains Woodcutting and Fletching together; up to about 400,000 Fletching XP an hour at 105.",
  requirements: [
    "65 Fletching",
    "65 Woodcutting",
    "Heralds of Crimson (partial)",
  ],
  supplies: ["Hatchet"],
  risks: "High intensity. Cutting the wood takes much of the time.",
  members: true,
  pages: [P2P, IRON, "Fenmoor Totems"],
});
const iaia = method({
  id: "dream-of-iaia",
  title: "Dream of Iaia fletcher's hut",
  wiki: "Dream of Iaia",
  image: "Dream_of_Iaia.png",
  location: "Anachronia",
  method:
    "Build the fletcher's hut in the Dream of Iaia and work at it, restocking it with Anachronia base camp wood.",
  benefit:
    "350,000 base Fletching XP an hour, up to the 350,000 XP the station stores.",
  requirements: [
    "75 Fletching",
    "Extinction",
    "50,000 of each Anachronia base camp resource to build",
  ],
  supplies: ["Wood from the Anachronia base camp"],
  members: true,
  pages: [P2P, "Dream of Iaia"],
});
const zygomite = method({
  id: "zygomite-carestyling",
  title: "Zygomite Carestyling",
  wiki: "'Accidental' Fletching and Firemaking",
  image: "'Accidental'_Fletching_and_Firemaking.png",
  location: "Anachronia",
  method:
    "Style scruffy zygomites' cuticles at the Anachronia Dinosaur Farm. A crystal knife gives a 5% chance of double shafts and XP.",
  benefit:
    "About 200,000 Fletching XP an hour, semi-AFK and free; the tempered fungal shafts can be sold.",
  requirements: ["82 Fletching", "Extinction"],
  supplies: ["Crystal knife (optional)"],
  members: true,
  pages: [P2P, IRON, "'Accidental' Fletching and Firemaking"],
});
const ascension = method({
  id: "ascension-bolts",
  title: "Ascension bolts",
  wiki: "Ascension bolts",
  image: "Ascension_bolts_4.png",
  location: "Lumbridge Castle",
  method:
    "Fletch ascension shards into bolts, up to 60 sets of 10 at once. Shards come from the Grand Exchange or Monastery of Ascension drops.",
  benefit:
    "20 XP per bolt (200 a set). The Grand Exchange buy limit caps how many shards you can buy.",
  requirements: ["90 Fletching"],
  supplies: ["Ascension shard"],
  members: true,
  locationNote: ANYWHERE,
  pages: [P2P, IRON, "Ascension bolts"],
});
const bamboo = method({
  id: "bundle-bamboo",
  title: "Bundling bamboo",
  wiki: "Bundle of bamboo",
  image: "Golden_bamboo_detail.png",
  location: "Uncharted Isles",
  method: "Bundle 2 golden bamboo or 5 bamboo from The Arc.",
  benefit: "100 XP per bundle.",
  requirements: ["96 Fletching"],
  supplies: ["Golden bamboo or bamboo"],
  members: true,
  pages: [P2P, "Bundle of bamboo"],
});
const eternalShort = method({
  id: "eternal-shortbow",
  title: "Eternal magic shortbows",
  wiki: "Eternal magic shortbow",
  image: "Eternal_magic_shortbow.png",
  location: "Eternal magic grove",
  method:
    "Make eternal magic shortbows, then upgrade them five times to Mk. 5 at a fletching workbench. Each bow takes 63 eternal magic logs in all; the last upgrade needs 32 at once, so carry an eternal magic wood box. Sell the Mk. 5 bow for coins, or sacrifice it as a martial bow for more XP.",
  benefit:
    "The Wiki guide's pick for 100 to 103: about 209,000 XP an hour to Mk. 5, or 279,000 if you also make the martial bow.",
  requirements: ["100 Fletching"],
  supplies: ["Eternal magic logs", "Bowstring", "Eternal magic wood box"],
  members: true,
  pages: [P2P, IRON, "Eternal magic shortbow", "Eternal magic shortbow Mk. 5"],
});
const primal = method({
  id: "primal-crossbow",
  title: "Primal crossbows",
  wiki: "Primal crossbow",
  image: "Primal_crossbow.png",
  location: "Eternal magic grove",
  method:
    "Make primal crossbows and upgrade them five times to Mk. 5 at a fletching workbench. Each takes 63 eternal magic logs in all; the last upgrade needs 32 at once, so carry an eternal magic wood box.",
  benefit:
    "The Wiki guide's pick for 103 to 110: 65,100 XP and about 18 minutes each, or about 216,000 XP an hour.",
  requirements: ["103 Fletching"],
  supplies: [
    "Eternal magic logs",
    "Primal limbs",
    "Crossbow string",
    "Eternal magic wood box",
  ],
  members: true,
  pages: [P2P, IRON, "Primal crossbow", "Primal crossbow Mk. 5"],
});
const eternalLong = bow(
  "eternal-longbow",
  "Eternal magic longbows",
  "Eternal_magic_longbow.png",
  "Eternal magic logs",
  105,
  "106 cut",
  {
    members: true,
    location: "Eternal magic grove",
    benefit: "106 XP to cut and 58.5 to string, per bow.",
    pages: ["Eternal magic longbow", "Eternal magic longbow (unstrung)"],
  },
);

const f2pAmmo = [runeArrows, runeBolts];

export const FLETCHING: SkillRecord = {
  name: "Fletching",
  category: "Artisan",
  icon: "Fletching-icon.png",
  goal: 110,
  maxLevel: 110,
  description:
    "Shape logs into bows and ammunition. Longbows give more XP than shortbows once you can make them.",
  payoff: "Make ranged weapons and ammunition from gathered materials.",
  wiki: "Fletching",
  trainingWiki: "Free-to-play Fletching training",
  membersNote:
    "Free players reach 110 with acadia longbows or rune arrows, bolts and darts. Yew and higher bows, broad arrows and the activity methods are members-only.",
  stages: [
    stage(1, 5, "Shafts", [shafts, headlessShafts, templeOfIkov]),
    stage(5, 10, "Longbows", [longbow, headlessShafts, templeOfIkov]),
    stage(10, 15, "Oak shortbows", [oakShort, headlessShafts, templeOfIkov]),
    stage(15, 20, "Oak longbows", [oakLong, headlessShafts, templeOfIkov]),
    stage(20, 25, "Willow shortbows", [
      willowShort,
      headlessShafts,
      templeOfIkov,
    ]),
    stage(25, 40, "Willow longbows", [willowLong]),
    stage(40, 45, "Maple shortbows", [mapleShort]),
    stage(45, 50, "Maple longbows", [mapleLong]),
    stage(50, 55, "Acadia shortbows", [acadiaShort, broadArrows, runeArrows]),
    stage(55, 65, "Acadia longbows", [acadiaLong, broadArrows, ...f2pAmmo]),
    stage(65, 80, "Yew bows and activities", [
      fenmoor,
      iaia,
      yewLong,
      yewShort,
      acadiaLong,
      broadArrows,
      adamantDarts,
      ...f2pAmmo,
    ]),
    stage(80, 90, "Magic bows and zygomites", [
      fenmoor,
      zygomite,
      iaia,
      magicLong,
      magicShort,
      acadiaLong,
      broadArrows,
      runeDarts,
      ...f2pAmmo,
    ]),
    stage(90, 100, "Elder bows and ascension bolts", [
      fenmoor,
      zygomite,
      iaia,
      ascension,
      elderLong,
      elderShort,
      bamboo,
      acadiaLong,
      broadArrows,
      dragonDarts,
      runeDarts,
    ]),
    stage(100, 110, "Eternal magic and primal bows", [
      fenmoor,
      zygomite,
      iaia,
      primal,
      eternalLong,
      eternalShort,
      bamboo,
      dragonDarts,
      runeDarts,
      acadiaLong,
    ]),
  ],
};
