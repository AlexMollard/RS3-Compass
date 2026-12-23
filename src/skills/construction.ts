import type { SkillRecord, TrainingOption, TrainingSite } from "../data.ts";

const W = "https://runescape.wiki/w/";
const GUIDE = W + "Construction_training";
const IRON = W + "Ironman_Mode/Guide/Construction";
const FORT = W + "Fort_Forinthry";
type Opt = Partial<TrainingOption> &
  Pick<
    TrainingOption,
    "id" | "title" | "wiki" | "image" | "method" | "benefit"
  >;
// Every option here was checked against the Construction training guide and the building's or item's own Wiki page.
const option = (page: string, extra: string[], o: Opt): TrainingOption => ({
  members: true,
  locations: [],
  sites: [],
  requirements: [],
  checked: "2026-12-23",
  sources: [GUIDE, W + page, ...extra],
  ...o,
});
const stage = (
  from: number,
  to: number,
  title: string,
  options: TrainingOption[],
  members = true,
) => ({ from, to, title, members, supplies: [] as string[], options });
const workbench: TrainingSite[] = [
  {
    label: "Rimmington furniture workbench",
    wiki: "Furniture workbench",
    map: { x: 2941, y: 3229, plane: 0 },
  },
];
// Centre of the building's Area map on its Wiki page.
const fortPin = (
  label: string,
  wiki: string,
  x: number,
  y: number,
): TrainingSite[] => [{ label, wiki, map: { x, y, plane: 0 } }];
const BUILD =
  "Start the blueprint at the Fort Forinthry blueprints table just outside the Workshop and build the optimal hotspots. Frames come from the Workshop: four planks make a refined plank at the sawmill and three refined planks make a frame at the woodworking bench.";
const PREVIOUS = "Every earlier tier of the building must already be built.";

const newFoundations = option("New_Foundations", [FORT, IRON], {
  id: "new-foundations",
  title: "New Foundations",
  wiki: "New Foundations",
  image: "New_Foundations.png",
  locations: ["Varrock Palace"],
  sites: [
    {
      label: "Throne room guard, Varrock Palace",
      wiki: "Throne room guard",
      map: { x: 3217, y: 3473, plane: 0, mapId: 28 },
    },
  ],
  method:
    "Do the quest and build the tier 1 Workshop, the walls and the gates. You need 10 armoured zombies (level 21) killed, 352 limestone bricks for 88 stone wall segments and 116 logs for planks, refined planks and wooden frames.",
  benefit:
    "42,624 XP from building alone, enough to reach level 41, and it opens Fort Forinthry, the fastest Construction at most levels.",
  risks: "Bring combat gear and food for the zombies.",
  supplies: ["Limestone bricks", "Planks or logs", "Combat gear", "Food"],
});
const wooden = option("Wooden_long_table", [W + "Wooden_bookcase"], {
  id: "crude-chairs",
  title: "Wooden furniture",
  wiki: "There's No Place Like Home...",
  image: "Wooden_long_table.png",
  members: false,
  locations: ["Rimmington"],
  sites: workbench,
  method:
    "Do There's No Place Like Home... with Alfred Stonemason (250 XP, level 3), then make furniture at the furniture workbench: crude wooden chairs to 6, wooden bookcases to 14, wooden round tables to 16, wooden long tables from 16. Each needs planks and steel nails; a plank box saves banking.",
  benefit: "Cheap and free to play: the free route up to level 20.",
  risks: "Furniture uses up planks and steel nails.",
  supplies: ["Planks", "Steel nails", "Hammer", "Saw"],
});
const oak = option("Oak_larder", [W + "Wooden_long_table"], {
  id: "oak-furniture",
  title: "Wooden long tables and oak larders",
  wiki: "Oak larder",
  image: "Oak_larder.png",
  locations: ["Rimmington"],
  sites: workbench,
  requirements: [
    "16 Construction for wooden long tables",
    "33 Construction for oak larders",
  ],
  method:
    "Make wooden long tables (8 planks and 8 steel nails each) up to level 33, then oak larders (8 oak planks each).",
  benefit:
    "The cheap way through these levels: 480 XP an oak larder, and you can keep or disassemble the furniture.",
  risks: "Furniture uses up planks.",
  supplies: ["Planks", "Steel nails", "Oak planks", "Hammer", "Saw"],
});
const contracts = option("Construction_Contracts", [], {
  id: "construction-contracts",
  title: "Construction Contracts",
  wiki: "Construction Contracts",
  image: "Construction_Contracts.png",
  locations: ["Rimmington"],
  locationNote:
    "No pin: any estate agent gives contracts, and the contract sends you to the customer's home.",
  requirements: ["40 Construction"],
  method:
    "Take a contract from any estate agent and repair its furniture. Plank tier sets the rate: plank at 40, oak at 50, teak at 60, mahogany at 70, eternal at 100. Contract credits buy the plank box and the master constructor's outfit.",
  benefit:
    "Cheaper than furniture or the Fort per XP but slower. About 146,000 an hour at 40 with planks, 360,000 at 60 with teak, 438,000 at 70 with mahogany; with the master constructor's outfit 252,000, 500,000 and 695,000.",
  supplies: ["Planks", "Nails", "Hammer", "Saw"],
});
const fortBuildings = option("Fort_Forinthry", [IRON], {
  id: "fort-buildings",
  title: "Build the Fort once",
  wiki: "Fort Forinthry",
  image: "Fort_Forinthry.png",
  account: "ironman",
  locations: ["Fort Forinthry"],
  sites: fortPin("Fort Forinthry", "Fort Forinthry", 3305, 3553),
  method:
    "Build each tier of each Fort building once, as soon as you unlock it, cutting planks at the Fort sawmill. Upgrade the Workshop first (5% more Fort XP at tier 1, 10% at tier 2), then the Town Hall. Take the quest lamps from Princess and the Pauper (1,000 XP), Murder on the Border (8,000) and Dead and Buried (8,000).",
  benefit:
    "300,000-580,000 XP an hour and needs only logs and limestone bricks, which an Ironman can gather; takes you to about level 70.",
  supplies: ["Logs", "Limestone bricks"],
});
const fortBuildingsHigh = option("Fort_Forinthry", [IRON], {
  id: "fort-buildings-high",
  title: "Finish the Fort once",
  wiki: "Fort Forinthry",
  image: "Town_Hall_(Fort_Forinthry,_tier_3).png",
  account: "ironman",
  locations: ["Fort Forinthry"],
  sites: fortPin("Fort Forinthry", "Fort Forinthry", 3305, 3553),
  requirements: [
    "70 Construction",
    "Ancient Awakening for the Botanist's Workbench",
  ],
  method:
    "Between contracts, build each remaining tier once as you unlock it: Command Centre 2 at 70, Workshop 3 at 75, Botanist's Workbench 2 at 78, Ranger's Workroom 3 and Town Hall 3 at 80, Kitchen 3 at 85, Chapel 3 at 90, Botanist's Workbench 3 at 92, Guardhouse 3 at 95 and Command Centre 3 at 99.",
  benefit:
    "About 1.9 million XP in total, including making the frames, plus the Fort's permanent bonuses. Do not repeat a building: contracts give several times more XP per plank.",
  supplies: [
    "984 yew logs",
    "1,824 magic logs",
    "2,544 elder logs",
    "240 limestone bricks",
  ],
});
const stonemason = option("Stonemason_(scenery)", [IRON, W + "Dream_of_Iaia"], {
  id: "iaia-stonemason",
  title: "Dream of Iaia stonemason",
  wiki: "Stonemason (scenery)",
  image: "Stonemason_(scenery).png",
  locations: ["Anachronia"],
  locationNote:
    "Use the hibernation pod in the Effigy Incubator laboratory on Anachronia.",
  requirements: [
    "75 Construction",
    "Extinction",
    "50,000 of each Anachronia base camp resource to build",
  ],
  method:
    "Build the stonemason station in the Dream of Iaia, then prepare stone there to collect its stored XP. Refill it with stone from the Anachronia base camp.",
  benefit:
    "350,000 XP an hour with no planks. Building it gives 15,000 XP and stores 135,000 more; 70 workers on stone add about 50,400 a day.",
  risks:
    "The same workers supply the Crafting, Fletching and Herblore stations.",
  supplies: ["Stone from the Anachronia base camp"],
});
const guardhouse1 = option("Guardhouse", [FORT], {
  id: "fort-guardhouse-t1",
  title: "Guardhouse tier 1",
  wiki: "Guardhouse",
  image: "Guardhouse_(tier_1).png",
  locations: ["Fort Forinthry"],
  sites: fortPin("Guardhouse", "Guardhouse", 3296, 3537),
  requirements: ["40 Construction", "Unwelcome Guests (partial)"],
  method: `Build the tier 1 Guardhouse (14 maple frames and 6 stone wall segments). ${BUILD}`,
  benefit: "About 315,000 XP an hour.",
  supplies: ["Maple frames", "Stone wall segments"],
});
const ranger1 = option("Ranger%27s_Workroom", [FORT], {
  id: "fort-ranger-t1",
  title: "Ranger's Workroom tier 1",
  wiki: "Ranger's Workroom",
  image: "Ranger's_Workroom_(Fort_Forinthry,_tier_1).png",
  locations: ["Fort Forinthry"],
  sites: fortPin("Ranger's Workroom", "Ranger's Workroom", 3289, 3536),
  requirements: ["50 Construction", "Dead and Buried (partial)"],
  method: `Build the tier 1 Ranger's Workroom (14 acadia frames and 6 stone wall segments). ${BUILD}`,
  benefit: "About 407,000 XP an hour.",
  supplies: ["Acadia frames", "Stone wall segments"],
});
const teak = option("Teak_long_table", [], {
  id: "teak-tables",
  title: "Teak long tables",
  wiki: "Teak long table",
  image: "Teak_long_table.png",
  account: "regular",
  locations: ["Rimmington"],
  sites: workbench,
  requirements: ["56 Construction"],
  method:
    "Make teak long tables at the furniture workbench (8 teak planks each, 720 XP) with a plank box.",
  benefit:
    "About 415,000 XP an hour. Building gets 20% faster at 60 Construction and 50% faster at 80.",
  supplies: ["Teak planks", "Plank box", "Hammer", "Saw"],
});
const grove3 = option("Grove", [FORT], {
  id: "fort-grove-t3",
  title: "Grove tier 3",
  wiki: "Grove",
  image: "Grove_(Fort_Forinthry,_tier_3).png",
  locations: ["Fort Forinthry"],
  sites: fortPin("Grove", "Grove", 3349, 3557),
  requirements: ["60 Construction", "Unwelcome Guests"],
  method: `Build the tier 3 Grove (48 mahogany frames and 6 stone wall segments). ${PREVIOUS} ${BUILD}`,
  benefit: "About 576,000 XP an hour, and the Grove's elder tree.",
  supplies: ["Mahogany frames", "Stone wall segments"],
});
const mahoganyFurniture = option("Mahogany_long_table", [], {
  id: "mahogany-furniture",
  title: "Mahogany long tables",
  wiki: "Mahogany long table",
  image: "Mahogany_long_table.png",
  account: "regular",
  locations: ["Rimmington"],
  sites: workbench,
  requirements: ["72 Construction"],
  method:
    "Make mahogany long tables at the furniture workbench (8 mahogany planks each, 1,120 XP).",
  benefit: "The Wiki's cheaper furniture method from 72 to 80.",
  supplies: ["Mahogany planks", "Plank box", "Hammer", "Saw"],
});
const command2 = option("Command_Centre", [FORT], {
  id: "fort-command-t2",
  title: "Command Centre tier 2",
  wiki: "Command Centre",
  image: "Command_Centre_(tier_2).png",
  locations: ["Fort Forinthry"],
  sites: fortPin("Command Centre", "Command Centre", 3317, 3539),
  requirements: ["70 Construction"],
  method: `Build the tier 2 Command Centre (26 yew frames and 6 stone wall segments). ${PREVIOUS} ${BUILD}`,
  benefit: "About 708,000 XP an hour, and it holds the Miscellania Table.",
  supplies: ["Yew frames", "Stone wall segments"],
});
const workshop3 = option("Workshop", [FORT], {
  id: "fort-workshop-t3",
  title: "Workshop tier 3",
  wiki: "Workshop",
  image: "Workshop_(Fort_Forinthry,_tier_3).png",
  locations: ["Fort Forinthry"],
  sites: fortPin("Workshop", "Workshop", 3280, 3555),
  requirements: ["75 Construction"],
  method: `Build the tier 3 Workshop (48 yew frames and 6 stone wall segments). ${PREVIOUS} ${BUILD}`,
  benefit: "About 741,000 XP an hour.",
  supplies: ["Yew frames", "Stone wall segments"],
});
const cauldron = option("Basic_potion_cauldron", [], {
  id: "potion-cauldron",
  title: "Basic potion cauldrons",
  wiki: "Basic potion cauldron",
  image: "Basic_potion_cauldron.png",
  account: "regular",
  locations: ["Rimmington"],
  sites: workbench,
  requirements: ["80 Construction"],
  method:
    "Make basic potion cauldrons at the furniture workbench: 5 bane bars, 25 blood runes and 1 eye of newt each, 2,618 XP.",
  benefit: "About 1.37 million XP an hour, but the materials are costly.",
  risks: "Each cauldron uses 25 blood runes and 5 bane bars.",
  supplies: ["Bane bars", "Blood runes", "Eye of newt", "Plank box", "Hammer"],
});
const chapel3 = option("Chapel", [FORT], {
  id: "fort-chapel-t3",
  title: "Chapel tier 3",
  wiki: "Chapel",
  image: "Chapel_(Fort_Forinthry,_tier_3).png",
  locations: ["Fort Forinthry"],
  sites: fortPin("Chapel", "Chapel", 3327, 3561),
  requirements: ["90 Construction"],
  method: `Build the tier 3 Chapel (50 elder frames and 6 stone wall segments). ${PREVIOUS} ${BUILD}`,
  benefit: "About 1.42 million XP an hour.",
  supplies: ["Elder frames", "Stone wall segments"],
});
const guardhouse3 = option("Guardhouse", [FORT], {
  id: "fort-guardhouse-t3",
  title: "Guardhouse tier 3",
  wiki: "Guardhouse",
  image: "Guardhouse_(tier_3).png",
  locations: ["Fort Forinthry"],
  sites: fortPin("Guardhouse", "Guardhouse", 3296, 3537),
  requirements: ["95 Construction", "Unwelcome Guests"],
  method: `Build the tier 3 Guardhouse (70 elder frames and 6 stone wall segments). ${PREVIOUS} ${BUILD}`,
  benefit: "About 1.42 million XP an hour.",
  supplies: ["Elder frames", "Stone wall segments"],
});
const reinforcement = option("Eternal_reinforcement", [FORT], {
  id: "eternal-reinforcement",
  title: "Eternal reinforcement",
  wiki: "Eternal reinforcement",
  image: "Eternal_reinforcement.png",
  locations: ["Fort Forinthry"],
  sites: fortPin("Fort Forinthry", "Fort Forinthry", 3305, 3553),
  requirements: ["105 Construction", "At least one tier 3 Fort building"],
  method:
    "Start the Eternal reinforcement blueprint at the blueprints table; hotspots appear at one of your tier 3 buildings. It takes 65 eternal frames and 6 stone wall segments, and you can repeat it.",
  benefit: "About 2.3 million XP an hour, 499,200 XP a build.",
  supplies: ["Eternal frames", "Stone wall segments"],
});
const eternalTables = option("Eternal_long_table", [], {
  id: "eternal-tables",
  title: "Eternal long tables",
  wiki: "Eternal long table",
  image: "Eternal_long_table.png",
  account: "regular",
  locations: ["Rimmington"],
  sites: workbench,
  requirements: ["110 Construction"],
  method:
    "Make eternal long tables at the furniture workbench: 8 eternal planks each, 4,160 XP.",
  benefit: "About 2.4 million XP an hour, the Wiki's pick from 110.",
  supplies: ["Eternal planks", "Plank box", "Hammer", "Saw"],
});
const mahoganyContracts = option("Construction_Contracts", [IRON], {
  id: "mahogany-contracts",
  title: "Mahogany Construction Contracts",
  wiki: "Construction Contracts",
  image: "Construction_Contracts.png",
  account: "ironman",
  locations: ["Rimmington"],
  locationNote:
    "No pin: any estate agent gives contracts, and the contract sends you to the customer's home.",
  requirements: ["70 Construction"],
  method:
    "Do contracts with mahogany planks. Get Miscellania's mahogany logs and turn them into planks at the Fort sawmill, a plank maker machine or the master constructor's outfit. It needs 13,800-15,000 mahogany logs from 70 to 100.",
  benefit:
    "The Ironman guide's pick: far more XP per plank than the Fort or furniture. 438,000 XP an hour, or 695,000 with the master constructor's outfit.",
  supplies: ["Mahogany planks", "Adamant nails", "Hammer", "Saw"],
});
const eternalContracts = option("Construction_Contracts", [IRON], {
  id: "eternal-contracts",
  title: "Eternal Construction Contracts",
  wiki: "Construction Contracts",
  image: "Construction_Contracts.png",
  account: "ironman",
  locations: ["Rimmington"],
  locationNote:
    "No pin: any estate agent gives contracts, and the contract sends you to the customer's home.",
  requirements: ["100 Construction"],
  method:
    "Do contracts with eternal planks from eternal magic logs, which you cut from the eternal magic trees in the Piscatoris Hunter area or Dalia's Tree Nursery. It needs 40,500-44,000 logs from 100 to 120, so a high capacity plank maker helps.",
  benefit:
    "The Ironman guide's pick. The guide quotes 985,500 XP an hour, or 1,560,600 with the master constructor's outfit; the Wiki flags its eternal contract figures as incomplete.",
  supplies: ["Eternal planks", "Rune nails", "Hammer", "Saw"],
});

export const CONSTRUCTION: SkillRecord = {
  name: "Construction",
  category: "Artisan",
  icon: "Construction-icon.png",
  description: "Build furniture and improve your house.",
  goal: 40,
  maxLevel: 120,
  payoff: "Unlock house rooms and furniture.",
  freeToPlayCap: 20,
  wiki: "Construction",
  trainingWiki: "Construction_training",
  membersNote: "Free training is a level 20 trial.",
  stages: [
    stage(
      1,
      20,
      "New Foundations and early furniture",
      [newFoundations, wooden],
      false,
    ),
    stage(20, 41, "New Foundations and cheap furniture", [newFoundations, oak]),
    stage(41, 50, "Guardhouse tier 1", [
      fortBuildings,
      guardhouse1,
      contracts,
      oak,
    ]),
    stage(50, 56, "Ranger's Workroom tier 1", [
      fortBuildings,
      ranger1,
      contracts,
      oak,
    ]),
    stage(56, 60, "Teak long tables", [fortBuildings, teak, contracts]),
    stage(60, 70, "Grove tier 3", [fortBuildings, grove3, contracts, teak]),
    stage(70, 75, "Command Centre tier 2", [
      mahoganyContracts,
      fortBuildingsHigh,
      command2,
      contracts,
      mahoganyFurniture,
    ]),
    stage(75, 80, "Workshop tier 3", [
      mahoganyContracts,
      fortBuildingsHigh,
      workshop3,
      contracts,
      mahoganyFurniture,
      stonemason,
    ]),
    stage(80, 90, "Basic potion cauldrons", [
      mahoganyContracts,
      fortBuildingsHigh,
      cauldron,
      contracts,
      stonemason,
    ]),
    stage(90, 95, "Chapel tier 3", [
      mahoganyContracts,
      fortBuildingsHigh,
      chapel3,
      contracts,
      stonemason,
    ]),
    stage(95, 100, "Guardhouse tier 3", [
      mahoganyContracts,
      fortBuildingsHigh,
      guardhouse3,
      contracts,
      stonemason,
    ]),
    stage(100, 105, "Guardhouse tier 3 or eternal contracts", [
      eternalContracts,
      guardhouse3,
      contracts,
      stonemason,
    ]),
    stage(105, 110, "Eternal reinforcement", [
      eternalContracts,
      reinforcement,
      contracts,
      stonemason,
    ]),
    stage(110, 120, "Eternal long tables", [
      eternalContracts,
      eternalTables,
      contracts,
      stonemason,
    ]),
  ],
};
