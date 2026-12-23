import type { SkillRecord, TrainingOption } from "../data.ts";
import type { LocationRecord } from "../locations.ts";

const W = "https://runescape.wiki/w/";
const GUIDE = W + "Agility_training";
const IRON = W + "Ironman_Mode/Guide/Agility";
type Opt = Partial<TrainingOption> &
  Pick<
    TrainingOption,
    "id" | "title" | "wiki" | "image" | "method" | "benefit"
  >;
// Every option here was checked against the Agility training guide and the course's own Wiki page.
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

export const AGILITY_LOCATIONS: Record<string, LocationRecord> = {
  "Werewolf Agility Course": {
    name: "Werewolf Agility Course",
    wiki: "Werewolf Agility Course",
    image: "Werewolf_Agility_Course.png",
    members: true,
    summary:
      "East of Canifis in Morytania. Werewolf Skullball is in the same underground area.",
    access:
      "Complete Creature of Fenkenstrain and wear the ring of charos to pass the werewolf at the trapdoor.",
  },
  "Penguin Agility Course": {
    name: "Penguin Agility Course",
    wiki: "Penguin Agility Course",
    image: "Penguin_course.png",
    members: true,
    summary: "A course in the penguin outpost on the Iceberg.",
    access:
      "Needs 30 Agility, partial Cold War and the clockwork suit that Jim gives you.",
  },
  "Ape Atoll Agility Course": {
    name: "Ape Atoll Agility Course",
    wiki: "Ape Atoll Agility Course",
    image: "Ape_Atoll_agility_course.png",
    members: true,
    summary: "A course near Marim on Ape Atoll.",
    access:
      "Needs 48 Agility (not boostable), partial Monkey Madness and a ninja monkey greegree.",
  },
  "Bandos's Throne Room Agility Course": {
    name: "Bandos's Throne Room Agility Course",
    wiki: "Bandos's Throne Room Agility Course",
    image: "Bandos_Throne_Room_Agility_Course.png",
    members: true,
    summary: "A short grappling course in Bandos's throne room.",
    access:
      "Complete The Chosen Commander. Needs 60 Agility, Ranged and Strength.",
  },
  Havenhythe: {
    name: "Havenhythe",
    wiki: "Havenhythe",
    image: "Havenhythe.png",
    members: true,
    summary: "Spirit moths come out of the hollow trees in Highweald Forest.",
  },
};

const gnome = option("Gnome_Stronghold_Agility_Course", [], {
  id: "gnome-course",
  title: "Gnome Stronghold course",
  wiki: "Gnome Stronghold Agility Course",
  image: "Gnome_Stronghold_agility_course.png",
  locations: ["Gnome Stronghold"],
  sites: [
    {
      label: "Gnome Stronghold course",
      wiki: "Gnome Stronghold Agility Course",
      map: { x: 2480, y: 3427, plane: 0 },
    },
  ],
  method:
    "Run laps of the basic course. No obstacle can be failed, so no damage and no repeats.",
  benefit: "About 13,400 XP an hour, the Wiki's pick up to level 25.",
});
const burthorpeF2p = option("Burthorpe_Agility_Course", [IRON], {
  id: "burthorpe-course",
  title: "Burthorpe course",
  wiki: "Burthorpe Agility Course",
  image: "Burthorpe_Agility_Course.png",
  members: false,
  locations: ["Burthorpe Agility Course"],
  sites: [
    {
      label: "Burthorpe course",
      wiki: "Burthorpe Agility Course",
      map: { x: 2916, y: 3575, plane: 0 },
    },
  ],
  requirements: ["1 Agility"],
  method:
    "Run laps of the course beside Drill Sergeant Hartman and finish every lap.",
  benefit:
    "The free course: about 13,400 XP an hour, the same as the Gnome Stronghold course.",
});
const questLamps = option("Quests/Experience_rewards", [IRON], {
  id: "agility-quest-lamps",
  title: "Quest lamps and Agility rewards",
  wiki: "Ironman Mode/Guide/Agility",
  image: "Agility-icon.png",
  account: "ironman",
  locationNote:
    "No fixed spot: these are quest rewards. Put any lamp on Agility.",
  requirements: [
    "3 Herblore for Recruitment Drive",
    "10 Fletching and 20 Smithing for The Tourist Trap",
    "25 Agility for The Grand Tree",
  ],
  method:
    "Rush level 30 with quest rewards: Stolen Hearts 250 XP, Diamond in the Rough 250, The Jack of Spades 500, Recruitment Drive 1,000, Missing, Presumed Death 1,000, Icthlarin's Little Helper 4,000, The Tourist Trap 9,300 (two lamps) and The Grand Tree 7,900.",
  benefit:
    "Early Agility gives little XP an hour, so the Ironman guide spends quest lamps here instead.",
});
const skullball = option("Werewolf_Skullball", [], {
  id: "werewolf-skullball",
  title: "Werewolf Skullball",
  wiki: "Werewolf Skullball",
  image: "Werewolf_Skullball.png",
  locations: ["Werewolf Agility Course"],
  sites: [
    {
      label: "Werewolf course area (surface)",
      wiki: "Werewolf Agility Course",
      map: { x: 3543, y: 3463, plane: 0 },
      access: "The course is underground, down the trapdoor by the werewolf.",
    },
  ],
  requirements: ["25 Agility", "Creature of Fenkenstrain"],
  method:
    "Wear the ring of charos to get past the werewolf, then tap, kick and shoot the skullball through the ten skeletal goals and into the final goal. Finish in under 3 minutes for 1,200 XP.",
  benefit: "20,000 XP an hour (28,800 if every game is under 3 minutes).",
  supplies: ["Ring of charos"],
});
const penguin = option("Penguin_Agility_Course", [], {
  id: "penguin-course",
  title: "Penguin course",
  wiki: "Penguin Agility Course",
  image: "Penguin_course.png",
  locations: ["Penguin Agility Course"],
  sites: [
    {
      label: "Penguin course",
      wiki: "Penguin Agility Course",
      map: { x: 2655, y: 4063, plane: 0 },
    },
  ],
  requirements: [
    "30 Agility",
    "Cold War (partial, until you learn to make a clockwork suit)",
  ],
  method: "Wear the clockwork suit and run laps of the penguin outpost course.",
  benefit: "About 40,500 XP an hour.",
  risks: "Some obstacles can be failed.",
  supplies: ["Food", "Clockwork suit"],
});
const anachroniaNorth = option("Anachronia_Agility_Course", [IRON], {
  id: "anachronia-north",
  title: "Anachronia course, northern sections",
  wiki: "Anachronia Agility Course",
  image: "Anachronia_Agility_Course.png",
  account: "ironman",
  locations: ["Anachronia"],
  sites: [
    {
      label: "Anachronia lodestone",
      wiki: "Anachronia lodestone",
      map: { x: 3894, y: 4258, plane: 0 },
    },
  ],
  requirements: ["30 Agility"],
  method:
    "Repeat the northern section of the Anachronia course your level allows (sections need 30, 50 and 70 Agility). A failed obstacle costs 5% of your health but still gives full XP.",
  benefit:
    "About 31,800 XP an hour from 30 and 46,800 from 50, with no quest or kit needed; the Ironman guide's pick. Codex pages and base camp materials drop along the way.",
});
const barbarian = option("Barbarian_Outpost_Agility_Course", [], {
  id: "barbarian-course",
  title: "Barbarian Outpost course",
  wiki: "Barbarian Outpost Agility Course",
  image: "Barbarian_Outpost_Agility_Course.png",
  locations: ["Barbarian Outpost Agility Course"],
  sites: [
    {
      label: "Barbarian course",
      wiki: "Barbarian Outpost Agility Course",
      map: { x: 2543, y: 3558, plane: 0 },
    },
  ],
  requirements: ["35 Agility", "Bar Crawl (miniquest)"],
  method: "Run laps of the basic Barbarian Outpost course.",
  benefit: "About 42,000 XP an hour.",
  risks: "Some obstacles can be failed.",
  supplies: ["Food"],
});
const apeAtoll = option("Ape_Atoll_Agility_Course", [], {
  id: "ape-atoll-course",
  title: "Ape Atoll course",
  wiki: "Ape Atoll Agility Course",
  image: "Ape_Atoll_agility_course.png",
  locations: ["Ape Atoll Agility Course"],
  sites: [
    {
      label: "Ape Atoll course",
      wiki: "Ape Atoll Agility Course",
      map: { x: 2753, y: 2740, plane: 0 },
    },
  ],
  requirements: [
    "48 Agility (not boostable)",
    "Monkey Madness (partial)",
    "Ninja monkey greegree",
  ],
  method:
    "Wear a medium or small ninja monkey greegree and run laps of the course.",
  benefit: "About 49,200 XP an hour.",
  risks: "Any obstacle can be failed until about level 70.",
  supplies: ["Ninja monkey greegree", "Food"],
});
const wilderness = option("Wilderness_Agility_Course", [IRON], {
  id: "wilderness-course",
  title: "Wilderness course",
  wiki: "Wilderness Agility Course",
  image: "Wilderness_Agility_course.png",
  locations: ["Wilderness Agility Course"],
  sites: [
    {
      label: "Wilderness course",
      wiki: "Wilderness Agility Course",
      map: { x: 2998, y: 3949, plane: 0 },
    },
  ],
  requirements: ["52 Agility"],
  method:
    "Run laps of the course. Keep your health near 25%, because a failure takes a percentage of what you have left. A Wilderness sword 2 or better adds 5% to the lap bonus, about 4% more XP overall.",
  benefit: "About 51,390 XP an hour (the Ironman guide quotes about 40,000).",
  risks: "Failures are common here, and you are in the Wilderness.",
  supplies: ["Food"],
});
const bandos = option("Bandos%27s_Throne_Room_Agility_Course", [], {
  id: "bandos-course",
  title: "Bandos's Throne Room course",
  wiki: "Bandos's Throne Room Agility Course",
  image: "Bandos_Throne_Room_Agility_Course.png",
  locations: ["Bandos's Throne Room Agility Course"],
  sites: [
    {
      label: "Throne room entrance (strange box)",
      wiki: "Bandos's Throne Room Agility Course",
      map: { x: 2194, y: 4262, plane: 0, mapId: 315 },
    },
  ],
  requirements: [
    "60 Agility",
    "60 Ranged",
    "60 Strength",
    "The Chosen Commander",
  ],
  method:
    "Grapple between the statues and the throne with a crossbow and a mithril grapple (or an enhanced grappling hook).",
  benefit: "About 60,171 XP an hour, with Ranged and Strength XP as well.",
  supplies: ["Crossbow", "Mithril grapple or enhanced grappling hook"],
});
const werewolfCourse = option("Werewolf_Agility_Course", [], {
  id: "werewolf-course",
  title: "Werewolf course",
  wiki: "Werewolf Agility Course",
  image: "Werewolf_Agility_Course.png",
  locations: ["Werewolf Agility Course"],
  sites: [
    {
      label: "Werewolf course area (surface)",
      wiki: "Werewolf Agility Course",
      map: { x: 3543, y: 3463, plane: 0 },
      access: "The course is underground, down the trapdoor by the werewolf.",
    },
  ],
  requirements: ["60 Agility", "Creature of Fenkenstrain"],
  method: "Wear the ring of charos to pass the werewolf, then run laps.",
  benefit:
    "About 60,000 XP an hour, an alternative to Bandos's Throne Room that needs no Ranged or Strength.",
  risks: "The zip line can be failed until about level 72.",
  supplies: ["Ring of charos"],
});
const hets = option("Het%27s_Oasis_Agility_Course", [], {
  id: "hets-oasis-course",
  title: "Het's Oasis course",
  wiki: "Het's Oasis Agility Course",
  image: "Het's_Oasis_Agility_Course.png",
  locations: ["Het's Oasis"],
  sites: [
    {
      label: "Het's Oasis course",
      wiki: "Het's Oasis Agility Course",
      map: { x: 3361, y: 3232, plane: 0 },
    },
  ],
  requirements: ["65 Agility"],
  method:
    "Run laps through the old Duel Arena ruins. Each failed obstacle takes 1% off the XP of the final obstacle. Pieces of Het drop; 200 repair the Statue of Het for 10% more XP in the area.",
  benefit: "About 70,114 XP an hour.",
});
const anachroniaAdvanced = option(
  "Anachronia_Agility_Course/Advanced_northern",
  [W + "Anachronia_Agility_Course"],
  {
    id: "anachronia-advanced",
    title: "Anachronia course, advanced northern section",
    wiki: "Anachronia Agility Course",
    image: "Anachronia_Agility_Course.png",
    locations: ["Anachronia"],
    sites: [
      {
        label: "Anachronia lodestone",
        wiki: "Anachronia lodestone",
        map: { x: 3894, y: 4258, plane: 0 },
      },
    ],
    requirements: ["70 Agility"],
    method:
      "Repeat the north-east (C) section, the shorter advanced section with no dinosaur stuns. Use Surge and Dive or Bladed Dive, and the Mobile perk or Shadow's Grace. A failed obstacle costs 5% of your health but still gives full XP.",
    benefit:
      "About 78,000 XP an hour, plus 1-3 codex pages from obstacles. The southern section is the alternative.",
  },
);
const hefin = option("Hefin_Agility_Course", [IRON], {
  id: "prifddinas-course",
  title: "Hefin course",
  wiki: "Hefin Agility Course",
  image: "Hefin_Agility_Course.png",
  locations: ["Prifddinas Agility Course"],
  sites: [
    {
      label: "Hefin course",
      wiki: "Hefin Agility Course",
      map: { x: 2181, y: 3423, plane: 0 },
    },
  ],
  requirements: ["77 Agility (not boostable)", "Plague's End"],
  method:
    "Run laps in Prifddinas. Obstacles cannot be failed. Click the next obstacle during the cutscenes to save time, and use the shortcuts that appear after laps. The Voice of Seren adds 20% Agility XP and some Prayer XP.",
  benefit:
    "About 102,857 XP an hour at 77, rising as XP scales every 5 levels.",
});
const moths = option("Spirit_moths", [], {
  id: "spirit-moths",
  title: "Spirit moths",
  wiki: "Spirit moths",
  image: "Hollow_tree_(Highweald_Forest).png",
  locations: ["Havenhythe"],
  sites: [
    {
      label: "Hollow tree in Highweald Forest",
      wiki: "Hollow tree (Highweald Forest)",
      map: { x: 4261, y: 3412, plane: 0 },
    },
  ],
  requirements: ["80 Agility", "85 Hunter"],
  method:
    "Search the hollow trees (not the stumps) in Highweald Forest and catch the spirit moths barehanded. Tellervo's lantern makes moths come to you and sometimes catches them.",
  benefit:
    "355 Agility XP a moth and about 150,000 XP an hour. Charm drops are greatly reduced.",
});
const anachroniaFull = option("Anachronia_Agility_Course", [IRON], {
  id: "anachronia-full",
  title: "Anachronia course, full lap",
  wiki: "Anachronia Agility Course",
  image: "Anachronia_Agility_Course.png",
  locations: ["Anachronia"],
  sites: [
    {
      label: "Anachronia lodestone",
      wiki: "Anachronia lodestone",
      map: { x: 3894, y: 4258, plane: 0 },
    },
  ],
  requirements: ["85 Agility for the full lap (start from 80 with a boost)"],
  method:
    "Run the island-wide lap: 22 XP an obstacle, a bonus for each of the seven sections and 21,736 for the whole lap. From 80, one or two bites of summer pie or the daily god banner boost you to 85 for the one section that needs it. Use Surge and Dive or Bladed Dive, and the Mobile perk or Shadow's Grace.",
  benefit:
    "About 210,000 XP an hour. The Roar of Osseous adds 25% and the base camp spa 5-10%.",
});
const autoCycles = option("Manual_Auto-cycle", [W + "The_Empty_Throne_Room"], {
  id: "auto-cycles",
  title: "Manual Auto-cycles in the Empty Throne Room",
  wiki: "Manual Auto-cycle",
  image: "Manual_Auto-cycle.png",
  locations: ["The Empty Throne Room"],
  locationNote: "See the location card for where to go.",
  requirements: ["65 Agility (not boostable)", "The Dig Site"],
  method:
    "Pedal one of the auto-cycles. Stay on one to train with almost no input, or move to the cycle with the purple glow every 42 seconds for ten times the XP.",
  benefit:
    "About 24,800 XP an hour on one cycle, the only hands-off Agility here, or about 65,000 if you follow the glow. It stops for good after 800,000 XP.",
  checked: "2026-12-23",
});
const barbarianAdvanced = option(
  "Barbarian_Outpost_Agility_Course",
  [W + "2026_mid-game_rebalance"],
  {
    id: "advanced-barbarian-course",
    title: "Barbarian Outpost course, advanced route",
    wiki: "Barbarian Outpost Agility Course",
    image: "Barbarian_Outpost_Agility_Course.png",
    locations: ["Barbarian Outpost Agility Course"],
    sites: [
      {
        label: "Barbarian course",
        wiki: "Barbarian Outpost Agility Course",
        map: { x: 2543, y: 3558, plane: 0 },
      },
    ],
    requirements: ["90 Agility", "Bar Crawl (miniquest)"],
    method:
      "From 90, run the advanced route. It starts with the same two obstacles as the basic course. No obstacle can be failed from 93.",
    benefit:
      "About 180,000 to 189,000 XP an hour. Less than the full Anachronia lap, but a lap takes about 40 seconds instead of 8 minutes and is easy to learn. 250 clean laps earn the agile top.",
    risks: "Some obstacles can be failed below 93.",
    supplies: ["Food until 93"],
    checked: "2026-12-23",
  },
);

export const AGILITY: SkillRecord = {
  name: "Agility",
  category: "Support",
  icon: "Agility-icon.png",
  description: "Run courses and unlock shortcuts.",
  goal: 30,
  maxLevel: 99,
  payoff: "Unlock shortcuts and courses.",
  freeToPlayCap: 5,
  wiki: "Agility",
  trainingWiki: "Agility_training",
  membersNote: "Free training is a level 5 trial.",
  stages: [
    stage(1, 5, "First courses", [questLamps, gnome, burthorpeF2p], false),
    stage(5, 25, "Gnome Stronghold course", [questLamps, gnome, burthorpeF2p]),
    stage(25, 30, "Werewolf Skullball", [questLamps, skullball, gnome]),
    stage(30, 35, "Penguin course", [anachroniaNorth, penguin]),
    stage(35, 48, "Barbarian Outpost course", [anachroniaNorth, barbarian]),
    stage(48, 52, "Ape Atoll course", [anachroniaNorth, apeAtoll, barbarian]),
    stage(52, 60, "Wilderness course", [wilderness]),
    stage(60, 65, "Bandos's Throne Room course", [
      bandos,
      werewolfCourse,
      wilderness,
    ]),
    stage(65, 70, "Het's Oasis course", [hets, autoCycles]),
    stage(70, 77, "Advanced Anachronia section", [
      anachroniaAdvanced,
      hets,
      autoCycles,
    ]),
    stage(77, 80, "Hefin course", [hefin, anachroniaAdvanced]),
    stage(80, 85, "Spirit moths", [moths, anachroniaFull, hefin]),
    stage(85, 99, "Island-wide Anachronia course", [
      anachroniaFull,
      hefin,
      barbarianAdvanced,
    ]),
  ],
};
