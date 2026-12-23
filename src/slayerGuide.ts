// Hand-judged Slayer advice, written for an Ironman (spec: docs/superpowers/specs/2026-11-16-slayer-combat-guides-design.md).
// Verdicts follow the Assignment summary on https://runescape.wiki/w/Slayer_training. Where the Ironman table on
// https://runescape.wiki/w/Ironman_Mode/Guide/Slayer rates a task higher for its drops, the Ironman call wins and
// the regular-account call goes in `mainNote`. Tasks neither guide rates say so in their reason. Every entry also
// cites its "<task> (Slayer assignment)" page, and map tiles are spawn points from the LocLine tables on the
// monster's own Wiki page (or an existing combat site at the same spot). Checked 2026-11-16.
// Types only: this module must not pull the generated Slayer data into the main chunk.
import type { TrainingSite } from "./data.ts";
import type { SkillName } from "./skillNames.ts";

export type TaskVerdict = {
  /** "prefer": worth a prefer slot or an extension; "block": spend a block on it; "skip": cancel it if you have points. */
  verdict: "prefer" | "do" | "skip" | "block";
  /** Slayer XP an hour for the advised method, from the Wiki's Assignment summary; absent where it gives none. */
  xpHour?: number;
  reason: string;
  /** Skills the task's drops feed, beyond Slayer and the combat XP itself. */
  feeds: SkillName[];
  /** Shown on regular-account profiles only, where a non-Ironman should act differently. */
  mainNote?: string;
  fastest: {
    where: string;
    site?: TrainingSite;
    style: "melee" | "ranged" | "magic" | "necromancy" | "any";
    aoe: boolean;
    notes: string;
  };
  checked: string;
  sources: string[];
};

export type MasterBlocks = {
  block: { task: string; reason: string }[];
  skip: { task: string; reason: string }[];
  /** Ranked, best first: what to spend this master's prefer slots on (eight at most per account). */
  prefer: { task: string; reason: string }[];
  checked: string;
  sources: string[];
};

const CHECKED = "2026-11-16";
const W = "https://runescape.wiki/w/";
const page = (title: string) => W + title.replaceAll(" ", "_");
const TRAINING = page("Slayer training");
const IRONMAN = page("Ironman Mode/Guide/Slayer");
const ASSIGNMENT = page("Slayer assignment");
const NOT_RATED = "Not rated by the Wiki's Slayer guides";

const site = (
  label: string,
  wiki: string,
  x: number,
  y: number,
  plane: 0 | 1 | 2 | 3,
  mapId: number,
  access?: string,
): TrainingSite => ({
  label,
  wiki,
  map: { x, y, plane, mapId },
  ...(access ? { access } : {}),
});

type Draft = Omit<TaskVerdict, "checked" | "sources"> & {
  checked?: string;
  sources?: string[];
};

const DRAFTS: Record<string, Draft> = {
  // --- Turael and Jacquelyn ---
  Birds: {
    verdict: "do",
    reason: `${NOT_RATED}; a few chickens next to Lumbridge, bones for Prayer.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Chickens on the farm east of the River Lum, Lumbridge",
      site: site("Lumbridge chicken farm", "Chicken", 3230, 3298, 0, 28),
      style: "magic",
      aoe: false,
      notes: "Chickens are weak to fire.",
    },
    sources: [page("Chicken")],
  },
  "Cave bugs": {
    verdict: "do",
    reason: `${NOT_RATED}; members starter task, and cave bugs drop grimy guam.`,
    feeds: ["Herblore"],
    fastest: {
      where: "Lumbridge Swamp Caves",
      site: site(
        "Lumbridge Swamp Caves cave bugs",
        "Cave_bug",
        3184,
        9549,
        0,
        31,
        "Dark cave: bring a light source.",
      ),
      style: "melee",
      aoe: false,
      notes: "Weak to crush.",
    },
    sources: [page("Cave bug"), page("Cave slime")],
  },
  Cows: {
    verdict: "do",
    reason: `${NOT_RATED}; quick, and the cowhides feed Crafting.`,
    feeds: ["Crafting", "Prayer"],
    fastest: {
      where: "Lumbridge cow field",
      site: site("Lumbridge cow field", "Cow", 3254, 3258, 0, 28),
      style: "magic",
      aoe: false,
      notes: "Cows are weak to earth.",
    },
    sources: [page("Cow")],
  },
  "Crawling hands": {
    verdict: "do",
    reason: `${NOT_RATED}; easy kills that drop gloves and rings.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Burthorpe Slayer Cave, or the Slayer Tower ground floor",
      site: site(
        "Burthorpe Slayer Cave crawling hands",
        "Crawling_hand",
        237,
        100,
        0,
        719,
      ),
      style: "magic",
      aoe: false,
      notes: "Weak to fire.",
    },
    sources: [page("Crawling hand")],
  },
  "Chaos druids": {
    verdict: "do",
    reason: `${NOT_RATED}; grimy herb drops for Herblore.`,
    feeds: ["Herblore"],
    fastest: {
      where: "Edgeville Dungeon chaos druids",
      site: site(
        "Edgeville Dungeon chaos druids",
        "Chaos_druid",
        3110,
        9936,
        0,
        592,
      ),
      style: "ranged",
      aoe: false,
      notes: "Weak to arrows.",
    },
    checked: "2026-12-23",
    sources: [page("Chaos druid")],
  },
  Dwarves: {
    verdict: "do",
    reason: `${NOT_RATED}; low-level kills that drop stone spirits.`,
    feeds: ["Mining"],
    fastest: {
      where: "Dwarven Mine",
      site: site("Dwarven Mine dwarves", "Dwarf", 3018, 9814, 0, 18),
      style: "magic",
      aoe: false,
      notes: "Weak to air.",
    },
    checked: "2026-12-23",
    sources: [page("Dwarf")],
  },
  Trolls: {
    verdict: "do",
    reason: `${NOT_RATED}; troll brutes are easy and drop herbs and seeds.`,
    feeds: ["Herblore", "Farming", "Prayer"],
    fastest: {
      where: "Burthorpe Troll Cave brutes and chuckers",
      site: site(
        "Burthorpe Troll Cave chuckers",
        "Troll_chucker",
        155,
        301,
        0,
        719,
      ),
      style: "magic",
      aoe: false,
      notes: "Troll brutes are weak to air; chuckers to stab.",
    },
    sources: [page("Troll brute"), page("Troll chucker")],
  },
  Wolves: {
    verdict: "do",
    reason: `${NOT_RATED}; short task, wolf bones for Prayer.`,
    feeds: ["Prayer"],
    fastest: {
      where: "White Wolf Mountain base (free-to-play spawns)",
      site: site("White Wolf Mountain base wolves", "Wolf", 2860, 3506, 0, 28),
      style: "magic",
      aoe: false,
      notes: "Wolves are weak to fire and water.",
    },
    sources: [page("Wolf")],
  },
  Bats: {
    verdict: "do",
    reason: `${NOT_RATED}; short task, bat bones for Prayer.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Bats near Paterdomus, or giant bats in Taverley Dungeon",
      site: site("Bats near Paterdomus", "Bat", 3364, 3489, 0, 28),
      style: "magic",
      aoe: false,
      notes: "Weak to earth.",
    },
    sources: [page("Bat"), page("Giant bat")],
  },
  "Cave slimes": {
    verdict: "do",
    reason: `${NOT_RATED}; easy clue scrolls and swamp tar, but they poison.`,
    feeds: [],
    fastest: {
      where: "Lumbridge Swamp Caves",
      site: site(
        "Lumbridge Swamp Caves cave slimes",
        "Cave_slime",
        3178,
        9548,
        0,
        608,
        "Dark cave: bring a light source.",
      ),
      style: "melee",
      aoe: false,
      notes: "Weak to slash; bring antipoison or food.",
    },
    sources: [page("Cave slime")],
  },
  Frogs: {
    verdict: "do",
    reason: `${NOT_RATED}; big frogs are quick kills.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Big frogs in the Lumbridge Swamp Caves",
      site: site(
        "Lumbridge Swamp Caves big frogs",
        "Big_frog",
        3221,
        9557,
        0,
        608,
        "Dark cave: bring a light source.",
      ),
      style: "melee",
      aoe: false,
      notes: "Big frogs are weak to slash.",
    },
    sources: [page("Big frog")],
  },
  Ghosts: {
    verdict: "do",
    reason: `${NOT_RATED}; ankou count as ghosts and drop herbs and mystic cloth for an Ironman.`,
    feeds: ["Herblore", "Prayer"],
    fastest: {
      where: "Ankou on the Stronghold of Security's fourth level",
      site: site("Stronghold fourth-floor ankou room", "Ankou", 114, 43, 0, 24),
      style: "magic",
      aoe: false,
      notes: "Ankou are weak to earth; plain ghosts to thrown weapons.",
    },
    sources: [page("Ankou"), page("Ghost"), IRONMAN],
  },
  Goblins: {
    verdict: "do",
    reason: `${NOT_RATED}; trivial kills, some guam seeds.`,
    feeds: ["Farming", "Prayer"],
    fastest: {
      where: "Goblins around Lumbridge, Port Sarim or west of Varrock",
      style: "magic",
      aoe: false,
      notes: "Weak to water, air and fire.",
    },
    sources: [page("Goblin")],
  },
  Rats: {
    verdict: "do",
    reason: `${NOT_RATED}; trivial kills next to Lumbridge.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Giant rats in Lumbridge Swamp",
      site: site("Lumbridge Swamp giant rats", "Giant_rat", 3234, 3187, 0, 28),
      style: "magic",
      aoe: false,
      notes: "Weak to earth and fire.",
    },
    sources: [page("Giant rat")],
  },
  Skeletons: {
    verdict: "do",
    reason: `${NOT_RATED}; ankou count as skeletons and drop herbs and mystic cloth.`,
    feeds: ["Herblore", "Prayer"],
    fastest: {
      where: "Ankou on the Stronghold of Security's fourth level",
      site: site("Stronghold fourth-floor ankou room", "Ankou", 114, 43, 0, 24),
      style: "magic",
      aoe: false,
      notes: "Ankou are weak to earth.",
    },
    sources: [page("Ankou"), page("Skeleton"), IRONMAN],
  },
  Spiders: {
    verdict: "do",
    reason: `${NOT_RATED}; giant spiders are quick kills.`,
    feeds: [],
    fastest: {
      where: "Giant spiders on the Stronghold of Security's third level",
      site: site(
        "Stronghold third-level giant spiders",
        "Giant_spider",
        45,
        72,
        0,
        24,
      ),
      style: "melee",
      aoe: false,
      notes: "Giant spiders are weak to crush.",
    },
    sources: [page("Giant spider")],
  },
  Zombies: {
    verdict: "do",
    reason: `${NOT_RATED}; trivial kills, bones for Prayer.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Edgeville Dungeon zombies",
      site: site("Edgeville Dungeon zombies", "Zombie", 3150, 9889, 0, 31),
      style: "magic",
      aoe: false,
      notes: "Weak to fire.",
    },
    sources: [page("Zombie")],
  },

  // --- Vannaka ---
  Bears: {
    verdict: "do",
    reason: `${NOT_RATED}; short task (20-40) of weak bears.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Black bears west of Barbarian Village",
      site: site(
        "Black bears west of Barbarian Village",
        "Black_bear",
        3056,
        3425,
        0,
        28,
      ),
      style: "magic",
      aoe: false,
      notes: "Weak to water.",
    },
    sources: [page("Black bear")],
  },
  "Beastmaster's hounds": {
    verdict: "do",
    reason: `${NOT_RATED}; ranarr, harralander and guam seeds for an Ironman's farm.`,
    feeds: ["Farming"],
    fastest: {
      where: "South of Otot on Mazcab",
      site: site(
        "Beastmaster's hounds south of Otot",
        "Beastmaster's_hound",
        4199,
        880,
        0,
        682,
      ),
      style: "melee",
      aoe: true,
      notes:
        "The Wiki suggests a cannon by the rock south of Otot. Weak to crush.",
    },
    sources: [page("Beastmaster's hound")],
  },
  Catablepon: {
    verdict: "do",
    reason: `${NOT_RATED}; irit seeds, and safe spots for ranged.`,
    feeds: ["Farming", "Prayer"],
    fastest: {
      where: "Stronghold of Security third level",
      site: site(
        "Stronghold third-level catablepon",
        "Catablepon",
        48,
        19,
        0,
        24,
      ),
      style: "ranged",
      aoe: false,
      notes:
        "Weak to bolts; their Weaken drains Strength, so avoid melee at low Strength.",
    },
    sources: [page("Catablepon")],
  },
  Cockroaches: {
    verdict: "do",
    reason: `${NOT_RATED}; cockroach soldiers drop carapace for carapace armour.`,
    feeds: ["Crafting"],
    fastest: {
      where: "Cockroach soldiers in the Stronghold of Player Safety",
      site: site(
        "Player Safety stronghold soldier area",
        "Cockroach_soldier",
        112,
        121,
        0,
        9,
      ),
      style: "magic",
      aoe: false,
      notes: "Not aggressive and easy to get stuck; weak to earth.",
    },
    sources: [page("Cockroach soldier")],
  },
  Fleshcrawlers: {
    verdict: "do",
    reason: `${NOT_RATED}; spirit weed seeds and ashes.`,
    feeds: ["Farming", "Prayer"],
    fastest: {
      where: "Stronghold of Security",
      site: site("Stronghold flesh crawlers", "Flesh_Crawler", 117, 141, 0, 24),
      style: "melee",
      aoe: false,
      notes: "Weak to stab.",
    },
    sources: [page("Flesh Crawler")],
  },
  "Hill giants": {
    verdict: "do",
    reason: `${NOT_RATED}; big bones for Prayer and harralander seeds.`,
    feeds: ["Prayer", "Farming"],
    fastest: {
      where: "Edgeville Dungeon hill giant room",
      site: site(
        "Edgeville Dungeon hill giant room",
        "Hill_giant",
        3111,
        9841,
        0,
        31,
        "Enter from Edgeville, or use a brass key at the shed.",
      ),
      style: "magic",
      aoe: false,
      notes: "Weak to air.",
    },
    sources: [page("Hill giant")],
  },
  Hobgoblins: {
    verdict: "do",
    reason: `${NOT_RATED}; quick kills.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Hobgoblin Peninsula",
      site: site("Hobgoblin Peninsula", "Hobgoblin", 2909, 3294, 0, 28),
      style: "magic",
      aoe: false,
      notes: "Weak to air.",
    },
    sources: [page("Hobgoblin")],
  },
  "Ice giants": {
    verdict: "do",
    reason: `${NOT_RATED}; big bones for Prayer.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Asgarnian Ice Dungeon",
      site: site(
        "Asgarnian Ice Dungeon ice giants",
        "Ice_giant",
        3061,
        9573,
        0,
        25,
      ),
      style: "magic",
      aoe: false,
      notes: "Weak to fire.",
    },
    sources: [page("Ice giant")],
  },
  "Ice warriors": {
    verdict: "do",
    reason: `${NOT_RATED}; quick kills next to the ice giants.`,
    feeds: [],
    fastest: {
      where: "Asgarnian Ice Dungeon",
      site: site(
        "Asgarnian Ice Dungeon ice warriors",
        "Ice_warrior",
        3056,
        9572,
        0,
        25,
      ),
      style: "magic",
      aoe: false,
      notes: "Weak to fire; aggressive below combat 109.",
    },
    sources: [page("Ice warrior")],
  },
  Icefiends: {
    verdict: "do",
    reason: `${NOT_RATED}; always drop impious ashes for Prayer.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Top of Ice Mountain",
      site: site("Ice Mountain icefiends", "Icefiend", 3004, 3496, 0, 28),
      style: "ranged",
      aoe: false,
      notes: "Weak to thrown weapons.",
    },
    sources: [page("Icefiend")],
  },
  Minotaurs: {
    verdict: "do",
    reason: `${NOT_RATED}; quick kills.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Stronghold of Security first level",
      site: site("Stronghold minotaurs", "Minotaur", 37, 118, 0, 24),
      style: "magic",
      aoe: false,
      notes: "Weak to water.",
    },
    sources: [page("Minotaur")],
  },
  Mogres: {
    verdict: "do",
    reason: `${NOT_RATED}; big bones, but each mogre must be lured out with fishing explosives.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Mudskipper Point, south of Port Sarim",
      style: "magic",
      aoe: false,
      notes:
        "Needs the mogre lore activity; bring fishing explosives. Weak to air, and they hit hard.",
    },
    sources: [page("Mogre")],
  },
  "Moss giants": {
    verdict: "do",
    reason: `${NOT_RATED}; big bones plus irit and grapevine seeds.`,
    feeds: ["Prayer", "Farming"],
    fastest: {
      where: "Varrock Sewers moss giant chamber",
      site: site(
        "Varrock Sewers moss giant chamber",
        "Moss_giant",
        3159,
        9900,
        0,
        31,
      ),
      style: "magic",
      aoe: false,
      notes: "Weak to fire.",
    },
    sources: [page("Moss giant")],
  },
  "Sanguine crawlers": {
    verdict: "do",
    reason: `${NOT_RATED}; quick task, but their burst attack hits through prayer.`,
    feeds: [],
    fastest: {
      where: "Blighted Cave, Havenhythe",
      site: site(
        "Blighted Cave sanguine crawlers",
        "Sanguine_crawler",
        4346,
        3275,
        0,
        28,
      ),
      style: "ranged",
      aoe: false,
      notes: "Weak to arrows; step off the floor marker before it bursts.",
    },
    sources: [page("Sanguine crawler")],
  },
  Scorpions: {
    verdict: "do",
    reason: `${NOT_RATED}; easy at Vannaka. Sumona's version needs 88 Slayer, the level for corrupted scorpions.`,
    feeds: [],
    fastest: {
      where:
        "Al Kharid mine; corrupted scorpions in the Sophanem Slayer Dungeon at 88 Slayer",
      site: site("Al Kharid mine scorpions", "Scorpion", 3299, 3288, 0, 28),
      style: "melee",
      aoe: false,
      notes:
        "Weak to crush and stab. Corrupted scorpions need a Feather of Ma'at.",
    },
    sources: [page("Scorpion"), TRAINING],
  },
  "Wall beasts": {
    verdict: "do",
    reason: `${NOT_RATED}; a short task (10-20) with herb drops, but needs a spiny helmet.`,
    feeds: ["Herblore"],
    fastest: {
      where: "Lumbridge Swamp Caves, the wall beast nearest the main entrance",
      site: site(
        "Lumbridge Swamp Caves wall beasts",
        "Wall_beast",
        3198,
        9554,
        0,
        31,
        "Dark cave: bring a light source.",
      ),
      style: "magic",
      aoe: false,
      notes: "Wear a spiny helmet or equivalent. Weak to water.",
    },
    sources: [page("Wall beast")],
  },

  // --- Mazchna ---
  Ankou: {
    verdict: "do",
    reason:
      "The Wiki's Ironman guide rates it Do: herbs, and a good source of mystic cloth for ensouled cloth.",
    feeds: ["Herblore", "Crafting", "Prayer"],
    fastest: {
      where: "Stronghold of Security fourth level",
      site: site("Stronghold fourth-level ankou", "Ankou", 107, 45, 0, 24),
      style: "magic",
      aoe: false,
      notes: "Weak to earth; a salve amulet adds damage. Not aggressive.",
    },
    sources: [IRONMAN, page("Ankou")],
  },
  Cockatrice: {
    verdict: "do",
    reason: `${NOT_RATED}; frequent limpwurt roots for Herblore, but needs petrification protection.`,
    feeds: ["Herblore", "Farming"],
    fastest: {
      where: "Fremennik Slayer Dungeon",
      site: site(
        "Fremennik Slayer Dungeon cockatrice",
        "Cockatrice",
        2785,
        10035,
        0,
        5,
      ),
      style: "melee",
      aoe: false,
      notes:
        "Wear a mirror shield, Mask of Stone or Mask of Reflection, or its stat-draining attack hits you. Weak to crush.",
    },
    sources: [page("Cockatrice")],
  },
  Cyclopes: {
    verdict: "do",
    reason: `${NOT_RATED}; big bones, and the Warriors' Guild cyclopes drop the defenders up to the dragon defender.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Top floor of the Warriors' Guild",
      site: site(
        "Warriors' Guild cyclopes",
        "Cyclops",
        2842,
        3546,
        2,
        28,
        "Warriors' Guild entry: Attack plus Strength of 130, or 99 in either.",
      ),
      style: "melee",
      aoe: false,
      notes:
        "Melee only: they are immune to Ranged, Magic and Necromancy. Entering the room costs Warriors' Guild tokens.",
    },
    sources: [page("Cyclops")],
  },
  Dogs: {
    verdict: "do",
    reason: `${NOT_RATED}; jackals travel in aggressive packs, so several come to you at once.`,
    feeds: ["Prayer"],
    fastest: {
      where:
        "Jackals in the desert north of Menaphos, or guard dogs in McGrubor's Wood",
      site: site("Jackals north of Menaphos", "Jackal", 3212, 2863, 0, 28),
      style: "magic",
      aoe: true,
      notes: "Jackals are aggressive and weak to air.",
    },
    sources: [page("Jackal"), page("Guard dog")],
  },
  "Earth warriors": {
    verdict: "do",
    reason: `${NOT_RATED}; a decent source of seeds and grimy herbs, and elite earth warriors spawn on task.`,
    feeds: ["Herblore", "Farming"],
    fastest: {
      where:
        "Chaos Tunnels, or the members' part of Edgeville Dungeon (level 7-10 Wilderness)",
      site: site(
        "Chaos Tunnels earth warriors",
        "Earth_warrior",
        3139,
        5529,
        0,
        23,
        "The Chaos Tunnels aren't Wilderness, but their rifts are in the low Wilderness.",
      ),
      style: "magic",
      aoe: false,
      notes:
        "Weak to water; aggressive. Reaching either spot means crossing the low Wilderness.",
    },
    sources: [page("Earth warrior")],
  },
  Ghouls: {
    verdict: "do",
    reason: `${NOT_RATED}; ghouls are next to Mazchna in Canifis, and ravenous ghouls in the Slayer Tower Mausoleum also count.`,
    feeds: ["Prayer"],
    fastest: {
      where:
        "Graveyard north of Canifis; ravenous ghouls (level 105) in the Slayer Tower Mausoleum",
      site: site("Canifis graveyard ghouls", "Ghoul", 3483, 3533, 0, 28),
      style: "magic",
      aoe: true,
      notes:
        "Weak to fire. The Wiki calls the graveyard an excellent cannon spot. Not undead, so a salve amulet does nothing.",
    },
    sources: [page("Ghoul"), page("Ravenous ghoul")],
  },
  "Green dragons": {
    verdict: "do",
    reason: `${NOT_RATED}; dragon bones for Prayer and green dragonhide for Crafting.`,
    feeds: ["Prayer", "Crafting"],
    fastest: {
      where: "Chaos Tunnels; every other spawn is in the Wilderness",
      site: site(
        "Chaos Tunnels green dragons",
        "Green_dragon",
        3303,
        5452,
        0,
        23,
        "The Chaos Tunnels aren't Wilderness, but their rifts are in the low Wilderness.",
      ),
      style: "ranged",
      aoe: false,
      notes:
        "Bring dragonfire protection such as an anti-dragon shield. Weak to bolts.",
    },
    sources: [page("Green dragon")],
  },
  Killerwatts: {
    verdict: "do",
    reason: `${NOT_RATED}; impious ashes for Prayer, but needs the Killerwatt Plane from Ernest the Chicken.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Killerwatt Plane, through the portal in Draynor Manor",
      site: site(
        "Killerwatt Plane",
        "Killerwatt",
        2642,
        5202,
        0,
        179,
        "Needs Ernest the Chicken.",
      ),
      style: "melee",
      aoe: false,
      notes:
        "Wear insulated boots, which halve their hits. Weak to crush; no cannon.",
    },
    sources: [page("Killerwatt")],
  },
  Molanisks: {
    verdict: "do",
    reason: `${NOT_RATED}; wergali seeds for Farming, but each one must be lured off the wall.`,
    feeds: ["Farming"],
    fastest: {
      where: "Dorgesh-Kaan South Dungeon",
      style: "melee",
      aoe: false,
      notes:
        "Bring a Slayer bell to lure them off the wall, and a light source. Weak to crush.",
    },
    sources: [page("Molanisk")],
  },
  Ogres: {
    verdict: "do",
    reason: `${NOT_RATED}; big bones, and the Wiki's Magic guide lists ogres for 50-70.`,
    feeds: ["Prayer"],
    fastest: {
      where: "West of Yanille",
      site: site("Ogres west of Yanille", "Ogre", 2496, 3092, 0, 28),
      style: "magic",
      aoe: false,
      notes: "Weak to air. A cannon works here.",
    },
    sources: [page("Ogre"), page("Pay-to-play Magic training")],
  },
  "Otherworldly beings": {
    verdict: "do",
    reason: `${NOT_RATED}; runes and battlestaves, but their magic hits up to 900.`,
    feeds: [],
    fastest: {
      where: "South-west of Zanaris",
      site: site(
        "Zanaris otherworldly beings",
        "Otherworldly_being",
        2381,
        4422,
        0,
        1,
        "Needs Lost City.",
      ),
      style: "ranged",
      aoe: false,
      notes: "Weak to thrown weapons. Pray against magic.",
    },
    sources: [page("Otherworldly being")],
  },
  Pyrefiends: {
    verdict: "do",
    reason: `${NOT_RATED}; impious ashes, guam and harralander, and a high rate of medium clue scrolls.`,
    feeds: ["Prayer", "Herblore"],
    fastest: {
      where: "Smoke Dungeon (cannon allowed), or the Fremennik Slayer Dungeon",
      site: site(
        "Fremennik Slayer Dungeon pyrefiends",
        "Pyrefiend",
        2757,
        10008,
        0,
        5,
      ),
      style: "ranged",
      aoe: false,
      notes:
        "Weak to bolts and to demon-slayer effects; accurate magic for their level.",
    },
    sources: [page("Pyrefiend")],
  },
  "Rock slugs": {
    verdict: "do",
    reason: `${NOT_RATED}; a short task with grimy guam drops, but each needs salt to finish.`,
    feeds: ["Herblore"],
    fastest: {
      where: "Fremennik Slayer Dungeon, or the Lumbridge Swamp Caves",
      site: site(
        "Fremennik Slayer Dungeon rock slugs",
        "Rock_slug",
        2793,
        10016,
        0,
        5,
      ),
      style: "magic",
      aoe: false,
      notes:
        "Finish each below 15% life points with a bag of salt or a salt shaker. Weak to water.",
    },
    sources: [page("Rock slug")],
  },
  "Sea snakes": {
    verdict: "do",
    reason: `${NOT_RATED}; seaweed, oyster pearls and fish, behind Royal Trouble.`,
    feeds: ["Crafting"],
    fastest: {
      where:
        "Miscellania and Etceteria dungeon, nearest the Etceteria entrance",
      site: site(
        "Miscellania and Etceteria dungeon sea snakes",
        "Sea_Snake_Hatchling",
        2577,
        10295,
        0,
        14,
        "Needs partial completion of Royal Trouble.",
      ),
      style: "melee",
      aoe: false,
      notes: "Bring antipoison. Weak to slash; not aggressive.",
    },
    sources: [page("Sea Snake Hatchling")],
  },
  Shades: {
    verdict: "do",
    reason: `${NOT_RATED}; quick kills next to the ankou, with shade robes as the only drop.`,
    feeds: [],
    fastest: {
      where:
        "Stronghold of Security fourth level, or the Loar shades of Mort'ton",
      site: site("Stronghold fourth-level shades", "Shade", 150, 28, 0, 24),
      style: "magic",
      aoe: false,
      notes: "Weak to earth; a salve amulet (e) adds damage.",
    },
    sources: [page("Shade"), page("Loar Shade")],
  },
  Vampyres: {
    verdict: "do",
    reason: `${NOT_RATED}; feral vampyres in the Haunted Woods are the closest to the Canifis lodestone.`,
    feeds: ["Farming"],
    fastest: {
      where: "Feral vampyres in the Haunted Woods, east of Canifis",
      site: site(
        "Haunted Woods feral vampyres",
        "Feral_vampyre",
        3585,
        3478,
        0,
        28,
      ),
      style: "magic",
      aoe: false,
      notes:
        "Weak to fire. A holy symbol can weaken vampyres; silver and blisterwood weapons work well.",
    },
    sources: [page("Feral vampyre"), page("Vampyre")],
  },
  Werewolves: {
    verdict: "do",
    reason: `${NOT_RATED}; Canifis's villagers turn into werewolves when attacked, next to a bank.`,
    feeds: ["Prayer", "Crafting"],
    fastest: {
      where: "Canifis: attack the villagers",
      style: "magic",
      aoe: false,
      notes:
        "Weak to water. Don't wield Wolfbane, which stops them turning. Ranged or Magic can safe-spot them over tables in the bar.",
    },
    sources: [page("Werewolf")],
  },

  // --- Chaeldar to Duradel ---
  "Aberrant spectres": {
    verdict: "do",
    reason:
      "The Wiki's Ironman guide rates it Do/Prefer for its large herb and herb seed drops.",
    feeds: ["Herblore", "Farming"],
    fastest: {
      where: "Slayer Tower first floor, or Pollnivneach Slayer Dungeon",
      site: site(
        "Slayer Tower aberrant spectres",
        "Aberrant_spectre",
        3443,
        3564,
        1,
        28,
      ),
      style: "ranged",
      aoe: false,
      notes:
        "Wear a nose peg or Slayer helmet. Weak to arrows and thrown weapons.",
    },
    sources: [IRONMAN, page("Aberrant spectre")],
  },
  Banshees: {
    verdict: "do",
    reason: "The Wiki's Ironman guide rates it Do for its herb drops.",
    feeds: ["Herblore", "Farming"],
    fastest: {
      where:
        "Slayer Tower ground floor; mighty banshees in Pollnivneach Slayer Dungeon for more XP",
      site: site("Slayer Tower banshees", "Banshee", 3441, 3571, 0, 28),
      style: "ranged",
      aoe: false,
      notes: "Wear earmuffs or a Slayer helmet. Weak to arrows.",
    },
    sources: [IRONMAN, page("Banshee"), page("Mighty banshee")],
  },
  Basilisks: {
    verdict: "do",
    reason: `${NOT_RATED}; basilisk boots are the drop to watch for.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Fremennik Slayer Dungeon, or Pollnivneach Slayer Dungeon",
      site: site(
        "Fremennik Slayer Dungeon basilisks",
        "Basilisk",
        2743,
        10018,
        0,
        5,
      ),
      style: "magic",
      aoe: false,
      notes: "Wear a mirror shield or equivalent. Weak to air.",
    },
    sources: [page("Basilisk")],
  },
  Bloodveld: {
    verdict: "do",
    reason: `${NOT_RATED}; kwuarm, wergali seeds and good green charm drops.`,
    feeds: ["Herblore", "Farming", "Summoning", "Prayer"],
    fastest: {
      where:
        "Mutated bloodveld in the Meiyerditch tunnels (more XP); otherwise the Slayer Tower",
      site: site(
        "Meiyerditch tunnels mutated bloodveld",
        "Mutated_bloodveld",
        3598,
        9736,
        0,
        41,
        "Needs Legacy of Seergaze progress.",
      ),
      style: "magic",
      aoe: true,
      notes: "The Wiki suggests a cannon and familiar; weak to fire.",
    },
    sources: [page("Bloodveld"), page("Mutated bloodveld")],
  },
  "Blue dragons": {
    verdict: "do",
    reason: `${NOT_RATED}; dragon bones and blue dragonhide every kill.`,
    feeds: ["Prayer", "Crafting"],
    fastest: {
      where: "Taverley Dungeon",
      site: site(
        "Taverley Dungeon blue dragons",
        "Blue_dragon",
        2899,
        9802,
        0,
        17,
        "Use the 70 Agility pipe shortcut, or a dusty key.",
      ),
      style: "ranged",
      aoe: false,
      notes: "Bring dragonfire protection. Weak to bolts.",
    },
    sources: [page("Blue dragon")],
  },
  "Brine rats": {
    verdict: "do",
    reason: `${NOT_RATED}; needs Olaf's Quest progress and a spade to enter.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Brine Rat Cavern (dig west of the tree by the fairy ring)",
      style: "magic",
      aoe: false,
      notes:
        "Safe spots across the skeleton for ranged or magic. Weak to fire.",
    },
    sources: [page("Brine rat")],
  },
  "Bronze dragons": {
    verdict: "do",
    reason: `${NOT_RATED}; dragon bones every kill.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Brimhaven Dungeon",
      site: site(
        "Brimhaven Dungeon bronze dragons",
        "Bronze_dragon",
        171,
        83,
        0,
        13,
      ),
      style: "magic",
      aoe: false,
      notes: "Bring dragonfire protection. Weak to water.",
    },
    sources: [page("Bronze dragon")],
  },
  "Cave crawlers": {
    verdict: "do",
    reason: `${NOT_RATED}; herb and seed drops, better from the level 59 ones.`,
    feeds: ["Herblore", "Farming"],
    fastest: {
      where:
        "Level 59 crawlers in Pollnivneach Slayer Dungeon, or the Fremennik Slayer Dungeon",
      style: "melee",
      aoe: false,
      notes: "Poisonous and fast-healing; weak to slash.",
    },
    sources: [page("Cave crawler")],
  },
  "Cave horrors": {
    verdict: "do",
    reason: `${NOT_RATED}; ranarr, lantadyme and dwarf weed drops plus big bones.`,
    feeds: ["Herblore", "Prayer"],
    fastest: {
      where: "Mos Le'Harmless Caves",
      site: site(
        "Mos Le'Harmless Caves cave horrors",
        "Cave_horror",
        3734,
        9445,
        0,
        27,
        "Needs Cabin Fever, a witchwood icon and a light source.",
      ),
      style: "magic",
      aoe: false,
      notes: "Weak to air.",
    },
    sources: [page("Cave horror")],
  },
  "Dust devils": {
    verdict: "do",
    reason: `${NOT_RATED}; elite dust devils are guaranteed to spawn while on task.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Smoke Dungeon",
      site: site("Smoke Dungeon dust devils", "Dust_devil", 3233, 9398, 0, 591),
      style: "melee",
      aoe: false,
      notes: "Wear a face mask or Slayer helmet. Weak to crush.",
    },
    sources: [page("Dust devil")],
  },
  "Fever spiders": {
    verdict: "do",
    reason: `${NOT_RATED}; the Wiki calls it a fast task: many spiders, low defence, few drops.`,
    feeds: ["Herblore"],
    fastest: {
      where: "Brewery basement on Braindeath Island",
      site: site(
        "Braindeath Island fever spiders",
        "Fever_spider",
        2148,
        5103,
        0,
        19,
      ),
      style: "melee",
      aoe: false,
      notes: "Wear Slayer gloves. Weak to crush.",
    },
    sources: [page("Fever spider")],
  },
  "Fire giants": {
    verdict: "do",
    reason: `${NOT_RATED}; big bones for Prayer.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Waterfall Dungeon, Brimhaven Dungeon or the Chaos Tunnels",
      style: "magic",
      aoe: false,
      notes: "Aggressive; weak to water.",
    },
    sources: [page("Fire giant")],
  },
  "Fungal magi": {
    verdict: "do",
    reason: `${NOT_RATED}; always drop accursed ashes for Prayer.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Polypore Dungeon",
      site: site(
        "Polypore Dungeon fungal magi",
        "Fungal_mage",
        3350,
        9582,
        0,
        41,
      ),
      style: "magic",
      aoe: false,
      notes:
        "Ranged and melee damage is heavily reduced; use neem oil. Weak to air.",
    },
    sources: [page("Fungal mage")],
  },
  Grifolapines: {
    verdict: "do",
    reason: `${NOT_RATED}; grifolic wand drops.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Polypore Dungeon",
      site: site(
        "Polypore Dungeon grifolapines",
        "Grifolapine",
        3282,
        9380,
        0,
        41,
      ),
      style: "magic",
      aoe: false,
      notes:
        "Ranged and melee hits in the Polypore Dungeon cap at 40, so use magic or necromancy.",
    },
    sources: [page("Grifolapine"), page("Grifolaroo")],
  },
  Grifolaroos: {
    verdict: "do",
    reason: `${NOT_RATED}; the only source of grifolic gloves and orbs.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Polypore Dungeon",
      site: site(
        "Polypore Dungeon grifolaroos",
        "Grifolaroo",
        3351,
        9543,
        0,
        41,
      ),
      style: "magic",
      aoe: false,
      notes:
        "Ranged and melee hits cap at 40 here, so use magic or necromancy.",
    },
    sources: [page("Grifolaroo")],
  },
  "Harpie bug swarms": {
    verdict: "do",
    reason: `${NOT_RATED}; low defence, medium clue drops.`,
    feeds: [],
    fastest: {
      where: "North Karamja, east of the Pothole Dungeon",
      site: site(
        "North Karamja harpie bug swarms",
        "Harpie_Bug_Swarm",
        2872,
        3117,
        0,
        28,
      ),
      style: "melee",
      aoe: false,
      notes: "Wear a lit bug lantern (33 Firemaking). Weak to crush.",
    },
    sources: [page("Harpie Bug Swarm")],
  },
  "Infernal mages": {
    verdict: "do",
    reason: `${NOT_RATED}; frequent gold charms for Summoning.`,
    feeds: ["Summoning", "Prayer"],
    fastest: {
      where: "Slayer Tower first floor",
      site: site(
        "Slayer Tower infernal mages",
        "Infernal_Mage",
        3407,
        3557,
        1,
        28,
      ),
      style: "ranged",
      aoe: false,
      notes: "No cannon here. Pray magic; weak to arrows.",
    },
    sources: [page("Infernal Mage")],
  },
  Jellies: {
    verdict: "do",
    reason: `${NOT_RATED}; one of the weakest hard clue droppers.`,
    feeds: [],
    fastest: {
      where: "Fremennik Slayer Dungeon",
      site: site(
        "Fremennik Slayer Dungeon jellies",
        "Jelly",
        2704,
        10028,
        0,
        5,
      ),
      style: "melee",
      aoe: false,
      notes: "Weak to crush.",
    },
    sources: [page("Jelly")],
  },
  "Jungle horrors": {
    verdict: "do",
    reason: `${NOT_RATED}; tarromin, harralander and ranarr drops plus poison ivy seeds.`,
    feeds: ["Herblore", "Farming", "Prayer"],
    fastest: {
      where: "Mos Le'Harmless",
      site: site(
        "Mos Le'Harmless jungle horrors",
        "Jungle_horror",
        3728,
        3021,
        0,
        28,
        "Needs Cabin Fever.",
      ),
      style: "magic",
      aoe: false,
      notes:
        "The wheat field north-east of town is a safe spot. Weak to water.",
    },
    sources: [page("Jungle horror")],
  },
  "Jungle strykewyrms": {
    verdict: "do",
    reason:
      "The Wiki's Ironman guide rates it Do: much better hexcrest drop rate on task, for the full Slayer helmet.",
    feeds: ["Herblore", "Farming"],
    fastest: {
      where: "South-west of Feldip Hills",
      site: site(
        "Feldip Hills jungle strykewyrms",
        "Jungle_strykewyrm",
        2457,
        2913,
        0,
        28,
      ),
      style: "melee",
      aoe: false,
      notes:
        "Investigate a mound to surface one; strictly one at a time. Weak to stab.",
    },
    sources: [IRONMAN, page("Jungle strykewyrm")],
  },
  Kurask: {
    verdict: "do",
    reason: `${NOT_RATED}; big bones and kurask boots, but needs leaf-bladed or broad gear.`,
    feeds: ["Prayer"],
    fastest: {
      where:
        "Fremennik Slayer Dungeon, or the lower level of Pollnivneach Slayer Dungeon",
      site: site("Fremennik Slayer Dungeon kurask", "Kurask", 2698, 9992, 0, 5),
      style: "any",
      aoe: false,
      notes:
        "Leaf-bladed weapons, broad ammunition or Slayer Dart only. Weak to air.",
    },
    sources: [page("Kurask")],
  },
  "Lesser demons": {
    verdict: "do",
    reason: `${NOT_RATED}; always drop accursed ashes; the Ironman guide calls them decent at lower levels.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Taverley Dungeon, or Karamja Volcano",
      site: site(
        "Taverley Dungeon lesser demons",
        "Lesser_demon",
        2931,
        9807,
        0,
        17,
      ),
      style: "ranged",
      aoe: false,
      notes: "Weak to bolts.",
    },
    sources: [page("Lesser demon"), IRONMAN],
  },
  "Mutated zygomites": {
    verdict: "do",
    reason: `${NOT_RATED}; short task (30-60) with strawberry seeds, but needs fungicide spray.`,
    feeds: ["Farming", "Prayer"],
    fastest: {
      where: "Zanaris, near the cosmic altar or the furnace",
      site: site(
        "Zanaris mutated zygomites",
        "Mutated_zygomite",
        2415,
        4475,
        0,
        1,
      ),
      style: "melee",
      aoe: false,
      notes:
        "Finish each under about 350 life points with fungicide spray. Weak to slash.",
    },
    sources: [page("Mutated zygomite")],
  },
  "Shadow warriors": {
    verdict: "do",
    reason: `${NOT_RATED}; needs Legends' Quest; few useful drops.`,
    feeds: [],
    fastest: {
      where: "Legends' Guild basement",
      style: "magic",
      aoe: false,
      notes: "Undead, so the salve amulet works. Weak to water.",
    },
    sources: [page("Shadow warrior")],
  },
  Turoth: {
    verdict: "do",
    reason: `${NOT_RATED}; frequent herb and herb seed drops.`,
    feeds: ["Herblore", "Farming"],
    fastest: {
      where: "Fremennik Slayer Dungeon",
      site: site(
        "Fremennik Slayer Dungeon turoth",
        "Turoth",
        2720,
        10003,
        0,
        5,
      ),
      style: "any",
      aoe: false,
      notes:
        "Leaf-bladed weapons, broad ammunition or Slayer Dart only; necromancy doesn't work. Weak to air.",
    },
    sources: [page("Turoth")],
  },
  "Warped tortoises": {
    verdict: "do",
    reason: `${NOT_RATED}; big bones, but needs a crystal chime.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Poison Waste Slayer Dungeon, away from the warped terrorbirds",
      site: site(
        "Poison Waste Slayer Dungeon tortoises",
        "Warped_tortoise",
        2017,
        4168,
        0,
        200,
      ),
      style: "ranged",
      aoe: false,
      notes:
        "Keep the crystal chime in your backpack or tool belt. Weak to bolts.",
    },
    sources: [page("Warped tortoise")],
  },
  Crocodiles: {
    verdict: "do",
    reason: `${NOT_RATED}; Sumona assigns it only from 105 Slayer, at weight 4.`,
    feeds: ["Prayer"],
    fastest: {
      where:
        "Marshes east of Sophanem (mostly free of desert heat); crocodile akhs also count",
      site: site("Crocodiles east of Sophanem", "Crocodile", 3365, 2769, 0, 28),
      style: "magic",
      aoe: false,
      notes: "Weak to air.",
    },
    sources: [page("Crocodile")],
  },
  "Desert lizards": {
    verdict: "do",
    reason: `${NOT_RATED}; Sumona assigns it only from 94 Slayer, at weight 4.`,
    feeds: [],
    fastest: {
      where:
        "Corrupted lizards in the Sophanem Slayer Dungeon, or desert lizards north of Nardah",
      style: "any",
      aoe: false,
      notes:
        "Desert lizards must be finished with ice coolers; corrupted lizards need a Feather of Ma'at.",
    },
    sources: [page("Desert lizard"), TRAINING],
  },
  Hellhounds: {
    verdict: "do",
    reason: `${NOT_RATED}; gold charms and the best hard clue rate in the game.`,
    feeds: ["Summoning", "Prayer"],
    fastest: {
      where: "Taverley Dungeon",
      site: site("Taverley Dungeon hellhounds", "Hellhound", 2864, 9851, 0, 17),
      style: "melee",
      aoe: false,
      notes: "Weak to slash and to Darklight.",
    },
    sources: [page("Hellhound")],
  },
  "Profane Scabarites": {
    verdict: "do",
    reason: `${NOT_RATED}; toadflax and magic seeds.`,
    feeds: ["Farming"],
    fastest: {
      where: "Scabarite Cavern, north-west of Pollnivneach",
      site: site("Scabarite Cavern", "Profane_Scabarite", 3303, 7579, 0, 753),
      style: "magic",
      aoe: false,
      notes: "They summon a spirit scarab when they hit you. Weak to earth.",
    },
    sources: [page("Profane Scabarite")],
  },
  "Red dragons": {
    verdict: "do",
    reason: `${NOT_RATED}; dragon bones and red dragonhide every kill.`,
    feeds: ["Prayer", "Crafting"],
    fastest: {
      where: "Brimhaven Dungeon",
      site: site(
        "Brimhaven Dungeon red dragons",
        "Red_dragon",
        147,
        108,
        0,
        13,
      ),
      style: "ranged",
      aoe: false,
      notes: "Bring dragonfire protection. Weak to bolts.",
    },
    sources: [page("Red dragon")],
  },
  Scabarites: {
    verdict: "do",
    reason: `${NOT_RATED}; needs Dealing with Scabaras.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Sophanem Dungeon locusts and scarabs",
      style: "magic",
      aoe: false,
      notes: "Bring a light source. Locust riders are weak to water and crush.",
    },
    sources: [page("Locust rider")],
  },
  "Spiritual mages": {
    verdict: "do",
    reason: `${NOT_RATED}; battlestaves, and the only dragon boots drop.`,
    feeds: [],
    fastest: {
      where: "God Wars Dungeon",
      site: site(
        "God Wars Dungeon spiritual mages",
        "Spiritual_mage",
        2905,
        5302,
        0,
        15,
      ),
      style: "ranged",
      aoe: false,
      notes:
        "Wear god items to avoid aggression from the other factions. Weak to bolts and arrows.",
    },
    sources: [page("Spiritual mage")],
  },
  "Spiritual warriors": {
    verdict: "do",
    reason: `${NOT_RATED}; mostly salvage drops.`,
    feeds: [],
    fastest: {
      where: "God Wars Dungeon",
      site: site(
        "God Wars Dungeon spiritual warriors",
        "Spiritual_warrior",
        2897,
        5311,
        0,
        15,
      ),
      style: "magic",
      aoe: false,
      notes: "Weak to air and earth.",
    },
    sources: [page("Spiritual warrior")],
  },
  "Terror dogs": {
    verdict: "do",
    reason: `${NOT_RATED}; low defence, but the lair drains prayer fast.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Tarn's Lair (ring of slaying teleport)",
      site: site("Tarn's Lair terror dogs", "Terror_dog", 44, 77, 0, 30),
      style: "melee",
      aoe: false,
      notes: "No cannon; expect several at once. Weak to slash.",
    },
    sources: [page("Terror dog")],
  },
  Goraks: {
    verdict: "do",
    reason: `${NOT_RATED}; big bones, but every hit drains a random skill.`,
    feeds: ["Prayer"],
    fastest: {
      where: "Gorak Plane (fairy ring)",
      site: site("Gorak Plane", "Gorak", 3038, 5344, 0, 355),
      style: "magic",
      aoe: false,
      notes: "Bring super restores. Weak to water and fire.",
    },
    sources: [page("Gorak")],
  },
  "Skeletal wyverns": {
    verdict: "do",
    reason: `${NOT_RATED}; wyvern bones for Prayer and fellstalk seeds.`,
    feeds: ["Prayer", "Farming"],
    fastest: {
      where: "Asgarnian Ice Dungeon, south wall chamber",
      site: site(
        "Asgarnian Ice Dungeon skeletal wyverns",
        "Skeletal_Wyvern",
        3045,
        9553,
        0,
        25,
      ),
      style: "magic",
      aoe: false,
      notes:
        "Use an elemental shield or anti-dragon protection against the icy breath. Weak to fire.",
    },
    sources: [page("Skeletal Wyvern")],
  },
  Suqahs: {
    verdict: "do",
    reason: `${NOT_RATED}; suqah hide, big bones and herbs.`,
    feeds: ["Crafting", "Prayer", "Herblore"],
    fastest: {
      where: "Lunar Isle, north of town",
      site: site(
        "Lunar Isle suqahs",
        "Suqah",
        2148,
        3935,
        0,
        28,
        "Needs Lunar Diplomacy started.",
      ),
      style: "magic",
      aoe: false,
      notes: "Safe spots exist for ranged. Weak to fire.",
    },
    sources: [page("Suqah")],
  },
  "Warped terrorbirds": {
    verdict: "do",
    reason: `${NOT_RATED}; wergali seeds, but needs a crystal chime.`,
    feeds: ["Farming", "Prayer"],
    fastest: {
      where: "Poison Waste Slayer Dungeon",
      site: site(
        "Poison Waste Slayer Dungeon terrorbirds",
        "Warped_terrorbird",
        2023,
        4213,
        0,
        200,
      ),
      style: "melee",
      aoe: false,
      notes: "Keep the crystal chime with you. Weak to slash.",
    },
    sources: [page("Warped terrorbird")],
  },
  "Living rock creatures": {
    verdict: "do",
    reason: `${NOT_RATED}; their corpses can be mined for living minerals (73 Mining).`,
    feeds: ["Mining"],
    fastest: {
      where: "Living Rock Caverns",
      site: site(
        "Living Rock Caverns",
        "Living_rock_striker",
        3671,
        5094,
        0,
        35,
      ),
      style: "melee",
      aoe: false,
      notes: "Strikers are weak to crush.",
    },
    sources: [page("Living rock striker")],
  },
  "Volcanic creatures": {
    verdict: "do",
    reason:
      "Kuradal's optional Fight Cave challenge: 280 kills for about 76,500 Slayer XP, and you can decline it freely.",
    feeds: [],
    fastest: {
      where: "TzHaar Fight Cave",
      style: "any",
      aoe: false,
      notes:
        "Special assignment; see Kuradal's page. Killing TzTok-Jad adds 25,000 XP.",
    },
    sources: [page("Kuradal")],
  },

  // --- Laniakea specials ---
  "Armoured phantoms": {
    verdict: "do",
    reason: `${NOT_RATED}; ranarr, snapdragon, dwarf weed and torstol seeds.`,
    feeds: ["Farming", "Herblore"],
    fastest: {
      where: "Crypt north of Fort Forinthry",
      style: "melee",
      aoe: false,
      notes: "Stun the healing spirit they summon. Weak to crush.",
    },
    sources: [page("Armoured phantom")],
  },
  "Ravenous strigoi": {
    verdict: "do",
    reason: `${NOT_RATED}; Kuradal, Morvran and Laniakea assign it at 104 Slayer, but Laniakea weights it 0 and the Wiki gives the other two no weight, so how often it comes up is unknown.`,
    feeds: ["Farming"],
    fastest: {
      where: "West of Shuruk-Ba",
      site: site(
        "Ravenous strigoi west of Shuruk-Ba",
        "Ravenous_strigoi",
        4680,
        3381,
        0,
        28,
        "Needs partial completion of Heralds of Crimson.",
      ),
      style: "ranged",
      aoe: false,
      notes:
        "Needs partial completion of Heralds of Crimson. The Wiki recommends havensilver bolts from range; stun to interrupt the life drain.",
    },
    sources: [page("Ravenous strigoi")],
  },
  "Sanguine werewolves": {
    verdict: "do",
    reason: `${NOT_RATED}; level 120 werewolves with high-level herb seeds. The Wiki gives no weight at Kuradal, Morvran or Laniakea, so how often it comes up is unknown.`,
    feeds: ["Farming"],
    fastest: {
      where: "Berylbrook, on Havenhythe",
      site: site(
        "Berylbrook sanguine werewolves",
        "Sanguine_werewolf",
        4581,
        3341,
        0,
        28,
        "Needs partial completion of Heralds of Crimson.",
      ),
      style: "magic",
      aoe: false,
      notes:
        "Needs partial completion of Heralds of Crimson, and the monster page says 72 Slayer to be assigned them (the assignment table lists no Slayer level). Weak to earth; their melee hits leave an Afflicted Wound.",
    },
    sources: [page("Sanguine werewolf")],
  },
  "Risen ghosts": {
    verdict: "do",
    reason:
      "The Wiki's Ironman guide rates it Do: the only source of the Greater Sonic Wave codex.",
    feeds: ["Farming"],
    fastest: {
      where: "Crypt north of Fort Forinthry",
      style: "ranged",
      aoe: false,
      notes:
        "Pull them near the bridge; Soul Split or Protect from Magic. Weak to arrows.",
    },
    sources: [IRONMAN, page("Risen ghost")],
  },
  Undead: {
    verdict: "do",
    reason:
      "The Wiki's Ironman guide rates it Do/Prefer: aberrant spectres, ankou, banshees and edimmu all count.",
    feeds: ["Herblore", "Farming"],
    fastest: {
      where:
        "Crypt north of Fort Forinthry (Unwelcome Guests): risen ghosts (85 Slayer) count twice, armoured phantoms (113) three times",
      style: "any",
      aoe: false,
      notes:
        "Or use any undead task you already like, such as aberrant spectres.",
    },
    sources: [IRONMAN, page("Risen ghost"), page("Armoured phantom")],
  },

  // --- Rated in the Wiki's Assignment summary ---
  "Gemstone dragons": {
    verdict: "prefer",
    reason: "The Wiki's top XP task (about 1.4M/hr at hydrix dragons); Prefer.",
    feeds: ["Prayer"],
    fastest: {
      where:
        "Hydrix dragons in the Gemstone cavern, or one in your Sunken Pyramid (99 Slayer)",
      style: "ranged",
      aoe: false,
      notes:
        "Dodge their specials; bring antifires. Bonecrusher and demon horn necklace sustain prayer.",
    },
    sources: [TRAINING, page("Hydrix dragon")],
  },
  "Ripper demons": {
    verdict: "prefer",
    reason:
      "About 700k XP/hr with an upgraded Darklight; Prefer. Ripper claws and binding contracts.",
    feeds: [],
    fastest: {
      where: "Ripper Demon cave, or the Wilderness for more XP",
      site: site("Ripper Demon cave", "Ripper_Demon", 5155, 7575, 0, 687),
      style: "melee",
      aoe: false,
      notes:
        "Dodge the instant-kill attack; it gets dangerous below half health.",
    },
    sources: [TRAINING, IRONMAN, page("Ripper Demon")],
  },
  "Soul devourers": {
    verdict: "prefer",
    reason:
      "About 680k XP/hr and laid-back loot; Prefer. Corrupted gems and vital sparks.",
    feeds: [],
    fastest: {
      where:
        "Sophanem Slayer Dungeon: salawa, feline, scarab or crocodile akhs",
      site: site(
        "Sophanem Slayer Dungeon salawa akhs",
        "Salawa_akh",
        3334,
        9172,
        0,
        718,
      ),
      style: "melee",
      aoe: true,
      notes:
        "Needs a Feather of Ma'at. Halberd plus aggression potion; skip gorilla akhs.",
    },
    sources: [TRAINING, page("Salawa akh")],
  },
  "Shadow creatures": {
    verdict: "prefer",
    reason: "About 680k XP/hr at manifest shadows; Prefer.",
    feeds: [],
    fastest: {
      where:
        "Manifest shadows in the Amlodd district of Prifddinas, or five in your Sunken Pyramid (99 Slayer)",
      site: site(
        "Prifddinas manifest shadows",
        "Manifest_shadow",
        2178,
        3370,
        0,
        28,
      ),
      style: "melee",
      aoe: true,
      notes: "Aggression potion; easy to get overwhelmed.",
    },
    sources: [TRAINING, page("Manifest shadow")],
  },
  "Nightmare creatures": {
    verdict: "prefer",
    reason:
      "About 650k XP/hr, and nightmare gauntlets drop 4x more often on task (1/1,024 against 1/4,096); Prefer.",
    feeds: ["Summoning"],
    fastest: {
      where: "Freneskae (Ritual Site), or your Sunken Pyramid at 99 Slayer",
      style: "melee",
      aoe: false,
      notes:
        "Halberd; their ball special can kill an inattentive player. Off unless toggled on (50 points).",
    },
    sources: [TRAINING, IRONMAN, page("Nightmare creature")],
  },
  "Creatures of the Lost Grove": {
    verdict: "prefer",
    reason:
      "About 610k XP/hr at moss golems; Prefer. Cinderbane gloves and ritual shards drop far more often on task.",
    feeds: [],
    fastest: {
      where: "Moss golems or bulbous crawlers in the Lost Grove",
      site: site("Lost Grove moss golems", "Moss_golem", 2007, 3100, 0, 28),
      style: "magic",
      aoe: true,
      notes:
        "Hits can exceed 3,500; Enhanced Devoted helps. Vinecrawlers give the best drops but least XP.",
    },
    sources: [TRAINING, IRONMAN, page("Moss golem")],
  },
  "Acheron mammoths": {
    verdict: "prefer",
    reason: "About 600k XP/hr and profitable; Prefer.",
    feeds: [],
    fastest: {
      where: "Mammoth iceberg",
      site: site("Mammoth iceberg", "Acheron_mammoth", 2500, 4023, 1, 28),
      style: "melee",
      aoe: false,
      notes:
        "Soul Split and stab weapons; dodge the charge and ranged attacks.",
    },
    sources: [TRAINING, page("Acheron mammoth")],
  },
  "Corrupted creatures": {
    verdict: "prefer",
    reason:
      "About 580k XP/hr at workers; Prefer. Corrupted gems drop only on task.",
    feeds: [],
    fastest: {
      where: "Sophanem Slayer Dungeon: corrupted workers, scorpions or scarabs",
      site: site(
        "Sophanem Slayer Dungeon corrupted workers",
        "Corrupted_worker",
        3370,
        9175,
        0,
        718,
      ),
      style: "melee",
      aoe: true,
      notes:
        "Needs a Feather of Ma'at. Aggression potion; heal with Soul Split or vampyrism.",
    },
    sources: [TRAINING, IRONMAN, page("Corrupted worker")],
  },
  Elves: {
    verdict: "prefer",
    reason: "About 560k XP/hr at Iorwerth scouts and guards; Prefer.",
    feeds: [],
    fastest: {
      where: "Iorwerth scouts and guards in Prifddinas",
      site: site(
        "Prifddinas Iorwerth scouts",
        "Iorwerth_scout",
        2190,
        3327,
        0,
        28,
        "Prifddinas needs Plague's End.",
      ),
      style: "melee",
      aoe: true,
      notes:
        "Halberd; extra XP while the Voice of Seren is on. They stun and disable prayers.",
    },
    sources: [TRAINING, page("Iorwerth scout")],
  },
  "Living wyverns": {
    verdict: "prefer",
    reason: "About 530k XP/hr and moderately profitable; Prefer.",
    feeds: ["Prayer"],
    fastest: {
      where: "Asgarnian Ice Dungeon",
      site: site(
        "Asgarnian Ice Dungeon living wyverns",
        "Living_wyvern",
        5154,
        7528,
        0,
        686,
      ),
      style: "melee",
      aoe: false,
      notes: "Stay in melee range; warm up at a fire before 90% freeze.",
    },
    sources: [TRAINING, page("Living wyvern")],
  },
  "Crystal shapeshifters": {
    verdict: "prefer",
    reason: "About 500k XP/hr with fairly valuable drops; Prefer.",
    feeds: [],
    fastest: {
      where: "Tarddiad, or five in your Sunken Pyramid (99 Slayer)",
      site: site(
        "Tarddiad crystal shapeshifters",
        "Crystal_shapeshifter",
        4131,
        6562,
        0,
        692,
      ),
      style: "melee",
      aoe: true,
      notes:
        "Halberd and aggression potion; they switch to your weakest style. Watch for bleeds.",
    },
    sources: [TRAINING, page("Crystal shapeshifter")],
  },
  "Greater demons": {
    verdict: "prefer",
    reason:
      "Prefer only if you kill berserker demons, ash lords or K'ril (up to 1M XP/hr); otherwise skip it.",
    feeds: ["Prayer"],
    fastest: {
      where: "Berserker demons in the Wilderness, or K'ril Tsutsaroth",
      style: "ranged",
      aoe: false,
      notes:
        "Berserkers can be safespotted on the slope north of the Dragonkin Laboratory path.",
    },
    sources: [
      TRAINING,
      IRONMAN,
      page("Berserker demon"),
      page("Greater demon"),
    ],
  },
  Airut: {
    verdict: "do",
    reason: "About 470k XP/hr and profitable; Do.",
    feeds: ["Prayer"],
    fastest: {
      where: "Kuradal's Dungeon, Piscatoris or Mazcab",
      style: "melee",
      aoe: false,
      notes:
        "Tier 90+ melee with a blood nihil and vampyrism; bonecrusher for Prayer.",
    },
    sources: [TRAINING, page("Airut")],
  },
  "Nodon dragonkin": {
    verdict: "do",
    reason:
      "About 450k XP/hr at artificers; Do. Resonant anima for the pontifex ring.",
    feeds: ["Prayer"],
    fastest: {
      where: "Nodon artificers at the Nodon Front",
      site: site(
        "Nodon Front artificers",
        "Nodon_artificer",
        1692,
        1231,
        0,
        735,
      ),
      style: "ranged",
      aoe: true,
      notes: "Dragonbane arrows, or air spells; siege engines speed up kills.",
    },
    sources: [TRAINING, IRONMAN, page("Nodon artificer")],
  },
  "Kal'gerion demons": {
    verdict: "do",
    reason: "About 440k XP/hr with an upgraded Darklight; Do.",
    feeds: [],
    fastest: {
      where: "The Shadow Reef, or the Kal'gerion resource dungeon",
      style: "melee",
      aoe: false,
      notes: "Very high defence; Darklight helps.",
    },
    sources: [TRAINING, page("Kal'gerion demon")],
  },
  "Abyssal demons": {
    verdict: "prefer",
    reason:
      "The Ironman guide says Prefer for the whip, wand, orb and scourge; about 400k XP/hr at demons.",
    mainNote: "The Wiki's XP table rates abyssal demons Do rather than Prefer.",
    feeds: ["Prayer"],
    fastest: {
      where: "Slayer Tower top floor, Kuradal's Dungeon or the Wilderness",
      site: site(
        "Slayer Tower abyssal demon room",
        "Abyssal_demon",
        3407,
        3548,
        2,
        28,
      ),
      style: "melee",
      aoe: true,
      notes:
        "Halberd on demons for speed; beasts (2 kills) and lords (5 kills) give more XP but hit harder.",
    },
    sources: [TRAINING, IRONMAN, page("Abyssal demon")],
  },
  "Camel warriors": {
    verdict: "do",
    reason: "About 390k XP/hr; Do, though slow kills and spread-out spawns.",
    feeds: [],
    fastest: {
      where: "Camel Warriors island",
      site: site("Camel Warriors island", "Camel_warrior", 3385, 2741, 0, 28),
      style: "melee",
      aoe: false,
      notes:
        "Desert heat unless you've done Crocodile Tears; mirages slow kills.",
    },
    sources: [TRAINING, page("Camel warrior")],
  },
  "Stalker creatures": {
    verdict: "do",
    reason:
      "About 370k XP/hr at soulgazers; Do. Fairly slow, with a hexhunter bow chance.",
    feeds: [],
    fastest: {
      where: "Soulgazers in the Stalker dungeon",
      style: "ranged",
      aoe: false,
      notes: "High health and damage; elite soulgazers use much more food.",
    },
    sources: [TRAINING, page("Soulgazer")],
  },
  Edimmu: {
    verdict: "do",
    reason: "About 360k XP/hr and very profitable; Do.",
    feeds: ["Prayer"],
    fastest: {
      where: "Edimmu resource dungeon",
      site: site(
        "Edimmu resource dungeon",
        "Edimmu",
        1360,
        4640,
        0,
        675,
        "Needs 92 Dungeoneering.",
      ),
      style: "melee",
      aoe: true,
      notes: "Halberd with a cannon; salve amulet works.",
    },
    sources: [TRAINING, page("Edimmu")],
  },
  "Ganodermic creatures": {
    verdict: "do",
    reason: "About 360k XP/hr at ganodermic beasts; Do.",
    feeds: ["Prayer"],
    fastest: {
      where:
        "Polypore Dungeon, lowest level of the east side (agility shortcut)",
      site: site(
        "Polypore Dungeon ganodermic beasts",
        "Ganodermic_beast",
        3228,
        9198,
        0,
        41,
      ),
      style: "magic",
      aoe: false,
      notes:
        "Fire spells; big bones let a bonecrusher and demon horn necklace replace prayer potions.",
    },
    sources: [TRAINING, page("Ganodermic beast")],
  },
  "Chaos giants": {
    verdict: "do",
    reason:
      "About 350k XP/hr with decent drops; Do. Herbs and a rare dragon pickaxe.",
    feeds: ["Herblore", "Prayer"],
    fastest: {
      where: "Barendir",
      style: "melee",
      aoe: true,
      notes:
        "Halberd with a cannon; bonecrusher and demon horn necklace for unlimited prayer.",
    },
    sources: [TRAINING, IRONMAN, page("Chaos giant")],
  },
  "Dark beasts": {
    verdict: "do",
    reason: "About 340k XP/hr and profitable; Do.",
    feeds: ["Prayer"],
    fastest: {
      where: "Morytania Slayer Tower dungeon (cannon allowed)",
      site: site(
        "Slayer Tower dungeon dark beasts",
        "Dark_beast",
        1185,
        4650,
        0,
        717,
      ),
      style: "ranged",
      aoe: true,
      notes:
        "Cannon works everywhere except Kuradal's Dungeon; skip aggression potions.",
    },
    sources: [TRAINING, page("Dark beast")],
  },
  "Cres's creations": {
    verdict: "do",
    reason: "About 320k XP/hr; Do.",
    feeds: [],
    fastest: {
      where: "Automatons in the Guthixian ruins",
      site: site(
        "Guthixian ruins automatons",
        "Automaton_guardian",
        1831,
        5981,
        0,
        647,
      ),
      style: "ranged",
      aoe: false,
      notes:
        "Avoid AoE abilities: any automaton you target starts its special attack timer.",
    },
    sources: [TRAINING, page("Automaton guardian")],
  },
  "Ice strykewyrms": {
    verdict: "do",
    reason: "About 310k XP/hr; Do.",
    feeds: [],
    fastest: {
      where: "Ice strykewyrm cave",
      site: site("Ice strykewyrm cave", "Ice_strykewyrm", 3423, 5667, 0, 289),
      style: "magic",
      aoe: false,
      notes: "Fire spells with a fire, kiln or igneous cape for double damage.",
    },
    sources: [TRAINING, page("Ice strykewyrm")],
  },
  Dinosaurs: {
    verdict: "prefer",
    reason:
      "The Ironman guide says Prefer: dinosaur bones, totem and camp parts; about 360k XP/hr at ferals.",
    mainNote: "The Wiki's XP table rates dinosaurs Do rather than Prefer.",
    feeds: ["Prayer"],
    fastest: {
      where: "Feral or venomous dinosaurs in northern Anachronia",
      site: site(
        "Northern Anachronia feral dinosaurs",
        "Feral_dinosaur",
        3991,
        4440,
        0,
        28,
      ),
      style: "melee",
      aoe: true,
      notes:
        "Halberd, cannon and aggression potion; pray melee. Skip brutish and ripper dinosaurs.",
    },
    sources: [TRAINING, IRONMAN, page("Feral dinosaur")],
  },
  Dragons: {
    verdict: "prefer",
    reason:
      "The Ironman guide says Prefer; worth it when you can kill hydrix dragons (about 1.4M XP/hr).",
    mainNote:
      "The Wiki's XP table rates dragons Do, and Prefer only for hydrix dragons.",
    feeds: ["Prayer"],
    fastest: {
      where:
        "Hydrix dragons in the Gemstone cavern (101 Slayer, Shilo Village, Hard Karamja rewards); or the King/Queen Black Dragon",
      style: "ranged",
      aoe: false,
      notes:
        "Antifires; bonecrusher and demon horn necklace for unlimited prayer.",
    },
    sources: [TRAINING, IRONMAN],
  },
  "Vile blooms": {
    verdict: "do",
    reason:
      "About 320k XP/hr at lampenflora; Do. Blast diffusion boots drop twice as often on task (1/512 against 1/1,024).",
    feeds: [],
    fastest: {
      where: "Lampenflora on Anachronia",
      site: site("Anachronia lampenflora", "Lampenflora", 4066, 4179, 0, 28),
      style: "magic",
      aoe: true,
      notes:
        "Fire spells; kill before they spawn healers (6 auto attacks). Pray magic.",
    },
    sources: [TRAINING, IRONMAN, page("Lampenflora")],
  },
  Strykewyrms: {
    verdict: "prefer",
    reason:
      "The Ironman guide says Prefer: Slayer helmet parts, and ice strykewyrms give good XP.",
    mainNote:
      "The Wiki's XP table rates the strykewyrm cluster Do rather than Prefer.",
    feeds: [],
    fastest: {
      where:
        "Ice strykewyrm cave (93 Slayer, plus a fire cape or the 2,000-point unlock)",
      site: site("Ice strykewyrm cave", "Ice_strykewyrm", 3423, 5667, 0, 289),
      style: "magic",
      aoe: false,
      notes: "Fire spells with a fire, kiln or igneous cape.",
    },
    sources: [TRAINING, IRONMAN, page("Ice strykewyrm")],
  },
  "Creatures of Daemonheim": {
    verdict: "do",
    reason:
      "Do if you kill edimmu or Kal'gerion demons, which both count; frost dragons count too.",
    feeds: ["Prayer"],
    fastest: {
      where:
        "Edimmu resource dungeon (90 Slayer, Plague's End, 92 Dungeoneering), or Kal'gerion demons (90 Slayer, 90 Dungeoneering)",
      site: site(
        "Edimmu resource dungeon",
        "Edimmu",
        1360,
        4640,
        0,
        675,
        "Needs 92 Dungeoneering.",
      ),
      style: "melee",
      aoe: true,
      notes: "Halberd with a cannon on edimmu.",
    },
    sources: [TRAINING, page("Edimmu"), page("Frost dragon")],
  },
  Demons: {
    verdict: "prefer",
    reason:
      "The Ironman guide says Prefer: ashes, plus abyssal or ripper demons for XP (about 700k/hr).",
    mainNote:
      "The Wiki says to prefer demons only from 96 Slayer, as an extra ripper demon roll.",
    feeds: ["Prayer"],
    fastest: {
      where:
        "Ripper demons (96 Slayer), abyssal demons (85) or Kal'gerion demons (90)",
      style: "melee",
      aoe: false,
      notes: "Any demon counts, but only those three are fast.",
    },
    sources: [TRAINING, IRONMAN],
  },
  Vyrewatch: {
    verdict: "prefer",
    reason:
      "The Ironman guide says Prefer: herbs, seeds, a dragon spear chance and Sunspear Prayer XP.",
    mainNote: "The Wiki's XP table rates Vyrewatch Skip (about 280k XP/hr).",
    feeds: ["Herblore", "Farming", "Prayer", "Firemaking"],
    fastest: {
      where: "Darkmeyer",
      site: site("Darkmeyer vyrewatch", "Vyrelord", 3601, 3350, 0, 28),
      style: "magic",
      aoe: false,
      notes:
        "Sunspear, Ivandis flail or blisterwood weapon required. Endlessly aggressive.",
    },
    sources: [TRAINING, IRONMAN, page("Vyrelord")],
  },
  "Celestial dragons": {
    verdict: "skip",
    reason:
      "About 270k XP/hr with scattered spawns and a timestop mechanic; Skip.",
    feeds: ["Prayer"],
    fastest: {
      where: "Dragontooth Island resource dungeon",
      style: "ranged",
      aoe: false,
      notes:
        "Fight in melee distance with a super antifire; no aggression potions.",
    },
    sources: [TRAINING, page("Celestial dragon")],
  },
  Muspah: {
    verdict: "skip",
    reason: "About 270k XP/hr; Skip. Off unless you toggled it on (50 points).",
    feeds: [],
    fastest: {
      where: "Muspah spawns",
      style: "magic",
      aoe: false,
      notes: "Blood Barrage: muspah take double damage from Ancient spells.",
    },
    sources: [TRAINING],
  },
  "Rune dragons": {
    verdict: "skip",
    reason:
      "About 200k XP/hr and slow, though every kill drops reinforced dragon bones; Skip.",
    feeds: ["Prayer"],
    fastest: {
      where: "Mount Firewake",
      site: site(
        "Mount Firewake rune dragons",
        "Rune_dragon",
        4754,
        6069,
        0,
        679,
      ),
      style: "ranged",
      aoe: false,
      notes: "Dragonbane ammunition is mandatory.",
    },
    sources: [TRAINING, page("Rune dragon")],
  },
  "Black dragons": {
    verdict: "skip",
    reason:
      "About 180k XP/hr; Skip unless you kill the King or Queen Black Dragon.",
    feeds: ["Prayer"],
    fastest: {
      where: "Queen Black Dragon, or Taverley Dungeon",
      site: site(
        "Taverley Dungeon black dragons",
        "Black_dragon",
        2835,
        9824,
        0,
        17,
      ),
      style: "ranged",
      aoe: false,
      notes: "Bring dragonfire protection. Weak to bolts.",
    },
    sources: [TRAINING, page("Black dragon")],
  },
  Gargoyles: {
    verdict: "skip",
    reason:
      "About 180k XP/hr; Skip. Fast and easy, though, if you're short on points.",
    feeds: [],
    fastest: {
      where: "Slayer Tower top floor",
      site: site("Slayer Tower gargoyle room", "Gargoyle", 3440, 3556, 2, 28),
      style: "magic",
      aoe: true,
      notes:
        "Needs a rock hammer, upgraded Darklight or the quick-kill unlock. Water spells; aggression potions.",
    },
    sources: [TRAINING, page("Gargoyle")],
  },
  Waterfiends: {
    verdict: "skip",
    reason:
      "About 160k XP/hr; Skip, unless you need crimson charms for Summoning.",
    feeds: ["Summoning"],
    fastest: {
      where:
        "Ancient Cavern, Chaos Tunnels or the Wilderness (extra Slayer XP there)",
      style: "ranged",
      aoe: false,
      notes: "Weak to bolts; they hit fairly hard.",
    },
    sources: [TRAINING, IRONMAN, page("Waterfiend")],
  },
  "Steel dragons": {
    verdict: "skip",
    reason: "About 160k XP/hr; Skip.",
    feeds: ["Prayer"],
    fastest: {
      where: "Brimhaven Dungeon, Kuradal's Dungeon or Ghorrock",
      style: "magic",
      aoe: true,
      notes: "Water spells with aggression potions.",
    },
    sources: [TRAINING, page("Steel dragon")],
  },
  "Iron dragons": {
    verdict: "skip",
    reason: "About 140k XP/hr; Skip.",
    feeds: ["Prayer"],
    fastest: {
      where: "Brimhaven Dungeon or Kuradal's Dungeon",
      style: "magic",
      aoe: true,
      notes: "Water spells with aggression potions.",
    },
    sources: [TRAINING, page("Iron dragon")],
  },
  "Mithril dragons": {
    verdict: "skip",
    reason:
      "About 140k XP/hr; Skip. Duradel's 4-8 kills are quick enough to just do for points.",
    feeds: ["Prayer"],
    fastest: {
      where: "Ancient Cavern",
      site: site(
        "Ancient Cavern mithril dragons",
        "Mithril_dragon",
        167,
        95,
        0,
        36,
      ),
      style: "magic",
      aoe: false,
      notes: "Earth spells; always aggressive, so no potion needed.",
    },
    sources: [TRAINING, page("Mithril dragon")],
  },
  Kalphite: {
    verdict: "do",
    reason:
      "The Ironman guide says Do: herbs, herb seeds and blue charms from exiled kalphites.",
    mainNote:
      "The Wiki's XP table rates kalphite Skip unless you kill the Kalphite King or Queen.",
    feeds: ["Herblore", "Farming", "Summoning"],
    fastest: {
      where: "Exiled Kalphite Hive",
      site: site(
        "Exiled Kalphite Hive",
        "Exiled_kalphite_marauder",
        109,
        27,
        0,
        45,
      ),
      style: "magic",
      aoe: false,
      notes: "Water spells; fairly fast at exiled kalphites.",
    },
    sources: [TRAINING, IRONMAN, page("Exiled kalphite marauder")],
  },
  "Ascension members": {
    verdict: "do",
    reason:
      "The Ironman guide says Do: keystones, Ascension grips and crossbow parts.",
    mainNote:
      "The Wiki's XP table rates it Skip (about 100k XP/hr) unless you kill rorarius, capsarius or legiones.",
    feeds: [],
    fastest: {
      where: "Rorarius at the Monastery of Ascension",
      site: site("Monastery of Ascension", "Rorarius", 1076, 674, 0, 42),
      style: "ranged",
      aoe: true,
      notes:
        "Aggression potions; gladius and scutarius are slower but drop more.",
    },
    sources: [TRAINING, IRONMAN, page("Rorarius")],
  },
  "Adamant dragons": {
    verdict: "do",
    reason:
      "The Ironman guide says Do: the weakest dragon to drop reinforced dragon bones.",
    mainNote:
      "The Wiki's XP table rates adamant dragons Skip (about 100k XP/hr).",
    feeds: ["Prayer"],
    fastest: {
      where: "Adamant dragon dungeon",
      site: site(
        "Adamant dragon dungeon",
        "Adamant_dragon",
        4513,
        6024,
        0,
        680,
      ),
      style: "magic",
      aoe: false,
      notes: "Air spells; always aggressive.",
    },
    sources: [TRAINING, IRONMAN, page("Adamant dragon")],
  },
  Dagannoth: {
    verdict: "skip",
    reason: "About 70k XP/hr; Skip unless you kill the Dagannoth Kings.",
    feeds: [],
    fastest: {
      where: "Dagannoth Kings, or the Waterbirth Island Dungeon",
      style: "melee",
      aoe: false,
      notes: "Dagannoth are weak to stab and earth.",
    },
    sources: [TRAINING, page("Dagannoth")],
  },
  Aviansies: {
    verdict: "skip",
    reason: "About 50k XP/hr; Skip unless you kill Kree'arra (about 250k/hr).",
    feeds: [],
    fastest: {
      where: "God Wars Dungeon, or Kree'arra",
      site: site("God Wars Dungeon aviansies", "Aviansie", 2857, 5268, 0, 15),
      style: "ranged",
      aoe: false,
      notes: "Kree and all his minions count as aviansies.",
    },
    sources: [TRAINING, page("Aviansie")],
  },
  Nechryael: {
    verdict: "do",
    reason:
      "The Ironman guide says Do: fast, with herb seeds, infernal ashes and rune salvage.",
    mainNote:
      "The Wiki's XP table rates nechryael Block / Skip (about 240k XP/hr).",
    feeds: ["Farming", "Prayer"],
    fastest: {
      where: "Slayer Tower top floor, or the Chaos Tunnels",
      site: site("Slayer Tower nechryael", "Nechryael", 3409, 3574, 2, 28),
      style: "melee",
      aoe: true,
      notes: "Aggression potions; weak to crush.",
    },
    sources: [TRAINING, IRONMAN, page("Nechryael")],
  },
  Grotworms: {
    verdict: "skip",
    reason:
      "About 200k XP/hr with mediocre drops; Skip. Laniakea never assigns it, so save the block.",
    feeds: ["Prayer"],
    fastest: {
      where: "Grotworm Lair",
      site: site("Grotworm Lair", "Mature_grotworm", 1141, 6252, 0, 43),
      style: "ranged",
      aoe: false,
      notes: "Bonecrusher and demon horn necklace keep prayer up.",
    },
    sources: [TRAINING, page("Mature grotworm")],
  },
  "Lava strykewyrms": {
    verdict: "block",
    reason:
      "About 200k XP/hr, slow, and only in the Wilderness or Dragonkin Laboratory; Block.",
    feeds: [],
    fastest: {
      where: "South of the Lava Maze (level 35-40 Wilderness)",
      site: site(
        "Lava Maze lava strykewyrms",
        "Lava_strykewyrm",
        3042,
        3804,
        0,
        28,
      ),
      style: "ranged",
      aoe: false,
      notes: "Wilderness: take only what you can lose.",
    },
    sources: [TRAINING, page("Lava strykewyrm")],
  },
  "Black demons": {
    verdict: "block",
    reason: "About 250k XP/hr with poor drops; the Wiki says always block it.",
    feeds: [],
    fastest: {
      where: "Taverley Dungeon",
      site: site(
        "Taverley Dungeon black demons",
        "Black_demon",
        2862,
        9776,
        0,
        17,
      ),
      style: "ranged",
      aoe: false,
      notes: "Weak to bolts.",
    },
    sources: [TRAINING, page("Black demon")],
  },
  "Mutated jadinkos": {
    verdict: "block",
    reason:
      "About 130k XP/hr; Block. Every master from Sumona to Laniakea assigns it.",
    feeds: [],
    fastest: {
      where: "Jadinko Lair",
      site: site("Jadinko Lair", "Mutated_jadinko_male", 3059, 9234, 0, 566),
      style: "magic",
      aoe: false,
      notes: "Fast but lacklustre XP.",
    },
    sources: [TRAINING, page("Mutated jadinko male")],
  },
  TzHaar: {
    verdict: "skip",
    reason:
      "About 90k XP/hr with spread-out spawns; Skip. Laniakea never assigns it, so save the block.",
    feeds: [],
    fastest: {
      where: "TzHaar City",
      site: site("TzHaar City", "TzHaar-Ket", 4722, 5116, 0, 12),
      style: "magic",
      aoe: false,
      notes: "Water spells.",
    },
    sources: [TRAINING, page("TzHaar-Ket")],
  },
  "Desert strykewyrms": {
    verdict: "do",
    reason:
      "The Ironman guide says Do: focus sights drop far more often on task, for the full Slayer helmet.",
    mainNote:
      "The Wiki's XP table rates it Block / Skip (about 80k XP/hr); skip rather than block, as Laniakea never assigns it.",
    feeds: ["Herblore"],
    fastest: {
      where: "East of Al Kharid",
      site: site(
        "Desert strykewyrms east of Al Kharid",
        "Desert_strykewyrm",
        3375,
        3158,
        0,
        28,
      ),
      style: "ranged",
      aoe: false,
      notes: "Strictly one at a time.",
    },
    sources: [TRAINING, IRONMAN, page("Desert strykewyrm")],
  },
  Glacors: {
    verdict: "skip",
    reason:
      "Slow kills and poor XP; Skip, unless you still want the glacor boots or Armadyl shards.",
    feeds: ["Summoning"],
    fastest: {
      where: "Glacor Cave, or the Glacor Front",
      site: site("Glacor Cave", "Glacor", 4187, 5713, 0, 450),
      style: "magic",
      aoe: false,
      notes:
        "Fire spells deal double damage. Off unless you toggled it on (50 points).",
    },
    sources: [TRAINING, IRONMAN, page("Glacor")],
  },
  "Tormented demons": {
    verdict: "do",
    reason:
      "The Ironman guide says Do: the only monster source of several dragon items, including limbs.",
    mainNote:
      "The Wiki's XP table rates it Block / Skip (about 130k XP/hr); leave it toggled off.",
    feeds: [],
    fastest: {
      where:
        "Ancient Guthix Temple, or your Sunken Pyramid in Legacy Mode (99 Slayer)",
      site: site(
        "Ancient Guthix Temple",
        "Tormented_demon",
        2602,
        5737,
        0,
        177,
      ),
      style: "any",
      aoe: false,
      notes:
        "They switch prayers, so bring switches. Off unless toggled on (50 points).",
    },
    sources: [TRAINING, IRONMAN, page("Tormented demon")],
  },
  Nihil: {
    verdict: "skip",
    reason:
      "About 100k XP/hr unless you chin them (about 327k); Skip, or Do with chinchompas.",
    feeds: [],
    fastest: {
      where: "Nihil spawns",
      style: "ranged",
      aoe: true,
      notes:
        "Chinchompas; dangerous to aggro more than one at a time. Off unless toggled on (50 points).",
    },
    sources: [TRAINING],
  },
  Aquanites: {
    verdict: "block",
    reason:
      "About 50k XP/hr with poor drops; Block at Sumona and Duradel, leave it toggled off from Kuradal.",
    feeds: ["Farming"],
    fastest: {
      where: "Fremennik Slayer Dungeon",
      site: site(
        "Fremennik Slayer Dungeon aquanites",
        "Aquanite",
        2724,
        9973,
        0,
        5,
      ),
      style: "melee",
      aoe: false,
      notes: "A seedicide turns their seed drops into some Farming XP.",
    },
    sources: [TRAINING, page("Aquanite")],
  },
};

// The one covered task whose assignment page isn't "<name> (Slayer assignment)" (the imported `wiki` field).
// Slayer XP/hr from the Assignment summary on https://runescape.wiki/w/Slayer_training (checked 2026-12-15). Where
// the Wiki gives several methods, the figure is the one each verdict advises.
const XP_HOUR: Record<string, number> = {
  "Gemstone dragons": 1_400_000,
  "Ripper demons": 700_000,
  "Soul devourers": 680_000,
  "Shadow creatures": 680_000,
  "Nightmare creatures": 650_000,
  "Creatures of the Lost Grove": 610_000,
  "Acheron mammoths": 600_000,
  "Corrupted creatures": 580_000,
  Elves: 560_000,
  "Living wyverns": 530_000,
  "Crystal shapeshifters": 500_000,
  "Greater demons": 400_000,
  Airut: 470_000,
  "Nodon dragonkin": 450_000,
  "Kal'gerion demons": 440_000,
  "Abyssal demons": 400_000,
  "Camel warriors": 390_000,
  "Stalker creatures": 370_000,
  Edimmu: 360_000,
  "Ganodermic creatures": 360_000,
  "Chaos giants": 350_000,
  "Dark beasts": 340_000,
  "Cres's creations": 320_000,
  "Ice strykewyrms": 310_000,
  Dinosaurs: 360_000,
  Dragons: 1_400_000,
  "Vile blooms": 320_000,
  "Creatures of Daemonheim": 440_000,
  Demons: 700_000,
  Vyrewatch: 280_000,
  "Celestial dragons": 270_000,
  Muspah: 270_000,
  "Rune dragons": 200_000,
  "Black dragons": 180_000,
  Gargoyles: 180_000,
  Waterfiends: 160_000,
  "Steel dragons": 160_000,
  "Iron dragons": 140_000,
  "Mithril dragons": 140_000,
  Kalphite: 130_000,
  "Ascension members": 100_000,
  "Adamant dragons": 100_000,
  Dagannoth: 70_000,
  Aviansies: 50_000,
  Nechryael: 240_000,
  Grotworms: 200_000,
  "Lava strykewyrms": 200_000,
  "Black demons": 250_000,
  "Mutated jadinkos": 130_000,
  TzHaar: 90_000,
  "Desert strykewyrms": 80_000,
  Glacors: 300_000,
  "Tormented demons": 130_000,
  Nihil: 100_000,
  Aquanites: 50_000,
};

const ASSIGNMENT_PAGES: Record<string, string> = {
  "Creatures of Daemonheim": "Creatures of Daemonheim",
};

export const SLAYER_VERDICTS: Readonly<Record<string, TaskVerdict>> =
  Object.fromEntries(
    Object.entries(DRAFTS).map(([name, draft]) => [
      name,
      {
        ...draft,
        ...(XP_HOUR[name] ? { xpHour: XP_HOUR[name] } : {}),
        checked: draft.checked ?? CHECKED,
        // Every verdict also cites its own assignment page, which lists the monsters that count.
        sources: [
          page(ASSIGNMENT_PAGES[name] ?? `${name} (Slayer assignment)`),
          ...(draft.sources ?? []),
        ],
      },
    ]),
  );

// Blocks cost 100 points and one slot per 50 quest points (eight at most, shared by the account); a cancel costs 30
// (https://runescape.wiki/w/Slayer_assignment). Blocked tasks follow the Wiki's Assignment summary.
const BLOCK = {
  "Black demons": "Poor XP and drops; the Wiki says always block it.",
  "Lava strykewyrms":
    "Slow, and only in the Wilderness or Dragonkin Laboratory.",
  "Mutated jadinkos":
    "About 130k XP/hr, and every master from here on assigns it.",
  Aquanites:
    "About 50k XP/hr; this master can't have it toggled off, so block it.",
};
const SKIP = {
  Grotworms:
    "Poor XP; skip rather than block, since Laniakea never assigns it.",
  TzHaar:
    "Spread-out spawns; skip rather than block, since Laniakea never assigns it.",
  Gargoyles: "Slow XP, but quick: just do it when you're low on points.",
  Dagannoth: "Slow unless you kill the Dagannoth Kings.",
  Aviansies: "Slow unless you kill Kree'arra.",
  "Celestial dragons": "Slow, scattered spawns.",
  "Black dragons": "Slow unless you kill the King or Queen Black Dragon.",
  "Rune dragons": "Slow, and needs dragonbane ammunition.",
  "Steel dragons": "Low XP.",
  "Iron dragons": "Low XP.",
  Waterfiends: "Low XP; keep it only if you need crimson charms.",
  Muspah: "Leave it toggled off; it's off unless you paid 50 points.",
  Nihil: "Leave it toggled off unless you chin them.",
  Glacors: "Leave it toggled off unless you want the boots or Armadyl shards.",
  Aquanites: "Leave it toggled off; it's off unless you paid 50 points.",
  "Mithril dragons": "Low XP but fast: just do it when you're low on points.",
};
// Prefer slots: 100 points each, one per 50 quest points, eight at most (https://runescape.wiki/w/Slayer_assignment).
// Ranked by the Assignment summary's XP rate; where a master has more than eight candidates, the last slot goes to
// abyssal demons for the Ironman guide's uniques (at Laniakea the Demons cluster, ranked third, already covers them).
// Tasks above your Slayer level never come up, so pass over them in the list.
const PREFER = {
  "Gemstone dragons":
    "The Wiki's fastest task: about 1.4M XP/hr at hydrix dragons (101 Slayer), or 400k at dragonstone dragons from 95.",
  "Ripper demons":
    "About 700k XP/hr, with ripper claws and binding contracts (96 Slayer).",
  Demons:
    "From 96 Slayer the Wiki says to prefer it as an extra ripper demon roll.",
  "Soul devourers":
    "About 680k XP/hr with laid-back loot and vital sparks (105 Slayer).",
  "Shadow creatures": "About 680k XP/hr at manifest shadows.",
  "Nightmare creatures":
    "About 650k XP/hr, and nightmare gauntlets drop 4x more often on task (1/1,024 against 1/4,096); toggle it on first.",
  "Creatures of the Lost Grove":
    "About 610k XP/hr; cinderbane gloves and ritual shards drop far more often on task.",
  "Acheron mammoths": "About 600k XP/hr and profitable (96 Slayer).",
  "Corrupted creatures":
    "About 580k XP/hr; corrupted gems drop only on task (88 Slayer).",
  Elves: "About 560k XP/hr at Iorwerth elves in Prifddinas (Plague's End).",
  "Abyssal demons":
    "The Ironman guide's Prefer: the whip, wand, orb and scourge, and fast at demons (85 Slayer).",
  Vyrewatch: "The Ironman guide's Prefer: herbs, seeds and Sunspear Prayer XP.",
  "Greater demons":
    "Only if you kill berserker demons, ash lords or K'ril; otherwise leave it.",
};
const blocks = (
  block: (keyof typeof BLOCK)[],
  skip: (keyof typeof SKIP)[],
  prefer: (keyof typeof PREFER)[],
): MasterBlocks => ({
  block: block.map((task) => ({ task, reason: BLOCK[task] })),
  skip: skip.map((task) => ({ task, reason: SKIP[task] })),
  prefer: prefer.map((task) => ({ task, reason: PREFER[task] })),
  checked: CHECKED,
  sources: [TRAINING, IRONMAN, ASSIGNMENT],
});

/**
 * Per members master: the tasks to block first, the ones to cancel when you have points, and the ranked prefers.
 * Vannaka, Mazchna and Chaeldar assign no task the Wiki says to block, and none of Vannaka's or Mazchna's tasks is
 * worth a prefer slot.
 */
export const SLAYER_BLOCKS: Readonly<Record<string, MasterBlocks>> = {
  vannaka: blocks([], ["Grotworms"], []),
  mazchna: blocks([], ["Grotworms"], []),
  chaeldar: blocks(
    [],
    ["Gargoyles", "Grotworms", "Dagannoth"],
    ["Elves", "Vyrewatch"],
  ),
  sumona: blocks(
    ["Aquanites", "Black demons", "Mutated jadinkos"],
    ["Grotworms", "Gargoyles", "Dagannoth", "Iron dragons", "Aviansies"],
    [
      "Soul devourers",
      "Corrupted creatures",
      "Elves",
      "Abyssal demons",
      "Vyrewatch",
      "Greater demons",
    ],
  ),
  duradel: blocks(
    ["Black demons", "Aquanites", "Mutated jadinkos"],
    [
      "Grotworms",
      "Gargoyles",
      "Dagannoth",
      "Waterfiends",
      "Celestial dragons",
      "Black dragons",
      "Steel dragons",
      "Iron dragons",
      "Mithril dragons",
      "Aviansies",
    ],
    ["Abyssal demons", "Vyrewatch", "Greater demons"],
  ),
  kuradal: blocks(
    ["Black demons", "Lava strykewyrms", "Mutated jadinkos"],
    [
      "Grotworms",
      "TzHaar",
      "Gargoyles",
      "Dagannoth",
      "Waterfiends",
      "Celestial dragons",
      "Black dragons",
      "Steel dragons",
      "Iron dragons",
      "Mithril dragons",
      "Aviansies",
      "Muspah",
      "Nihil",
      "Glacors",
      "Aquanites",
    ],
    [
      "Gemstone dragons",
      "Ripper demons",
      "Soul devourers",
      "Nightmare creatures",
      "Acheron mammoths",
      "Corrupted creatures",
      "Elves",
      "Abyssal demons",
    ],
  ),
  morvran: blocks(
    ["Black demons", "Lava strykewyrms", "Mutated jadinkos"],
    [
      "Grotworms",
      "TzHaar",
      "Gargoyles",
      "Dagannoth",
      "Waterfiends",
      "Celestial dragons",
      "Black dragons",
      "Rune dragons",
      "Steel dragons",
      "Iron dragons",
      "Mithril dragons",
      "Aviansies",
      "Muspah",
      "Nihil",
      "Glacors",
      "Aquanites",
    ],
    [
      "Gemstone dragons",
      "Ripper demons",
      "Soul devourers",
      "Shadow creatures",
      "Nightmare creatures",
      "Creatures of the Lost Grove",
      "Acheron mammoths",
      "Abyssal demons",
    ],
  ),
  laniakea: blocks(
    ["Black demons", "Lava strykewyrms", "Mutated jadinkos"],
    [
      "Gargoyles",
      "Dagannoth",
      "Celestial dragons",
      "Black dragons",
      "Rune dragons",
      "Steel dragons",
      "Iron dragons",
      "Mithril dragons",
      "Aviansies",
      "Muspah",
      "Nihil",
      "Glacors",
      "Aquanites",
    ],
    [
      "Gemstone dragons",
      "Ripper demons",
      "Demons",
      "Soul devourers",
      "Shadow creatures",
      "Nightmare creatures",
      "Creatures of the Lost Grove",
      "Acheron mammoths",
    ],
  ),
};
