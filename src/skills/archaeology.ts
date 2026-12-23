import type { SkillRecord, TrainingOption, TrainingSite } from "../data.ts";

// Every Archaeology method was checked against these RuneScape Wiki pages on 2026-12-23.
const W = "https://runescape.wiki/w/";
const GUIDE = W + "Archaeology_training";
const IRON = W + "Ironman_Mode/Guide/Archaeology";
const sources = (...pages: string[]) => ({
  checked: "2026-12-23",
  sources: [GUIDE, ...pages.map((page) => W + page)],
});

type Pin = [
  label: string,
  x: number,
  y: number,
  mapId?: number,
  plane?: 0 | 1 | 2 | 3,
];
// Map positions come from each hotspot page's object map; mapId 28 is the surface.
const pins = (...list: Pin[]): TrainingSite[] =>
  list.map(([label, x, y, mapId, plane = 0]) => ({
    label,
    wiki: label,
    map: mapId === undefined ? { x, y, plane } : { x, y, plane, mapId },
  }));

const dig = (
  o: Pick<
    TrainingOption,
    "id" | "title" | "wiki" | "image" | "method" | "benefit"
  > &
    Partial<TrainingOption> & { pages: string[]; pin?: Pin[] },
): TrainingOption => {
  const { pages, pin = [], ...rest } = o;
  return {
    members: true,
    locations: [],
    sites: pins(...pin),
    supplies: ["Mattock"],
    ...sources(...pages),
    ...rest,
  };
};

const tutorial = dig({
  id: "archaeology-tutorial",
  title: "Archaeology 101",
  wiki: "Archaeology Guild",
  image: "Archaeology_Guild.png",
  members: false,
  locations: ["Archaeology Guild"],
  pin: [["Centurion remains", 3388, 3394]],
  method:
    "Speak to Acting Guildmaster Reiniger at the Archaeology Campus to start the Archaeology 101 quest, then excavate, screen soil and restore the artefact. It takes you to level 5.",
  benefit: "Gives the soil box and starts the skill.",
  supplies: ["Bronze mattock"],
  pages: ["Archaeology_101"],
});

const kharid = dig({
  id: "kharid-et",
  title: "Kharid-et barracks",
  wiki: "Kharid-et Dig Site",
  image: "Kharid-et.png",
  members: false,
  locations: ["Kharid-et Dig Site"],
  pin: [
    ["Venator remains", 3371, 3193],
    ["Legionary remains", 68, 43, 720],
    ["Castra debris", 73, 38, 720],
  ],
  method:
    "Excavate venator remains from 5. At 12 talk to Dr Nabanik, clear the doorway and restore the centurion's seal for Breaking the Seal, then excavate legionary remains inside the barracks. From 17 use castra debris in front of the sealed door. Restore artefacts and keep duplicates for the Zarosian collections.",
  benefit:
    "Free to play up to level 20. Pylon batteries from the barracks give extra experience.",
  requirements: ["5 Archaeology"],
  supplies: ["Bronze mattock"],
  pages: [
    "Kharid-et_Dig_Site",
    "Venator_remains",
    "Legionary_remains",
    "Castra_debris",
  ],
});

const infernal = dig({
  id: "infernal-source",
  title: "Infernal Source cellar and Dungeon of Disorder",
  wiki: "Infernal Source Dig Site",
  image: "Lodge_bar_storage.png",
  locations: ["Infernal Source Dig Site"],
  pin: [
    ["Lodge art storage", 31, 39, 724],
    ["Lodge bar storage", 30, 30, 724],
    ["Cultist footlocker", 47, 73, 724],
  ],
  method:
    "Stay at Kharid-et until 24, then excavate lodge art storage and lodge bar storage in the Star Lodge cellar for Eyes in Their Stars. From 29 excavate cultist footlockers in the Dungeon of Disorder; read the bookshelf books for 500 experience each and finish Embrace the Chaos.",
  benefit: "Zamorakian collections and the first Ancient Summoning materials.",
  requirements: ["20 Archaeology"],
  risks:
    "The Contract Claws mystery (level 29) also needs 35 Prayer and Land of the Goblins partly done. Ironmen need a cow bred on the player-owned farm (60 Construction, 49 Farming), bacon and frog spawn too. Start breeding early.",
  pages: [
    "Contract_Claws",
    "Infernal_Source_Dig_Site",
    "Lodge_art_storage",
    "Lodge_bar_storage",
    "Cultist_footlocker",
  ],
});
infernal.sources = [...(infernal.sources ?? []), IRON];

const administratum = dig({
  id: "administratum-debris",
  title: "Administratum debris",
  wiki: "Administratum debris",
  image: "Administratum_debris.png",
  locations: ["Kharid-et Dig Site"],
  pin: [["Administratum debris", 79, 20, 720]],
  method:
    "From 25 to 29 excavate administratum debris in the room south of the barracks entrance. It is the last place for the custodian's log pages, so finish Prison Break here.",
  benefit: "Completes the artefacts for the Zarosian I collections.",
  requirements: ["25 Archaeology", "Breaking the Seal"],
  pages: ["Administratum_debris"],
});

const altar = dig({
  id: "sacrificial-altar",
  title: "Sacrificial altar",
  wiki: "Sacrificial altar",
  image: "Sacrificial_altar.png",
  locations: ["Infernal Source Dig Site"],
  pin: [["Sacrificial altar", 10, 101, 724]],
  method:
    "Excavate the sacrificial altar in the north-west of the Dungeon of Disorder for the Order of Dis robes and ritual daggers. At 40, meet the Assistant qualification achievements and talk to Reiniger.",
  benefit:
    "Finishes the Zamorakian I collections. The Assistant qualification is needed for Stormguard and Warforge.",
  requirements: ["36 Archaeology"],
  pages: ["Sacrificial_altar", "Qualification_-_Assistant"],
});

const everlight = dig({
  id: "everlight",
  title: "Everlight excavation",
  wiki: "Everlight Dig Site",
  image: "Prodromoi_remains.png",
  locations: ["Everlight Dig Site"],
  pin: [["Prodromoi remains", 3727, 3232, 28]],
  method:
    "Excavate prodromoi remains from 42, then monoceros remains from 48 and amphitheatre debris from 51. In between, use dis dungeon debris at Infernal Source (45) and the carcerem at Kharid-et (47). Collect the four queen's journal pages for Queen of the Icyene.",
  benefit: "Icyene collections and Saradominist artefacts.",
  requirements: [
    "42 Archaeology",
    "Access to Morytania (Paterdomus ghoul or Priest in Peril, partial)",
  ],
  pages: ["Everlight_Dig_Site", "Prodromoi_remains"],
});

const moonrise = dig({
  id: "moonrise",
  title: "Moonrise excavation",
  wiki: "Moonrise Dig Site",
  image: "Lunar_wheel_debris.png",
  locations: ["Moonrise Dig Site"],
  pin: [["Lunar wheel debris", 4439, 3435, 28]],
  method:
    "Excavate lunar wheel debris in the temple periphery from 52. At 56 use ceramics studio debris at Everlight, at 58 carcerem debris at Kharid-et, and from 59 arbour rubble at Moonrise.",
  benefit:
    "Guthixian artefacts; finishes the Saradominist I collections at 56.",
  requirements: ["52 Archaeology", "Secrets of Amberfell (partial)"],
  pages: ["Moonrise_Dig_Site", "Lunar_wheel_debris", "Secrets_of_Amberfell"],
});

const senntisten = dig({
  id: "senntisten",
  title: "Senntisten excavation",
  wiki: "Senntisten Dig Site",
  image: "Ministry_remains.png",
  locations: ["Senntisten Dig Site"],
  pin: [["Ministry remains", 1746, 1245, 735]],
  method:
    "Excavate ministry remains from 60, cathedral debris from 62, marketplace debris from 63 and inquisitor remains from 64. At 66 use gladiator remains, and at 67 citizen remains once the Crossing that Bridge research is done. Use Infernal art at 65, shakroth remains at 68 and the dominion games podium at 69 between them.",
  benefit:
    "Zarosian V and VI collections and the Secrets of the Inquisition mystery.",
  requirements: ["60 Archaeology"],
  risks:
    "Monsters at the level 63 and 64 sites are aggressive unless you wear a shard of Erebus.",
  pages: ["Senntisten_Dig_Site", "Ministry_remains"],
});

const stormguard = dig({
  id: "stormguard",
  title: "Stormguard Citadel excavation",
  wiki: "Stormguard Citadel Dig Site",
  image: "Ikovian_memorial.png",
  locations: ["Stormguard Citadel Dig Site"],
  pin: [["Ikovian memorial", 2673, 3395, 28]],
  method:
    "Excavate Ikovian memorials from 70, outside first and inside once you have restored an Ikovian gerege. Then use oikos studio debris at Everlight (72), castle hall rubble in Daemonheim (73), Kharid-et chapel debris (74) and shrine debris at Moonrise (75).",
  benefit:
    "Armadylean collections and torn blueprint fragments for Ancient Invention.",
  requirements: ["70 Archaeology", "Assistant qualification"],
  pages: ["Stormguard_Citadel_Dig_Site", "Ikovian_memorial"],
});

const daemonheim = dig({
  id: "daemonheim-dig-site",
  title: "Daemonheim excavation",
  wiki: "Daemonheim Dig Site",
  image: "Castle_hall_rubble.png",
  locations: ["Daemonheim Dig Site"],
  pin: [["Castle hall rubble", 3430, 3734]],
  method:
    "Excavate castle hall rubble from 73, then the tunnelling equipment repository at 77, botanical reserves at 78 and communal spaces at 87. They hold the artefacts for the Dragonkin V and VI collections and the A New Home mystery.",
  benefit: "Dragonkin collections from the Daemonheim peninsula.",
  requirements: ["73 Archaeology", "Skaldrun freed in Daemonheim"],
  pages: ["Daemonheim_Dig_Site", "Castle_hall_rubble"],
});

const warforge = dig({
  id: "warforge",
  title: "Warforge excavation",
  wiki: "Warforge Dig Site",
  image: "Gladiatorial_goblin_remains.png",
  locations: ["Warforge Dig Site"],
  pin: [
    ["Gladiatorial goblin remains", 27, 150, 729],
    ["Goblin dorm debris", 72, 34, 729],
  ],
  method:
    "Excavate gladiatorial goblin remains in the Crucible arena from 76, crucible stands debris at 81, then goblin dorm debris at 83 after the Out of the Crucible mystery. Repeat the Green Gobbo Goodies I collection (34,533.5 experience each). Find all four imcando metal pieces to make the imcando mattock.",
  benefit:
    "Green Gobbo Goodies I also gives a tetracompass piece. At 89 the Big High War God shrine starts the Goodies II collection.",
  requirements: ["76 Archaeology", "Assistant qualification"],
  pages: [
    "Warforge_Dig_Site",
    "Gladiatorial_goblin_remains",
    "Goblin_dorm_debris",
  ],
});

const orthen = dig({
  id: "orthen",
  title: "Orthen excavation",
  wiki: "Orthen Dig Site",
  image: "Varanusaur_remains.png",
  locations: ["Orthen Dig Site"],
  pin: [
    ["Varanusaur remains", 1107, 144, -1, 2],
    ["Dragonkin reliquary", 1126, 123, -1, 2],
  ],
  method:
    "At 90 speak to Mr Mordaut, activate the teleport device and enter the Crypt of Varanus. Excavate varanusaur remains at 90 and dragonkin reliquaries at 96. Rex skeleton fragments work like pylon batteries.",
  benefit:
    "Orthen is only the best hotspot at 90 and 96; other sites lead in between.",
  requirements: [
    "90 Archaeology",
    "Associate qualification",
    "Anachronia base camp tutorial",
  ],
  pages: ["Orthen_Dig_Site", "Varanusaur_remains", "Dragonkin_reliquary"],
});

const ladder90 = dig({
  id: "archaeology-hotspots-90",
  title: "Hotspot ladder 90 to 99",
  wiki: "Archaeology training",
  image: "Goblin_trainee_remains.png",
  locations: [
    "Orthen Dig Site",
    "Stormguard Citadel Dig Site",
    "Everlight Dig Site",
    "Kharid-et Dig Site",
    "Warforge Dig Site",
    "Infernal Source Dig Site",
  ],
  pin: [
    ["Varanusaur remains", 1107, 144, -1, 2],
    ["Gravitron research debris", 83, 148, 728],
    ["Acropolis debris", 3750, 3140, 28],
    ["Armarium debris", 120, 37, 720],
    ["Yu'biusk animal pen", 53, 42, 729],
    ["Keshik tower debris", 234, 91, 728],
    ["Dragonkin reliquary", 1126, 123, -1, 2],
    ["Goblin trainee remains", 64, 110, 729],
    ["Byzroth remains", 108, 215, 724],
    ["Destroyed golem", 100, 83, 728],
  ],
  method:
    "Move to the best hotspot each level: varanusaur remains (90), gravitron research debris (91), acropolis debris (92), armarium debris (93), yu'biusk animal pen (94), keshik tower debris (95), dragonkin reliquaries (96), goblin trainee remains (97), then Byzroth remains or destroyed golems (98). At 97 you can also repeat Green Gobbo Goodies II.",
  benefit:
    "About 117,000 experience an hour at 91, 125,000 at 94, 143,000 to 150,000 at 95, 152,000 at 97 and 172,000 at 98, with an imcando or elder rune mattock and the archaeologist's outfit.",
  requirements: [
    "90 Archaeology",
    "Associate qualification",
    "Anachronia base camp tutorial",
  ],
  risks:
    "Keshik tower debris is remote; use signs of the porter or magic notepaper. Unlock the Professor qualification at 90 and the Guildmaster at 99.",
  pages: [
    "Orthen_Dig_Site",
    "Gravitron_research_debris",
    "Acropolis_debris",
    "Armarium_debris",
    "Yu%27biusk_animal_pen",
    "Keshik_tower_debris",
    "Goblin_trainee_remains",
    "Byzroth_remains",
    "Destroyed_golem",
  ],
});

const coffin = dig({
  id: "coffin",
  title: "Dragonkin coffins",
  wiki: "Dragonkin coffin",
  image: "Dragonkin_coffin.png",
  locations: ["Orthen Dig Site"],
  pin: [["Dragonkin coffin", 1122, 149, -1, 2]],
  method:
    "Excavate dragonkin coffins in the Crypt of Varanus at 99. Hand in the Dragonkin I collections to Velucia and Sharrigan, and collect the four Crypt o' Zoology pages here; this is the last place for them.",
  benefit: "A single level of hotspots before level 100 opens several more.",
  requirements: ["99 Archaeology", "Associate qualification"],
  pages: ["Dragonkin_coffin"],
});

const ladder100 = dig({
  id: "archaeology-hotspots-100",
  title: "Hotspot ladder 100 to 106",
  wiki: "Archaeology training",
  image: "Culinarum_debris.png",
  locations: [
    "Kharid-et Dig Site",
    "Warforge Dig Site",
    "Everlight Dig Site",
    "Orthen Dig Site",
    "Stormguard Citadel Dig Site",
    "Infernal Source Dig Site",
  ],
  pin: [
    ["Culinarum debris", 120, 34, 720],
    ["Kyzaj champion's boudoir", 63, 25, 729],
    ["Icyene weapon rack", 3801, 3217, 28],
    ["Autopsy table", 1250, 99, -1],
    ["Experiment workbench", 1261, 106, -1],
    ["Keshik weapon rack", 31, 218, 728],
    ["Warforge scrap pile", 46, 98, 729],
    ["Hellfire forge", 149, 214, 724],
    ["Stockpiled art", 37, 27, 723],
    ["Aughra remains", 205, 85, 733],
  ],
  method:
    "At 100 use culinarum debris at Kharid-et, kyzaj champion's boudoirs at Warforge or icyene weapon racks at Everlight. Then autopsy tables (101) and experiment workbenches (102) at the Orthen outpost for Dragonkin II, keshik weapon racks (103), Warforge scrap piles or hellfire forges (104), stockpiled art (105) and aughra remains (106). Prefer hellfire forges at 104 to scrap piles.",
  benefit:
    "About 183,000 experience an hour at 100 with the mattock of Time and Space, and about 210,000 at 104 with bonuses. Dragonkin II is worth repeating to about level 110.",
  requirements: ["100 Archaeology"],
  risks:
    "Aughra remains need the Know Thy Measure mystery and orthenglass; the Orthen outpost needs repaired teleportation devices.",
  pages: [
    "Culinarum_debris",
    "Icyene_weapon_rack",
    "Autopsy_table",
    "Experiment_workbench",
    "Keshik_weapon_rack",
    "Hellfire_forge",
    "Stockpiled_art",
    "Aughra_remains",
  ],
});

const ladder107 = dig({
  id: "archaeology-hotspots-107",
  title: "Hotspot ladder 107 to 113",
  wiki: "Archaeology training",
  image: "Hellfire_forge.png",
  locations: [
    "Daemonheim Dig Site",
    "Kharid-et Dig Site",
    "Orthen Dig Site",
    "Everlight Dig Site",
    "Infernal Source Dig Site",
    "Warforge Dig Site",
    "Stormguard Citadel Dig Site",
  ],
  pin: [
    ["Security booth", 2221, 9257, -1, 1],
    ["Ancient magick munitions", 28, 35, 722],
    ["Moksha device", 227, 99, 731],
    ["Bibliotheke debris", 3767, 3147, 28],
    ["Chthonian trophies", 124, 337, 724],
    ["Warforge weapon rack", 50, 69, 729],
    ["Flight research debris", 163, 88, 728],
    ["Aetherium forge", 2403, 7147, -1, 3],
    ["Xolo mine", 1258, 226, -1],
    ["Traveller's station", 2195, 9261, -1, 1],
  ],
  method:
    "At 107 use security booths in the Daemonheim depths or ancient magick munitions in the Kharid-et praetorium. Then moksha devices (108), bibliotheke debris (109), chthonian trophies or Warforge weapon racks (110), flight research debris (111), aetherium forges (112), and xolo mines or traveller's stations (113).",
  benefit: "Each hotspot finishes collections and mysteries for its site.",
  requirements: ["107 Archaeology"],
  risks:
    "The Daemonheim depths need 95 Dungeoneering and On the Threshold of the Mind. The Kharid-et praetorium needs the Light and Shadow achievement or active pylons. Xolo City needs the Fragmented Memories mystery, 108 Archaeology and 86 Hunter.",
  pages: [
    "Security_booth",
    "Ancient_magick_munitions",
    "Moksha_device",
    "Bibliotheke_debris",
    "Chthonian_trophies",
    "Warforge_weapon_rack",
    "Flight_research_debris",
    "Aetherium_forge",
    "Xolo_mine",
    "Traveller%27s_station",
  ],
});

const ladder114 = dig({
  id: "archaeology-hotspots-114",
  title: "Hotspot ladder 114 to 118",
  wiki: "Archaeology training",
  image: "Praetorian_remains.png",
  locations: [
    "Kharid-et Dig Site",
    "Warforge Dig Site",
    "Infernal Source Dig Site",
    "Everlight Dig Site",
    "Stormguard Citadel Dig Site",
  ],
  pin: [
    ["Praetorian remains", 27, 17, 722],
    ["Bandos's sanctum debris", 27, 174, 729],
    ["Tsutsaroth remains", 105, 311, 724],
    ["Optimatoi remains", 24, 39, 723],
    ["Howl's workshop debris", 111, 115, 727],
    ["War table debris", 29, 28, 722],
  ],
  method:
    "At 114 use praetorian remains in the Kharid-et praetorium. Then Bandos's sanctum debris (115), Tsutsaroth remains (116), optimatoi remains (117), and at 118 Howl's workshop debris or war table debris. Stay at Bandos's sanctum from 115 to 119 if you want the Red Rum Relics III artefacts.",
  benefit:
    "Hand in Hat Problem, Zamorakian IV, Saradominist IV, Armadylean III and Zarosian IV collections as each hotspot opens.",
  requirements: ["114 Archaeology"],
  risks:
    "War table debris is the last place for the Decimation and Shadow Fall pages.",
  pages: [
    "Praetorian_remains",
    "Tsutsaroth_remains",
    "Optimatoi_remains",
    "Howl%27s_workshop_debris",
    "War_table_debris",
  ],
});

const ladder119 = dig({
  id: "archaeology-hotspots-119",
  title: "Hotspot ladder 119 to 120",
  wiki: "Archaeology training",
  image: "Xolo_remains.png",
  locations: ["Orthen Dig Site", "Warforge Dig Site"],
  pin: [
    ["Xolo remains", 1241, 213, -1],
    ["Makeshift pie oven", 61, 74, 729],
    ["Saurthen debris", 1246, 230, -1],
  ],
  method:
    "At 119 excavate xolo remains at Xolo City, then makeshift pie ovens at the Warforge for the Da Boss Man sculptures (Red Rum Relics III gives 159,999.9 experience and a tetracompass piece). From 120 train at saurthen debris, the highest hotspot.",
  benefit:
    "Finishes the last collections: Dragonkin IV, Bandosian III and Green Gobbo Goodies III.",
  requirements: ["119 Archaeology"],
  pages: ["Xolo_remains", "Makeshift_pie_oven", "Saurthen_debris"],
});

const materials = dig({
  id: "archaeology-ironman-materials",
  title: "Catch up on materials",
  wiki: "Material cache",
  image: "Archaeology_Guild.png",
  members: true,
  account: "ironman",
  locations: ["Archaeology Guild"],
  sites: [],
  locationNote:
    "No pin: material caches and archaeologists are at every dig site; screen soil at the Archaeology Campus.",
  supplies: ["Signs of the porter", "Soil box"],
  method:
    "When you are short of a material, excavate material caches, pickpocket trainee archaeologists (50 Thieving), archaeologists (78) or Archaeology professors (108), and screen your soil. Keep collecting artefacts at the highest hotspot you can reach and do not throw away spare damaged ones.",
  benefit:
    "Artefacts come faster than the materials to restore them, so materials are the limit. A brooch of the Gods and a scroll of restoration save materials.",
  requirements: ["Archaeology 101"],
  risks: "Caches deplete and need more attention than a hotspot.",
  pages: [],
  sources: [IRON, GUIDE, W + "Materials_(Archaeology)"],
});

const screening = dig({
  id: "screen-soil",
  title: "Screen soil for materials",
  wiki: "Screening",
  image: "Screening_station.png",
  members: false,
  locations: ["Archaeology Guild"],
  locationNote: "The screening station is on the Archaeology Campus.",
  method:
    "Let your soil box fill while you excavate at Kharid-et, then empty it at the screening station. Use the materials to restore your damaged artefacts at the campus workbench.",
  benefit:
    "Free materials for restoring artefacts, which is where most of the experience comes from. Screening itself gives only 1 experience a heap at this level; 100 heaps take about three minutes.",
  requirements: ["Archaeology 101"],
  supplies: ["Soil box"],
  risks:
    "Most heaps give nothing at low levels, so do it only when you are short of materials.",
  checked: "2026-12-23",
  pages: ["Screening", "Screening_station"],
});

const tetracompass = dig({
  id: "tetracompasses",
  title: "Tetracompasses and ancient caskets",
  wiki: "Tetracompass (powered)",
  image: "Tetracompass_(powered).png",
  locations: ["Archaeology Guild"],
  locationNote:
    "Power the tetracompass at the mysterious monolith on the Archaeology Campus. The dig spot is different each time.",
  method:
    "Hand in collections that give a tetracompass piece, such as Green Gobbo Goodies I at 83. With all four pieces, restore the tetracompass, power it at the mysterious monolith, then follow it like a compass clue and dig up the ancient casket. Study the complete tomes at the desk upstairs in the guild.",
  benefit:
    "Each casket holds one or two complete tomes, worth at least 22,857 experience each at 83 and 41,290 at 97. Caskets also hold damaged artefacts, materials, an elite or master clue and a 1 in 100 chance of a dragon mattock.",
  requirements: ["50 Archaeology (76 for Ironmen, for the materials)"],
  supplies: ["Mattock", "Four tetracompass pieces", "Restoration materials"],
  risks:
    "Some dig spots need quests such as Regicide, Troll Stronghold or Legends' Quest. Tomes cannot be banked.",
  checked: "2026-12-23",
  pages: [
    "Tetracompass_(powered)",
    "Tetracompass_(unpowered)",
    "Ancient_casket",
    "Complete_tome",
  ],
});

const stage = (
  from: number,
  to: number,
  title: string,
  options: TrainingOption[],
  members = true,
) => ({ from, to, title, members, supplies: [] as string[], options });

// Ironmen also need a way to catch up on materials once they have dig sites to work.
const iron = (options: TrainingOption[]) => [...options, materials];

export const ARCHAEOLOGY: SkillRecord = {
  name: "Archaeology",
  category: "Gathering",
  icon: "Archaeology-icon.png",
  description: "Excavate and restore artefacts, mysteries and collections.",
  goal: 40,
  maxLevel: 120,
  payoff: "Unlock collections, relics and qualifications.",
  freeToPlayCap: 20,
  wiki: "Archaeology",
  trainingWiki: "Archaeology_training",
  membersNote:
    "Free players can train to 20; membership is required beyond the trial.",
  stages: [
    stage(1, 5, "Tutorial", [tutorial], false),
    stage(5, 20, "Kharid-et barracks", [kharid, screening], false),
    stage(20, 24, "Kharid-et barracks", [kharid, screening]),
    stage(24, 36, "Infernal Source", iron([infernal, administratum])),
    stage(36, 42, "Sacrificial altar", iron([altar])),
    stage(42, 52, "Everlight", iron([everlight])),
    stage(52, 60, "Moonrise", iron([moonrise, everlight])),
    stage(60, 70, "Senntisten", iron([senntisten, everlight])),
    stage(70, 76, "Stormguard Citadel", iron([stormguard, daemonheim])),
    stage(76, 90, "Warforge", iron([warforge, daemonheim, tetracompass])),
    stage(
      90,
      99,
      "Hotspot ladder, level 90 to 99",
      iron([ladder90, orthen, tetracompass]),
    ),
    stage(99, 100, "Dragonkin coffins", iron([coffin])),
    stage(
      100,
      107,
      "Hotspot ladder, level 100 to 106",
      iron([ladder100, tetracompass]),
    ),
    stage(107, 114, "Hotspot ladder, level 107 to 113", iron([ladder107])),
    stage(114, 119, "Hotspot ladder, level 114 to 118", iron([ladder114])),
    stage(
      119,
      120,
      "Xolo City and the pie ovens",
      iron([ladder119, tetracompass]),
    ),
  ],
};
