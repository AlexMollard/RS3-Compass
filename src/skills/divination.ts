import type { SkillRecord, TrainingOption } from "../data.ts";

// Every Divination method was checked against these RuneScape Wiki pages on 2026-12-23.
const W = "https://runescape.wiki/w/";
const GUIDE = W + "Divination_training";
const IRON = W + "Ironman_Mode/Guide/Divination";
const checked = (...pages: string[]) => ({
  checked: "2026-12-23",
  sources: [GUIDE, ...pages.map((page) => W + page)],
});

const wisp = (
  tier: string,
  level: number,
  xp: string,
  where: string,
  map: TrainingOption["sites"][number]["map"],
  extra: Partial<TrainingOption> = {},
  members = true,
): TrainingOption => ({
  id: `${tier}-wisps`,
  title: `${tier[0].toUpperCase()}${tier.slice(1)} wisps`,
  wiki: `${tier[0].toUpperCase()}${tier.slice(1)} wisp`,
  image: `${tier[0].toUpperCase()}${tier.slice(1)}_wisp.png`,
  members,
  locations: [`${tier[0].toUpperCase()}${tier.slice(1)} wisp colony`],
  sites: [
    {
      label: `${tier[0].toUpperCase()}${tier.slice(1)} wisp colony`,
      wiki: `${tier[0].toUpperCase()}${tier.slice(1)} wisp`,
      map,
    },
  ],
  method: `Harvest ${tier} wisps ${where}, then convert the memories at the energy rift. Hand in chronicle fragments and harvest enriched wisps when they appear. Use the community Divination world, 79.`,
  benefit: `About ${xp} experience an hour without buying energy.`,
  requirements: [`${level} Divination`],
  ...checked(`${tier[0].toUpperCase()}${tier.slice(1)}_wisp`),
  ...extra,
});

const pale = wisp(
  "pale",
  1,
  "4,000",
  "south of Draynor jail",
  { x: 3120, y: 3209, plane: 0 },
  { requirements: [], risks: "Free players stop at level 5." },
  false,
);
const flickering = wisp(
  "flickering",
  10,
  "8,000",
  "north of Falador, east of the Falador lodestone",
  { x: 2998, y: 3408, plane: 0 },
);
const bright = wisp("bright", 20, "12,000", "west of the Varrock Dig Site", {
  x: 3308,
  y: 3397,
  plane: 0,
});
const glowing = wisp(
  "glowing",
  30,
  "17,000",
  "south-east of Seers' Village, by the Sorcerer's Tower",
  { x: 2726, y: 3427, plane: 0 },
);
const sparkling = wisp(
  "sparkling",
  40,
  "23,000",
  "next to the golden tree in the Fremennik Province (fairy ring AJR)",
  { x: 2770, y: 3588, plane: 0 },
);
const gleaming = wisp(
  "gleaming",
  50,
  "27,000",
  "in the Karamja jungle, north-east of Shilo Village",
  { x: 2876, y: 3040, plane: 0 },
  {
    risks: "Aggressive wandering warriors in the western part of the colony.",
  },
);
const vibrant = wisp(
  "vibrant",
  60,
  "35,000",
  "in South Feldip Hills, west of the Oo'glog lodestone",
  { x: 2411, y: 2860, plane: 0 },
  {
    benefit:
      "About 35,000 experience an hour without buying energy. Keep some vibrant energy: from 68 Divination it makes sign of the porter IV.",
    sources: [GUIDE, W + "Vibrant_wisp", IRON, W + "Sign_of_the_porter_IV"],
  },
);
const lustrous = wisp(
  "lustrous",
  70,
  "43,000",
  "east of the Slayer Tower (Canifis lodestone or fairy ring CKS)",
  { x: 3462, y: 3537, plane: 0 },
  {
    risks: "Aggressive ghouls just east of the colony.",
  },
);
const elder = wisp(
  "elder",
  75,
  "54,000",
  "in the Elder Halls on Freneskae",
  { x: 4282, y: 6311, plane: 0, mapId: 663 },
  {
    requirements: ["75 Divination", "Fate of the Gods"],
    locationNote:
      "Reach the World Gate, then teleport to the Elder Hall on Freneskae.",
  },
);
const brilliant = wisp(
  "brilliant",
  80,
  "60,000",
  "east of the Mage Training Arena (fairy ring BIP)",
  { x: 3396, y: 3304, plane: 0 },
);
const radiant = wisp(
  "radiant",
  85,
  "65,000",
  "on Dragontooth Island",
  { x: 3808, y: 3559, plane: 0 },
  {
    requirements: ["85 Divination", "Ghostspeak amulet or cramulet"],
    locationNote:
      "Take the free boat from the ghost captain at the Port Phasmatys docks; it needs a ghostspeak amulet or cramulet.",
  },
);
const luminous = wisp(
  "luminous",
  90,
  "71,000",
  "in southern Sophanem",
  { x: 3304, y: 2660, plane: 0 },
  {
    requirements: ["90 Divination", "Icthlarin's Little Helper (partial)"],
  },
);
const incandescent = wisp(
  "incandescent",
  95,
  "82,000",
  "south of the Poison Waste (fairy ring BJS or BKP)",
  { x: 2296, y: 3055, plane: 0 },
  {
    benefit:
      "About 82,000 experience an hour without buying energy. With most boosts you can gather over 30,000 incandescent energy an hour for boons and engrams.",
    sources: [GUIDE, W + "Incandescent_wisp", IRON],
  },
);

const senntisten: TrainingOption = {
  id: "senntisten-crystals",
  title: "Senntisten crystals",
  wiki: "Senntisten crystal",
  image: "Senntisten_crystal.png",
  members: true,
  locations: ["The Empty Throne Room"],
  sites: [
    {
      label: "Empty Throne Room entrance",
      wiki: "The Empty Throne Room",
      map: { x: 3374, y: 3402, plane: 0 },
    },
  ],
  method:
    "Take crystals from the crystal storage bin, transmute them and deposit the coloured crystals in the matching crates. Stop at the 800,000 experience cap on this activity.",
  benefit: "About 65,000 experience an hour, against 35,000 at vibrant wisps.",
  requirements: ["65 Divination", "The Dig Site"],
  risks: "Crystals are removed from your backpack when you leave the room.",
  ...checked("Senntisten_crystal", "The_Empty_Throne_Room"),
};

const hall: TrainingOption = {
  id: "hall-of-memories",
  title: "Hall of Memories",
  wiki: "Hall of Memories",
  image: "Hall_of_Memories.png",
  members: true,
  locations: ["Hall of Memories"],
  sites: [
    {
      label: "Memorial to Guthix",
      wiki: "Memorial to Guthix",
      map: { x: 2272, y: 3554, plane: 0 },
    },
  ],
  method:
    "Fill memory jars with the memory matching your level and hand them in at the unstable rift in the north. Click again straight after each collection to 2-tick, or harvest the faded memories in the centre for less effort. Catch knowledge fragments and place core fragments on the plinths.",
  benefit:
    "About 93,000 experience an hour AFK at 70, rising to 205,000 at 95. 2-ticking reaches 140,000 at 70 and 310,000 at 95.",
  requirements: ["70 Divination"],
  ...checked("Hall_of_Memories", "Memorial_to_Guthix"),
};

const colossi: TrainingOption = {
  id: "colossi-divination",
  title: "Colossi Divination",
  wiki: "Colossi Divination",
  image: "Memory_stone_detail.png",
  members: true,
  locations: ["Divine Fall"],
  sites: [
    {
      label: "Divine Fall",
      wiki: "Divine Fall",
      map: { x: 4644, y: 3456, plane: 0, mapId: 28 },
    },
  ],
  method:
    "Take a memory stone from Aurriel at Divine Fall, charge it at the colossus remnants, then discharge it at the mural it attunes to. Teleports are blocked while the stone is charged; repair the Havenhythe canoe stations for faster travel.",
  benefit:
    "At least 300,000 experience an hour, up to about 800,000 at 99 with active play. Also gives Agility experience and remnant energy.",
  requirements: ["77 Divination", "Heralds of Crimson (partial)"],
  risks:
    "Ravenous strigoi on the paths to the bat and unicorn murals hit for over 2,000.",
  ...checked("Colossi_Divination"),
};

const daemonheim: TrainingOption = {
  id: "daemonheim-divination",
  title: "Divination in Daemonheim",
  wiki: "Dungeoneering/Divination",
  image: "Energy_rift_(Dungeoneering).png",
  members: true,
  locations: ["Daemonheim"],
  sites: [
    {
      label: "Daemonheim entrance",
      wiki: "Daemonheim",
      map: { x: 3449, y: 3714, plane: 0 },
    },
  ],
  method:
    "Harvest the one wisp type in a room, convert memories at the dungeon's energy rift and complete floors. Turn in the Elder Sword engram at the Memorial to Guthix for the Time-worn Memories boon, which quadruples this experience; add the scroll of gathering and 2-tick the springs.",
  benefit:
    "350,000 to 500,000 experience an hour solo with the boosts, and Dungeoneering experience as well. Memories stack in the inventory.",
  requirements: ["10 Divination"],
  risks:
    "Boons do not apply inside Daemonheim. Memories and energy cannot be traded or kept.",
  checked: "2026-12-23",
  sources: [GUIDE, IRON, W + "Dungeoneering/Divination"],
};

const cache: TrainingOption = {
  id: "guthixian-cache",
  title: "Guthixian Cache",
  wiki: "Guthixian Cache",
  image: "Guthixian_cache.png",
  members: true,
  locations: ["Guthixian Cache"],
  sites: [],
  locationNote:
    "No pin: enter through the energy rift at any wisp colony except the pale one.",
  method:
    "After converting 800 memories at an energy rift, jump into the glowing rift. Carry memories to the unstable rift, transform into Cres at a statue to subdue automata, and reach 100 points. Hop to a quiet world first.",
  benefit:
    "4,700 to 36,700 experience a cache at levels 35 to 99, and a chance at a piece of the diviner's outfit.",
  requirements: ["35 Divination"],
  checked: "2026-12-23",
  sources: [GUIDE, IRON, W + "Guthixian_Cache"],
};

const memorial: TrainingOption = {
  id: "memorial-to-guthix",
  title: "Memorial to Guthix engrams and boons",
  wiki: "Memorial to Guthix",
  image: "Memorial_to_Guthix_shrine.png",
  members: true,
  account: "ironman",
  locations: ["Memorial to Guthix"],
  sites: [
    {
      label: "Memorial to Guthix",
      wiki: "Memorial to Guthix",
      map: { x: 2272, y: 3554, plane: 0 },
    },
  ],
  method:
    "Make each tier's boon as soon as you reach it, and keep enough energy and memory strands for the next engram. Charge engrams and hand them to Orla Fairweather. Each boon gives 10 percent more experience and energy for its tier.",
  benefit:
    "Boons are permanent. Engrams give large experience (68,769 each at 99, twelve per prestige) and unlock buffs such as Abyssal transit at 60.",
  requirements: ["Orla Fairweather's tutorial"],
  risks: "Charging engrams is limited by the memory strands you own.",
  sources: [IRON, W + "Memorial_to_Guthix", GUIDE],
  checked: "2026-12-23",
};

const gate: TrainingOption = {
  id: "gate-of-elidinis-shards",
  title: "Corrupt shards at the Gate of Elidinis",
  wiki: "The Gate of Elidinis",
  image: "Corrupt_shard_of_Elidinis_(3).png",
  members: true,
  locations: [],
  sites: [],
  locationNote:
    "Take the gondola from the northern docks in the City of Um, or a boss portal in War's Retreat.",
  method:
    "Start the fight and repair the moonstone conduits to at least 30 percent while you wait for the corrupt shards to fall. Cleanse every shard south of the barrier, using Icthlarin's Aid before the Gate's big attack, then walk north past the barrier to die and start again. To eat instead of using Icthlarin's Aid, repair the barrier to at least 60 percent first.",
  benefit:
    "About 285,000 experience an hour at level 99. It scales with your level, but the Wiki gives no figure for lower levels. Finishing the fight instead gives a 1 in 256 chance at the memory dowser.",
  requirements: ["Ode of the Devourer"],
  risks:
    "Needs moderate to high attention. Deaths are safe. You get no memory strands here, and urns do not work.",
  supplies: ["Food"],
  ...checked("The_Gate_of_Elidinis", "Corrupt_shard_of_Elidinis"),
  checked: "2026-12-23",
};

const chronicles: TrainingOption = {
  id: "chronicle-catching",
  title: "Catch other players' chronicle fragments",
  wiki: "Chronicle fragment",
  image: "Chronicle_fragment.png",
  members: true,
  account: "regular",
  locations: ["Incandescent wisp colony"],
  sites: incandescent.sites,
  method:
    "Go to the incandescent wisp colony on world 79 and catch the chronicle fragments that other players leave behind. Hand them in at the energy rift.",
  benefit:
    "100,000 to 200,000 experience an hour when few others are catching. Each fragment also gives Hunter experience of ten times your Hunter level.",
  risks:
    "Click-intensive, and the rate drops with competition. You can hold only 30 fragments until you finish the Memorial to Guthix tutorial.",
  ...checked("Chronicle_fragment"),
  checked: "2026-12-23",
};

const ancestral: TrainingOption = {
  id: "ancestral-energy",
  title: "Ancestral energy on the Uncharted Isles",
  wiki: "Ancestral energy (spring)",
  image: "Ancestral_energy_1000.png",
  members: true,
  locations: ["The Arc"],
  sites: [],
  locationNote:
    "No pin: the islands are different each voyage. Sail with Quartermaster Gully.",
  method:
    "From 95, sail to the Uncharted Isles and look for a cracked dead moai head. Harvest the four springs around it. There are no memories to convert.",
  benefit:
    "About 107,000 experience and 1,200 chimes an hour at 99. A spring lasts about 8.5 minutes, so it needs few clicks. Ancestral energy contracts add about 24,000 experience each.",
  requirements: ["95 Divination", "Impressing the Locals"],
  risks:
    "Not every island has a moai, and its four springs run out after 300 energy. Colossi Divination is much faster.",
  supplies: ["Supplies for each voyage"],
  ...checked("Ancestral_energy_(spring)", "Uncharted_Isles"),
  checked: "2026-12-23",
};

const stage = (
  from: number,
  to: number,
  title: string,
  options: TrainingOption[],
  members = true,
  method?: string,
) => ({ from, to, title, members, method, supplies: [] as string[], options });

// The extra methods that help from a given level; Ironmen see the Memorial and Daemonheim most.
const withExtras = (from: number, options: TrainingOption[]) => [
  ...options,
  ...(from >= 10 && from < 85 ? [daemonheim] : []),
  ...(from >= 30 ? [cache] : []),
  ...(from >= 10 ? [memorial] : []),
];

export const DIVINATION: SkillRecord = {
  name: "Divination",
  category: "Gathering",
  icon: "Divination-icon.png",
  description: "Harvest wisps and convert memories.",
  goal: 30,
  maxLevel: 99,
  payoff: "Gather energy for useful products and Invention.",
  freeToPlayCap: 5,
  wiki: "Divination",
  trainingWiki: "Divination_training",
  membersNote: "Free training is a level 5 trial.",
  stages: [
    stage(1, 5, "Pale wisps", [pale], false),
    stage(5, 10, "Pale wisps", [pale]),
    stage(10, 20, "Flickering wisps", withExtras(10, [flickering])),
    stage(20, 30, "Bright wisps", withExtras(20, [bright])),
    stage(30, 40, "Glowing wisps", withExtras(30, [glowing])),
    stage(40, 50, "Sparkling wisps", withExtras(40, [sparkling])),
    stage(50, 60, "Gleaming wisps", withExtras(50, [gleaming])),
    stage(60, 65, "Vibrant wisps", withExtras(60, [vibrant])),
    stage(
      65,
      70,
      "Senntisten crystals",
      withExtras(65, [senntisten, chronicles, vibrant]),
    ),
    stage(
      70,
      77,
      "Hall of Memories",
      withExtras(70, [hall, chronicles, elder, lustrous]),
    ),
    stage(
      77,
      99,
      "Colossi Divination",
      withExtras(77, [
        colossi,
        gate,
        hall,
        brilliant,
        radiant,
        luminous,
        incandescent,
        ancestral,
      ]),
    ),
  ],
};
