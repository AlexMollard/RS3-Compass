import type { SkillRecord, TrainingOption } from "../data.ts";

const W = "https://runescape.wiki/w/";
const GUIDE = W + "Thieving_training";
const IRON = W + "Ironman_Mode/Guide/Thieving";
type Opt = Partial<TrainingOption> &
  Pick<
    TrainingOption,
    "id" | "title" | "wiki" | "image" | "method" | "benefit"
  >;
// Every option here was checked against the Thieving training guide and the target's own Wiki page.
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
type Plane = 0 | 1 | 2 | 3;
const pin = (
  label: string,
  wiki: string,
  x: number,
  y: number,
  plane: Plane = 0,
) => ({
  label,
  wiki,
  map: { x, y, plane, mapId: 28 },
});
const FOOD = ["Food"];
const STUN = "A failed pickpocket stuns and damages you.";

const quests = option("Quests/Experience_rewards", [IRON], {
  id: "thieving-quests",
  title: "Quest lamps and Thieving rewards",
  wiki: "Ironman Mode/Guide/Thieving",
  image: "Thieving-icon.png",
  account: "ironman",
  locationNote:
    "No fixed spot: these are quest rewards. Put any lamp on Thieving.",
  requirements: [
    "5 Thieving for Buyers and Cellars",
    "Plague City for Biohazard",
    "10 Construction for Tower of Life",
  ],
  method:
    "Skip the early levels with quests: Hazeel Cult 1,500 XP (no combat if you side with Hazeel), Fight Arena 2,175, Biohazard 1,250, Buyers and Cellars 1,025 (500, plus three pamphlets worth 525; it also opens the Thieves' Guild), Tower of Life 500 and Icthlarin's Little Helper 4,500 (no skill needed). The first four take you to level 22.",
  benefit: "Pickpocketing is slow at this level and Ironman quest XP is free.",
});
const men = option("Man", [], {
  id: "men",
  title: "Pickpocket men and women",
  wiki: "Man",
  image: "Man.png",
  members: false,
  locations: ["Lumbridge"],
  sites: [
    {
      label: "Man in Lumbridge Castle",
      wiki: "Man",
      map: { x: 3209, y: 3215, plane: 1, mapId: 28 },
    },
  ],
  method: "Pickpocket men and women until you reach 10 Thieving.",
  benefit: "About 11,000 XP an hour. Coins fund early supplies.",
  risks: STUN,
  supplies: FOOD,
});
const farmers = option("Farmer", [], {
  id: "farmers",
  title: "Pickpocket farmers",
  wiki: "Farmer",
  image: "Farmer.png",
  locations: ["Lumbridge"],
  sites: [pin("Farmer at Seth Groats' farm", "Farmer", 3227, 3292)],
  requirements: ["10 Thieving"],
  method:
    "Pickpocket the farmer at Seth Groats' farm north of Lumbridge and bank the seeds.",
  benefit: "About 17,800 XP an hour. Seeds are useful for Farming.",
  risks: STUN,
  supplies: FOOD,
});
const ham = option("H.A.M._Hideout", [], {
  id: "ham-members",
  title: "Pickpocket H.A.M. members",
  wiki: "H.A.M. Hideout",
  image: "H.A.M_Hideout.png",
  locations: ["Lumbridge"],
  locationNote:
    "No pin: the H.A.M. Hideout trapdoor is in Lumbridge forest, north-west of Lumbridge Castle, and needs lockpicking.",
  requirements: ["15 Thieving"],
  method:
    "Pickpocket any H.A.M. member in the hideout. Getting caught three times can get you thrown out or locked in a cell.",
  benefit: "About 21,600 XP an hour.",
  risks: STUN,
  supplies: FOOD,
});
const warriorWomen = option("Warrior_woman", [], {
  id: "warrior-women",
  title: "Pickpocket warrior women",
  wiki: "Warrior woman",
  image: "Warrior_woman.png",
  locations: ["Ardougne"],
  sites: [pin("Warrior woman in East Ardougne", "Warrior woman", 2584, 3305)],
  requirements: ["25 Thieving"],
  method: "Pickpocket warrior women in Ardougne.",
  benefit: "About 29,200 XP an hour.",
  risks: STUN,
  supplies: FOOD,
});
const caveGoblins = option("Cave_goblin_(Dorgesh-Kaan)", [], {
  id: "cave-goblins",
  title: "Pickpocket cave goblins",
  wiki: "Cave goblin (Dorgesh-Kaan)",
  image: "Cave_goblin_(Dorgesh-Kaan).png",
  locations: ["Dorgesh-Kaan"],
  sites: [
    {
      label: "Cave goblin in Dorgesh-Kaan",
      wiki: "Cave goblin (Dorgesh-Kaan)",
      map: { x: 29, y: 46, plane: 0, mapId: 26 },
    },
  ],
  requirements: ["36 Thieving", "Death to the Dorgeshuun"],
  method: "Pickpocket the cave goblins in Dorgesh-Kaan.",
  benefit: "About 39,200 XP an hour.",
  risks: STUN,
  supplies: FOOD,
});
const master = option("Master_Farmer", [], {
  id: "master-farmer",
  title: "Pickpocket master farmers",
  wiki: "Master Farmer",
  image: "Master_Farmer.png",
  locations: ["Draynor Village"],
  sites: [
    {
      label: "Master Farmer in Draynor",
      wiki: "Master Farmer",
      map: { x: 3080, y: 3250, plane: 0 },
    },
  ],
  requirements: ["38 Thieving"],
  method:
    "Pickpocket the master farmer and keep the seeds. There are only 27 kinds, so they fit in one backpack.",
  benefit: "About 39,000 XP an hour, with useful Farming seeds.",
  risks: STUN,
  supplies: FOOD,
});
const guards = option("Guard_(Varrock)", [], {
  id: "guards",
  title: "Pickpocket guards",
  wiki: "Guard (Varrock)",
  image: "Guard_(Varrock).png",
  locations: ["Varrock"],
  sites: [pin("Varrock guard", "Guard (Varrock)", 3205, 3379)],
  requirements: ["40 Thieving"],
  method: "Pickpocket the Varrock guards and bank the coins.",
  benefit: "About 44,600 XP an hour. Coins only, so little banking.",
  risks: STUN,
  supplies: FOOD,
});
const druids = option("Druid_(Garden_of_Kharid)", [], {
  id: "druids",
  title: "Pickpocket druids",
  wiki: "Druid (Garden of Kharid)",
  image: "Druid_(Garden_of_Kharid,_1).png",
  locations: ["Al Kharid"],
  sites: [
    pin(
      "Druid in the Garden of Kharid",
      "Druid (Garden of Kharid)",
      3313,
      3305,
    ),
  ],
  requirements: ["42 Thieving"],
  method: "Pickpocket the druids in the Garden of Kharid.",
  benefit: "About 47,800 XP an hour, with seeds in the loot.",
  risks: STUN,
  supplies: FOOD,
});
const brigands = option("Brigand", [W + "Fremennik_citizen"], {
  id: "brigands",
  title: "Pickpocket brigands or Fremennik citizens",
  wiki: "Brigand",
  image: "Brigand.png",
  locations: ["Kharidian Desert", "Rellekka"],
  sites: [pin("Brigand in north Pollnivneach", "Brigand", 3357, 3001)],
  requirements: ["45 Thieving", "The Fremennik Trials for Fremennik citizens"],
  method:
    "Pickpocket the brigands in north Pollnivneach, or the Fremennik citizens in Rellekka.",
  benefit: "About 59,000 XP an hour.",
  risks: STUN,
  supplies: FOOD,
});
const marketeers = option("Menaphite_marketeer", [], {
  id: "menaphite-marketeer",
  title: "Pickpocket Menaphite marketeers",
  wiki: "Menaphite marketeer",
  image: "Menaphite_marketeer.png",
  locations: ["Menaphos market"],
  sites: [
    pin("Merchant district marketeer", "Menaphite marketeer", 3233, 2787),
  ],
  requirements: ["46 Thieving", "The Jack of Spades (partial)"],
  method: "Pickpocket marketeers in the Menaphos Merchant district.",
  benefit:
    "About 61,800 XP an hour. Their loot stacks, so you rarely need to bank. It also builds Menaphos reputation.",
  risks: STUN,
  supplies: FOOD,
});
const trainees = option("Trainee_archaeologist", [], {
  id: "trainee-archaeologists",
  title: "Pickpocket trainee archaeologists",
  wiki: "Trainee archaeologist",
  image: "Trainee_archaeologist_(male).png",
  locations: ["Archaeology Guild"],
  sites: [
    pin(
      "Trainee archaeologist by the Exam Centre",
      "Trainee archaeologist",
      3380,
      3379,
    ),
  ],
  requirements: ["50 Thieving"],
  method:
    "Pickpocket the trainee archaeologists near the dig sites. Their loot (soil, materials, artefacts) fills the inventory without a Thieving cape.",
  benefit: "About 71,400 XP an hour.",
  risks: STUN,
  supplies: FOOD,
});
const bandits = option("Bandit_(Kharidian_Desert_Bandit_Camp)", [], {
  id: "bandits",
  title: "Pickpocket bandits",
  wiki: "Bandit (Kharidian Desert Bandit Camp)",
  image: "Bandit.png",
  locations: ["Kharidian Desert"],
  sites: [
    pin(
      "Bandit at the Bandit Camp",
      "Bandit (Kharidian Desert Bandit Camp)",
      3157,
      2986,
    ),
  ],
  requirements: ["53 Thieving"],
  method:
    "Pickpocket the bandits in the Kharidian Desert Bandit Camp. The Pollnivneach bandits need 55.",
  benefit: "About 81,600 XP an hour.",
  risks: STUN,
  supplies: FOOD,
});
const knights = option("Knight_of_Ardougne", [], {
  id: "knights-of-ardougne",
  title: "Pickpocket Knights of Ardougne",
  wiki: "Knight of Ardougne",
  image: "Knight_of_Ardougne.png",
  locations: ["Ardougne"],
  sites: [
    pin("Knight of Ardougne in the market", "Knight of Ardougne", 2652, 3318),
  ],
  requirements: ["55 Thieving"],
  method:
    "Pickpocket the knights in Ardougne market. The medium Ardougne achievements give a success boost, and the hard and elite ones apply it everywhere. Pollnivneach bandits are an equal alternative.",
  benefit: "About 87,400 XP an hour, with simple stackable loot.",
  risks: STUN,
  supplies: FOOD,
});
const feud = option("The_Feud", [IRON], {
  id: "the-feud",
  title: "The Feud",
  wiki: "The Feud",
  image: "Thieving-icon.png",
  account: "ironman",
  locationNote:
    "No fixed spot: this is a quest reward. Put the lamp on Thieving.",
  requirements: ["30 Thieving"],
  method: "Complete The Feud for 15,000 Thieving XP.",
  benefit: "Takes you from level 30 to 37 with no pickpocketing.",
});

const safe = (
  id: string,
  title: string,
  location: string,
  sites: TrainingOption["sites"],
  requirements: string[],
  method: string,
  benefit: string,
  extra: string[] = [],
) =>
  option("Safecracking", extra, {
    id,
    title,
    wiki: "Safecracking",
    image: "Safe_(looted).png",
    locations: [location],
    sites,
    requirements,
    method,
    benefit,
    supplies: ["Stethoscope", "Small loot bag"],
  });
const safePin = (label: string, x: number, y: number, plane: Plane) => ({
  label,
  wiki: "Safe",
  image: "Safe_(looted).png",
  map: { x, y, plane, mapId: 28 },
});
const misthalin = safe(
  "safecracking",
  "Misthalin safecracking",
  "Lumbridge",
  [
    safePin("Lumbridge upstairs safe", 3229, 3238, 1),
    safePin("Draynor Manor safe", 3104, 3362, 0),
  ],
  [
    "62 Thieving",
    "A Guild of Our Own (miniquest) to use the stethoscope and loot bag",
  ],
  "Crack the three-dial safes in Misthalin (Lumbridge, Draynor, Wizards' Tower, Edgeville) and hop between them: most safes reset after 5 minutes. Click a safe again when it flashes blue. Fence the loot with Chief Thief Robin in the Thieves' Guild. Safes need no quest, but the trainer gives the stethoscope and loot bag after the Thieves' Guild quest series.",
  "Up to 300,000 XP an hour, or 400,000 clicking on the blue flash, plus pilfer points.",
  [W + "Thieves%27_Guild_quest_series", W + "Safe"],
);
const asgarnia = safe(
  "safecracking-asgarnia",
  "Asgarnia safecracking",
  "Falador",
  [
    safePin("Black Knights' Fortress treasure room", 3014, 3568, 2),
    safePin("Burthorpe Castle roof", 2898, 3566, 2),
    safePin("Port Sarim, Grum's Gold Exchange", 3017, 3244, 1),
  ],
  [
    "76 Thieving",
    "Equipment to enter the Black Knights' Fortress, or a Skull of Remembrance, for the two safes there",
  ],
  "Crack the Black Knights' Fortress, Burthorpe Castle roof and Port Sarim safes in rotation; fill out the rotation with the Falador safes. Four to six safes cover a 5-minute reset.",
  "Up to 400,000 XP an hour, or 500,000 clicking on the blue flash.",
  [W + "Safe"],
);
const kandarin = safe(
  "safecracking-kandarin",
  "Kandarin safecracking",
  "Ardougne",
  [
    safePin("Camelot Castle safes", 2749, 3500, 0),
    safePin("East Ardougne safe", 2574, 3305, 1),
    safePin("Yanille safe", 2533, 3084, 0),
  ],
  ["83 Thieving"],
  "Crack the Camelot Castle, East Ardougne market and Yanille safes. Keep a few low-level safes ready in case your route returns to one that has not reset.",
  "Up to 575,000 XP an hour on the full route, or 600,000 clicking on the blue flash.",
  [W + "Safe"],
);
const hidden = safe(
  "safecracking-hidden",
  "Hidden safes",
  "Wilderness",
  [
    safePin("Rogues' Castle safes (upstairs)", 3296, 3934, 1),
    safePin("Zemouregal's fort safes", 2837, 3847, 0),
    {
      label: "Zanaris market safes",
      wiki: "Safe",
      image: "Safe_(looted).png",
      map: { x: 2468, y: 4421, plane: 0, mapId: 1 },
    },
  ],
  [
    "90 Thieving",
    "Curse of Arrav and partial Dishonour among Thieves for Zemouregal's fort",
    "Lost City for Zanaris",
  ],
  "Loot the Rogues' Castle and Zemouregal's fort safes every 10 minutes (they reset slower), and fill the rotation with Zanaris and Camelot. Double Surge and Dive or Bladed Dive help. Thieves' Guild teleport tablets empty the loot bag quickly.",
  "Up to 950,000 XP an hour with the hard Wilderness achievements.",
  [W + "Safe"],
);
const vault = option("Vault_of_Hereditas", [W + "Heists"], {
  id: "vault-of-hereditas",
  title: "Vault of Hereditas heist",
  wiki: "Vault of Hereditas",
  image: "Vault_of_Hereditas.png",
  locations: ["Kharid-et Dig Site"],
  sites: [
    {
      label: "Vault of Hereditas entrance",
      wiki: "Vault of Hereditas",
      map: { x: 127, y: 28, plane: 0, mapId: 720 },
    },
  ],
  requirements: [
    "95 Thieving (not boostable)",
    "Breaking the Seal (Archaeology mystery)",
    "102 Thieving for the safes",
    "72 Agility for the crevices",
  ],
  method:
    "Talk to Liara outside the entrance, then steal loot from chests, safes and legionary corpses without being caught. The bag holds 500 loot points, and you must loot the rare chest or the points are halved. Safes need 102 Thieving (a stethoscope speeds them up).",
  benefit:
    "About 150,000 XP a run at 95 (900,000 an hour) and up to about 360,000 a run from 102 (1.44 million an hour).",
  risks: "Getting caught costs loot points. Logging out resets the run.",
});
const arsenal = option("Asuran_Arsenal", [W + "Heists"], {
  id: "asuran-arsenal",
  title: "Asuran Arsenal heist",
  wiki: "Asuran Arsenal",
  image: "Asuran_Arsenal.png",
  locations: ["Anachronia"],
  sites: [
    {
      label: "Asuran Arsenal entrance",
      wiki: "Asuran Arsenal",
      map: { x: 4166, y: 4050, plane: 0 },
    },
  ],
  requirements: [
    "108 Thieving (not boostable)",
    "114 Thieving for the safes",
    "75, 85 and 97 Agility for the rubble, crevices and railing",
  ],
  method:
    "Talk to Liara outside the entrance in the south-east of Anachronia, then collect loot while avoiding cannons, flamethrowers and machinery. You can enter at 108, but stay at the Vault of Hereditas until 110: the safes here need 114 Thieving, and a boost only reaches that from 110.",
  benefit:
    "About 200,000 XP a run at 108 (1.2 million an hour), up to about 420,000 a run once safes are open (1.68 million an hour).",
  risks:
    "Traps and hazards damage you and cost loot. Dying or logging out resets the run, and death here is unsafe.",
});
const lowEffort = option(
  "Pickpocketing",
  [
    W + "Wizards%27_Tower_mage",
    W + "Paladin",
    W + "Hero",
    W + "Crux_Eqal_Knight",
    W + "Trader",
    W + "Vyrewatch_tither",
    W + "Vyrelord_consumer",
  ],
  {
    id: "low-effort-pickpocketing",
    title: "Pickpocketing for less attention",
    wiki: "Thieving training",
    image: "Hero.png",
    locations: [
      "Wizards' Tower",
      "Ardougne",
      "Al Kharid",
      "Keldagrim",
      "Darkmeyer",
    ],
    locationNote: "See the location cards; the target changes as you level.",
    requirements: [
      "64 Thieving",
      "The Branches of Darkmeyer (partial) for Darkmeyer",
    ],
    method:
      "Keep pickpocketing and move up as you level: Wizards' Tower mages (64), Paladins (70) and Heroes (80) in Ardougne, Crux Eqal Knights (83) in the Garden of Kharid, dwarf traders (90) in Keldagrim, vyrewatch tithers (100) and vyrelord consumers (118) in Darkmeyer. Switch target when the game says your target has noticed you.",
    benefit:
      "Slower than safes, but it repeats by itself and pays in coins, runes and seeds. XP an hour: mages 113,000, Paladins 133,200, Heroes 215,600, Crux Eqal Knights 222,800, traders 291,000, tithers 411,400, vyrelords 628,600.",
    risks: STUN,
    supplies: FOOD,
    checked: "2026-12-23",
  },
);
const keldagrimChests = option("Chest_(Keldagrim,_Thieving)", [IRON], {
  id: "keldagrim-chests",
  title: "Keldagrim Palace chests",
  wiki: "Chest (Keldagrim, Thieving)",
  image: "Chest_(Keldagrim,_Thieving).png",
  account: "ironman",
  locations: ["Keldagrim"],
  sites: [
    {
      label: "Keldagrim Palace chest",
      wiki: "Chest (Keldagrim, Thieving)",
      map: { x: 56, y: 155, plane: 0, mapId: 21 },
    },
  ],
  requirements: ["94 Thieving", "The Giant Dwarf (partial)"],
  method:
    "Pick the three chests on the ground floor of the western side of Keldagrim Palace in turn. Buy the master thief's lockpick with pilfer points first; without it, safes are faster.",
  benefit:
    "About 575,000 XP an hour. Going from 94 to 99 gives around 180 each of orikalkum and necronium bars and about 1,000 of each stone spirit, which saves a lot of mining.",
  supplies: ["Master thief's lockpick"],
  checked: "2026-12-23",
});
const umChests = option("Chest_(City_of_Um)", [W + "Thieving"], {
  id: "um-chests",
  title: "City of Um chests",
  wiki: "Chest (City of Um)",
  image: "Chest_(City_of_Um).png",
  locations: ["City of Um"],
  sites: [
    {
      label: "City of Um chest",
      wiki: "Chest (City of Um)",
      map: { x: 1090, y: 1809, plane: 0, mapId: 742 },
    },
  ],
  requirements: [
    "112 Thieving",
    "Access to the City of Um (start Necromancy!)",
  ],
  method:
    "Pick the three chests north of the Soul Supplies shop in turn. Each takes six successful picks and refills in 18 seconds.",
  benefit:
    "About 1,300,000 XP an hour at 114 with only a lockpick, close to the Asuran Arsenal with no traps to learn. Loot includes ectoplasm, ghostly ink and ritual candles for Necromancy.",
  supplies: ["Lockpick or master thief's lockpick"],
  checked: "2026-12-23",
});

export const THIEVING: SkillRecord = {
  name: "Thieving",
  category: "Support",
  icon: "Thieving-icon.png",
  description: "Pick pockets and unlock theft targets.",
  goal: 40,
  maxLevel: 120,
  payoff: "Collect coins, seeds and other supplies.",
  freeToPlayCap: 5,
  wiki: "Thieving",
  trainingWiki: "Thieving_training",
  membersNote: "Free training is a level 5 trial.",
  stages: [
    stage(1, 5, "Pickpocket men and women", [quests, men], false),
    stage(5, 10, "Keep pickpocketing men", [quests, men]),
    stage(10, 15, "Farmers", [quests, farmers, men]),
    stage(15, 25, "H.A.M. members", [quests, ham, farmers]),
    stage(25, 38, "Warrior women and cave goblins", [
      feud,
      quests,
      warriorWomen,
      caveGoblins,
      ham,
    ]),
    stage(38, 40, "Master farmers", [master, caveGoblins]),
    stage(40, 42, "Guards", [guards, master]),
    stage(42, 45, "Druids", [druids, guards]),
    stage(45, 50, "Brigands and marketeers", [brigands, marketeers, druids]),
    stage(50, 55, "Trainee archaeologists and bandits", [
      trainees,
      bandits,
      marketeers,
    ]),
    stage(55, 62, "Knights of Ardougne", [knights, bandits]),
    stage(62, 76, "Misthalin safes", [misthalin, knights, lowEffort]),
    stage(76, 83, "Asgarnia safes", [asgarnia, misthalin, lowEffort]),
    stage(83, 90, "Kandarin safes", [kandarin, asgarnia, lowEffort]),
    stage(90, 95, "Hidden safes", [
      hidden,
      kandarin,
      keldagrimChests,
      lowEffort,
    ]),
    stage(95, 110, "Vault of Hereditas", [
      vault,
      hidden,
      keldagrimChests,
      lowEffort,
    ]),
    stage(110, 120, "Asuran Arsenal", [arsenal, vault, umChests, lowEffort]),
  ],
};
