import type {
  ItemReference,
  SkillRecord,
  TrainingOption,
  TrainingSite,
} from "./data.ts";
import type { LocationRecord } from "./locations.ts";
import { CRAFTING } from "./skills/crafting.ts";
import { FARMING } from "./skills/farming.ts";
import { HERBLORE } from "./skills/herblore.ts";
import { HUNTER } from "./skills/hunter.ts";

// Sources: https://runescape.wiki/w/Free-to-play_Cooking_training and /w/Taverley
// /w/Free-to-play_Woodcutting_training and /w/Fletching (2026 re-tiered levels)
// /w/Free-to-play_Firemaking_training and /w/Free-to-play_Crafting_training
// /w/Unfinished_potions, /w/Potato_patch, /w/Falador_farm and /w/Bird_snare
// /w/Taverley_Hunter_area, /w/Feldip_Hunter_area and /w/Free-to-play
const ARTISAN_BASE = [
  {
    name: "Cooking",
    category: "Artisan",
    icon: "Cooking-icon.png",
    goal: 99,
    description:
      "Cook your catch into food; the required Cooking level and the level needed to catch it are not always the same.",
    payoff: "Prepare food for combat and quests.",
    wiki: "Cooking",
    trainingWiki: "Free-to-play Cooking training",
    membersNote:
      "Cooking is available throughout free play; members have additional foods and training spots.",
  },
  {
    name: "Woodcutting",
    category: "Gathering",
    icon: "Woodcutting-icon.png",
    goal: 110,
    description:
      "Cut trees for materials used in Firemaking and Fletching; current tree tiers differ from older guides.",
    payoff: "Supply logs and unlock higher-tier trees.",
    wiki: "Woodcutting",
    trainingWiki: "Free-to-play Woodcutting training",
    membersNote:
      "Free players can train to 110 with yews or other accessible trees, but cannot cut magic or eternal magic trees.",
  },
  {
    name: "Fletching",
    category: "Artisan",
    icon: "Fletching-icon.png",
    goal: 110,
    description:
      "Shape logs into bows and prepare ammunition; Fletching is a full free-to-play skill.",
    payoff: "Make ranged weapons and ammunition from gathered materials.",
    wiki: "Fletching",
    trainingWiki: "Free-to-play Fletching training",
    membersNote:
      "Free players can train to 110 using acadia bows, but yew and higher bows are members-only and late progression is slower.",
  },
  {
    name: "Firemaking",
    category: "Artisan",
    icon: "Firemaking-icon.png",
    goal: 110,
    description:
      "Light fires or feed a bonfire with logs gathered through Woodcutting.",
    payoff: "Make cooking fires and unlock higher-tier burning materials.",
    wiki: "Firemaking",
    trainingWiki: "Free-to-play Firemaking training",
    membersNote:
      "Free players can burn self-cut yews through 110; members can gather magic and eternal magic logs.",
  },
] satisfies Omit<SkillRecord, "stages" | "maxLevel">[];

// Ranges are half-open, except that the final range includes the skill cap.
// Coordinates from the linked Wiki NPC/ObjectLocLine entries, not town centres.
const site = (
  label: string,
  wiki: string,
  x: number,
  y: number,
  access?: string,
  image?: string,
) => ({ label, wiki, map: { x, y, plane: 0 as const }, access, image });
const cookingRange = site(
  "Lumbridge Castle cooking range",
  "Cooking range (Lumbridge Castle)",
  3212,
  3215,
  "Cook's Assistant",
);
const optionSites: Record<string, TrainingSite[]> = {
  trees: [
    site(
      "Varrock dying trees",
      "Dying tree",
      3219,
      3373,
      undefined,
      "Dying_tree.png",
    ),
  ],
  crayfish: [cookingRange],
  trout: [cookingRange],
  lobster: [cookingRange],
  monkfish: [cookingRange],
  shark: [cookingRange],
  swordfish: [cookingRange],
  acadia: [
    site(
      "Free-play acadia west of Het's Oasis",
      "Acadia tree",
      3309,
      3247,
      "50 Woodcutting; free-play accessible",
      "Acadia_tree.png",
    ),
  ],
  harps: [
    site(
      "Ithell harmonium harps",
      "Harp",
      2132,
      3338,
      "Members; Plague's End; 75 Construction to tune",
    ),
  ],
  "oak-tree": [
    site("Taverley tree patch", "Tree patch", 2885, 3463, "Members"),
  ],
  "maple-tree": [
    site("Taverley tree patch", "Tree patch", 2885, 3463, "Members"),
  ],
  "herb-run": [site("Falador herb patch", "Herb patch", 3058, 3311, "Members")],
  "vulnerability-bomb": [
    site(
      "Anachronia Dinosaur Farm rexes",
      "Corbicula rex (player-owned farm)",
      3646,
      4294,
      "Members; raise rexes to collect bottled dinosaur roar",
      "Corbicula_rex_(player-owned_farm).png",
    ),
  ],
  "sorcery-powerburst": [
    site(
      "Anachronia Dinosaur Farm apoterrasaurs",
      "Arcane apoterrasaur (player-owned farm)",
      3646,
      4294,
      "Members; raise apoterrasaurs to collect beak snot",
      "Arcane_apoterrasaur_(player-owned_farm).png",
    ),
  ],
  allotment: [
    site(
      "Harmony Island allotment",
      "Allotment patch",
      3794,
      2835,
      "Members; The Great Brain Robbery",
    ),
  ],
  "player-farm": [
    site(
      "Manor Farm",
      "Manor Farm",
      2654,
      3361,
      "Members; 17 Farming, 20 Construction and farm tutorial",
    ),
  ],
  "dinosaur-farm": [
    site(
      "Anachronia Dinosaur Farm",
      "Anachronia Dinosaur Farm",
      3646,
      4294,
      "Members; access to Anachronia and suitable pens",
    ),
  ],
  "potion-flasks": [
    site(
      "Oo'glog red sandstone",
      "Red sandstone (rock)",
      2585,
      2874,
      "Members; 81 Mining",
      "Red_sandstone_(rock,_full).png",
    ),
  ],
  "crystal-flasks": [
    site(
      "Ithell crystal-flecked sandstone",
      "Crystal-flecked sandstone",
      2144,
      3354,
      "Members; Plague's End; 81 Mining",
      "Crystal-flecked_sandstone_(rock,_full).png",
    ),
  ],
  willow: [
    site("Draynor willows", "Willow", 3082, 3238, undefined, "Willow_tree.png"),
  ],
  maple: [
    site(
      "Gower farm maples",
      "Maple Tree",
      3248,
      3362,
      undefined,
      "Maple_tree.png",
    ),
  ],
  yew: [site("Rimmington yews", "Yew", 2925, 3228, undefined, "Yew.png")],
  oak: [site("Rimmington oaks", "Oak", 2925, 3234, undefined, "Oak_tree.png")],
  magic: [
    site(
      "Ranging Guild magic trees",
      "Magic tree",
      2690,
      3427,
      "Members",
      "Magic_tree.png",
    ),
  ],
  "eternal-magic": [
    site(
      "Piscatoris eternal magic trees",
      "Eternal magic tree",
      2325,
      3583,
      "Members",
      "Eternal_magic_tree.png",
    ),
  ],
  flax: [
    site("Burthorpe spinning wheel", "Spinning wheel", 2882, 3495),
    site("Taverley flax", "Flax", 2881, 3471, undefined, "Flax.png"),
  ],
  potatoes: [
    site(
      "Taverley potato patch",
      "Potato patch",
      2890,
      3467,
      undefined,
      "Potato_patch_(clean).png",
    ),
  ],
  "crimson-swift": [
    site(
      "Taverley crimson swifts",
      "Crimson swift",
      2922,
      3504,
      undefined,
      "Crimson_swift.png",
    ),
  ],
  wagtail: [
    site(
      "Feldip tropical wagtails",
      "Tropical wagtail",
      2510,
      2876,
      "Members",
      "Tropical_wagtail.png",
    ),
  ],
  chinchompa: [
    site(
      "Feldip carnivorous chinchompas",
      "Carnivorous chinchompa",
      2496,
      2880,
      "Members",
      "Carnivorous_chinchompa.png",
    ),
  ],
  jadinko: [
    site(
      "East Anachronia common jadinkos",
      "Common jadinko",
      4160,
      4309,
      "Members; access to Anachronia",
      "Common_jadinko.png",
    ),
  ],
  "green-salamander": [
    site(
      "Canifis green salamanders",
      "Green salamander (Hunter)",
      3532,
      3446,
      "Members; access to Canifis",
    ),
  ],
  "orange-salamander": [
    site(
      "Uzer orange salamanders",
      "Orange salamander (Hunter)",
      3402,
      3134,
      "Members; desert heat protection",
    ),
  ],
  "big-game": [
    site(
      "Arcane apoterrasaur hunting area",
      "Arcane apoterrasaur",
      3802,
      4256,
      "Members; 75 Hunter, 55 Slayer and raw shark",
    ),
  ],
};
const portableLocation =
  "Prepare this at any suitable accessible bank or open space; no fixed resource node is required.";
const option = (
  id: string,
  title: string,
  wiki: string,
  image: string,
  location: string,
  method: string,
  benefit: string,
  requirements: string[] = [],
  members = false,
  supplies: string[] = [],
  risks?: string,
  locationNote?: string,
): TrainingOption => ({
  id,
  title,
  wiki,
  image,
  locations: [location],
  method,
  benefit,
  requirements,
  members,
  supplies,
  risks,
  sites: optionSites[id] ?? [],
  locationNote,
});

const stage = (
  from: number,
  to: number,
  title: string,
  options: TrainingOption[],
  members = false,
) => ({
  from,
  to,
  title,
  options,
  members,
  supplies: [] as string[],
});

const cook = (id: string, fish: string, level: number, fishing: string) =>
  option(
    id,
    `Cook ${fish}`,
    `Raw ${fish}`,
    `Raw_${fish}.png`,
    "Lumbridge Castle",
    `Cook Raw ${fish} on a player-lit fire, or use the castle range after Cook's Assistant. Bank the successful fish.`,
    "Keep the cooked fish for combat; higher Cooking reduces burns.",
    [`${level} Cooking`, fishing],
    false,
    [`Raw ${fish}`, "Logs and Tinderbox if making your own fire"],
    "Raw fish can burn.",
    "A player-lit fire has no fixed position; the map marks the optional castle range.",
  );
const tree = (
  id: string,
  title: string,
  wiki: string,
  image: string,
  location: string,
  level: number,
  members = false,
) =>
  option(
    id,
    title,
    wiki,
    optionSites[id]?.[0]?.image ?? image,
    location,
    "Cut the trees and bank the logs for later processing.",
    "Banked logs support Fletching or Firemaking rather than being dropped.",
    [`${level} Woodcutting`],
    members,
    ["Hatchet"],
  );
const bow = (
  id: string,
  title: string,
  wiki: string,
  image: string,
  logs: string,
  level: number,
  members = false,
) =>
  option(
    id,
    title,
    wiki,
    image,
    "Lumbridge Castle",
    `Use a Knife on ${logs}, then add Bowstring to the unstrung bows.`,
    "Cutting and stringing each grant experience; the finished bows can be used or converted to coins.",
    [`${level} Fletching`],
    members,
    [logs, "Knife", "Bowstring"],
    undefined,
    portableLocation,
  );
const fire = (id: string, logs: string, level: number, members = false) =>
  option(
    id,
    `Burn ${logs}`,
    logs,
    `${logs.replaceAll(" ", "_")}.png`,
    "Lumbridge",
    `Add ${logs} to a bonfire near the bank.`,
    "Turn Woodcutting harvests into Firemaking experience and a fire for cooking.",
    [`${level} Firemaking`],
    members,
    [logs, "Tinderbox"],
    undefined,
    portableLocation,
  );
const trout = cook("trout", "trout", 15, "20 Fishing to catch trout");
const lobster = cook("lobster", "lobster", 40, "40 Fishing to catch lobster");
const swordfish = cook(
  "swordfish",
  "swordfish",
  45,
  "50 Fishing to catch swordfish",
);
const willow = tree(
  "willow",
  "Draynor willows",
  "Willow",
  "Willow_logs.png",
  "Draynor Village",
  20,
);
const maple = tree(
  "maple",
  "Varrock maples",
  "Maple tree",
  "Maple_logs.png",
  "Varrock",
  40,
);
const yew = tree(
  "yew",
  "Rimmington yews",
  "Yew",
  "Yew_logs.png",
  "Rimmington",
  70,
);
const mapleBow = bow(
  "maple-shortbow",
  "Maple shortbows",
  "Maple shortbow",
  "Maple_shortbow.png",
  "Maple logs",
  40,
);
const yewFire = fire("yew-bonfire", "Yew logs", 60);
const ARTISAN_STAGES = [
  [
    stage(1, 15, "Starter catch", [
      cook("crayfish", "crayfish", 1, "1 Fishing to catch crayfish"),
    ]),
    stage(15, 40, "River fish", [trout]),
    stage(40, 45, "Cook lobsters", [lobster]),
    stage(45, 62, "Swordfish and lobsters", [swordfish, lobster]),
    stage(62, 80, "Monkfish and free-play food", [
      swordfish,
      lobster,
      option(
        "monkfish",
        "Cook monkfish",
        "Raw monkfish",
        "Raw_monkfish.png",
        "Lumbridge Castle",
        "Cook Raw monkfish on the castle range and bank the successful fish.",
        "A useful self-caught food upgrade.",
        [
          "62 Cooking",
          "62 Fishing and Swan Song to catch monkfish",
          "Cook's Assistant",
        ],
        true,
        ["Raw monkfish"],
      ),
    ]),
    stage(80, 99, "High-level food", [
      swordfish,
      lobster,
      option(
        "shark",
        "Cook sharks",
        "Raw shark",
        "Raw_shark.png",
        "Lumbridge Castle",
        "Cook Raw shark on the castle range; bank successful catches.",
        "Sharks make stronger combat food; obtain them through Fishing.",
        [
          "80 Cooking",
          "76 Fishing to catch sharks",
          "Cook's Assistant",
          "Members",
        ],
        true,
        ["Raw shark"],
        "Burns remain possible.",
      ),
    ]),
  ],
  [
    stage(1, 10, "Regular logs", [
      tree(
        "trees",
        "Varrock dying trees",
        "Dying tree",
        "Dying_tree.png",
        "Varrock",
        1,
      ),
    ]),
    stage(10, 20, "Oak trees", [
      tree(
        "oak",
        "Rimmington oak trees",
        "Oak",
        "Oak_tree.png",
        "Rimmington",
        10,
      ),
    ]),
    stage(20, 40, "Willow trees", [willow]),
    stage(40, 50, "Maple and willow", [maple, willow]),
    stage(50, 70, "Acadia and maple", [
      tree(
        "acadia",
        "Het's Oasis acadia trees",
        "Acadia tree",
        "Acadia_tree.png",
        "Het's Oasis",
        50,
      ),
      maple,
    ]),
    stage(70, 80, "Yew and maple", [yew, maple]),
    stage(80, 100, "Yew or magic", [
      yew,
      tree(
        "magic",
        "Magic trees",
        "Magic tree",
        "Magic_tree.png",
        "Seers' Village",
        80,
        true,
      ),
    ]),
    stage(100, 110, "Eternal magic or yew", [
      yew,
      tree(
        "eternal-magic",
        "Eternal magic trees",
        "Eternal magic tree",
        "Eternal_magic_logs.png",
        "Eternal magic grove",
        100,
        true,
      ),
    ]),
  ],
  [
    stage(1, 10, "Shafts", [
      option(
        "shafts",
        "Arrow shafts",
        "Shaft",
        "Shaft_5.png",
        "Lumbridge Castle",
        "Cut Logs into Shaft with a Knife; add feathers for headless shafts.",
        "Prepare ammunition from trees and feathers gathered yourself.",
        ["1 Fletching"],
        false,
        ["Logs", "Knife"],
        undefined,
        portableLocation,
      ),
    ]),
    stage(10, 20, "Oak bows", [
      bow(
        "oak-shortbow",
        "Oak shortbows",
        "Oak shortbow",
        "Oak_shortbow.png",
        "Oak logs",
        10,
      ),
    ]),
    stage(20, 40, "Willow bows", [
      bow(
        "willow-shortbow",
        "Willow shortbows",
        "Willow shortbow",
        "Willow_shortbow.png",
        "Willow logs",
        20,
      ),
    ]),
    stage(40, 50, "Maple bows", [mapleBow]),
    stage(50, 70, "Acadia bows", [
      bow(
        "acadia-shortbow",
        "Acadia shortbows",
        "Acadia shortbow",
        "Acadia_shortbow.png",
        "Acadia logs",
        50,
      ),
      mapleBow,
    ]),
    stage(70, 100, "Acadia or yew bows", [
      bow(
        "acadia-shortbow",
        "Acadia shortbows",
        "Acadia shortbow",
        "Acadia_shortbow.png",
        "Acadia logs",
        50,
      ),
      bow(
        "yew-shortbow",
        "Yew shortbows",
        "Yew shortbow",
        "Yew_shortbow.png",
        "Yew logs",
        70,
        true,
      ),
    ]),
    stage(100, 110, "Eternal magic or acadia", [
      bow(
        "acadia-shortbow",
        "Acadia shortbows",
        "Acadia shortbow",
        "Acadia_shortbow.png",
        "Acadia logs",
        50,
      ),
      bow(
        "eternal-shortbow",
        "Eternal magic shortbows",
        "Eternal magic shortbow",
        "Eternal_magic_shortbow.png",
        "Eternal magic logs",
        100,
        true,
      ),
    ]),
  ],
  [
    stage(1, 15, "Regular logs", [fire("logs-bonfire", "Logs", 1)]),
    stage(15, 30, "Oak logs", [fire("oak-bonfire", "Oak logs", 15)]),
    stage(30, 45, "Willow logs", [fire("willow-bonfire", "Willow logs", 30)]),
    stage(45, 60, "Maple logs", [fire("maple-bonfire", "Maple logs", 45)]),
    stage(60, 75, "Yew logs", [yewFire]),
    stage(75, 100, "Yew or magic", [
      yewFire,
      fire("magic-bonfire", "Magic logs", 75, true),
    ]),
    stage(100, 110, "Eternal magic or yew", [
      yewFire,
      fire("eternal-bonfire", "Eternal magic logs", 100, true),
    ]),
  ],
];

export const ARTISAN_SKILLS = [
  ...ARTISAN_BASE.map((skill, index) => ({
    ...skill,
    maxLevel: skill.goal,
    stages: ARTISAN_STAGES[index],
  })),
  CRAFTING,
  HERBLORE,
  FARMING,
  HUNTER,
] as SkillRecord[];

// Location images are the files shown by their linked Wiki articles.
export const ARTISAN_LOCATIONS: Record<string, LocationRecord> = {
  "Het's Oasis": {
    name: "Het's Oasis",
    wiki: "Het's Oasis",
    image: "Het's_Oasis.png",
    members: false,
    summary:
      "The three acadia trees west of the oasis can be cut in free play from 50 Woodcutting.",
  },
  "Taverley tree patch": {
    name: "Taverley tree patch",
    wiki: "Tree patch",
    image: "Taverley.png",
    members: true,
    summary: "A tree-growing plot beside Taverley's farming area.",
    access:
      "Use the tree plot, not Farmer Jones' separate potato patch. Bring the appropriate sapling and farming tools.",
  },
  "Seers' Village": {
    name: "Seers' Village",
    wiki: "Seers' Village",
    image: "Seers'_Village.png",
    members: true,
    summary:
      "Kandarin village with a bank and magic trees by the Ranging Guild to the south-west.",
  },
  "Manor Farm": {
    name: "Manor Farm",
    wiki: "Manor Farm",
    image: "Manor_Farm.png",
    members: true,
    summary: "Player-owned farm north of East Ardougne.",
    access:
      "Start the farm tutorial with Granny Potterington; 17 Farming and 20 Construction are required.",
  },
  Anachronia: {
    name: "Anachronia",
    wiki: "Anachronia",
    image: "Anachronia.png",
    members: true,
    summary:
      "Island with Hunter grounds, Big Game Hunter encounters and the dinosaur farm.",
    access:
      "Travel from the Varrock Dig Site; individual activities have additional requirements.",
  },
  "Ithell harps": {
    name: "Ithell harps",
    wiki: "Harmonium",
    image: "Harmonic_dust.png",
    members: true,
    summary:
      "Harmoniums in Prifddinas yield harmonic dust while training Crafting.",
    access:
      "Complete Plague's End to enter Prifddinas and visit the Ithell district.",
  },
  "Eternal magic grove": {
    name: "Eternal magic grove",
    wiki: "Eternal magic tree",
    image: "Eternal_magic_tree.png",
    members: true,
    summary: "Eternal magic trees in the Piscatoris Hunter area.",
    access:
      "Travel north-west of Eagles' Peak; fairy ring AKQ is nearby if unlocked.",
  },
  Taverley: {
    name: "Taverley",
    wiki: "Taverley",
    image: "Taverley.png",
    members: false,
    summary:
      "A free-play village with a bank, Jatix's stall and Ramsey's range.",
    access:
      "Walk south from Burthorpe; activate the lodestone before relying on its teleport.",
  },
  "Taverley potato patch": {
    name: "Taverley potato patch",
    wiki: "Potato patch",
    image: "Potato_patch_(clean).png",
    members: false,
    summary:
      "Farmer Jones tends this potato-only patch beside the Taverley flax field.",
    access: "The nearby tree patch is a separate members' training option.",
  },
  "Falador farm": {
    name: "Falador farm",
    wiki: "Falador farm",
    image: "Falador_Farm.png",
    members: false,
    summary: "A farm south of Falador, with allotments on its north-east edge.",
    access:
      "The normal allotment training in this guide requires a members' world.",
  },
  "Taverley Hunter area": {
    name: "Taverley Hunter area",
    wiki: "Taverley Hunter area",
    image: "Taverley_hunting_area_kebbit_location.png",
    members: false,
    summary: "Ayleth's camp and birds are north of Taverley's stone circle.",
    access:
      "The bird area is free-play accessible; free Hunter experience stops at level 5.",
  },
  "Feldip Hunter area": {
    name: "Feldip Hunter area",
    wiki: "Feldip Hunter area",
    image: "Feldip_Hunter_area.png",
    members: true,
    summary:
      "Hunter grounds north of Oo'glog with tropical wagtails near the hunting expert.",
    access:
      "Members can walk south through Feldip or use the Oo'glog lodestone once activated; quest transport routes have separate requirements.",
  },
  "Canifis Hunter area": {
    name: "Canifis Hunter area",
    wiki: "Canifis Hunter area",
    image: "Green_salamander_(Hunter).png",
    members: true,
    summary: "Net-trapping grounds for green salamanders.",
    access: "Members; travel south of the Werewolf Agility Course.",
  },
  "Uzer Hunter area": {
    name: "Uzer Hunter area",
    wiki: "Uzer Hunter area",
    image: "Orange_salamander_(Hunter).png",
    members: true,
    summary: "Desert net-trapping grounds for orange salamanders.",
    access: "Members; bring water or equivalent desert heat protection.",
  },
  "Harmony Island": {
    name: "Harmony Island",
    wiki: "Harmony Island",
    image: "Harmony_island.png",
    members: true,
    summary: "An island allotment available after The Great Brain Robbery.",
    access: "Complete The Great Brain Robbery.",
  },
};

// Inventory filenames are taken from the linked Wiki skill, recipe and item pages.
export const ARTISAN_ITEMS: ItemReference[] = [
  {
    name: "Headless shaft",
    wiki: "Headless shaft",
    image: "Headless_shaft_5.png",
    aliases: ["headless shafts"],
  },
  {
    name: "Willow sapling",
    wiki: "Willow sapling",
    image: "Willow_sapling.png",
  },
  { name: "Yew sapling", wiki: "Yew sapling", image: "Yew_sapling.png" },
  { name: "Magic sapling", wiki: "Magic sapling", image: "Magic_sapling.png" },
  { name: "Spade", wiki: "Spade", image: "Spade.png" },
  { name: "Seed dibber", wiki: "Seed dibber", image: "Seed_dibber.png" },
  { name: "Jungle logs", wiki: "Jungle logs", image: "Jungle_logs.png" },
  {
    name: "Wooden spear",
    wiki: "Wooden spear",
    image: "Wooden_spear.png",
    aliases: ["wooden spears"],
  },
  {
    name: "Raw lobster",
    wiki: "Raw lobster",
    image: "Raw_lobster.png",
    aliases: ["raw lobsters"],
  },
  {
    name: "Bronze hatchet",
    wiki: "Bronze hatchet",
    image: "Bronze_hatchet.png",
  },
  {
    name: "Hatchet",
    wiki: "Hatchet",
    image: "Bronze_hatchet.png",
    aliases: ["hatchets"],
  },
  { name: "Oak logs", wiki: "Oak logs", image: "Oak_logs.png" },
  { name: "Willow logs", wiki: "Willow logs", image: "Willow_logs.png" },
  { name: "Maple logs", wiki: "Maple logs", image: "Maple_logs.png" },
  { name: "Yew logs", wiki: "Yew logs", image: "Yew_logs.png" },
  { name: "Knife", wiki: "Knife", image: "Knife.png" },
  { name: "Shaft", wiki: "Shaft", image: "Shaft_5.png", aliases: ["shafts"] },
  {
    name: "Shortbow",
    wiki: "Shortbow",
    image: "Shortbow.png",
    aliases: ["shortbows"],
  },
  {
    name: "Oak shortbow",
    wiki: "Oak shortbow",
    image: "Oak_shortbow.png",
    aliases: ["oak shortbows"],
  },
  {
    name: "Willow shortbow",
    wiki: "Willow shortbow",
    image: "Willow_shortbow.png",
    aliases: ["willow shortbows"],
  },
  {
    name: "Maple shortbow",
    wiki: "Maple shortbow",
    image: "Maple_shortbow.png",
    aliases: ["maple shortbows"],
  },
  {
    name: "Bowstring",
    wiki: "Bowstring",
    image: "Bowstring.png",
    aliases: ["bowstrings"],
  },
  { name: "Tinderbox", wiki: "Tinderbox", image: "Tinderbox.png" },
  { name: "Flax", wiki: "Flax", image: "Flax.png" },
  { name: "Chisel", wiki: "Chisel", image: "Chisel.png" },
  {
    name: "Uncut sapphire",
    wiki: "Uncut sapphire",
    image: "Uncut_sapphire.png",
  },
  { name: "Uncut emerald", wiki: "Uncut emerald", image: "Uncut_emerald.png" },
  { name: "Uncut diamond", wiki: "Uncut diamond", image: "Uncut_diamond.png" },
  {
    name: "Sapphire",
    wiki: "Sapphire",
    image: "Sapphire.png",
    aliases: ["sapphires"],
  },
  {
    name: "Emerald",
    wiki: "Emerald",
    image: "Emerald.png",
    aliases: ["emeralds"],
  },
  { name: "Clean guam", wiki: "Clean guam", image: "Clean_guam.png" },
  { name: "Vial of water", wiki: "Vial of water", image: "Vial_of_water.png" },
  { name: "Eye of newt", wiki: "Eye of newt", image: "Eye_of_newt.png" },
  {
    name: "Attack potion",
    wiki: "Attack potion",
    image: "Attack_potion_(3).png",
    aliases: ["attack potions"],
  },
  {
    name: "Clean marrentill",
    wiki: "Clean marrentill",
    image: "Clean_marrentill.png",
  },
  {
    name: "Unicorn horn dust",
    wiki: "Unicorn horn dust",
    image: "Unicorn_horn_dust.png",
  },
  { name: "Antipoison", wiki: "Antipoison", image: "Antipoison_(3).png" },
  {
    name: "Potato seed",
    wiki: "Potato seed",
    image: "Potato_seed_5.png",
    aliases: ["potato seeds"],
  },
  { name: "Raw potato", wiki: "Raw potato", image: "Raw_potato.png" },
  { name: "Rake", wiki: "Rake", image: "Rake.png" },
  { name: "Oak sapling", wiki: "Oak sapling", image: "Oak_sapling.png" },
  {
    name: "Bird snare",
    wiki: "Bird snare",
    image: "Bird_snare.png",
    aliases: ["bird snares"],
  },
  { name: "Acadia logs", wiki: "Acadia logs", image: "Acadia_logs.png" },
  { name: "Magic logs", wiki: "Magic logs", image: "Magic_logs.png" },
  {
    name: "Eternal magic logs",
    wiki: "Eternal magic logs",
    image: "Eternal_magic_logs.png",
  },
  { name: "Uncut ruby", wiki: "Uncut ruby", image: "Uncut_ruby.png" },
  { name: "Raw monkfish", wiki: "Raw monkfish", image: "Raw_monkfish.png" },
  { name: "Raw shark", wiki: "Raw shark", image: "Raw_shark.png" },
  {
    name: "Box trap",
    wiki: "Box trap",
    image: "Box_trap.png",
    aliases: ["box traps"],
  },
  {
    name: "Marasamaw plant",
    wiki: "Marasamaw plant",
    image: "Marasamaw_plant.png",
  },
  { name: "Maple sapling", wiki: "Maple sapling", image: "Maple_sapling.png" },
  {
    name: "Overload",
    wiki: "Overload",
    image: "Overload_(3).png",
    aliases: ["overloads"],
  },
  { name: "Clean ranarr", wiki: "Clean ranarr", image: "Clean_ranarr.png" },
  { name: "Snape grass", wiki: "Snape grass", image: "Snape_grass.png" },
  {
    name: "Clean snapdragon",
    wiki: "Clean snapdragon",
    image: "Clean_snapdragon.png",
  },
  {
    name: "Red spiders' eggs",
    wiki: "Red spiders' eggs",
    image: "Red_spiders'_eggs.png",
  },
  { name: "Clean avantoe", wiki: "Clean avantoe", image: "Clean_avantoe.png" },
  { name: "Clean torstol", wiki: "Clean torstol", image: "Clean_torstol.png" },
  {
    name: "Prayer potion",
    wiki: "Prayer potion",
    image: "Prayer_potion_(3).png",
    aliases: ["prayer potions"],
  },
  {
    name: "Super restore",
    wiki: "Super restore",
    image: "Super_restore_(3).png",
    aliases: ["super restores"],
  },
  {
    name: "Small fishing net",
    wiki: "Small fishing net",
    image: "Small_fishing_net.png",
  },
  { name: "Rope", wiki: "Rope", image: "Rope.png" },
  { name: "Crystal flask", wiki: "Crystal flask", image: "Crystal_flask.png" },
  { name: "Potion flask", wiki: "Potion flask", image: "Potion_flask.png" },
  {
    name: "Red sandstone",
    wiki: "Red sandstone (ore)",
    image: "Red_sandstone.png",
  },
  { name: "Robust glass", wiki: "Robust glass", image: "Robust_glass.png" },
  { name: "Crystal glass", wiki: "Crystal glass", image: "Crystal_glass.png" },
  {
    name: "Glassblowing pipe",
    wiki: "Glassblowing pipe",
    image: "Glassblowing_pipe.png",
  },
  {
    name: "Primal extract",
    wiki: "Primal extract",
    image: "Primal_extract.png",
  },
  { name: "Bomb vial", wiki: "Bomb vial", image: "Bomb_vial.png" },
  {
    name: "Powerburst vial",
    wiki: "Powerburst vial",
    image: "Powerburst_vial.png",
  },
  { name: "Beak snot", wiki: "Beak snot", image: "Beak_snot.png" },
  {
    name: "Clean fellstalk",
    wiki: "Clean fellstalk",
    image: "Clean_fellstalk.png",
  },
  {
    name: "Clean dwarf weed",
    wiki: "Clean dwarf weed",
    image: "Clean_dwarf_weed.png",
  },
  {
    name: "Bottled dinosaur roar",
    wiki: "Bottled dinosaur roar",
    image: "Bottled_dinosaur_roar.png",
    aliases: ["bottled dinosaur roars"],
  },
  {
    name: "Soul rune",
    wiki: "Soul rune",
    image: "Soul_rune.png",
    aliases: ["soul runes"],
  },
  {
    name: "Chaos rune",
    wiki: "Chaos rune",
    image: "Chaos_rune.png",
    aliases: ["chaos runes"],
  },
  {
    name: "Blood rune",
    wiki: "Blood rune",
    image: "Blood_rune.png",
    aliases: ["blood runes"],
  },
  {
    name: "Supreme overload potion",
    wiki: "Supreme overload potion",
    image: "Supreme_overload_potion_(6).png",
  },
  {
    name: "Super runecrafting potion",
    wiki: "Super runecrafting",
    image: "Super_runecrafting_(4).png",
  },
  { name: "Super attack", wiki: "Super attack", image: "Super_attack_(4).png" },
  {
    name: "Super strength",
    wiki: "Super strength",
    image: "Super_strength_(4).png",
  },
  {
    name: "Super defence",
    wiki: "Super defence",
    image: "Super_defence_(4).png",
  },
  {
    name: "Super ranging potion",
    wiki: "Super ranging potion",
    image: "Super_ranging_potion_(4).png",
  },
  {
    name: "Super magic potion",
    wiki: "Super magic potion",
    image: "Super_magic_potion_(4).png",
  },
  {
    name: "Super necromancy",
    wiki: "Super necromancy",
    image: "Super_necromancy_(4).png",
  },
  {
    name: "Extreme attack",
    wiki: "Extreme attack",
    image: "Extreme_attack_(3).png",
  },
  {
    name: "Extreme strength",
    wiki: "Extreme strength",
    image: "Extreme_strength_(3).png",
  },
  {
    name: "Extreme defence",
    wiki: "Extreme defence",
    image: "Extreme_defence_(3).png",
  },
  {
    name: "Extreme ranging",
    wiki: "Extreme ranging",
    image: "Extreme_ranging_(3).png",
  },
  {
    name: "Extreme magic",
    wiki: "Extreme magic",
    image: "Extreme_magic_(3).png",
  },
  {
    name: "Extreme necromancy",
    wiki: "Extreme necromancy",
    image: "Extreme_necromancy_(3).png",
  },
];
