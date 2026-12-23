import type { SkillRecord, TrainingOption } from "../data.ts";

const W = "https://runescape.wiki/w/";
const F2P_PRAYER = W + "Free-to-play_Prayer_training";
const P2P_PRAYER = W + "Pay-to-play_Prayer_training";
const IRON_PRAYER = W + "Ironman_Mode/Guide/Prayer";
const checked = (...sources: string[]) => ({ checked: "2026-12-23", sources });

const chickenSite = {
  label: "Lumbridge chicken farm",
  wiki: "Chicken",
  map: { x: 3230, y: 3298, plane: 0 as const, mapId: 28 },
};
const hillSite = {
  label: "Edgeville Dungeon hill giant room",
  wiki: "Hill_giant",
  map: { x: 3111, y: 9841, plane: 0 as const, mapId: 31 },
  access: "Enter from Edgeville, or use a brass key at the shed.",
};
const dragonSite = {
  label: "Taverley Dungeon blue dragons",
  wiki: "Blue_dragon",
  map: { x: 2899, y: 9802, plane: 0 as const, mapId: 17 },
  access:
    "Members. Use the 70 Agility pipe shortcut, or bring a dusty key for the long route. Obtain the key by freeing Velrak from the Black Knights' prison in the dungeon. Prepare for dragonfire.",
};

const restlessGhost: TrainingOption = {
  id: "restless-ghost",
  title: "The Restless Ghost",
  wiki: "The_Restless_Ghost",
  image: "The_Restless_Ghost.png",
  locations: ["Lumbridge Church"],
  sites: [
    {
      label: "Father Aereck, Lumbridge Church",
      wiki: "Father_Aereck",
      map: { x: 3246, y: 3205, plane: 0, mapId: 28 },
    },
  ],
  method:
    "Finish the quest, then bury the five ancient bones it gives. If you finished it long ago, talk to Father Aereck for the bones; you only get them once.",
  benefit:
    "Free and takes minutes: 125 XP plus 5 ancient bones worth 200 each, 1,125 XP in all, enough for Prayer 1 to 9.",
  ...checked(F2P_PRAYER, IRON_PRAYER, W + "The_Restless_Ghost"),
};
const ghostsAhoy: TrainingOption = {
  id: "ghosts-ahoy",
  title: "Ghosts Ahoy",
  wiki: "Ghosts_Ahoy",
  image: "Ghosts_Ahoy.png",
  members: true,
  locations: ["Port Phasmatys"],
  sites: [
    {
      label: "Velorina, Port Phasmatys",
      wiki: "Velorina",
      map: { x: 3679, y: 3509, plane: 0, mapId: 28 },
    },
  ],
  method:
    "Do the quest in Port Phasmatys. It also gives you the ectophial, a one-click teleport to the Ectofuntus.",
  benefit: "2,400 Prayer XP, enough for Prayer 9 to 18.",
  requirements: ["25 Agility", "20 Cooking"],
  ...checked(IRON_PRAYER, W + "Ghosts_Ahoy"),
};
const bury: TrainingOption = {
  id: "surface-altar",
  title: "Bury bones",
  wiki: "Bones",
  image: "Bones.png",
  locations: ["Lumbridge"],
  sites: [chickenSite],
  method:
    "Bury the bones chickens drop at the Lumbridge farm. Bury between kills rather than waiting for a full inventory.",
  benefit:
    "Safe and free: 4.5 XP a bone. The F2P guide says to bury every bone you get while you level, then switch to a faster method.",
  ...checked(F2P_PRAYER),
};
const ectofuntus: TrainingOption = {
  id: "ectofuntus",
  title: "Ectofuntus offerings",
  wiki: "Ectofuntus",
  image: "Ectofuntus.png",
  members: true,
  account: "ironman",
  locations: ["Ectofuntus"],
  sites: [
    {
      label: "Ectofuntus worship station",
      wiki: "Ectofuntus",
      map: { x: 3658, y: 3518, plane: 0, mapId: 28 },
      access:
        "Bone grinder upstairs; slime downstairs. An ectophial from Ghosts Ahoy makes return travel easier.",
    },
  ],
  method:
    "Bank 1,200 buckets of slime and 1,200 ash remains, then worship with ashes to skip grinding. The ecto-tokens buy the First Age outfit, 6,000 tokens in all. Use a ghostspeak amulet to collect tokens.",
  benefit:
    "The Ironman guide's pick for 18 to 61: four times the burial XP per bone or ash. It is slower than an altar, but the outfit's 6% bonus means 6% fewer remains later.",
  requirements: ["Membership and access to Morytania"],
  supplies: ["Ash remains or bones", "Buckets of slime", "Ghostspeak amulet"],
  ...checked(IRON_PRAYER, P2P_PRAYER, W + "Ectofuntus"),
};
const chaosAltar: TrainingOption = {
  id: "chaos-altar",
  title: "Chaos altar",
  wiki: "Chaos_altar_(Wilderness)",
  image: "Chaos_altar_(Wilderness).png",
  locations: ["Chaos Temple (Wilderness)"],
  sites: [
    {
      label: "Chaos Temple, level 12 Wilderness",
      wiki: "Chaos_Temple_(Wilderness)",
      map: { x: 3239, y: 3608, plane: 0, mapId: 28 },
      access: "Simon, outside the temple walls, is a banker.",
    },
  ],
  method:
    "Offer bones or ashes on the altar. Bank with Simon outside the walls; once you have the hard Wilderness achievements, Harrison next to the altar un-notes them instead. Opt out of PvP before you go.",
  benefit:
    "Every altar gives 50% more XP. Members add 50% for each set of Wilderness achievements, up to 350% with the elite set, which is about 478,800 XP an hour with dragon bones.",
  risks:
    "It is in the Wilderness; player killers can attack you if you are skulled.",
  ...checked(
    P2P_PRAYER,
    F2P_PRAYER,
    IRON_PRAYER,
    W + "Chaos_altar_(Wilderness)",
  ),
};
const gildedAltar: TrainingOption = {
  id: "gilded-altar",
  title: "Gilded altar",
  wiki: "Gilded_altar",
  image: "Gilded_altar_(scenery).png",
  members: true,
  locations: ["Player-owned house"],
  sites: [],
  locationNote: "Your own house; set the teleport to arrive inside it.",
  method:
    "Build a gilded altar two steps from your house portal with two incense burners, and keep both lit with clean marrentill. Bring a beast of burden such as a war tortoise for more bones a trip.",
  benefit:
    "Up to 350% base XP: about 453,600 XP an hour with dragon bones at around 1,800 bones an hour. A Prayer cape removes the need to light the burners past 99.",
  requirements: ["75 Construction"],
  supplies: ["Bones or ashes", "2 clean marrentill"],
  ...checked(P2P_PRAYER, IRON_PRAYER, W + "Gilded_altar"),
};
const chapel: TrainingOption = {
  id: "forinthry-chapel",
  title: "Fort Forinthry chapel",
  wiki: "Chapel_(Fort_Forinthry)",
  image: "Altar_(Fort_Forinthry,_tier_3,_Saradomin).png",
  members: true,
  locations: ["Fort Forinthry"],
  sites: [
    {
      label: "Fort Forinthry chapel",
      wiki: "Chapel_(Fort_Forinthry)",
      map: { x: 3327, y: 3561, plane: 0, mapId: 28 },
      access: "A bank chest stands next to the entrance.",
    },
  ],
  method:
    "Offer bones or ashes at the chapel altar. Offer clean herbs on the chapel burners to save offerings; the timer is shared by everyone on the world, so use a busy one such as world 84.",
  benefit:
    "200% XP at tier 1, 250% at tier 2 and 300% at tier 3, with a 3%, 6% or 10% chance to save an offering. About 1,800 offerings an hour, and no burners to light on every trip.",
  requirements: [
    "New Foundations",
    "15 Construction for tier 1; 55 for tier 2; 90 for tier 3",
  ],
  supplies: ["Bones or ashes", "Clean herbs for the burners"],
  ...checked(P2P_PRAYER, IRON_PRAYER, W + "Chapel_(Fort_Forinthry)"),
};
const cremation: TrainingOption = {
  id: "cremation",
  title: "Cremation",
  wiki: "Cremation",
  image: "Cremation.png",
  locations: ["Lumbridge"],
  sites: [],
  locationNote: "Any bonfire you light yourself, such as near a bank.",
  method:
    "Burn bones on a bonfire you light yourself; it can't be a permanent fire. Cremating takes about 2.4 seconds a bone.",
  benefit:
    "The F2P guide's pick for balancing cost and effort: 250% more Prayer XP than burying, plus 200% of the burying XP as Firemaking XP. It needs no Construction.",
  requirements: [
    "The Cremation ability, a rare drop from ghosts and ghost-like monsters",
  ],
  supplies: ["Bones", "Logs for the bonfire"],
  ...checked(F2P_PRAYER, IRON_PRAYER, W + "Cremation"),
};
const bigBones: TrainingOption = {
  id: "giant-bones",
  title: "Hill giant bones",
  wiki: "Hill_giant",
  image: "Hill_Giant_(1).png",
  locations: ["Edgeville Dungeon hill giants"],
  sites: [hillSite],
  method:
    "Fight hill giants for big bones. Bury, cremate or offer them, or bank them for a faster method.",
  benefit:
    "Big bones give 15 XP buried and 37.5 cremated, and the giants drop limpwurt roots. The F2P guide lists them for Combat 50 and up.",
  risks: "Giants hit hard without good gear, food and an escape.",
  ...checked(F2P_PRAYER),
};
const dragonBones: TrainingOption = {
  id: "dragon-bones",
  title: "Dragon bones",
  wiki: "Blue_dragon",
  image: "Blue_dragon.png",
  members: true,
  locations: ["Taverley Dungeon blue dragons"],
  sites: [dragonSite],
  method:
    "Kill blue dragons for dragon bones, then take them to an altar, the chapel or a bonfire. Burying wastes most of the XP.",
  benefit:
    "Dragon bones give 72 XP buried, and 252 on a gilded or chaos altar with the best boosts. The Wiki's altar rates use them.",
  requirements: ["Dragonfire protection and access to blue dragons."],
  risks: "Dragonfire and nearby monsters are dangerous.",
  ...checked(P2P_PRAYER, W + "Dragon_bones"),
};
const ashes: TrainingOption = {
  id: "demon-ashes",
  title: "Impious ashes",
  wiki: "Impious_ashes",
  image: "Impious_ashes.png",
  locations: ["Karamja Volcano"],
  sites: [
    {
      label: "Karamja Volcano imps",
      wiki: "Imp",
      map: { x: 2842, y: 3162, plane: 0, mapId: 28 },
      access: "Travel to Karamja; imps wander and teleport.",
    },
  ],
  method:
    "Kill imps and scatter the impious ashes they drop. An impious urn collects them for you and gives bonus XP when it fills.",
  benefit:
    "Impious ashes give 4 XP, and accursed ashes from lesser and greater demons give 12.5. Ashes can also go on an altar or into incense sticks.",
  ...checked(F2P_PRAYER, IRON_PRAYER),
};
const powder: TrainingOption = {
  id: "powder-of-burials",
  title: "Powder of burials",
  wiki: "Powder_of_burials",
  image: "Powder_of_burials_detail.png",
  members: true,
  locations: ["Lumbridge"],
  sites: [],
  locationNote: "Anywhere with a bank; you bury the bones where you stand.",
  method:
    "Scatter two powders of burial for a 30 minute buff, then bury bones from a bank preset with a hotkey. It only works on bones, not ashes.",
  benefit:
    "The fastest and most expensive: about 5,800 bones an hour, 1.46 million XP an hour with dragon bones. It saves nothing: there is no chance to keep bones.",
  requirements: [
    "Made from speedy whirligig shells; the Ironman guide gives 90 Hunter and 90 Farming for them",
  ],
  supplies: ["Powder of burials", "Bones"],
  ...checked(P2P_PRAYER, IRON_PRAYER, W + "Powder_of_burials"),
};
const vyres: TrainingOption = {
  id: "vyres-sunspear",
  title: "Vyrelords with the Sunspear",
  wiki: "Vyrelord",
  image: "Vyrelord.png",
  members: true,
  locations: ["Darkmeyer"],
  sites: [
    {
      label: "Darkmeyer",
      wiki: "Darkmeyer",
      map: { x: 3625, y: 3369, plane: 0, mapId: 28 },
      access:
        "Stand one square south of the corner of the path, between the building south of the bank and the tree to its west, so at least 6 vyres are in range.",
    },
  ],
  method:
    "Kill vyrelords and vyreladies with an augmented Sunspear at the 6-vyre spot. Use a Revolution bar with every area ability for your style, and area loot every 90 to 120 seconds.",
  benefit:
    "About 400,000 Prayer XP an hour with Morytania legs 4 (266,000 without), plus 600,000 XP in your combat style and about 5 million coins of drops. Each kill restores some prayer points.",
  requirements: [
    "River of Blood",
    "78 Attack for the melee Sunspear, or 78 Magic for the magic one",
  ],
  risks:
    "Vyres are aggressive. Without Soul Split you must watch your health and bank more often.",
  ...checked(P2P_PRAYER, IRON_PRAYER, W + "Vyrelord"),
};
const crystals: TrainingOption = {
  id: "cleansing-crystals",
  title: "Cleansing crystals",
  wiki: "Cleansing_crystal",
  image: "Cleansing_crystal_detail.png",
  members: true,
  locations: ["Hefin Cathedral"],
  sites: [
    {
      label: "Hefin Cathedral",
      wiki: "Hefin_Cathedral",
      map: { x: 2190, y: 3448, plane: 1 },
    },
  ],
  method:
    "Buy cleansing crystals from the Hefin monks and cleanse the Corrupted Seren Stone. Don't click the crystal while it cleanses. Tirannwn quiver 3 or 4 starts the next crystal for you.",
  benefit:
    "9,800 XP a crystal, 294,000 XP an hour, with 20% more while the Voice of Seren is in the Hefin district. It costs 110,000 coins a crystal, about 11.22 coins an XP, and needs no banking.",
  requirements: ["75 Prayer", "Plague's End"],
  supplies: ["Cleansing crystals"],
  ...checked(P2P_PRAYER, IRON_PRAYER, W + "Cleansing_crystal"),
};
const worldWakes: TrainingOption = {
  id: "world-wakes-lamp",
  title: "The World Wakes lamp",
  wiki: "The_World_Wakes",
  image: "The_World_Wakes.png",
  members: true,
  locations: ["Legends' Guild"],
  sites: [
    {
      label: "Orlando Smith, west of the Legends' Guild",
      wiki: "Orlando_Smith",
      map: { x: 2700, y: 3373, plane: 0, mapId: 28 },
    },
  ],
  method:
    "Finish the quest and use the pale lamp from the High Druid. If you destroy it, he gives you another.",
  benefit: "A one-time 250,000 Prayer XP.",
  requirements: ["The World Wakes", "80 Prayer to use the lamp"],
  ...checked(IRON_PRAYER, W + "The_World_Wakes"),
};
// Methods added on 2026-12-23.
const checkedAdded = (...sources: string[]) => ({
  checked: "2026-12-23",
  sources,
});
const ivarBones: TrainingOption = {
  id: "ivar-colossal-bones",
  title: "Ivar's colossal bones",
  wiki: "Ivar,_King_of_Bones",
  image: "Colossal_bone.png",
  locations: ["Havenhythe Hollow Hill"],
  sites: [
    {
      label: "Hollow Hill, Havenhythe",
      wiki: "Ivar,_King_of_Bones",
      map: { x: 4348, y: 3424, plane: 0, mapId: 28 },
      access:
        "Instanced: use the bone pile, and re-enter every 2 kills to avoid slow respawns.",
    },
  ],
  method:
    "Kill Ivar in his Hollow Hill instance and bury the colossal bone he always drops. Use air spells, his weakness, and protection prayers.",
  benefit:
    "400 Prayer XP a kill while you train combat, with no bones to buy. Worked out from the Wiki's rates of 64 to 75 kills an hour, that is about 25,000 to 30,000 Prayer XP an hour.",
  requirements: [
    "Visions of Havenhythe",
    "Combat level 50 or higher is recommended",
  ],
  supplies: ["Food", "Air runes or a staff of air"],
  risks:
    "Ivar hits up to 1,250 with every style. Colossal bones can only be buried by hand: altars, cremation, the Ectofuntus, powder of burials and the bonecrusher do not work on them.",
  ...checkedAdded(
    P2P_PRAYER,
    W + "Colossal_bone",
    W + "Ivar,_King_of_Bones",
    W + "Pay-to-play_Magic_training",
    W + "Free-to-play_melee_training",
  ),
};
const frostDragons: TrainingOption = {
  id: "frost-dragons-auto-sanctifier",
  title: "Frost dragons with an auto-sanctifier",
  wiki: "Auto-sanctifier",
  image: "Auto-sanctifier.png",
  members: true,
  account: "ironman",
  locations: ["Asgarnian Ice Dungeon"],
  sites: [],
  locationNote:
    "The resource dungeon inside the Asgarnian Ice Dungeon, south of Port Sarim.",
  method:
    "Kill frost dragons with a bonecrusher and an auto-sanctifier in your backpack. Do not wear a Dragon Rider amulet with them: it cancels the auto-sanctifier.",
  benefit:
    "The Ironman guide puts it at 189,000 Prayer XP an hour from 300 kills, 630 XP each, with nothing to bank or offer. With a Dragon Rider amulet instead it is 108,000 an hour.",
  requirements: [
    "85 Dungeoneering for the resource dungeon",
    "70 Invention and 55 Dwarven Currency for the auto-sanctifier",
    "A bonecrusher: 41 Dungeoneering, 21 Prayer and 50,000 Dungeoneering tokens",
  ],
  supplies: [
    "An auto-sanctifier for every 50 bones",
    "Dragonfire protection",
    "Food",
  ],
  risks:
    "Level 112 frost dragons attack on sight with all three styles and breathe dragonfire.",
  ...checkedAdded(
    IRON_PRAYER,
    W + "Auto-sanctifier",
    W + "Frost_dragon",
    W + "Bonecrusher",
  ),
};
const godStatues: TrainingOption = {
  id: "god-statues-prayer",
  title: "God Statues",
  wiki: "God_Statues",
  image: "Statue_of_Zilyana_(level_1+).png",
  members: true,
  locations: [],
  sites: [],
  locationNote:
    "Falador, Taverley, Canifis, Gu'Tanoth and Prifddinas. The statues reset on the 1st of each month.",
  method:
    "Once a month, talk to Copernicus Glyph at each site, build the statue that suits the area, then pray at it. The wrong god's statue brings a fanatic to fight instead, for Slayer XP.",
  benefit:
    "Each prayer gives as much Prayer XP as a medium XP lamp, and each statue as much Construction XP as a large one. It uses no bones, and the Wiki recommends it for Ironmen.",
  requirements: ["75 Construction for the Prifddinas statue only"],
  ...checkedAdded(W + "God_Statues", IRON_PRAYER),
};
export const PRAYER: SkillRecord = {
  name: "Prayer",
  category: "Combat",
  icon: "Prayer.png",
  description: "Offer remains to unlock prayers and increase prayer points.",
  goal: 20,
  payoff: "Unlock prayers and increase your prayer-point pool.",
  wiki: "Prayer",
  trainingWiki: "Free-to-play_Prayer_training",
  maxLevel: 99,
  stages: [
    {
      from: 1,
      to: 9,
      title: "The Restless Ghost",
      method:
        "Complete The Restless Ghost, then bury bones until you leave this range.",
      supplies: ["Bones"],
      options: [restlessGhost, bury],
    },
    {
      from: 9,
      to: 18,
      title: "Ghosts Ahoy",
      method:
        "Members: Ghosts Ahoy gives 2,400 XP. Free players keep burying bones.",
      supplies: ["Bones"],
      options: [ghostsAhoy, bury],
    },
    {
      from: 18,
      to: 40,
      title: "Ectofuntus, altars and cremation",
      method:
        "Offer or cremate remains; the same methods work from level 1 because only your supply of remains limits you.",
      supplies: ["Bones or ashes"],
      options: [
        ectofuntus,
        chapel,
        dragonBones,
        godStatues,
        chaosAltar,
        cremation,
        ivarBones,
        bigBones,
        ashes,
      ],
    },
    {
      from: 40,
      to: 75,
      title: "Offer dragon or big bones",
      method:
        "The Ironman guide keeps using the Ectofuntus until 61. Altars, the chapel or cremation work from here on.",
      supplies: ["Bones or ashes"],
      options: [
        ectofuntus,
        powder,
        gildedAltar,
        chapel,
        dragonBones,
        godStatues,
        chaosAltar,
        cremation,
        ivarBones,
        bigBones,
        ashes,
      ],
    },
    {
      from: 75,
      to: 99,
      title: "Vyres and cleansing crystals",
      method:
        "Vyrelords and cleansing crystals are the Wiki's late picks; altars still work if you want to offer remains.",
      supplies: ["Bones or ashes"],
      options: [
        vyres,
        crystals,
        worldWakes,
        frostDragons,
        powder,
        gildedAltar,
        chapel,
        dragonBones,
        godStatues,
        chaosAltar,
        cremation,
        bigBones,
      ],
    },
  ],
  membersNote:
    "Members add altars, the chapel, the Ectofuntus, vyres and cleansing crystals; Prayer reaches 99 in free play too, but cost or time makes it the hardest free skill.",
};
