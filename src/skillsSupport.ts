import type { ItemReference, SkillRecord } from "./data.ts";
import type { LocationRecord } from "./locations.ts";
import { AGILITY } from "./skills/agility.ts";
import { THIEVING } from "./skills/thieving.ts";
import { CONSTRUCTION } from "./skills/construction.ts";
import { DUNGEONEERING } from "./skills/dungeoneering.ts";
import { ARCHAEOLOGY } from "./skills/archaeology.ts";
import { DIVINATION } from "./skills/divination.ts";
import { INVENTION } from "./skills/invention.ts";

export const SUPPORT_LOCATIONS: Record<string, LocationRecord> = {
  "Burthorpe Agility Course": {
    name: "Burthorpe Agility Course",
    wiki: "Burthorpe Agility Course",
    image: "Burthorpe_Agility_Course.png",
    members: false,
    summary:
      "A beginner course in north-east Burthorpe, beside Drill Sergeant Hartman.",
  },
  Runespan: {
    name: "Runespan",
    wiki: "Runespan",
    image: "Runespan_lower_level.png",
    members: false,
    summary:
      "Enter the lower-level portal at the top of Wizards’ Tower, south of Draynor.",
    access:
      "Talk to Wizard Finix. Free players can use the lower level and part of the middle level.",
  },
  Rimmington: {
    name: "Rimmington",
    wiki: "Rimmington",
    image: "Rimmington_view.png",
    members: false,
    summary:
      "The house portal, estate agent and housing facilities are in Rimmington, west of Port Sarim.",
  },
  Daemonheim: {
    name: "Daemonheim",
    wiki: "Daemonheim",
    image: "Daemonheim_entrance.png",
    members: false,
    summary:
      "The dungeon entrance and Dungeoneering tutor are at the castle on the eastern peninsula.",
    access:
      "Take the ferry from Al Kharid or use the ring of kinship after obtaining it from the tutor.",
  },
  "Invention Guild": {
    name: "Invention Guild",
    wiki: "Invention Guild",
    image: "Invention_Guild_entrance.png",
    members: true,
    summary:
      "Doc and the inventor’s workbench are north-east of Falador, by the Dwarven Mine entrance.",
    access:
      "Requires membership and level 80 Crafting, Divination and Smithing.",
  },
  "Kharid-et Dig Site": {
    name: "Kharid-et Dig Site",
    wiki: "Kharid-et Dig Site",
    image: "Kharid-et.png",
    members: false,
    summary:
      "A Zarosian excavation east of Al Kharid; the exterior contains venator remains.",
  },
  // Exact scene sources: /w/Archaeology_Guild, /w/Barbarian_Outpost_Agility_Course, and each linked wisp article.
  "Archaeology Guild": {
    name: "Archaeology Guild",
    wiki: "Archaeology_Guild",
    image: "Archaeology_Guild.png",
    members: false,
    summary:
      "The tutorial, screening station and restoration workbenches are at the campus east of Varrock.",
    access: "Speak to Acting Guildmaster Reiniger to begin the tutorial.",
  },
  "Barbarian Outpost Agility Course": {
    name: "Barbarian Outpost Agility Course",
    wiki: "Barbarian_Outpost_Agility_Course",
    image: "Barbarian_Outpost_Agility_Course.png",
    members: true,
    summary:
      "An obstacle course at the Barbarian Outpost, north-east of Baxtorian Falls.",
    access:
      "Requires 35 Agility and completion of Bar Crawl. Failed obstacles can cause damage.",
  },
  "Pale wisp colony": {
    name: "Pale wisp colony",
    wiki: "Pale_wisp",
    image: "Pale_wisp_colony.png",
    members: false,
    summary:
      "Harvest pale wisps and convert memories at the rift south of Draynor jail.",
    access: "Free Divination experience stops at level 5.",
  },
  "Flickering wisp colony": {
    name: "Flickering wisp colony",
    wiki: "Flickering_wisp",
    image: "Flickering_wisp_colony.png",
    members: true,
    summary: "A level 10 colony by the standing stones north of Falador.",
  },
  "Bright wisp colony": {
    name: "Bright wisp colony",
    wiki: "Bright_wisp",
    image: "Bright_wisp_colony.png",
    members: true,
    summary: "A level 20 colony just north-west of the Archaeology Guild.",
    access:
      "Walk south from Varrock’s east gate, or use the Archaeology journal after its tutorial.",
  },
  ...Object.fromEntries(
    [
      [
        "Wilderness Agility Course",
        "Wilderness Agility Course",
        "A dangerous members' course in the Wilderness.",
        "Wilderness_Agility_course.png",
      ],
      [
        "Prifddinas Agility Course",
        "Hefin Agility Course",
        "A course around the elven city; Plague's End is required.",
        "Hefin_Agility_Course.png",
      ],
      [
        "Menaphos market",
        "Menaphos",
        "The desert city has traders and other pickpocketing targets.",
        "Menaphos.png",
      ],
      [
        "Darkmeyer",
        "Darkmeyer",
        "The vampyre city is unlocked during The Branches of Darkmeyer.",
        "Darkmeyer_NXT.png",
      ],
      [
        "Infernal Source Dig Site",
        "Infernal Source Dig Site",
        "A Zamorakian excavation underneath the Wilderness.",
        "Infernal_Source.png",
      ],
      [
        "Everlight Dig Site",
        "Everlight Dig Site",
        "An Icyene excavation in Morytania.",
        "Everlight.png",
      ],
      [
        "Stormguard Citadel Dig Site",
        "Stormguard Citadel Dig Site",
        "An Armadylean excavation accessed through the archaeology portal.",
        "Stormguard_Citadel.png",
      ],
      [
        "Warforge Dig Site",
        "Warforge Dig Site",
        "A Bandosian excavation south of Feldip Hills.",
        "Warforge_crucible_area.png",
      ],
      [
        "Orthen Dig Site",
        "Orthen Dig Site",
        "A dragonkin excavation on Anachronia.",
        "Orthen_Dig_Site_-_Anachronia_base_camp.png",
      ],
      [
        "Glowing wisp colony",
        "Glowing wisp",
        "South-east of Seers' Village.",
        "Glowing_wisp.png",
      ],
      [
        "Gleaming wisp colony",
        "Gleaming wisp",
        "North-east of Shilo Village.",
        "Gleaming_wisp.png",
      ],
      [
        "Lustrous wisp colony",
        "Lustrous wisp",
        "East of the Slayer Tower.",
        "Lustrous_wisp.png",
      ],
      [
        "Luminous wisp colony",
        "Luminous wisp",
        "Inside the walls of southern Sophanem; reaching it needs partial completion of Icthlarin's Little Helper.",
        "Luminous_wisp.png",
      ],
      [
        "Sparkling wisp colony",
        "Sparkling wisp",
        "South-west of the Fremennik Slayer Dungeon.",
        "Sparkling_wisp.png",
      ],
      [
        "Vibrant wisp colony",
        "Vibrant wisp",
        "North-west of South Feldip Hills.",
        "Vibrant_wisp.png",
      ],
      [
        "Brilliant wisp colony",
        "Brilliant wisp",
        "East of the Mage Training Arena.",
        "Brilliant_wisp.png",
      ],
      [
        "Incandescent wisp colony",
        "Incandescent wisp",
        "South of the Poison Waste in Tirannwn.",
        "Incandescent_wisp.png",
      ],
    ].map(([name, wiki, summary, image]) => [
      name,
      { name, wiki, image, members: true, summary },
    ]),
  ),
  // Cards for the Divination, Invention and Archaeology plans, from each linked Wiki page (2026-12-15).
  "Elder wisp colony": {
    name: "Elder wisp colony",
    wiki: "Elder_wisp",
    image: "Elder_wisp.png",
    members: true,
    summary: "In the Elder Halls on Freneskae.",
    access:
      "Requires Fate of the Gods. Go to the World Gate, then teleport to the Elder Hall.",
  },
  "Radiant wisp colony": {
    name: "Radiant wisp colony",
    wiki: "Radiant_wisp",
    image: "Radiant_wisp_colony.png",
    members: true,
    summary: "On Dragontooth Island.",
    access:
      "Take the free boat from the ghost captain at the Port Phasmatys docks; it needs a ghostspeak amulet or cramulet.",
  },
  "Memorial to Guthix": {
    name: "Memorial to Guthix",
    wiki: "Memorial_to_Guthix",
    image: "Memorial_to_Guthix_shrine.png",
    members: true,
    summary:
      "In the Piscatoris Hunter area, just north of Nickolaus's camp. Orla Fairweather stands by the entrance.",
    access:
      "Teleport with memory strands, the Sixth-Age circuit or a charged engram, or use the Eagles' Peak lodestone and walk north-west.",
  },
  "Hall of Memories": {
    name: "Hall of Memories",
    wiki: "Hall_of_Memories",
    image: "Hall_of_Memories.png",
    members: true,
    summary: "The dungeon below the Memorial to Guthix.",
    access: "Requires 70 Divination. Enter the pool at the Memorial to Guthix.",
  },
  "The Empty Throne Room": {
    name: "The Empty Throne Room",
    wiki: "The_Empty_Throne_Room",
    image: "The_Empty_Throne_Room.png",
    members: true,
    summary:
      "The excavated throne room of Zaros, east of the Varrock Dig Site.",
    access:
      "Full use needs 65 Agility and Divination and The Dig Site; either skill alone opens its own activity.",
  },
  "Divine Fall": {
    name: "Divine Fall",
    wiki: "Divine_Fall",
    image: "Divine_Fall.png",
    members: true,
    summary:
      "The Colossi Divination area on Havenhythe, where Aurriel hands out memory stones.",
    access: "Requires partial completion of Heralds of Crimson.",
  },
  "Guthixian Cache": {
    name: "Guthixian Cache",
    wiki: "Guthixian_Cache",
    image: "Guthixian_cache.png",
    members: true,
    summary:
      "Entered through the energy rift at any wisp colony except the pale one.",
    access:
      "Requires 35 Divination and 800 memories converted at a rift since the last cache.",
  },
  "Moonrise Dig Site": {
    name: "Moonrise Dig Site",
    wiki: "Moonrise_Dig_Site",
    image: "Moonrise_Dig_Site.png",
    members: true,
    summary: "A Guthixian excavation in the north of Amberfell.",
    access:
      "Requires 52 Archaeology and partial completion of Secrets of Amberfell.",
  },
  "Senntisten Dig Site": {
    name: "Senntisten Dig Site",
    wiki: "Senntisten_Dig_Site",
    image: "Senntisten_Dig_Site_entrance.png",
    members: true,
    summary: "A Zarosian excavation in the ruins of Senntisten.",
    access:
      "Requires 60 Archaeology. Use the dig sites map in the Archaeology Guild.",
  },
  "Daemonheim Dig Site": {
    name: "Daemonheim Dig Site",
    wiki: "Daemonheim_Dig_Site",
    image: "Daemonheim_Dig_Site.png",
    members: true,
    summary: "A dragonkin mini dig site on the Daemonheim peninsula.",
    access: "Requires 73 Archaeology and Skaldrun freed in Daemonheim.",
  },
  "Shattered Worlds": {
    name: "Shattered Worlds",
    wiki: "Shattered_Worlds",
    image: "Shattered_Worlds.png",
    members: true,
    summary:
      "A solo combat minigame run by the Abyssal Knights in the Void Knights' Outpost.",
    access: "A combat level of 40 is recommended.",
  },
  "Tears of Guthix": {
    name: "Tears of Guthix",
    wiki: "Tears_of_Guthix",
    image: "Tears_of_Guthix.png",
    members: true,
    summary:
      "A weekly minigame in the cavern below Lumbridge Swamp, reached through the Lumbridge Swamp Caves.",
    access: "Requires the Tears of Guthix quest. Bring a light source.",
  },
};

export const SUPPORT_ITEMS: ItemReference[] = [
  {
    name: "Bronze mattock",
    wiki: "Bronze mattock",
    image: "Bronze_mattock.png",
  },
  {
    name: "Crude wooden chair",
    wiki: "Crude wooden chair",
    image: "Crude_wooden_chair.png",
    aliases: ["crude wooden chairs"],
  },
  { name: "Iron mattock", wiki: "Iron mattock", image: "Iron_mattock.png" },
  {
    name: "Ring of kinship",
    wiki: "Ring of kinship",
    image: "Ring_of_kinship.png",
  },
  {
    name: "Augmentor",
    wiki: "Augmentor",
    image: "Augmentor.png",
    aliases: ["augmentors"],
  },
  {
    name: "Equipment siphon",
    wiki: "Equipment siphon",
    image: "Equipment_siphon.png",
    aliases: ["equipment siphons"],
  },
  { name: "Oak chair", wiki: "Oak chair", image: "Oak_chair.png" },
  {
    name: "Teak long table",
    wiki: "Teak long table",
    image: "Teak_long_table.png",
  },
  {
    name: "Mahogany long table",
    wiki: "Mahogany long table",
    image: "Mahogany_long_table.png",
  },
  {
    name: "Eternal long table",
    wiki: "Eternal long table",
    image: "Eternal_long_table.png",
  },
  {
    name: "Archaeological soil box",
    wiki: "Archaeological soil box",
    image: "Archaeological_soil_box.png",
  },
  { name: "Divine charge", wiki: "Divine charge", image: "Divine_charge.png" },
  {
    name: "Small loot bag",
    wiki: "Small loot bag",
    image: "Small_loot_bag.png",
  },
  { name: "Stethoscope", wiki: "Stethoscope", image: "Stethoscope.png" },
];

// Training sources: https://runescape.wiki/w/Skill_mastery
// https://runescape.wiki/w/Agility_training https://runescape.wiki/w/Thieving_training
// https://runescape.wiki/w/Free-to-play_Runecrafting_training https://runescape.wiki/w/Construction_training
// https://runescape.wiki/w/Free-to-play_Dungeoneering_training https://runescape.wiki/w/Divination_training
// https://runescape.wiki/w/Invention_training https://runescape.wiki/w/Archaeology_training
type Option = SkillRecord["stages"][number]["options"][number];
// Coordinates below are sourced from each linked article's Map, NPC map or Object map wikitext.
// Empty site arrays deliberately indicate that no exact activity position was established.
const sites: Record<string, Option["sites"]> = {
  "burthorpe-course": [
    {
      label: "Burthorpe course",
      wiki: "Burthorpe Agility Course",
      map: { x: 2916, y: 3575, plane: 0 },
    },
  ],
  "barbarian-course": [
    {
      label: "Barbarian course",
      wiki: "Barbarian Outpost Agility Course",
      map: { x: 2543, y: 3558, plane: 0 },
    },
  ],
  "wilderness-course": [
    {
      label: "Wilderness course",
      wiki: "Wilderness Agility Course",
      map: { x: 2998, y: 3949, plane: 0 },
    },
  ],
  "prifddinas-course": [
    {
      label: "Hefin course",
      wiki: "Hefin Agility Course",
      map: { x: 2181, y: 3423, plane: 0 },
    },
  ],
  men: [
    {
      label: "Man in Lumbridge Castle",
      wiki: "Man",
      map: { x: 3209, y: 3215, plane: 1, mapId: 28 },
    },
  ],
  farmers: [
    {
      label: "Farmer at Seth Groats' farm",
      wiki: "Farmer",
      map: { x: 3227, y: 3292, plane: 0, mapId: 28 },
    },
  ],
  "menaphite-marketeer": [
    {
      label: "Merchant district marketeer",
      wiki: "Menaphite marketeer",
      map: { x: 3233, y: 2787, plane: 0, mapId: 28 },
    },
  ],
  "master-farmer": [
    {
      label: "Master Farmer in Draynor",
      wiki: "Master Farmer",
      map: { x: 3080, y: 3250, plane: 0 },
    },
  ],
  guards: [
    {
      label: "Falador guard",
      wiki: "Guard (Falador)",
      map: { x: 2964, y: 3391, plane: 0 },
    },
  ],
  "lower-runespan": [
    {
      label: "Lower-level air essling",
      wiki: "Air essling",
      map: { x: 3922, y: 6035, plane: 0, mapId: 46 },
      access: "Enter the lower Runespan portal.",
    },
  ],
  "members-runespan": [
    {
      label: "Middle-level air essling",
      wiki: "Air essling",
      map: { x: 4135, y: 6059, plane: 0, mapId: 47 },
      access:
        "Requires 33 Runecrafting; higher nodes are preferable when available.",
    },
  ],
  "rune-altars": [
    {
      label: "Air altar",
      wiki: "Air altar",
      map: { x: 2843, y: 4833, plane: 0, mapId: 157 },
      access:
        "Enter the air ruins west of Varrock using an air talisman or tiara.",
    },
  ],
  "crude-chairs": [
    {
      label: "Rimmington furniture workbench",
      wiki: "Furniture workbench",
      map: { x: 2941, y: 3229, plane: 0 },
    },
  ],
  "oak-furniture": [
    {
      label: "Rimmington furniture workbench",
      wiki: "Furniture workbench",
      map: { x: 2941, y: 3229, plane: 0 },
    },
  ],
  "mahogany-furniture": [
    {
      label: "Rimmington furniture workbench",
      wiki: "Furniture workbench",
      map: { x: 2941, y: 3229, plane: 0 },
    },
  ],
  "daemonheim-floors": [
    {
      label: "Daemonheim entrance",
      wiki: "Daemonheim",
      map: { x: 3449, y: 3714, plane: 0 },
      access: "Dungeon floors are generated separately.",
    },
  ],
  "pale-wisps": [
    {
      label: "Pale wisp",
      wiki: "Pale wisp",
      map: { x: 3120, y: 3209, plane: 0 },
    },
  ],
  "flickering-wisps": [
    {
      label: "Flickering wisp",
      wiki: "Flickering wisp",
      map: { x: 2998, y: 3408, plane: 0 },
    },
  ],
  "bright-wisps": [
    {
      label: "Bright wisp",
      wiki: "Bright wisp",
      map: { x: 3308, y: 3397, plane: 0 },
    },
  ],
  "sparkling-wisps": [
    {
      label: "Sparkling wisp",
      wiki: "Sparkling wisp",
      map: { x: 2770, y: 3588, plane: 0 },
    },
  ],
  "vibrant-wisps": [
    {
      label: "Vibrant wisp",
      wiki: "Vibrant wisp",
      map: { x: 2411, y: 2860, plane: 0 },
    },
  ],
  "brilliant-wisps": [
    {
      label: "Brilliant wisp",
      wiki: "Brilliant wisp",
      map: { x: 3396, y: 3304, plane: 0 },
    },
  ],
  "incandescent-wisps": [
    {
      label: "Incandescent wisp",
      wiki: "Incandescent wisp",
      map: { x: 2296, y: 3055, plane: 0 },
    },
  ],
  "archaeology-tutorial": [
    {
      label: "Centurion remains",
      wiki: "Centurion remains",
      map: { x: 3388, y: 3394, plane: 0 },
      access: "Available during the Archaeology tutorial.",
    },
  ],
  "kharid-et": [
    {
      label: "Venator remains",
      wiki: "Venator remains",
      map: { x: 3371, y: 3193, plane: 0 },
    },
  ],
  "infernal-source": [
    {
      label: "Lodge bar storage",
      wiki: "Lodge bar storage",
      map: { x: 30, y: 30, plane: 0, mapId: 724 },
      access: "Enter the Infernal Source cellar.",
    },
  ],
  everlight: [
    {
      label: "Oikos studio debris",
      wiki: "Oikos studio debris",
      map: { x: 3739, y: 3176, plane: 0 },
      access: "Access Morytania through Paterdomus.",
    },
  ],
  stormguard: [
    {
      label: "Ikovian memorial",
      wiki: "Ikovian memorial",
      map: { x: 2673, y: 3395, plane: 0, mapId: 28 },
      access: "Requires assistant qualification.",
    },
  ],
  warforge: [
    {
      label: "Gladiatorial goblin remains",
      wiki: "Gladiatorial goblin remains",
      map: { x: 27, y: 150, plane: 0, mapId: 729 },
      access:
        "Requires 76 Archaeology and assistant qualification; enter the Crucible arena.",
    },
  ],
  "invention-tutorial": [
    {
      label: "Invention Guild workbench",
      wiki: "Inventor's workbench",
      map: { x: 6168, y: 1046, plane: 0, mapId: -1 },
    },
  ],
  orthen: [
    {
      label: "Varanusaur remains",
      wiki: "Varanusaur remains",
      image: "Varanusaur_remains.png",
      map: { x: 1107, y: 144, plane: 2, mapId: -1 },
    },
  ],
  coffin: [
    {
      label: "Dragonkin coffin",
      wiki: "Dragonkin coffin",
      image: "Dragonkin_coffin.png",
      map: { x: 1122, y: 149, plane: 2, mapId: -1 },
    },
  ],
  "body-runes": [
    {
      label: "Body altar",
      wiki: "Body altar",
      map: { x: 2522, y: 4839, plane: 0, mapId: 153 },
      access: "Enter body ruins north-west of Barbarian Village.",
    },
  ],
  "necrotic-runes": [
    {
      label: "Dark portal, Haunt on the Hill",
      wiki: "Dark portal",
      map: { x: 1163, y: 1819, plane: 1, mapId: -1 },
      access: "Complete Rune Mythos.",
    },
  ],
  "glowing-wisps": [
    {
      label: "Glowing wisp",
      wiki: "Glowing wisp",
      image: "Glowing_wisp.png",
      map: { x: 2726, y: 3427, plane: 0 },
    },
  ],
  "gleaming-wisps": [
    {
      label: "Gleaming wisp",
      wiki: "Gleaming wisp",
      image: "Gleaming_wisp.png",
      map: { x: 2876, y: 3040, plane: 0 },
    },
  ],
  "lustrous-wisps": [
    {
      label: "Lustrous wisp",
      wiki: "Lustrous wisp",
      image: "Lustrous_wisp.png",
      map: { x: 3462, y: 3537, plane: 0 },
    },
  ],
  "luminous-wisps": [
    {
      label: "Luminous wisp",
      wiki: "Luminous wisp",
      image: "Luminous_wisp.png",
      map: { x: 3304, y: 2660, plane: 0 },
    },
  ],
};
const art: Record<string, string> = {
  men: "Man.png",
  farmers: "Farmer.png",
  "master-farmer": "Master_Farmer.png",
  guards: "Guard_(Falador,_sword).png",
  "menaphite-marketeer": "Menaphite_marketeer.png",
  "wilderness-course": "Wilderness_Agility_course.png",
  "prifddinas-course": "Hefin_Agility_Course.png",
  "sparkling-wisps": "Sparkling_wisp.png",
  "vibrant-wisps": "Vibrant_wisp.png",
  "brilliant-wisps": "Brilliant_wisp.png",
  "incandescent-wisps": "Incandescent_wisp.png",
  "infernal-source": "Lodge_bar_storage.png",
  everlight: "Oikos_studio_debris.png",
  stormguard: "Ikovian_memorial.png",
  warforge: "Gladiatorial_goblin_remains.png",
  orthen: "Varanusaur_remains.png",
};
const locationNotes: Record<string, string> = {
  "daemonheim-floors":
    "The pin marks the entrance; dungeon rooms and resources are procedurally generated.",
  "lower-runespan":
    "The pin is a recorded air essling spawn; creatures and siphoning nodes move or respawn.",
  "members-runespan":
    "The pin is a recorded air essling spawn; creatures and siphoning nodes move or respawn.",
  "abyss-low":
    "No pin: the Abyss is entered from the Wilderness and the altar rifts are inside it.",
  "abyss-mid":
    "No pin: the Abyss is entered from the Wilderness and the altar rifts are inside it.",
  "abyss-high":
    "No pin: the Abyss is entered from the Wilderness and the altar rifts are inside it.",
  "soul-altar": "No pin: reach the Soul altar by fairy ring.",
  "runic-attuner": "No pin: the attuner works at any altar you stand at.",
  "abyss-time":
    "No pin: the Abyss is entered from the Wilderness and the altar rifts are inside it.",
  "imbue-eternal-staves":
    "No pin: any runecrafting altar works except the necrotic ones, which cannot imbue weapons.",
  "invention-tutorial":
    "Use the workbench inside the Invention Guild after speaking to Doc.",
  "augment-disassemble":
    "Level augmented equipment at any suitable combat or gathering site; disassemble from the inventory wherever convenient.",
  "augment-siphon":
    "Level augmented equipment at any suitable combat or gathering site; siphon it wherever convenient.",
  orthen: "The pin marks Varanusaur remains inside the Crypt of Varanus.",
  coffin: "The pin marks dragonkin coffins inside the Crypt of Varanus.",
};
const opt = (
  id: string,
  title: string,
  wiki: string,
  image: string,
  location: string,
  method: string,
  benefit: string,
  members = false,
  requirements: string[] = [],
  risks?: string,
  supplies?: string[],
): Option => ({
  id,
  title,
  wiki,
  image: art[id] ?? image,
  locations: [location],
  method,
  benefit,
  members,
  requirements,
  risks,
  supplies,
  sites: sites[id] ?? [],
  locationNote: locationNotes[id],
});
// Activity pins are not interchangeable with travel hubs or variable combat/instanced locations.
const stage = (
  from: number,
  to: number,
  title: string,
  options: Option[],
  members = false,
) => ({
  from,
  to,
  title,
  options,
  members,
  supplies: [] as string[],
});

const span = opt(
  "lower-runespan",
  "Lower Runespan",
  "Runespan",
  "Runespan_lower_level.png",
  "Runespan",
  "Enter the lower portal atop Wizards' Tower, collect floating essence and siphon creatures and available nodes.",
  "Repeatable free XP to 110; Runespan runes become points on exit.",
);
const altars = opt(
  "rune-altars",
  "Craft air runes",
  "Air altar",
  "Air_rune.png",
  "Varrock",
  "Use an air talisman or tiara to enter the air ruins west of Varrock and craft carried rune essence. Higher free altars can also be used when unlocked.",
  "Keep air runes for combat and teleports, unlike Runespan; air runes remain a slower repeatable method at high levels.",
  false,
  [],
  "Banking and travel slow experience.",
  ["Rune essence", "Air talisman"],
);
const spanMember = opt(
  "members-runespan",
  "Members' Runespan",
  "Runespan",
  "Runespan_lower_level.png",
  "Runespan",
  "Use the highest accessible floor and siphon nodes appropriate to your level.",
  "More islands and nodes than the free route, but runes become points on exit.",
  true,
  ["33 Runecrafting for middle floor", "66 Runecrafting for upper floor"],
);
// Hotspot map fields: Object map 722 for the praetorium and -1 plane 2 for the crypt.
// Sources: https://runescape.wiki/w/Equipment_level, https://runescape.wiki/w/Dungeoneering_floors,
// https://runescape.wiki/w/2026_Construction_update and the linked item/hotspot pages.
const body = opt(
  "body-runes",
  "Craft body runes",
  "Body altar",
  "Body_rune.png",
  "Varrock",
  "Enter the body ruins north-west of Barbarian Village using a body talisman or tiara; craft essence at the altar.",
  "Keep body runes; this is the highest free altar and remains trainable to 110.",
  false,
  ["20 Runecrafting"],
  "Banking and travel take time.",
  ["Rune essence", "Body talisman"],
);
const middle: Option = {
  ...span,
  id: "middle-runespan",
  title: "Middle Runespan nodes",
  wiki: "Fleshy growth",
  image: "Fleshy_growth.png",
  sites: sites["members-runespan"],
  locationNote: "Nodes appear at variable locations on accessible islands.",
  requirements: ["33 Runecrafting"],
  method:
    "Climb the vine ladder to the middle floor and siphon fleshy growths or fire storms when they spawn. Free worlds are restricted to some islands and nodes requiring no more than level 27.",
  benefit:
    "Best accessible free node progression continues to 110; runes become points on exit.",
};
const blood: Option = {
  ...spanMember,
  id: "blood-pool",
  title: "Blood pools",
  wiki: "Blood pool",
  image: "Blood_pool.png",
  requirements: ["77 Runecrafting", "66 Runecrafting for upper floor"],
  method:
    "Enter the upper floor and siphon blood pools when they spawn; use creatures to replenish essence.",
  benefit: "A higher-tier members' Runespan node; no runes are retained.",
  locationNote:
    "Nodes spawn dynamically; the pin identifies an upper-floor essling.",
  sites: [
    {
      label: "Upper-floor air essling",
      wiki: "Air essling",
      map: { x: 4324, y: 6079, plane: 0, mapId: 48 },
      image: "Air_essling.png",
    },
  ],
};
// Rates and levels follow src/runecraftingGuide.ts (Pay-to-play Runecrafting training, checked 2026-11-17).
const abyssRunes = (
  id: string,
  title: string,
  altar: string,
  levels: string,
  rate: string,
  requirements: string[],
) =>
  opt(
    id,
    title,
    "Abyss",
    "Enter_the_Abyss_(miniquest).png",
    "Abyss",
    `Craft ${levels} runes by entering the Abyss, clearing the obstacle and using the ${altar} altar rift. About ${rate} XP an hour.`,
    "Steady rune XP and the runes themselves; faster than a single free altar once the better altars unlock.",
    true,
    ["Enter the Abyss (miniquest)", "5 Runecrafting", ...requirements],
    "You cross the low Wilderness to reach the Mage of Zamorak, and entering drains your prayer points. The Abyss itself is not Wilderness, but the creatures in its outer ring attack.",
    ["Pure essence", "Essence pouches"],
  );
const abyssLow = abyssRunes(
  "abyss-low",
  "Abyss: body and cosmic runes",
  "Body or Cosmic",
  "body or cosmic",
  "12k-67k",
  ["27 Runecrafting for Cosmic (Lost City)"],
);
const abyssMid = abyssRunes(
  "abyss-mid",
  "Abyss: nature, law and death runes",
  "Nature, Law or Death",
  "nature, law or death",
  "70k-178k",
  [
    "44 Runecrafting for Nature",
    "54 Runecrafting for Law",
    "65 Runecrafting for Death (Mourning's End Part II)",
  ],
);
const abyssHigh = abyssRunes(
  "abyss-high",
  "Abyss: death and blood runes",
  "Death or Blood",
  "death or blood",
  "115k-254k",
  [
    "65 Runecrafting for Death (Mourning's End Part II)",
    "77 Runecrafting for Blood (Legacy of Seergaze)",
  ],
);
// Soul altar and attuner have no fixed Compass location: their locationNotes explain where to go.
const soul: Option = {
  ...opt(
    "soul-altar",
    "Soul altar",
    "Soul altar",
    "Soul_rune.png",
    "",
    "Reach the Soul altar by fairy ring and craft essence into soul runes. About 364k XP an hour at 90, rising to about 465k from 105.",
    "The AFK members route to 110; the runes are worth keeping or selling.",
    true,
    ["90 Runecrafting", "'Phite Club"],
    "Banking and essence supply limit the rate.",
    ["Pure essence", "Essence pouches"],
  ),
  locations: [],
};
const attuner: Option = {
  ...opt(
    "runic-attuner",
    "Runic attuner",
    "Runic attuner",
    "Runic_attuner.png",
    "",
    "Use the attuner at any altar it picks. Rates are provisional until the Wiki updates them, around 900k-1.1m XP an hour.",
    "The fastest route to 110, but you need the item first.",
    true,
    [
      "80 Runecrafting to use",
      "'Phite Club",
      "Runic attuner (rare drop from The Gate of Elidinis)",
    ],
    "The attuner is a rare drop, so it is not a plan for most players.",
    ["Pure essence"],
  ),
  locations: [],
};
const necroticRunes = opt(
  "necrotic-runes",
  "Necrotic runes",
  "Necrotic_rune",
  "Spirit_rune.png",
  "City of Um",
  "Take impure essence through the dark portal at the Haunt on the Hill in Um and craft at one of the four altars: spirit from level 1, bone from 20, flesh from 40, miasma from 60.",
  "About 59k-87k XP an hour at level 1, 154k-227k from 60 and 349k-512k from 105. The runes pay for incantations and Necromancy robes.",
  true,
  ["Rune Mythos (24 Necromancy)"],
  "Impure essence is the bottleneck. An ironman makes it from pure essence with essence rituals.",
  ["Impure essence", "Essence pouches"],
);
const abyssTime = opt(
  "abyss-time",
  "Abyss: time runes",
  "Time_altar",
  "Time_rune.png",
  "Abyss",
  "Teleport to Edgeville, have the Mage of Zamorak send you to the Abyss, and take the time rift to the altar. Bank and repeat.",
  "The Wiki's Abyss route switches to time runes at 100. From 105 it rates the Abyss at 409k-655k XP an hour, against 418k-465k at the soul altar.",
  true,
  [
    "100 Runecrafting, no boost",
    "Enter the Abyss (miniquest)",
    "Enchanted key from Making History or Meeting History, used once at the time ruins on Anachronia",
  ],
  "It uses about 5,500 pure essence an hour at 100 and 7,500 at 105. You cross the low Wilderness on every trip.",
  ["Pure essence", "Essence pouches (the expansive pouch from 105)"],
);
const eternalStaves: Option = {
  ...opt(
    "imbue-eternal-staves",
    "Imbue eternal magic staves",
    "Eternal_magic_staff_(inert)",
    "Eternal_magic_staff_(inert).png",
    "",
    "Fletch inert staves from eternal magic logs, take them to a runecrafting altar with pure essence and imbue them. Keep upgrading the same staves, then destroy the finished ones at the Ourania altar for more XP.",
    "The Wiki calls it more AFK than Runespan, at up to 287,600 XP an hour with staves from 106. Stockpile finished staves and destroy them from 109 for up to 606,800 an hour. Neither figure counts banking.",
    true,
    [
      "104 Runecrafting for staves (100 for wands and orbs)",
      "100 Fletching to make the inert staves",
    ],
    "An ironman has to cut the eternal magic logs first. The Wiki marks these rates as needing checks.",
    ["Eternal magic logs, 2 a staff", "Pure essence", "Essence pouches"],
  ),
  locations: [],
};

export const SUPPORT_SKILLS: SkillRecord[] = [
  AGILITY,
  THIEVING,
  {
    name: "Runecrafting",
    category: "Artisan",
    icon: "Runecrafting-icon.png",
    description: "Craft runes or siphon in Runespan.",
    goal: 50,
    maxLevel: 110,
    payoff: "Unlock rune recipes and Runespan nodes.",
    wiki: "Runecrafting",
    trainingWiki: "Pay-to-play_Runecrafting_training",
    membersNote:
      "Members unlock the Abyss, members altars and the full Runespan; free players can still train to 110 with the free altars and lower Runespan.",
    stages: [
      stage(1, 33, "Runespan and early altars", [
        span,
        abyssLow,
        necroticRunes,
        altars,
        body,
      ]),
      stage(33, 66, "Middle Runespan and the Abyss", [
        abyssMid,
        necroticRunes,
        middle,
        spanMember,
        body,
      ]),
      stage(66, 90, "Upper Runespan and blood runes", [
        abyssHigh,
        necroticRunes,
        spanMember,
        middle,
        body,
      ]),
      stage(90, 105, "Soul altar and blood pools", [
        soul,
        abyssTime,
        necroticRunes,
        blood,
        middle,
        body,
        eternalStaves,
      ]),
      stage(105, 110, "Soul runes and the attuner", [
        attuner,
        abyssTime,
        soul,
        eternalStaves,
        necroticRunes,
        blood,
        middle,
        body,
      ]),
    ],
  },
  CONSTRUCTION,
  DUNGEONEERING,
  DIVINATION,
  INVENTION,
  ARCHAEOLOGY,
];
