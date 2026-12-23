import type {
  ItemReference,
  SkillRecord,
  TrainingOption,
  TrainingSite,
} from "./data.ts";
import type { LocationRecord } from "./locations.ts";

const W = "https://runescape.wiki/w/";
const checked = (...pages: string[]) => ({
  checked: "2026-12-23",
  sources: pages.map((page) => W + page),
});
// Stamps every option that doesn't carry its own sources with the skill's training guides.
const sourced = (skill: SkillRecord, ...pages: string[]): SkillRecord => ({
  ...skill,
  stages: skill.stages.map((stage) => ({
    ...stage,
    options: stage.options.map((option) => ({
      ...checked(...pages),
      ...option,
    })),
  })),
});

// Target art follows the individual rock articles, not a generic Mining icon.
const rockArt: Record<string, string> = {
  "Copper rock": "Copper_rock.png",
  "Tin rock": "Tin_rock.png",
  "Iron rock": "Iron_rock.png",
  "Coal rock": "Coal_rock.png",
  "Mithril rock": "Mithril_rock.png",
  "Luminite rock": "Luminite_rock.png",
  "Adamantite rock": "Adamantite_rock.png",
  "Runite rock": "Runite_rock.png",
  "Orichalcite rock": "Orichalcite_rock.png",
  "Drakolith rock": "Drakolith_rock.png",
  "Necrite rock": "Necrite_rock.png",
  "Phasmatite rock": "Phasmatite_rock.png",
  "Banite rock": "Banite_rock.png",
  "Light animica rock": "Light_animica_rock_(1).png",
  "Dark animica rock": "Dark_animica_rock_(1).png",
  "Novite rock": "Novite_rock.png",
  "Bathus rock": "Bathus_rock.png",
  "Marmaros rock": "Marmaros_rock.png",
  "Kratonium rock": "Kratonium_rock.png",
  "Fractite rock": "Fractite_rock.png",
  "Zephyrium rock": "Zephyrium_rock.png",
  "Argonite rock": "Argonite_rock.png",
  "Katagon rock": "Katagon_rock.png",
  "Gorgonite rock": "Gorgonite_rock.png",
  "Promethium rock": "Promethium_rock.png",
};
// Coordinates are the wiki's individual rock, facility or fishing-spot markers.
const site = (
  label: string,
  wiki: string,
  x: number,
  y: number,
  mapId = 28,
): TrainingSite => ({
  label,
  wiki,
  image: rockArt[wiki],
  map: { x, y, plane: 0, mapId },
});
const furnace = site("Workshop furnace", "Furnace", 3042, 3339);
const anvil = site("Workshop anvil", "Anvil", 3041, 3334);
const sites: Record<string, TrainingSite[]> = {
  "copper-tin": [
    site("Burthorpe copper rock", "Copper rock", 103, 99, 719),
    site("Burthorpe tin rock", "Tin rock", 97, 97, 719),
  ],
  iron: [site("Burthorpe iron rock", "Iron rock", 94, 84, 719)],
  coal: [site("Gunnarsgrunn coal rock", "Coal rock", 3083, 3422)],
  "coal-trucks": [site("Coal truck mine rock", "Coal rock", 2582, 3479)],
  mithril: [
    site("Varrock south-east mithril rock", "Mithril rock", 3282, 3366),
  ],
  "adamant-luminite": [
    site("Rimmington adamantite rock", "Adamantite rock", 2975, 3230),
    site("Dwarven luminite rock", "Luminite rock", 3036, 9764, 18),
  ],
  runite: [
    site("Crandor runite rock", "Runite rock", 2840, 3244),
    site("Dwarven luminite rock", "Luminite rock", 3036, 9764, 18),
  ],
  "orikalkum-ores": [
    site("Mining Guild orichalcite rock", "Orichalcite rock", 3041, 9735, 18),
    site("Resource dungeon drakolith rock", "Drakolith rock", 1058, 4514, 377),
  ],
  "necronium-ores": [
    site("Uzer necrite rock", "Necrite rock", 3461, 3137),
    site("Port Phasmatys phasmatite rock", "Phasmatite rock", 3689, 3395),
  ],
  banite: [site("Arctic habitat banite rock", "Banite rock", 2713, 3872)],
  animica: [
    site("Anachronia light animica rock", "Light animica rock", 3802, 4171),
    site("Anachronia dark animica rock", "Dark animica rock", 4077, 4093),
  ],
  "corrupted-ore": [
    site("Trahaearn district Seren stones", "Seren stone", 2221, 3301, 231),
  ],
  "knights-sword": [
    {
      label: "Squire Asrol, White Knights' Castle",
      wiki: "Squire Asrol",
      map: { x: 2977, y: 3342, plane: 0, mapId: 28 },
    },
  ],
  // Random or instanced spots, or burial forges without a Wiki marker: no pin.
  "adamant-burial": [],
  "rune-burial": [],
  "orikalkum-burial": [],
  "necronium-burial": [],
  "bane-burial": [],
  "elder-rune-burial": [],
  "primal-burial": [],
  "corrupted-smelting": [],
  "shooting-star": [],
  "alaea-crablets": [],
  "barbarian-fishing": [],
  "croesus-front": [],
  wobbegongs: [],
  "daeyalt-ore": [],
  "sea-slug-contest": [],
  "giant-oyster": [],
  "whats-mine-is-yours": [],
  "primal-ores": [
    site("Novite rock", "Novite rock", 3440, 3641),
    site("Bathus rock", "Bathus rock", 3473, 3665),
    site("Marmaros rock", "Marmaros rock", 3503, 3733),
    site("Kratonium rock", "Kratonium rock", 3444, 3642),
    site("Fractite rock", "Fractite rock", 3476, 3662),
    site("Zephyrium rock", "Zephyrium rock", 3391, 3713),
    site("Argonite rock", "Argonite rock", 3395, 3668),
    site("Katagon rock", "Katagon rock", 3397, 3662),
    site("Gorgonite rock", "Gorgonite rock", 3503, 3739),
    site("Promethium rock", "Promethium rock", 3493, 3634),
  ],
  bronze: [furnace, anvil],
  "iron-equipment": [furnace, anvil],
  steel: [furnace, anvil],
  "mithril-equipment": [furnace, anvil],
  "adamant-equipment": [furnace, anvil],
  "rune-equipment": [furnace, anvil],
  orikalkum: [furnace, anvil],
  necronium: [furnace, anvil],
  bane: [furnace, anvil],
  "elder-rune": [furnace, anvil],
  primal: [furnace, anvil],
  crayfish: [
    site("Lumbridge crayfish spot", "Fishing spot (crayfish)", 3259, 3205),
  ],
  "fly-fishing": [
    site(
      "Gunnarsgrunn river lure spot",
      "Fishing spot (lure, freshwater)",
      3108,
      3433,
    ),
  ],
  "tuna-swordfish": [
    site("Musa Point harpoon spot", "Fishing spot (harpoon, rare)", 2923, 3180),
  ],
  "menaphos-fish": [
    site("Menaphos port fishing spot", "Fishing spot (Menaphos)", 3212, 2625),
  ],
  "deep-sea-swarm": [site("Deep sea swarm", "Swarm", 108, 103, 704)],
  "wendlewick-farm": [
    site("Wendlewick fish farm", "Wendlewick fish farm", 4074, 3294),
  ],
  "ghostly-sole": [
    site(
      "Reflection Pool ghostly sole spot",
      "Ghostly sole spot",
      1134,
      1726,
      -1,
    ),
  ],
  waterfall: [
    site(
      "Waterfall tier 1 spot (93 Fishing)",
      "Prifddinas Waterfall Fishing",
      2274,
      3403,
    ),
  ],
  "fishing-frenzy": [
    {
      ...site("Goomah, Fishing Guild", "Deep Sea Fishing", 2601, 3411),
      access: "Talk to Goomah to reach the Deep Sea Fishing hub.",
    },
  ],
};
// Training ranges are half-open, except for the final cap.
const recipeSupplies: Record<string, string[]> = {
  bronze: ["Copper ore", "Tin ore"],
  "iron-equipment": ["2 Iron ore"],
  steel: ["Iron ore", "Coal"],
  "mithril-equipment": ["Mithril ore", "Coal"],
  "adamant-equipment": ["Adamantite ore", "Luminite"],
  "rune-equipment": ["Runite ore", "Luminite"],
  orikalkum: ["Orichalcite ore", "Drakolith"],
  necronium: ["Necrite ore", "Phasmatite"],
  bane: ["2 Banite ore"],
  "elder-rune": ["Light animica", "Dark animica", "Rune bar"],
  primal: [
    "Novite ore",
    "Bathus ore",
    "Marmaros ore",
    "Kratonium ore",
    "Fractite ore",
    "Zephyrium ore",
    "Argonite ore",
    "Katagon ore",
    "Gorgonite ore",
    "Promethium ore",
  ],
};
const option = (
  id: string,
  title: string,
  wiki: string,
  image: string,
  locations: string[],
  method: string,
  benefit: string,
  extra: Partial<TrainingOption> = {},
): TrainingOption => ({
  id,
  title,
  wiki,
  image,
  locations,
  method,
  benefit,
  supplies: recipeSupplies[id],
  ...extra,
  sites: sites[id],
});
const stage = (
  from: number,
  to: number,
  title: string,
  options: TrainingOption[],
  supplies: string[],
) => ({
  from,
  to,
  title,
  options,
  supplies,
});

export const CORE_LOCATIONS: Record<string, LocationRecord> = {
  "Gunnarsgrunn mine": {
    name: "Gunnarsgrunn mine",
    wiki: "Gunnarsgrunn mine",
    image: "Coal.png",
    members: false,
    summary: "Coal rocks close to a metal bank.",
  },
  "Mining Guild": {
    name: "Mining Guild",
    wiki: "Mining Guild",
    image: "Mining_Guild.png",
    members: false,
    summary: "Runite rocks and a members' orichalcite site.",
    access:
      "60 Mining to enter. Members need 45 Dungeoneering for the resource dungeon's drakolith.",
  },
  "Uzer mine": {
    name: "Uzer mine",
    wiki: "Uzer mine",
    image: "Uzer_mine.png",
    members: true,
    summary: "Necrite rocks east of the desert.",
  },
  "Port Phasmatys south mine": {
    name: "Port Phasmatys south mine",
    wiki: "Port Phasmatys south mine",
    image: "Port_Phasmatys_south_mine.png",
    members: true,
    summary: "Phasmatite rocks south of Port Phasmatys.",
  },
  "Pirates' Hideout mine": {
    name: "Pirates' Hideout mine",
    wiki: "Wilderness (level 54) Pirates' Hideout mine",
    image: "Banite_ore.png",
    members: true,
    summary: "Banite rocks and a nearby metal bank in deep Wilderness.",
  },
  "Arctic (azure) habitat mine": {
    name: "Arctic (azure) habitat mine",
    wiki: "Arctic (azure) habitat mine",
    image: "Arctic_(azure)_habitat_mine.png",
    members: true,
    summary: "Banite rocks north-east of the Rellekka Hunter area.",
    access: "No quest requirement; plan a long banking route.",
  },
  "Anachronia south-west mine": {
    name: "Anachronia south-west mine",
    wiki: "Anachronia south-west mine",
    image: "Anachronia_south-west_mine.png",
    members: true,
    summary: "Light animica on Anachronia.",
  },
  "Anachronia Swamp mine": {
    name: "Anachronia Swamp mine",
    wiki: "Anachronia Swamp mine",
    image: "Anachronia_Swamp_mine.png",
    members: true,
    summary: "Dark animica on Anachronia.",
  },
  "Daemonheim Peninsula Island": {
    name: "Daemonheim Peninsula Island",
    wiki: "Daemonheim Peninsula Island",
    image: "Daemonheim_Peninsula_resource_dungeon.png",
    members: false,
    summary: "Resource dungeon with surface promethium rocks for members.",
    access:
      "30 Dungeoneering to enter; the deposit box requires membership and medium Daemonheim achievements.",
  },
  "Promethium Mine": {
    name: "Promethium Mine",
    wiki: "Promethium Mine",
    image: "Promethium_ore.png",
    members: true,
    summary: "Surface promethium rocks on the Daemonheim peninsula.",
  },
  "Musa Point": {
    name: "Musa Point",
    wiki: "Musa Point",
    image: "Musa_Point.png",
    members: false,
    summary: "Karamja fishing jetty for tuna, lobster and swordfish.",
    access: "Plan transport and banking; the boat costs coins.",
  },
  "Menaphos Port district": {
    name: "Menaphos Port district",
    wiki: "Menaphos Port district",
    image: "Port_district.png",
    members: true,
    summary: "Bankable desert fish and Menaphos reputation.",
    access: "Progress The Jack of Spades to access Menaphos.",
  },
  "Deep Sea Fishing hub": {
    name: "Deep Sea Fishing hub",
    wiki: "Deep Sea Fishing",
    image: "Deep_Sea_Fishing_hub.png",
    members: true,
    summary: "Deep sea fishing spots and a nearby bank.",
    access: "68 Fishing and talk to Goomah in the Fishing Guild.",
  },
  "Trahaearn district": {
    name: "Trahaearn district",
    wiki: "Trahaearn district",
    image: "Prifddinas_Trahaearn_district.png",
    members: true,
    summary: "The Prifddinas district with the Seren stones and runite mine.",
    access: "Complete Plague's End to enter Prifddinas.",
  },
  "Croesus Front": {
    name: "Croesus Front",
    wiki: "Croesus Front",
    image: "Croesus_Front.png",
    members: true,
    summary: "A Senntisten graveyard with fishing and mining nodes.",
    access:
      "No requirement to enter; 88 Fishing for the colonised guards, 92 for the enriched ones.",
  },
  "Prifddinas Waterfall": {
    name: "Prifddinas Waterfall",
    wiki: "Prifddinas Waterfall Fishing",
    image: "Prifddinas_waterfall.png",
    members: true,
    summary: "Three crystal urchin fishing spots at the top of a waterfall.",
    access:
      "Plague's End and 90 Agility, Strength and Ranged for the grapple shortcut.",
  },
  "Uncharted Isles": {
    name: "Uncharted Isles",
    wiki: "Uncharted Isles",
    image: "Uncharted_Isles.png",
    members: true,
    summary: "Voyage islands in the Arc with random gathering nodes.",
    access: "Complete Impressing the Locals to reach the Arc.",
  },
  "Chaos Temple (Wilderness)": {
    name: "Chaos Temple (Wilderness)",
    wiki: "Chaos Temple (Wilderness)",
    image: "Chaostemple.png",
    members: false,
    summary: "A level 12 Wilderness temple with an altar for offering bones.",
    access: "Turn off PvP before you go; Simon outside the walls is a banker.",
  },
  "Hefin Cathedral": {
    name: "Hefin Cathedral",
    wiki: "Hefin Cathedral",
    image: "Hefin_Cathedral_(shop)_exterior.png",
    members: true,
    summary: "Prifddinas cathedral that sells cleansing crystals.",
    access: "Complete Plague's End to enter Prifddinas.",
  },
  "Legends' Guild": {
    name: "Legends' Guild",
    wiki: "Legends' Guild",
    image: "Legends'_Guild_exterior.png",
    members: true,
    summary: "The guild near the dig where The World Wakes begins.",
  },
  "Player-owned house": {
    name: "Player-owned house",
    wiki: "Player-owned house",
    image: "Player-owned_house_(initial).png",
    members: true,
    summary: "Your own house, where a gilded altar can be built.",
    access: "75 Construction to build a gilded altar.",
  },
};

export const CORE_ITEMS: ItemReference[] = [
  { name: "Runite ore", wiki: "Runite ore", image: "Runite_ore.png" },
  {
    name: "Orichalcite ore",
    wiki: "Orichalcite ore",
    image: "Orichalcite_ore.png",
  },
  { name: "Drakolith", wiki: "Drakolith", image: "Drakolith.png" },
  { name: "Necrite ore", wiki: "Necrite ore", image: "Necrite_ore.png" },
  { name: "Phasmatite", wiki: "Phasmatite", image: "Phasmatite.png" },
  { name: "Banite ore", wiki: "Banite ore", image: "Banite_ore.png" },
  { name: "Light animica", wiki: "Light animica", image: "Light_animica.png" },
  { name: "Dark animica", wiki: "Dark animica", image: "Dark_animica.png" },
  {
    name: "Promethium ore",
    wiki: "Promethium ore",
    image: "Promethium_ore.png",
  },
  { name: "Novite ore", wiki: "Novite ore", image: "Novite_ore.png" },
  { name: "Bathus ore", wiki: "Bathus ore", image: "Bathus_ore.png" },
  { name: "Marmaros ore", wiki: "Marmaros ore", image: "Marmaros_ore.png" },
  { name: "Kratonium ore", wiki: "Kratonium ore", image: "Kratonium_ore.png" },
  { name: "Fractite ore", wiki: "Fractite ore", image: "Fractite_ore.png" },
  { name: "Zephyrium ore", wiki: "Zephyrium ore", image: "Zephyrium_ore.png" },
  { name: "Argonite ore", wiki: "Argonite ore", image: "Argonite_ore.png" },
  { name: "Katagon ore", wiki: "Katagon ore", image: "Katagon_ore.png" },
  { name: "Gorgonite ore", wiki: "Gorgonite ore", image: "Gorgonite_ore.png" },
  {
    name: "Mithril bar",
    wiki: "Mithril bar",
    image: "Mithril_bar.png",
    aliases: ["mithril bars"],
  },
  {
    name: "Adamant bar",
    wiki: "Adamant bar",
    image: "Adamant_bar.png",
    aliases: ["adamant bars"],
  },
  {
    name: "Rune bar",
    wiki: "Rune bar",
    image: "Rune_bar.png",
    aliases: ["rune bars"],
  },
  {
    name: "Orikalkum bar",
    wiki: "Orikalkum bar",
    image: "Orikalkum_bar.png",
    aliases: ["orikalkum bars"],
  },
  {
    name: "Necronium bar",
    wiki: "Necronium bar",
    image: "Necronium_bar.png",
    aliases: ["necronium bars"],
  },
  {
    name: "Bane bar",
    wiki: "Bane bar",
    image: "Bane_bar.png",
    aliases: ["bane bars"],
  },
  {
    name: "Elder rune bar",
    wiki: "Elder rune bar",
    image: "Elder_rune_bar.png",
    aliases: ["elder rune bars"],
  },
  {
    name: "Primal bar",
    wiki: "Primal bar",
    image: "Primal_bar.png",
    aliases: ["primal bars"],
  },
  { name: "Rune pickaxe", wiki: "Rune pickaxe", image: "Rune_pickaxe.png" },
  {
    name: "Big fishing net",
    wiki: "Big fishing net",
    image: "Big_fishing_net.png",
  },
  { name: "Fishing rod", wiki: "Fishing rod", image: "Fishing_rod.png" },
  { name: "Harpoon", wiki: "Harpoon", image: "Harpoon.png" },
  { name: "Raw tuna", wiki: "Raw tuna", image: "Raw_tuna.png" },
  { name: "Raw swordfish", wiki: "Raw swordfish", image: "Raw_swordfish.png" },
  {
    name: "Raw desert sole",
    wiki: "Raw desert sole",
    image: "Raw_desert_sole.png",
  },
  { name: "Raw catfish", wiki: "Raw catfish", image: "Raw_catfish.png" },
  { name: "Raw beltfish", wiki: "Raw beltfish", image: "Raw_beltfish.png" },
  {
    name: "Raw blue blubber jellyfish",
    wiki: "Raw blue blubber jellyfish",
    image: "Raw_blue_blubber_jellyfish.png",
  },
  { name: "Raw sailfish", wiki: "Raw sailfish", image: "Raw_sailfish.png" },
];

const miningKit = ["A suitable pickaxe", "Ore box if available"];
const smithKit = ["Hammer or tool-belt hammer"];
const fishKit: string[] = [];
const runite = option(
  "runite",
  "Runite and luminite",
  "Runite ore",
  "Runite_ore.png",
  ["Crandor", "Mining Guild", "Dwarven luminite mine"],
  "Mine runite and collect luminite for rune bars; deposit at a metal bank. Members get the best rate at the Fight Arena south-east mine, which has eight runite rocks.",
  "The best ordinary F2P ore tier remains useful to 110, but gathering is slower than members' higher-tier rocks.",
  {
    requirements: [
      "50 Mining for runite; 60 Mining to enter the Mining Guild",
      "Crandor access requires Dragon Slayer progress",
    ],
    risks: "Crandor and the Dwarven mines contain dangerous monsters.",
  },
);
const runeSmith = option(
  "rune-equipment",
  "Rune equipment",
  "Rune bar",
  "Rune_bar.png",
  ["Artisans' Workshop"],
  "Smelt one runite ore with one luminite per rune bar, then smith and upgrade equipment.",
  "Keep the equipment. F2P can repeat this to 110, although the material demand is substantial.",
  {
    requirements: ["50 Smithing"],
  },
);
const fly = option(
  "fly-fishing",
  "Trout and salmon",
  "Fly fishing",
  "Raw_trout.png",
  ["Gunnarsgrunn", "Lumbridge"],
  "Use the lure option on river fishing spots with a fly fishing rod and feathers. Salmon joins the catch at 30 Fishing. Drop the fish; dropping from the action bar doesn't interrupt fishing.",
  "The Wiki's F2P pick from 20 to 99: 17,000 XP an hour at 20, 57,000 at 69 and up to 67,000 at 99. Members can add Crystallise and Light Form from 70 for up to 118,000.",
  {
    supplies: ["Fly fishing rod", "Feathers"],
    requirements: ["20 Fishing; salmon at 30"],
  },
);
const sea = option(
  "tuna-swordfish",
  "Tuna, lobster and swordfish",
  "Raw swordfish",
  "Raw_swordfish.png",
  ["Musa Point"],
  "Fish the Musa Point dock with a harpoon for tuna and swordfish, or a lobster pot for lobsters. Stiles notes fish for bank notes.",
  "The F2P guide's way to train without feathers, saved for Fletching. Slower than fly fishing, and the Wiki doesn't rank it.",
  {
    supplies: ["Harpoon", "Lobster pot"],
    requirements: ["35 Fishing for tuna; 40 for lobster; 50 for swordfish"],
    risks: "Karamja banking and boat travel take time and coins.",
  },
);
const menaphos = option(
  "menaphos-fish",
  "Menaphos fishing",
  "Menaphos Port district",
  "Raw_desert_sole.png",
  ["Menaphos Port district"],
  "Catch desert sole, then catfish and beltfish as your level rises, and bank nearby.",
  "A relaxed alternative: about 38,600 XP an hour at 52, 63,000 at 60 and 84,000 at 72 before boosts. You also get food and Menaphos reputation.",
  {
    members: true,
    requirements: [
      "52 Fishing for sole; 60 for catfish; 72 for beltfish",
      "The Jack of Spades for city access",
    ],
    supplies: ["Fishing rod", "Fishing bait"],
  },
);

const SMITHING_GUIDES = [
  "Pay-to-play_Smithing_training",
  "Free-to-play_Smithing_training",
  "Ironman_Mode/Guide/Smithing",
];
const knightsSword = option(
  "knights-sword",
  "The Knight's Sword",
  "The Knight's Sword",
  "The_Knight's_Sword.png",
  ["Falador"],
  "Finish the quest for a Smithing lamp worth 12,725 XP, which takes you from level 1 to 29. Then smith steel items up to 30.",
  "A free quest that skips bronze and iron. The Wiki recommends it to every smither.",
  {
    requirements: [
      "10 Mining",
      "10 Cooking for the redberry pie",
      "10 Smithing to smelt the two iron bars yourself; the F2P guide says only Ironman accounts need this",
    ],
    risks:
      "Ice warriors and ice giants attack in the dungeon where you mine the blurite.",
    ...checked(
      "Free-to-play_Smithing_training",
      "Pay-to-play_Smithing_training",
      "The_Knight's_Sword",
      "Ironman_Mode/Guide/Smithing",
    ),
  },
);
const whatsMine = option(
  "whats-mine-is-yours",
  "What's Mine is Yours",
  "What's Mine is Yours",
  "What's_Mine_is_Yours.png",
  [],
  "Smith bronze to 5, then finish this quest for Doric.",
  "400 Smithing XP, which takes you from 5 to 7, and 1,000 Mining XP. That Mining XP helps towards the 10 Mining The Knight's Sword needs.",
  {
    locationNote: "Doric's hut, north of the Falador lodestone.",
    requirements: ["5 Smithing"],
    supplies: ["A weapon and armour"],
    risks:
      "You kill four level 1 living rock brawlers, so it does not suit accounts that avoid combat XP.",
    ...checked("What's_Mine_is_Yours", "Free-to-play_Smithing_training"),
  },
);
// Bars in a fully upgraded set: 12 at standard quality, doubled for every upgrade.
const burial = (
  id: string,
  tier: string,
  level: number,
  bar: string,
  bars: number,
  note: string,
  members = false,
) =>
  option(
    id,
    `${tier} burial sets`,
    "Burial equipment",
    `${bar}.png`,
    ["Artisans' Workshop"],
    `Make ${tier.toLowerCase()} armour, upgrade each piece to its maximum, then turn the set into burial equipment at the burial forge and anvil in the east half of the Artisans' Workshop. A fully upgraded set takes ${bars} bars.${note}`,
    "The fastest Smithing XP in the game: it gives 50% more XP per bar than forging and upgrading, and a full set gives 5% more again. It destroys the armour and is the most expensive method.",
    {
      ...(members ? { members: true } : {}),
      locationNote:
        "The burial forge and anvil are in the east half of the Artisans' Workshop.",
      requirements: [`${level} Smithing`],
      risks: "Burial destroys the armour and every bar in it.",
      supplies: ["Fully upgraded armour pieces"],
      ...checked(
        "Pay-to-play_Smithing_training",
        "Free-to-play_Smithing_training",
        "Burial_equipment",
        "Ironman_Mode/Guide/Smithing",
      ),
    },
  );
const adamantBurial = burial(
  "adamant-burial",
  "Adamant",
  40,
  "Adamant_bar",
  48,
  "",
);
const runeBurial = burial("rune-burial", "Rune", 50, "Rune_bar", 96, "");
const orikalkumBurial = burial(
  "orikalkum-burial",
  "Orikalkum",
  60,
  "Orikalkum_bar",
  96,
  " The Ironman guide skips orikalkum: the ores take about twice as long to mine as runite for less XP an hour.",
  true,
);
const necroniumBurial = burial(
  "necronium-burial",
  "Necronium",
  70,
  "Necronium_bar",
  192,
  "",
  true,
);
const baneBurial = burial("bane-burial", "Bane", 80, "Bane_bar", 192, "", true);
const elderBurial = burial(
  "elder-rune-burial",
  "Elder rune",
  90,
  "Elder_rune_bar",
  384,
  "",
  true,
);
const primalBurial = burial(
  "primal-burial",
  "Primal",
  100,
  "Primal_bar",
  384,
  " The Wiki puts a primal set at 282,240 XP, the best rate. The Ironman guide says primal can be slower than elder rune once mining time counts.",
  true,
);
const corruptedSmelting = option(
  "corrupted-smelting",
  "Corrupted ore",
  "Corrupted ore",
  "Corrupted_ore_detail.png",
  ["Trahaearn district"],
  "Smelt the corrupted ore you mined in Prifddinas; each ore gives 160 XP, or 192 with the Voice of Seren in the Trahaearn district. Superheat Form speeds it up.",
  "Slow but AFK. The Ironman guide says it has been nerfed and is about half as efficient as bane or elder rune once mining time counts, so use ore you got elsewhere.",
  {
    members: true,
    locationNote: "Any furnace works.",
    requirements: ["89 Smithing", "Plague's End"],
    ...checked("Pay-to-play_Smithing_training", "Ironman_Mode/Guide/Smithing"),
  },
);

const MINING_GUIDES = [
  "Pay-to-play_Mining_training",
  "Free-to-play_Mining_training",
  "Ironman_Mode/Guide/Mining",
];
const daeyalt = option(
  "daeyalt-ore",
  "Daeyalt ore",
  "Daeyalt ore",
  "Daeyalt_ore_detail.png",
  [],
  "Mine the daeyalt veins in the Meiyerditch mine. The ore stacks, so you never bank or drop.",
  "About 45,000 to 55,000 XP an hour, or 10,000 to 12,000 fully AFK. The ore cannot be smelted, so use this for XP only.",
  {
    members: true,
    locationNote:
      "The Meiyerditch mine: enter from the north-east corner of Meiyerditch, or let a Vyrewatch catch you and ask for the mines.",
    requirements: [
      "20 Mining",
      "The Darkness of Hallowvale started (needs 40 Strength, 33 Magic, 32 Crafting, 26 Agility, 22 Thieving and 5 Construction)",
    ],
    risks:
      "Before River of Blood you must put 15 ore in the mine cart to be let out, or teleport away.",
    ...checked(
      "Pay-to-play_Mining_training",
      "Daeyalt_ore",
      "Meiyerditch_mine",
      "The_Darkness_of_Hallowvale",
    ),
  },
);
const banite = option(
  "banite",
  "Banite ore",
  "Banite ore",
  "Banite_ore.png",
  ["Pirates' Hideout mine", "Arctic (azure) habitat mine"],
  "Mine banite at the Pirates' Hideout mine in the Wilderness, where a forge and anvil sit beside the rocks, or at the Arctic habitat and note or carry the ore to a bank.",
  "About 105,000 XP an hour. The Wiki calls the Pirates' Hideout mine the most convenient site: no requirements and no banking trip.",
  {
    members: true,
    requirements: ["80 Mining"],
    risks:
      "The Pirates' Hideout mine is in level 54 Wilderness. The Arctic habitat is far from a metal bank.",
  },
);
const animica = option(
  "animica",
  "Light and dark animica",
  "Light animica",
  "Light_animica_detail.png",
  ["Anachronia south-west mine", "Anachronia Swamp mine"],
  "Mine both animica types and save rune bars to smelt elder rune.",
  "About 100,000 XP an hour at 90, rising to about 160,000 at 99. Feeds elder rune upgrades and late-game Smithing.",
  {
    members: true,
    requirements: ["90 Mining", "90 Smithing for elder rune bars"],
  },
);
const primalOres = option(
  "primal-ores",
  "Surface primal ores",
  "Primal bar",
  "Promethium_ore.png",
  ["Promethium Mine"],
  "Mine promethium on the peninsula and the other nine surface primal ores around Daemonheim; one of each yields five primal bars. The Wiki suggests starting at 103 Mining for the double ore chance.",
  "From 105 Mining the Wiki puts it at 250,000 XP an hour or more. Supplies primal equipment and the 100-tier pickaxe; unlike rune this is members-only.",
  {
    members: true,
    requirements: ["100 Mining"],
    risks: "The ten ores are spread across multiple mines.",
  },
);
const shootingStar = option(
  "shooting-star",
  "Shooting Star",
  "Shooting Star",
  "Crashed_star_(size_4).png",
  ["Wizards' Tower"],
  "Find a crashed star with a telescope, mine it down and talk to the star sprite. You need Mining level 10 times the star's size; free worlds only get sizes 1 to 5.",
  "The Wiki's F2P guide puts it at about 117,000 XP an hour from 50 Mining, the best F2P method; the Ironman guide says it can take you to 99. Stamina doesn't drain and there is no daily limit.",
  {
    locationNote:
      "Stars land at random; check a telescope in the Wizards' Tower, the Varrock Palace library or the Observatory.",
    requirements: ["10 Mining per star size; a size 5 star needs 50 Mining"],
    supplies: ["A strong mining urn is optional"],
    ...checked("Free-to-play_Mining_training", "Shooting_Star"),
  },
);
const corruptedOre = option(
  "corrupted-ore",
  "Corrupted ore",
  "Corrupted ore",
  "Corrupted_ore_detail.png",
  ["Trahaearn district"],
  "Mine the Seren stones in the Trahaearn district of Prifddinas. The ore stacks and uses no stamina, so you can mine it AFK.",
  "About 150,000 XP an hour from 89 Mining, up to 270,000 at 110 with boosts, and it is the Wiki's pick for 89 to 97. The ore is untradeable; you can smelt it for Smithing XP.",
  {
    members: true,
    requirements: ["89 Mining", "Plague's End"],
    ...checked("Pay-to-play_Mining_training", "Corrupted_ore"),
  },
);
const alaea = option(
  "alaea-crablets",
  "Alaea crablets",
  "Alaea crablet",
  "Alaea_crablet.png",
  ["Uncharted Isles"],
  "Voyage to an Uncharted Isle in the Arc and mine the alaea crablets. Claim the island with a flag so you can return. Each colony gives about 35 minutes of mining a day.",
  "The Wiki's pick from 97 Mining at about 190,000 to 207,000 XP an hour. The salt it drops pays for the supplies on later voyages.",
  {
    members: true,
    locationNote:
      "The islands are random; claim one that has crablet colonies and return to it.",
    requirements: [
      "97 Mining",
      "Impressing the Locals",
      "Flag Fall is recommended to claim an island",
    ],
    ...checked("Pay-to-play_Mining_training", "Alaea_crablet"),
  },
);
const wendlewickFarm = option(
  "wendlewick-farm",
  "Wendlewick fish farm",
  "Wendlewick fish farm",
  "Wendlewick_fish_farm.png",
  ["Wendlewick"],
  "Stock and feed up to four pools, clear the algae with clams, then catch the lobsters, swordfish, sharks and giant crayfish the pools produce.",
  "The Wiki's pick from 45: about 60,000 XP an hour at 45, 90,000 at 55 and up to 250,000 at 84, with plenty of food. The Ironman guide calls it the best method for ironmen.",
  {
    members: true,
    requirements: [
      "45 Fishing, not boostable",
      "25 Farming",
      "Trader Woes, which needs Visions of Havenhythe",
      "Net repairs for the other pools: swordfish pool 55 Fishing and 50 Construction, shark pool 79 and 70, giant crayfish pool 84 and 80",
    ],
    supplies: ["Lobster pot", "Harpoon", "Raw fish to stock the pools"],
    ...checked(
      "Pay-to-play_Fishing_training",
      "Wendlewick_fish_farm",
      "Ironman_Mode/Guide/Fishing",
    ),
  },
);
const barbarianFishing = option(
  "barbarian-fishing",
  "Barbarian fishing",
  "Barbarian Fishing",
  "Leaping_sturgeon_detail.png",
  ["Baxtorian Falls"],
  "Catch leaping trout, salmon and sturgeon with a heavy fishing rod in the lake by Otto Godblessed's hut at the top of Baxtorian Falls.",
  "Fly fishing and barbarian fishing give similar XP between 58 and 70; from 70 it gives about 63,000 XP an hour plus Strength and Agility XP.",
  {
    members: true,
    locationNote:
      "The lake near Otto Godblessed's hut at the top of Baxtorian Falls.",
    requirements: [
      "58 Fishing for leaping trout and salmon; 70 for sturgeon",
      "30 Strength and 30 Agility (45 of each for all three fish)",
      "The part of Barbarian Training that unlocks the heavy fishing rod",
    ],
    supplies: ["Heavy fishing rod", "Feathers or fishing bait"],
    ...checked("Pay-to-play_Fishing_training", "Barbarian_Fishing"),
  },
);
const ghostlySole = option(
  "ghostly-sole",
  "Ghostly sole",
  "Raw ghostly sole",
  "Raw_ghostly_sole.png",
  ["City of Um"],
  "Fish the ghostly sole spot at the Reflection Pool in the City of Um. It never moves, so you can stay AFK with signs of the porter or a fury shark outfit.",
  "The longest AFK method: up to 100,000 XP an hour at 99 Fishing.",
  {
    members: true,
    requirements: ["66 Fishing", "Necromancy!"],
    supplies: ["Fishing rod", "Fishing bait"],
    ...checked(
      "Pay-to-play_Fishing_training",
      "Ghostly_sole_spot",
      "Ironman_Mode/Guide/Fishing",
    ),
  },
);
const croesusFront = option(
  "croesus-front",
  "Croesus Front",
  "Croesus Front",
  "Croesus_Front.png",
  ["Croesus Front"],
  "Fish the colonised guards in the pond on the south side of the front. Enriched nodes need 92 Fishing.",
  "120,000 to 200,000 XP an hour at 99 with boosts, but it gives no food. The Wiki suggests a full shark outfit to consume the algae.",
  {
    members: true,
    locationNote:
      "The Senntisten pond on the south side of the front; enter through the cathedral's eastern door.",
    requirements: ["88 Fishing for the plain nodes; 92 for the enriched ones"],
    ...checked("Pay-to-play_Fishing_training", "Croesus_Front"),
  },
);
const waterfall = option(
  "waterfall",
  "Prifddinas Waterfall Fishing",
  "Prifddinas Waterfall Fishing",
  "Large_crystal_urchin_detail.png",
  ["Prifddinas Waterfall"],
  "Grapple up the waterfall and fish crystal urchins. The tier 1 spot takes 93 Fishing, tier 2 takes 95 and tier 3 takes 97.",
  "About 130,000 XP an hour at 99. At 93 the Ironman guide says to stay until you can buy the crystal fishing rod with 3,000 urchin points.",
  {
    members: true,
    requirements: [
      "93 Fishing",
      "Plague's End",
      "90 Agility, 90 Strength and 90 Ranged for the grapple shortcut",
    ],
    supplies: ["Mithril grapple and a crossbow, or an enhanced grappling hook"],
    ...checked(
      "Pay-to-play_Fishing_training",
      "Prifddinas_Waterfall_Fishing",
      "Ironman_Mode/Guide/Fishing",
    ),
  },
);
const frenzy = option(
  "fishing-frenzy",
  "Fishing Frenzy",
  "Fishing Frenzy",
  "Fish_(Fishing_frenzy).png",
  ["Deep Sea Fishing hub"],
  "Click the fast-moving fish spots at the Deep Sea Fishing hub to build a streak. Stay on the spots and skip the random events or you lose it.",
  "The fastest Fishing XP: over 285,000 an hour at 99, with up to 20% more from the streak. It gives no fish, and it is very active.",
  {
    members: true,
    requirements: ["94 Fishing", "Talk to Goomah in the Fishing Guild"],
    supplies: ["Fishing rod; a crystal rod catches faster"],
    ...checked(
      "Pay-to-play_Fishing_training",
      "Fishing_Frenzy",
      "Ironman_Mode/Guide/Fishing",
    ),
  },
);
const swarm = option(
  "deep-sea-swarm",
  "Deep sea swarm",
  "Swarm",
  "Swarm.png",
  ["Deep Sea Fishing hub"],
  "Net the swarm at the Deep Sea Fishing hub. It never moves, though your net sometimes snags and you click it again.",
  "Fully AFK for up to 130,000 XP an hour at 99. It also gives high-tier food such as sailfish.",
  {
    members: true,
    requirements: ["68 Fishing", "Talk to Goomah in the Fishing Guild"],
    supplies: ["Big fishing net"],
    ...checked("Ironman_Mode/Guide/Fishing", "Swarm"),
  },
);
const wobbegong = option(
  "wobbegongs",
  "Wobbegongs",
  "Raw wobbegong",
  "Raw_wobbegong.png",
  ["Uncharted Isles"],
  "Find an Uncharted Isle with wobbegong spots, claim it with a flag and fish them. A spot gives about 100 fish a day.",
  "About 137,000 XP an hour at 99. A spot takes around 30 minutes and gives about 68,500 XP. Cook them at 96 Cooking for wobbegong oil.",
  {
    members: true,
    locationNote:
      "The islands are random; claim one that has wobbegong spots and return to it.",
    requirements: [
      "96 Fishing",
      "Impressing the Locals",
      "Flag Fall to claim an island",
    ],
    supplies: [
      "Fishing rod",
      "Wushanko fishing bait, free from the Fish Oil Sales shop on Waiko",
    ],
    ...checked(
      "Pay-to-play_Fishing_training",
      "Raw_wobbegong",
      "Wushanko_fishing_bait",
      "Ironman_Mode/Guide/Fishing",
    ),
  },
);
const seaSlugContest = option(
  "sea-slug-contest",
  "Sea Slug and Fishing Contest",
  "Sea Slug",
  "Sea_Slug.png",
  [],
  "Finish Sea Slug first, then Fishing Contest.",
  "7,175 and 2,437 Fishing XP. Together they take you from 1 to at least 26, which skips crayfish and opens fly fishing.",
  {
    members: true,
    locationNote:
      "Sea Slug starts with Caroline in Witchaven, east of Ardougne. Fishing Contest starts with Vestri or Austri by White Wolf Mountain.",
    requirements: [
      "30 Firemaking for Sea Slug",
      "10 Fishing for Fishing Contest, which Sea Slug gives you",
    ],
    supplies: ["Swamp paste", "Garlic", "5 coins"],
    ...checked("Ironman_Mode/Guide/Fishing", "Sea_Slug", "Fishing_Contest"),
  },
);
const giantOyster = option(
  "giant-oyster",
  "Giant Oyster",
  "Giant Oyster",
  "Oyster_(Giant_Oyster,_open).png",
  [],
  "Once a month, talk to Wizard Myrtle outside the Wizards' Tower, dive to sunken Tutorial Island and fish the spot west of the oyster until you catch a sea cucumber.",
  "A lot of XP for a minute or two: 43,050 at 80 Fishing, 146,610 at 94 and 208,980 at 99. Members also get Farming XP and a reward from the oyster.",
  {
    locationNote: "Wizard Myrtle, in front of the Wizards' Tower entrance.",
    requirements: ["Beneath Cursed Tides"],
    risks: "Once a month only. Urns do not work here.",
    ...checked(
      "Giant_Oyster",
      "Free-to-play_Fishing_training",
      "Ironman_Mode/Guide/Fishing",
    ),
  },
);

export const CORE_SKILLS: SkillRecord[] = [
  sourced(
    {
      name: "Mining",
      category: "Gathering",
      icon: "Mining.png",
      maxLevel: 110,
      goal: 20,
      description: "Gather ores for your Smithing progression.",
      payoff: "Build a self-sufficient supply of ores and upgraded tools.",
      trainingWiki: "Free-to-play Mining training",
      wiki: "Mining",
      membersNote:
        "Both modes can reach 110: F2P mines runite and Shooting Stars; ores after runite are members-only. Upgrade pickaxes and ore boxes only when obtained; refresh stamina and follow rockertunities.",
      stages: [
        stage(
          1,
          10,
          "Copper ore & tin ore",
          [
            option(
              "copper-tin",
              "Copper and tin",
              "Copper ore",
              "Copper_ore_detail.png",
              ["Burthorpe mine"],
              "Mine copper ore and tin ore and deposit them at the furnace metal bank.",
              "The paired ores supply bronze bars and early equipment.",
            ),
          ],
          miningKit,
        ),
        stage(
          10,
          20,
          "Iron ore",
          [
            option(
              "iron",
              "Iron ore",
              "Iron ore",
              "Iron_ore_detail.png",
              ["Lumbridge south-west mine", "Burthorpe mine"],
              "Mine iron ore and bank it; upgrade to an iron ore box when you can smith one.",
              "Iron bars make equipment and are also needed for steel.",
              {
                requirements: [
                  "10 Mining",
                  "10 Smithing to make an iron ore box",
                ],
              },
            ),
          ],
          miningKit,
        ),
        stage(
          20,
          30,
          "Coal",
          [
            option(
              "coal",
              "Coal near the metal bank",
              "Coal",
              "Coal_detail.png",
              ["Gunnarsgrunn mine"],
              "Mine coal at Gunnarsgrunn and deposit at the nearby metal bank.",
              "Combine coal with saved iron ore for steel, or mithril ore later.",
              { requirements: ["20 Mining"] },
            ),
            option(
              "coal-trucks",
              "Coal trucks",
              "Coal truck mine",
              "Coal_detail.png",
              ["Coal truck mine"],
              "Mine coal and use the trucks for storage, then collect it near Seers' Village.",
              "Members can store coal in trucks instead of repeated inventory trips.",
              {
                members: true,
                requirements: ["20 Mining", "20 Agility only for the shortcut"],
              },
            ),
            daeyalt,
          ],
          miningKit,
        ),
        stage(
          30,
          40,
          "Mithril ore",
          [
            option(
              "mithril",
              "Mithril ore",
              "Mithril ore",
              "Mithril_ore_detail.png",
              ["Varrock south-east mine"],
              "Mine mithril ore, then combine with coal for mithril bars.",
              "Bank ore for your next equipment and ore box.",
              { requirements: ["30 Mining"] },
            ),
          ],
          miningKit,
        ),
        stage(
          40,
          50,
          "Adamantite ore & luminite",
          [
            option(
              "adamant-luminite",
              "Adamantite and luminite",
              "Adamantite ore",
              "Luminite_detail.png",
              ["Rimmington mine", "Dwarven luminite mine"],
              "Gather adamantite and luminite at their respective mines; deposit at a metal bank.",
              "Both ores make adamant bars; luminite also supplies rune bars.",
              {
                requirements: ["40 Mining"],
                risks:
                  "King scorpions in the Dwarven mines can attack low-level players.",
              },
            ),
          ],
          miningKit,
        ),
        stage(50, 60, "Runite ore", [runite, shootingStar], miningKit),
        stage(
          60,
          70,
          "Orichalcite and drakolith",
          [
            option(
              "orikalkum-ores",
              "Orichalcite and drakolith",
              "Orichalcite ore",
              "Orichalcite_ore_detail.png",
              ["Mining Guild"],
              "Mine orichalcite in the Mining Guild and drakolith in the guild's resource dungeon; the Wiki lists other drakolith mines too.",
              "About 70,000 XP an hour. The Ironman guide says orikalkum bars give poor Smithing XP for the mining time, so mine only enough for a pickaxe, ore box and hatchet and keep mining runite.",
              {
                members: true,
                requirements: [
                  "60 Mining",
                  "45 Dungeoneering for the Mining Guild resource dungeon's drakolith",
                ],
              },
            ),
            runite,
            shootingStar,
          ],
          miningKit,
        ),
        stage(
          70,
          80,
          "Necrite and phasmatite",
          [
            option(
              "necronium-ores",
              "Necrite and phasmatite",
              "Necrite ore",
              "Necrite_ore_detail.png",
              ["Uzer mine", "Port Phasmatys south mine"],
              "Gather both ores at their respective mines for necronium bars. The Ironman guide keeps mining runite until 75 so necrite and phasmatite can crit, then switches.",
              "About 90,000 XP an hour, more than runite.",
              {
                members: true,
                requirements: ["70 Mining"],
                risks:
                  "Desert travel needs preparation; check the route to Morytania.",
              },
            ),
            runite,
            shootingStar,
          ],
          miningKit,
        ),
        stage(80, 89, "Banite", [banite, runite, shootingStar], miningKit),
        stage(
          89,
          97,
          "Corrupted ore and animica",
          [corruptedOre, animica, runite, shootingStar],
          miningKit,
        ),
        stage(
          97,
          100,
          "Alaea crablets",
          [alaea, corruptedOre, animica, runite, shootingStar],
          miningKit,
        ),
        stage(
          100,
          110,
          "Primal ores",
          [primalOres, alaea, corruptedOre, runite, shootingStar],
          miningKit,
        ),
      ],
    },
    ...MINING_GUIDES,
  ),
  sourced(
    {
      name: "Smithing",
      category: "Artisan",
      icon: "Smithing.png",
      maxLevel: 110,
      goal: 20,
      description: "Smelt mined ores and forge equipment.",
      payoff: "Make your own equipment, tools and ore boxes.",
      trainingWiki: "Free-to-play Smithing training",
      wiki: "Smithing",
      membersNote:
        "F2P can train to 110 with rune equipment or burial; new metal tiers after rune require membership. Burial destroys fully upgraded armour.",
      stages: [
        stage(
          1,
          10,
          "Bronze foundations",
          [
            knightsSword,
            option(
              "bronze",
              "Bronze equipment",
              "Bronze bar",
              "Bronze_bar.png",
              ["Artisans' Workshop"],
              "Smelt one copper ore and one tin ore per bronze bar; forge equipment and a bronze ore box.",
              "The ore box reduces mining trips, while platebodies use several bars per item.",
            ),
            whatsMine,
          ],
          smithKit,
        ),
        stage(
          10,
          20,
          "Iron equipment",
          [
            knightsSword,
            option(
              "iron-equipment",
              "Iron equipment",
              "Iron bar",
              "Iron_bar.png",
              ["Artisans' Workshop"],
              "Smelt two iron ore per iron bar, forge and upgrade equipment, and make an iron ore box.",
              "Keep useful upgrades. It doesn't matter which item you make for XP, so pick the one that needs the fewest clicks.",
              { requirements: ["10 Smithing"] },
            ),
          ],
          smithKit,
        ),
        stage(
          20,
          30,
          "Steel supply",
          [
            knightsSword,
            option(
              "steel",
              "Steel equipment",
              "Steel bar",
              "Steel_bar.png",
              ["Artisans' Workshop"],
              "Smelt one iron ore and one coal per steel bar, then forge or upgrade equipment and a steel ore box.",
              "Use self-mined materials to equip yourself without trading.",
              { requirements: ["20 Smithing"] },
            ),
          ],
          smithKit,
        ),
        stage(
          30,
          40,
          "Mithril equipment",
          [
            option(
              "mithril-equipment",
              "Mithril equipment",
              "Mithril bar",
              "Mithril_bar.png",
              ["Artisans' Workshop"],
              "Smelt one mithril ore and one coal per mithril bar, then forge and upgrade equipment.",
              "Make equipment and a mithril ore box for the next mining cycle.",
              { requirements: ["30 Smithing"] },
            ),
          ],
          smithKit,
        ),
        stage(
          40,
          50,
          "Adamant equipment and burial",
          [
            adamantBurial,
            option(
              "adamant-equipment",
              "Adamant equipment",
              "Adamant bar",
              "Adamant_bar.png",
              ["Artisans' Workshop"],
              "Smelt one adamantite ore and one luminite per adamant bar; forge and upgrade armour.",
              "Keep the gear and make an adamant ore box. Forging from bars is generally profitable and takes much longer than burial.",
              { requirements: ["40 Smithing"] },
            ),
          ],
          smithKit,
        ),
        stage(
          50,
          60,
          "Rune equipment and burial",
          [runeBurial, runeSmith],
          smithKit,
        ),
        stage(
          60,
          70,
          "Orikalkum or rune",
          [
            orikalkumBurial,
            option(
              "orikalkum",
              "Orikalkum equipment",
              "Orikalkum bar",
              "Orikalkum_bar.png",
              ["Artisans' Workshop"],
              "Smelt one orichalcite ore and one drakolith per bar, then forge and upgrade equipment.",
              "Make a better pickaxe and armour. The Ironman guide only makes enough for a pickaxe, ore box and hatchet and keeps making rune.",
              {
                members: true,
                requirements: ["60 Smithing", "60 Mining for both ores"],
              },
            ),
            runeBurial,
            runeSmith,
          ],
          smithKit,
        ),
        stage(
          70,
          80,
          "Necronium",
          [
            necroniumBurial,
            option(
              "necronium",
              "Necronium equipment",
              "Necronium bar",
              "Necronium_bar.png",
              ["Artisans' Workshop"],
              "Smelt one necrite ore and one phasmatite per bar, then forge and upgrade necronium equipment.",
              "Make your next pickaxe and armour.",
              {
                members: true,
                requirements: ["70 Smithing", "70 Mining for both ores"],
              },
            ),
            runeBurial,
            runeSmith,
          ],
          smithKit,
        ),
        stage(
          80,
          90,
          "Bane",
          [
            baneBurial,
            option(
              "bane",
              "Bane equipment",
              "Bane bar",
              "Bane_bar.png",
              ["Artisans' Workshop"],
              "Smelt two banite ore per bane bar and forge bane equipment, upgrading it with additional bars.",
              "Progress your equipment and pickaxe.",
              {
                members: true,
                requirements: ["80 Smithing", "80 Mining for banite"],
              },
            ),
            corruptedSmelting,
            runeBurial,
            runeSmith,
          ],
          smithKit,
        ),
        stage(
          90,
          100,
          "Elder rune",
          [
            elderBurial,
            option(
              "elder-rune",
              "Elder rune equipment",
              "Elder rune bar",
              "Elder_rune_bar.png",
              ["Artisans' Workshop"],
              "Combine one light animica, one dark animica and one rune bar per elder rune bar; forge and upgrade equipment.",
              "Create late-game gear and a stronger pickaxe.",
              {
                members: true,
                requirements: ["90 Smithing", "90 Mining for animica"],
              },
            ),
            corruptedSmelting,
            runeBurial,
            runeSmith,
          ],
          smithKit,
        ),
        stage(
          100,
          110,
          "Primal equipment",
          [
            primalBurial,
            option(
              "primal",
              "Primal equipment",
              "Primal bar",
              "Primal_bar.png",
              ["Artisans' Workshop"],
              "Smelt one each of all ten surface primal ores into five primal bars, then forge and upgrade primal equipment.",
              "The level-100 metal supplies a primal pickaxe and high-tier gear.",
              {
                members: true,
                requirements: [
                  "100 Smithing",
                  "100 Mining for surface primal ores",
                ],
              },
            ),
            elderBurial,
            runeBurial,
            runeSmith,
          ],
          smithKit,
        ),
      ],
    },
    ...SMITHING_GUIDES,
  ),
  sourced(
    {
      name: "Fishing",
      category: "Gathering",
      icon: "Fishing.png",
      maxLevel: 99,
      goal: 20,
      description: "Catch renewable food or train Fishing for experience.",
      payoff: "Bank food for questing and combat.",
      trainingWiki: "Free-to-play Fishing training",
      wiki: "Fishing",
      membersNote:
        "F2P fly fishing goes from 20 to 99. Members move to the Wendlewick fish farm at 45 and to ghostly sole, the swarm, the waterfall, Fishing Frenzy and wobbegongs later.",
      stages: [
        stage(
          1,
          20,
          "First food reserve",
          [
            option(
              "crayfish",
              "Crayfish",
              "Raw crayfish",
              "Raw_crayfish.png",
              ["Lumbridge"],
              "Use a crayfish cage at the crayfish spots east of Lumbridge Church, or on the north shore of the Taverley lake. It needs no bait.",
              "The Wiki's pick for 1 to 20: about 11,500 XP an hour, around 23 minutes in all. Crayfish are the first food you can catch and cook.",
              { supplies: ["Crayfish cage"] },
            ),
            seaSlugContest,
          ],
          fishKit,
        ),
        stage(20, 45, "Fly fishing", [fly, sea], fishKit),
        stage(
          45,
          66,
          "Wendlewick fish farm",
          [wendlewickFarm, menaphos, barbarianFishing, fly, sea],
          fishKit,
        ),
        stage(
          66,
          88,
          "Ghostly sole and the swarm",
          [
            wendlewickFarm,
            ghostlySole,
            swarm,
            menaphos,
            barbarianFishing,
            fly,
            sea,
            giantOyster,
          ],
          fishKit,
        ),
        stage(
          88,
          93,
          "Croesus Front",
          [
            croesusFront,
            wendlewickFarm,
            ghostlySole,
            swarm,
            menaphos,
            fly,
            sea,
            giantOyster,
          ],
          fishKit,
        ),
        stage(
          93,
          94,
          "Prifddinas Waterfall",
          [
            waterfall,
            croesusFront,
            wendlewickFarm,
            ghostlySole,
            swarm,
            menaphos,
            fly,
            giantOyster,
          ],
          fishKit,
        ),
        stage(
          94,
          96,
          "Fishing Frenzy",
          [
            frenzy,
            waterfall,
            croesusFront,
            wendlewickFarm,
            ghostlySole,
            swarm,
            fly,
            giantOyster,
          ],
          fishKit,
        ),
        stage(
          96,
          99,
          "Fishing Frenzy or wobbegongs",
          [
            frenzy,
            wobbegong,
            waterfall,
            croesusFront,
            wendlewickFarm,
            ghostlySole,
            swarm,
            fly,
            giantOyster,
          ],
          fishKit,
        ),
      ],
    },
    "Pay-to-play_Fishing_training",
    "Free-to-play_Fishing_training",
    "Ironman_Mode/Guide/Fishing",
  ),
];
