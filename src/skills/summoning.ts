import type { SkillRecord, TrainingOption, TrainingSite } from "../data.ts";

const W = "https://runescape.wiki/w/";
const SUMMONING = W + "Summoning_training";
const IRON_SUMMONING = W + "Ironman_Mode/Guide/Summoning";
const checked = (...sources: string[]) => ({ checked: "2026-12-15", sources });

const obeliskSite: TrainingSite = {
  label: "Pikkupstix's house obelisk",
  wiki: "Obelisk",
  map: { x: 2932, y: 3447, plane: 0, mapId: 28 },
  access: "Use the full obelisk, not the small recharge-only obelisk.",
};

// Recipes, levels and XP are from each pouch's Wiki page; the pouch counts are the Ironman guide's.
const pouch = (
  id: string,
  title: string,
  page: string,
  members: boolean,
  level: number,
  xp: number,
  charm: string,
  shards: number,
  tertiary: string,
  method: string,
  benefit: string,
): TrainingOption => ({
  id,
  title,
  wiki: page,
  image: `${page}.png`,
  ...(members ? { members: true } : {}),
  locations: ["Pikkupstix's Summoning Shop"],
  sites: [obeliskSite],
  method: `At level ${level} infuse a pouch at an obelisk with ${charm.toLowerCase()}, ${shards} spirit shards and ${tertiary.toLowerCase()}. ${method}`,
  benefit: `${xp} XP a pouch. ${benefit}`,
  requirements: [`${level} Summoning`],
  supplies: ["Pouch", charm, `${shards} Spirit shards`, tertiary],
  ...checked(SUMMONING, IRON_SUMMONING, W + page),
});

const wolfWhistle: TrainingOption = {
  id: "wolf-whistle",
  title: "Wolf Whistle",
  wiki: "Wolf_Whistle",
  image: "Wolf_Whistle.png",
  locations: ["Pikkupstix's Summoning Shop"],
  sites: [
    {
      label: "Pikkupstix, Taverley",
      wiki: "Pikkupstix",
      map: { x: 2930, y: 3448, plane: 0, mapId: 28 },
    },
  ],
  method:
    "Finish the free quest and use the Summoning lamp it gives. It isn't needed to start the skill.",
  benefit:
    "276 XP, which is level 4, plus 275 gold charms, enough for level 16 or level 5 in free play.",
  ...checked(SUMMONING, IRON_SUMMONING, W + "Wolf_Whistle"),
};
const wolf = pouch(
  "spirit-wolf", "Spirit wolf pouch", "Spirit_wolf_pouch", false, 1, 4.8,
  "Gold charm", 7, "Wolf bones",
  "Use it only if you skip Wolf Whistle.",
  "A first pouch for free players.",
);
const dreadfowl = pouch(
  "dreadfowl", "Dreadfowl pouch", "Dreadfowl_pouch", false, 4, 9.3,
  "Gold charm", 8, "Raw chicken",
  "Buy raw chicken from the Canifis food store, or kill chickens.",
  "The Wiki's pick for 4 to 16, about 266 pouches. Free players can make it up to their level 5 cap.",
);
const crab = pouch(
  "granite-crab", "Granite crab pouch", "Granite_crab_pouch", true, 16, 21.6,
  "Gold charm", 7, "Iron ore",
  "Mine the iron ore yourself.",
  "The Wiki's pick for 16 to 28, about 375 pouches. A granite crab gives an invisible +1 Fishing boost.",
);
const compost = pouch(
  "compost-mound", "Compost mound pouch", "Compost_mound_pouch", true, 28, 49.8,
  "Green charm", 47, "Compost",
  "Buy compost from a farming shop and store it with a tool leprechaun.",
  "The Wiki's pick for 28 to 33, about 150 pouches.",
);
const beaver = pouch(
  "beaver", "Beaver pouch", "Beaver_pouch", true, 33, 57.6,
  "Green charm", 72, "Willow logs",
  "Chop willows near the Draynor bank.",
  "About 398 pouches for 33 to 41 and 466 for 41 to 46. Keep some: the beaver is the only familiar that gives an invisible +2 Woodcutting boost.",
);
const badger = pouch(
  "honey-badger", "Honey badger pouch", "Honey_badger_pouch", true, 32, 140.8,
  "Crimson charm", 84, "Honeycomb",
  "Take honeycomb from beehives; you need insect repellent from Catherby.",
  "The crimson-charm choice for 33 to 46: about 163 pouches for 33 to 41 and 191 for 41 to 46.",
);
const macaw = pouch(
  "macaw", "Macaw pouch", "Macaw_pouch", true, 41, 72.4,
  "Green charm", 78, "Clean guam",
  "Worth it if you already hold guam you won't use for Herblore.",
  "About 371 pouches for 41 to 46.",
);
const pyrelord = pouch(
  "pyrelord", "Pyrelord pouch", "Pyrelord_pouch", true, 46, 202.4,
  "Crimson charm", 111, "Tinderbox",
  "Ignatius's Hot Deals south of Seers' Village stocks tinderboxes.",
  "The Ironman guide's pick for 46 to 49, about 118 pouches. A pyrelord gives an invisible +3 Firemaking boost.",
);
const leech = pouch(
  "bloated-leech", "Bloated leech pouch", "Bloated_leech_pouch", true, 49, 215.2,
  "Crimson charm", 117, "Raw beef",
  "Rufus's Meat Emporium in Canifis stocks raw beef.",
  "The Ironman guide's pick for 49 to 52, about 149 pouches.",
);
const terrorbird = pouch(
  "spirit-terrorbird", "Spirit terrorbird pouch", "Spirit_terrorbird_pouch", true, 52, 68.4,
  "Gold charm", 12, "Raw bird meat",
  "Raw bird meat packs are sold in Oo'glog after As a First Resort.",
  "The Ironman guide's pick for 52 to 55, about 629 pouches. It uses gold charms, which are cheap, but it gives less XP a pouch.",
);
const jelly = pouch(
  "spirit-jelly", "Spirit jelly pouch", "Spirit_jelly_pouch", true, 55, 484,
  "Blue charm", 151, "Jug of water",
  "Jugs of water come in packs of 50 from Beefy Bill's Supplies in Lumbridge and similar shops.",
  "The Ironman guide's pick for 55 to 74, about 1,921 pouches. It spends blue charms, which the Wiki says are worth more later, so ibis is the alternative.",
);
const ibis = pouch(
  "ibis", "Ibis pouch", "Ibis_pouch", true, 56, 98.8,
  "Green charm", 109, "Harpoon",
  "Harpoons come in stocks of 1,000 at fishing shops such as Harry's in Catherby.",
  "The green-charm route for 56 to 70, about 5,604 pouches. It costs more in shards but saves blue charms. An ibis also boosts Fishing.",
);
const lobster = pouch(
  "granite-lobster", "Granite lobster pouch", "Granite_lobster_pouch", true, 74, 325.6,
  "Crimson charm", 166, "Granite (500g)",
  "Mine granite at the Desert Quarry.",
  "The Ironman guide's pick for 74 to 86, about 7,683 pouches.",
);
const minotaur = pouch(
  "rune-minotaur", "Rune minotaur pouch", "Rune_minotaur_pouch", true, 86, 756.8,
  "Blue charm", 100, "Rune bar",
  "Smelt rune bars from runite and luminite you mine.",
  "The Ironman guide's pick for 86 to 88, about 1,042 pouches.",
);
const unicorn = pouch(
  "unicorn-stallion", "Unicorn stallion pouch", "Unicorn_stallion_pouch", true, 88, 154.4,
  "Green charm", 140, "Unicorn horn",
  "Get unicorn horns from Commander Zilyana or the unicows under the Tower of Life.",
  "The Ironman guide's pick for 88 to 89, about 2,957 pouches.",
);
const geyser = pouch(
  "geyser-titan", "Geyser titan pouch", "Geyser_titan_pouch", true, 89, 783.2,
  "Blue charm", 222, "Water talisman",
  "Water talismans drop from the Arch-Glacor.",
  "The Wiki's pick for 89 to 96, about 6,183 pouches. Save your blue charms for it.",
);
const yak = pouch(
  "pack-yak", "Pack yak pouch", "Pack_yak_pouch", true, 96, 422.4,
  "Crimson charm", 211, "Yakhide",
  "Vanligga Gastfrihet on Jatizso stocks yakhide.",
  "The Wiki's pick for 96 to 99, about 7,931 pouches.",
);

const stage = (
  from: number,
  to: number,
  title: string,
  options: TrainingOption[],
  method: string,
) => ({
  from,
  to,
  title,
  // Free play stops at level 5, so every range from there up needs membership.
  ...(from >= 5 ? { members: true } : {}),
  method,
  supplies: ["Pouches", "Spirit shards", "Charms"],
  options,
});

export const SUMMONING_SKILL: SkillRecord = {
  name: "Summoning",
  category: "Combat",
  icon: "Summoning.png",
  description: "Infuse pouches to create familiars.",
  goal: 16,
  payoff: "Create familiars for combat and utility.",
  wiki: "Summoning",
  trainingWiki: "Summoning_training",
  maxLevel: 99,
  freeToPlayCap: 5,
  stages: [
    stage(1, 4, "Wolf Whistle", [wolfWhistle, wolf], "Do Wolf Whistle for level 4; it also gives gold charms."),
    stage(4, 5, "Dreadfowl", [dreadfowl], "Free players can make dreadfowl pouches up to level 5."),
    stage(5, 16, "Dreadfowl", [dreadfowl], "Members keep making dreadfowl pouches to level 16."),
    stage(16, 28, "Granite crabs", [crab], "Spend gold charms on granite crabs."),
    stage(28, 33, "Compost mounds", [compost], "Spend green charms on compost mounds."),
    stage(33, 41, "Beavers or honey badgers", [beaver, badger], "Beavers use green charms and honey badgers use crimson ones."),
    stage(41, 46, "Macaws, beavers or honey badgers", [macaw, beaver, badger], "Pick by which charm you hold."),
    stage(46, 49, "Pyrelords", [pyrelord], "Pyrelords use crimson charms."),
    stage(49, 52, "Bloated leeches", [leech], "Bloated leeches use crimson charms."),
    stage(52, 55, "Spirit terrorbirds", [terrorbird], "Terrorbirds use cheap gold charms."),
    stage(55, 74, "Spirit jellies or ibis", [jelly, ibis], "Jellies use blue charms; ibis use green charms and take over from 56."),
    stage(74, 86, "Granite lobsters", [lobster], "Granite lobsters use crimson charms."),
    stage(86, 88, "Rune minotaurs", [minotaur], "Rune minotaurs use blue charms."),
    stage(88, 89, "Unicorn stallions", [unicorn], "Unicorn stallions use green charms."),
    stage(89, 96, "Geyser titans", [geyser], "Geyser titans use blue charms and give the best XP."),
    stage(96, 99, "Pack yaks", [yak], "Pack yaks use crimson charms."),
  ],
  membersNote:
    "Free players can train only to level 5; charms and tertiary ingredients must be collected. The Wiki's charm table has other choices, such as barker toads, fruit bats and spirit dagannoths.",
};
