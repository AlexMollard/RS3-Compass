// Coins without the Grand Exchange. The methods follow the money section of the Wiki's Ironman guide;
// rates and drop chances come from each method's own Wiki page. Loot is priced at High Level Alchemy.
import type { Profile } from "./data.ts";
import { combatLevel } from "./lib/combatLevel.ts";
import { levelStatus } from "./lib/levelStatus.ts";

export const MONEY_CHECKED = "23 December 2026";
export const MONEY_SOURCES = [
  "https://runescape.wiki/w/Ironman_Mode/Guide",
  "https://runescape.wiki/w/Money_making_guide",
];

export const MONEY_STAGES = [
  "Turn loot into coins",
  "Early game",
  "Mid game",
  "Late game",
] as const;

type Loot = {
  item: string;
  /** Average number per action. */
  average: number;
  /** Coins each: 1 for coins, otherwise the High Level Alchemy value. */
  coins: number;
};

export type MoneyMethod = {
  id: string;
  title: string;
  wiki: string;
  image: string;
  members: boolean;
  stage: (typeof MONEY_STAGES)[number];
  /** "Combat" is the combat level. */
  levels?: Record<string, number>;
  /** Quest ids. */
  quests?: string[];
  how: string;
  /** Coins an hour, worked out from the loot or stated by the Wiki. Repairs include instance fees. */
  hourly?:
    { actions: number; loot: Loot[]; repairs?: number } | { stated: number };
  /** The pace behind the hourly figure, or what it pays when there is none. */
  basis: string;
};

const coins = (average: number): Loot => ({ item: "Coins", average, coins: 1 });
const alch = (item: string, average: number, value: number): Loot => ({
  item,
  average,
  coins: value,
});

export const MONEY_METHODS: MoneyMethod[] = [
  {
    id: "high-level-alchemy",
    title: "High Level Alchemy",
    wiki: "High Level Alchemy",
    image: "High_Level_Alchemy_icon.png",
    members: false,
    stage: "Turn loot into coins",
    levels: { Magic: 55 },
    how: "Cast it on salvage, battlestaves and enchanted bolts. From 44 Runecrafting you can craft the nature runes yourself.",
    basis: "60% of item value",
  },
  {
    id: "alchemiser",
    title: "Alchemiser",
    wiki: "Alchemiser",
    image: "Alchemiser.png",
    members: true,
    stage: "Turn loot into coins",
    levels: { Invention: 72 },
    how: "A machine in the Invention Guild that casts High Level Alchemy for you, even while you are logged out. It uses nature runes, fire runes and machine charge.",
    basis: "8 items an hour",
  },
  {
    id: "alchemiser-mk-ii",
    title: "Alchemiser mk. II",
    wiki: "Alchemiser mk. II",
    image: "Alchemiser_mk._II.png",
    members: true,
    stage: "Turn loot into coins",
    levels: { Invention: 108 },
    how: "The upgraded machine needs no fire runes and holds 3,000 items, a little over 8 days of work.",
    basis: "15 items an hour",
  },
  {
    id: "dragonstone-jewellery",
    title: "Dragonstone jewellery",
    wiki: "Dragonstone bracelet",
    image: "Dragonstone_bracelet.png",
    members: true,
    stage: "Turn loot into coins",
    levels: { Crafting: 74 },
    how: "Cut your dragonstones and craft each one into a bracelet with a gold bar before you alch it. An uncut dragonstone alchs for only 600. From 55 Crafting, rings alch for 10,575.",
    basis: "11,475 a bracelet",
  },
  {
    id: "onyx-bolts",
    title: "Enchanted onyx bolts",
    wiki: "Onyx bolts (e)",
    image: "Onyx_bolts_(e)_5.png",
    members: true,
    stage: "Turn loot into coins",
    levels: { Fletching: 73, Magic: 87 },
    how: "Fletch onyx bolt tips onto rune bolts and enchant them before you alch them. The tips alone alch for 5,400.",
    basis: "9,000 a bolt",
  },
  {
    id: "general-store",
    title: "General stores",
    wiki: "General store",
    image: "General_store_map_icon.png",
    members: false,
    stage: "Turn loot into coins",
    how: "Sell drops and crafted items that are not worth a nature rune. Keep unstrung bows to disassemble for Invention.",
    basis: "30% of item value",
  },
  {
    id: "strongholds",
    title: "Stronghold of Security and Stronghold of Player Safety",
    wiki: "Stronghold of Security",
    image: "Minotaur_icon.png",
    members: false,
    stage: "Early game",
    how: "Clear each stronghold once for its reward chests.",
    basis: "10,000 each, once",
  },
  {
    id: "shooting-stars",
    title: "Shooting Stars",
    wiki: "Shooting Star",
    image: "Stardust_175.png",
    members: false,
    stage: "Early game",
    levels: { Mining: 10 },
    how: "Help mine a fallen star down to its core, then speak to the star sprite that appears. You also get 70 cosmic runes, 30 astral runes and 40 gold stone spirits. There is no daily limit, and new stars land about every 90 minutes.",
    basis: "35,000 a star",
  },
  {
    id: "agoroth",
    title: "Agoroth",
    wiki: "Agoroth",
    image: "Agoroth.png",
    members: false,
    stage: "Early game",
    quests: ["a-shadow-over-ashdale"],
    how: "Fight Agoroth again in the Ashdale Caves and search the chest for coins or a black pearl. The fight is safe. Members can do it twice a week, free players once.",
    basis: "up to 61,878 a kill",
  },
  {
    id: "penguin-hide-and-seek",
    title: "Penguin Hide and Seek",
    wiki: "Penguin Hide and Seek",
    image: "Penguin_points.png",
    members: true,
    stage: "Early game",
    how: "Spy on the 12 disguised penguins each week and trade the points for coins with Larry at Ardougne Zoo. Penguin agents give 2 points each, up to 10 agents a week.",
    basis: "10,000 a point, resets Wednesday",
  },
  {
    id: "meg",
    title: "Help Meg",
    wiki: "Meg",
    image: "Meg.png",
    members: true,
    stage: "Early game",
    how: "Answer Meg's three questions at your player-owned port, then collect a chest of coins and an XP lamp when she returns on Wednesday. Better answers give a better chest.",
    basis: "500 to 119,880 for the best chest, weekly",
  },
  {
    id: "cockroach-soldiers",
    title: "Cockroach soldiers",
    wiki: "Cockroach soldier",
    image: "Cockroach_soldier.png",
    members: false,
    stage: "Early game",
    how: "Use earth spells from about 40 Magic in the Stronghold of Player Safety. They do not attack first. About half drop coins, with rune salvage now and then.",
    hourly: {
      actions: 280,
      loot: [
        coins((250 * 62) / 128),
        alch("Medium bladed rune salvage", 1 / 128, 24_000),
        alch("Medium plated rune salvage", 1 / 128, 24_000),
      ],
    },
    basis: "280 kills",
  },
  {
    id: "green-dragons",
    title: "Green dragonhide bodies",
    wiki: "Green dragon",
    image: "Green_dragonhide_body.png",
    members: false,
    stage: "Early game",
    levels: { Crafting: 40, Magic: 55 },
    how: "Kill green dragons in the Wilderness, tan the hides and alch a green dragonhide body from every three. Bring an anti-dragon shield.",
    hourly: {
      actions: 200,
      loot: [
        alch("Green dragonhide body", 1 / 3, 4680),
        coins((11 * 5 + 44 * 29 + 132 * 25 + 200 * 18 + 440 + 750 * 5) / 128),
        alch("Tiny spiky rune salvage", 1 / 128, 8000),
        alch("Small plated adamant salvage", 1 / 128, 4000),
      ],
    },
    basis: "200 kills, crafting time not counted",
  },
  {
    id: "mighty-banshees",
    title: "Mighty banshees",
    wiki: "Mighty banshee",
    image: "Mighty_banshee.png",
    members: true,
    stage: "Early game",
    levels: { Slayer: 15 },
    quests: ["smoking-kills"],
    how: "Found in the Pollnivneach Slayer Dungeon. Wear masked earmuffs or a Slayer helmet and use Protect from Magic. They drop coins, adamant salvage and air battlestaves, plus herbs.",
    basis: "about 1,000 a kill",
  },
  {
    id: "corrupted-scarabs",
    title: "Burst corrupted scarabs",
    wiki: "Corrupted Scarab (Menaphos)",
    image: "Corrupted_Scarab_(Menaphos).png",
    members: true,
    stage: "Early game",
    quests: ["the-jack-of-spades"],
    how: "Burst the scarabs that spawn around Menaphos, up to four times each. Each burst hurts you, so bring food. Events last 5 minutes and return every 60 to 120 minutes on each world, so hop worlds to keep going.",
    hourly: { stated: 1_400_000 },
    basis: "about 115,000 per 5-minute event",
  },
  {
    id: "knights-of-ardougne",
    title: "Pickpocket Knights of Ardougne",
    wiki: "Knight of Ardougne",
    image: "Knight_of_Ardougne.png",
    members: true,
    stage: "Early game",
    levels: { Thieving: 55 },
    how: "50 coins a pickpocket and nothing to bank. On the way there, Varrock guards (40) give 30 to 34 coins.",
    hourly: { actions: 2000, loot: [coins(50)] },
    basis: "2,000 pickpockets",
  },
  {
    id: "water-filtration-system",
    title: "Water filtration system",
    wiki: "Water filtration system",
    image: "Water_filtration_system.png",
    members: true,
    stage: "Early game",
    levels: { Construction: 20 },
    how: "Build it at Het's Oasis and empty it when you pass. It adds an item every 6 to 30 hours: stacks of 10,000 coins, uncut gems, Elder Troves and caskets.",
    basis: "about 1 item a day",
  },
  {
    id: "safecracking",
    title: "Safecracking",
    wiki: "Safecracking",
    image: "Huge_loot_bag.png",
    members: true,
    stage: "Mid game",
    levels: { Thieving: 62 },
    quests: ["a-guild-of-our-own-miniquest"],
    how: "Fill a loot bag from the safes in Misthalin and fence it at the Thieves' Guild. Hand any valuables to Darren Lightfinger for 37,500 each. The three Varrock Palace safes need 65 Thieving.",
    // Misthalin's 11 safes reset every 5 minutes: 132 safes an hour fills about one huge bag, worth 294,750-393,250.
    hourly: { actions: 1, loot: [coins(344_000)] },
    basis: "about 1 huge loot bag, valuables extra",
  },
  {
    id: "naffs-battlestaves",
    title: "Naff's battlestaves",
    wiki: "Naff's Knockoff Staves",
    image: "Water_battlestaff.png",
    members: true,
    stage: "Mid game",
    levels: { Crafting: 54, Magic: 56 },
    how: "Buy battlestaves from Naff in Varrock for 7,000, add a water orb and alch them for 9,300. He sells 8 a day, rising to 80 with the elite Varrock achievements.",
    basis: "2,300 a staff, up to 184,000 a day",
  },
  {
    id: "vyrewatch-tithers",
    title: "Pickpocket Vyrewatch tithers",
    wiki: "Vyrewatch tither",
    image: "Vyrewatch_tither_(1).png",
    members: true,
    stage: "Mid game",
    levels: { Thieving: 100 },
    quests: ["the-branches-of-darkmeyer"],
    how: "Found in Darkmeyer, which opens part-way through the quest. Use the ones inside a building with the door shut so other vyres leave you alone. Alch the rune and orikalkum salvage.",
    hourly: {
      actions: 2000,
      loot: [
        coins(0.73 * 525),
        alch("Small bladed orikalkum salvage", 5 / 1000, 50_000),
        alch("Tiny spiky rune salvage", 10 / 1000, 8000),
        alch("Inert adrenaline crystal", 10 / 1000, 2400),
      ],
    },
    basis: "2,000 pickpockets",
  },
  {
    id: "rune-platebodies",
    title: "Smith rune platebodies",
    wiki: "Rune platebody + 3",
    image: "Rune_platebody.png",
    members: false,
    stage: "Mid game",
    levels: { Mining: 50, Smithing: 50, Magic: 55 },
    how: "Mine runite and luminite, smith a rune platebody and upgrade it to + 3 before you alch it. A plain one alchs for only 2,500.",
    basis: "20,000 each, from 40 rune bars",
  },
  {
    id: "king-black-dragon",
    title: "King Black Dragon",
    wiki: "King Black Dragon",
    image: "King_Black_Dragon.png",
    members: false,
    stage: "Mid game",
    how: "Use the safe artefact north-west of the Edgeville lodestone, pray against Magic and alch the rune salvage. The Wiki suggests 100 combat.",
    // The free-to-play drop table.
    hourly: {
      actions: 60,
      loot: [
        coins(12_000 * 0.07),
        alch("Huge plated rune salvage", 0.05, 40_000),
        alch("Medium plated rune salvage", 0.05, 24_000),
        alch("Medium bladed rune salvage", 0.03, 24_000),
        alch("Large bladed rune salvage", 0.02, 32_000),
        alch("Mystic cloth", 2 * 0.02, 2400),
      ],
      repairs: 50_000,
    },
    basis: "60 kills on a free world",
  },
  {
    id: "gargoyles",
    title: "Gargoyles",
    wiki: "Gargoyle",
    image: "Gargoyle.png",
    members: true,
    stage: "Mid game",
    levels: { Slayer: 75 },
    how: "Fight on the top floor of the Slayer Tower. The pace assumes 75 Magic with tier 70 gear, and automatic killing blows unlocked with Slayer points.",
    hourly: {
      actions: 650,
      loot: [
        coins((2200 * 12) / 128),
        alch("Medium plated rune salvage", 8 / 128, 24_000),
        alch("Medium bladed rune salvage", 6 / 128, 24_000),
        alch("Large plated rune salvage", 4 / 128, 32_000),
        alch("Small plated adamant salvage", 12 / 128, 4000),
        alch("Tiny plated adamant salvage", 16 / 128, 2000),
      ],
    },
    basis: "650 kills",
  },
  {
    id: "abyssal-demons",
    title: "Abyssal demons",
    wiki: "Abyssal demon",
    image: "Abyssal_demon.png",
    members: true,
    stage: "Mid game",
    levels: { Slayer: 85 },
    how: "Low-attention combat with area attacks for coins and rune salvage. The pace assumes tier 90 melee gear.",
    hourly: {
      actions: 900,
      loot: [
        coins((2400 * 18 + 3000 * 14) / 128),
        alch("Large plated rune salvage", 4 / 128, 32_000),
        alch("Medium bladed adamant salvage", 12 / 128, 6000),
        alch("Tiny spiky rune salvage", 8 / 128, 8000),
        alch("Tiny plated rune salvage", 4 / 128, 8000),
      ],
    },
    basis: "900 kills",
  },
  {
    id: "general-graardor",
    title: "General Graardor",
    wiki: "General Graardor",
    image: "General_Graardor.png",
    members: true,
    stage: "Mid game",
    levels: { Strength: 70 },
    how: "Kill 40 Bandos followers, then fight him in normal mode for coins and rune salvage. The pace assumes a tier 80 weapon and hour-long trips.",
    hourly: {
      actions: 75,
      loot: [
        coins(19_750 * (32 / 128 + 1 / 256)),
        alch("Huge plated rune salvage", 8 / 128, 40_000),
        alch("Large bladed rune salvage", 8 / 128, 32_000),
        alch("Medium bladed rune salvage", 8 / 128, 24_000),
        alch("Medium spiky rune salvage", 6 / 128, 24_000),
      ],
      repairs: 200_000,
    },
    basis: "75 kills, normal mode",
  },
  {
    id: "gregorovic",
    title: "Gregorovic",
    wiki: "Gregorovic",
    image: "Gregorovic.png",
    members: true,
    stage: "Mid game",
    levels: { Prayer: 80 },
    how: "A general in the Heart of Gielinor, with stacks of battlestaves and rune salvage to alch. You need 40 Sliskean kills first. With tier 90 gear the Wiki gives 55 kills an hour.",
    hourly: {
      actions: 15,
      loot: [
        coins((70_000 * 6) / 64),
        alch("Battlestaff", (55 * 8) / 64, 4200),
        alch("Medium plated rune salvage", (7.5 * 6) / 64, 24_000),
        alch("Large plated rune salvage", (7.5 * 3) / 64, 32_000),
      ],
    },
    basis: "15 kills, a learner's pace",
  },
  {
    id: "crux-eqal-knights",
    title: "Pickpocket Crux Eqal Knights",
    wiki: "Crux Eqal Knight",
    image: "Crux_Eqal_Knight_icon.png",
    members: true,
    stage: "Mid game",
    levels: { Thieving: 83 },
    how: "Found in the Garden of Kharid. They also drop Farming seeds up to torstol and fellstalk.",
    hourly: { actions: 2000, loot: [coins(0.8 * 300)] },
    basis: "2,000 pickpockets",
  },
  {
    id: "menaphos-market-guards",
    title: "Pickpocket Menaphos market guards",
    wiki: "Menaphos market guard",
    image: "Menaphos_market_guard.png",
    members: true,
    stage: "Mid game",
    levels: { Thieving: 104 },
    quests: ["the-jack-of-spades"],
    how: "Mostly coins, with adamant salvage to alch.",
    hourly: {
      actions: 2000,
      loot: [
        coins(0.758 * 455),
        alch("Large bladed adamant salvage", 20 / 1000, 8000),
      ],
    },
    basis: "2,000 pickpockets",
  },
  {
    id: "vault-of-hereditas",
    title: "Vault of Hereditas heist",
    wiki: "Vault of Hereditas",
    image: "Shadow_anchor_(Vault_of_Hereditas).png",
    members: true,
    stage: "Mid game",
    levels: { Thieving: 95, Archaeology: 12 },
    how: "Finish the Breaking the Seal mystery, then loot the chests for coins, rune salvage and onyx bolt tips. The Wiki suggests 102 Thieving before your first heist, for the best chance at the rare drops. The pace assumes 72 Agility.",
    // One loot roll per 25 points: 295 points without safes, in 8.5 minute runs.
    hourly: {
      actions: (60 / 8.5) * (295 / 25),
      loot: [
        coins(100_000 * 0.073 + 1_500_000 * 0.005),
        alch("Large bladed rune salvage", 7.5 * 0.075, 32_000),
        alch("Huge bladed rune salvage", 35 * 0.002, 40_000),
        alch("Onyx bolt tips", 35 * 0.075, 5400),
      ],
    },
    basis: "7 runs, 295 points each",
  },
  {
    id: "asuran-arsenal",
    title: "Asuran Arsenal heist",
    wiki: "Asuran Arsenal",
    image: "Siege_cannon_(Asuran_Arsenal).png",
    members: true,
    stage: "Mid game",
    levels: { Thieving: 108 },
    how: "The Anachronia heist pays coins, orikalkum salvage and hydrix bolt tips. The pace here assumes 85 Agility.",
    // 345 points without safes, in 8.75 minute runs.
    hourly: {
      actions: (60 / 8.75) * (345 / 25),
      loot: [
        coins(150_000 * 0.069 + 2_500_000 * 0.005),
        alch("Hydrix bolt tips", 30 * 0.05, 6000),
        alch("Small plated orikalkum salvage", 5 * 0.03, 50_000),
        alch("Medium bladed orikalkum salvage", 4 * 0.03, 75_000),
        alch("Large bladed orikalkum salvage", 20 * 0.001, 100_000),
      ],
    },
    basis: "7 runs, 345 points each",
  },
  {
    id: "slayer",
    title: "Slayer tasks",
    wiki: "Slayer",
    image: "Slayer-icon.png",
    members: false,
    stage: "Mid game",
    how: "Train Slayer as normal and alch the metal salvage and battlestaves.",
    basis: "depends on the task",
  },
  {
    id: "reaper-tasks",
    title: "Bosses on reaper tasks",
    wiki: "Reaper task",
    image: "Death_chathead.png",
    members: true,
    stage: "Mid game",
    levels: { Slayer: 45, Combat: 50 },
    how: "Death assigns a boss you meet the requirements for. Alch the salvage and battlestaves.",
    basis: "depends on the boss",
  },
  {
    id: "big-game-hunter",
    title: "Anachronia Big Game Hunter",
    wiki: "Anachronia Big Game Hunter",
    image: "Bagrada_rex.png",
    members: true,
    stage: "Mid game",
    levels: { Hunter: 75, Slayer: 55 },
    how: "Alch the salvage and damaged dinosaur hide. Do it for the bones, herbs, seeds and dragonhide more than the coins.",
    hourly: {
      actions: 1,
      loot: [
        alch("Damaged dinosaur hide", 16.125, 5000),
        alch("Large bladed adamant salvage", 7.25, 8000),
      ],
    },
    basis: "tier 1 dinosaurs, upgraded lodge",
  },
  {
    id: "havenhythe-big-game-hunter",
    title: "Havenhythe Big Game Hunter",
    wiki: "Havenhythe Big Game Hunter",
    image: "Giant_kebbit.png",
    members: true,
    stage: "Mid game",
    levels: { Hunter: 96, Slayer: 77 },
    how: "Every hunt drops apex hides to alch, with spirits, seeds and herbs. The pace needs 110 Hunter and 91 Slayer: hunt giant dashing kebbits, with some giant golden chinchompas for bait.",
    hourly: { actions: 33, loot: [alch("Apex hide", 17, 3900)] },
    basis: "33 hunts of the top creatures",
  },
  {
    id: "croesus",
    title: "Croesus",
    wiki: "Croesus",
    image: "Croesus.png",
    members: true,
    stage: "Late game",
    how: "A skilling boss with no combat. The Wiki recommends 80 Woodcutting, Mining, Fishing and Hunter, but none are required. Alch the orikalkum salvage, onyx dust and hydrix bolt tips.",
    // 9 kills at 10 rolls of the common table each.
    hourly: {
      actions: 9 * 10,
      loot: [
        coins(150_000 * 0.075),
        alch("Medium plated orikalkum salvage", 3.5 * 0.04, 75_000),
        alch("Onyx dust", 25 * 0.035, 10_800),
        alch("Hydrix bolt tips", 40 * 0.015, 6000),
      ],
    },
    basis: "9 kills in a team of 4, full contribution",
  },
  {
    id: "fairy-traders",
    title: "Pickpocket fairy traders",
    wiki: "Fairy trader",
    image: "Fairy_trader_(green).png",
    members: true,
    stage: "Late game",
    levels: { Thieving: 113 },
    quests: ["lost-city"],
    how: "Found in the Zanaris market. Alch the onyx dust, moonstone dust and dragon longswords. Each visit costs a cut diamond until you finish A Fairy Tale III - Battle at Ork's Rift.",
    hourly: {
      actions: 2000,
      loot: [
        coins(0.748 * 560),
        alch("Onyx dust", 15 / 1000, 10_800),
        alch("Moonstone dust", 15 / 1000, 10_800),
        alch("Dragon longsword", 5 / 1000, 60_000),
        alch("Inert adrenaline crystal", 5 / 1000, 2400),
      ],
    },
    basis: "2,000 pickpockets",
  },
  {
    id: "shifting-tombs",
    title: "Shifting Tombs",
    wiki: "Shifting Tombs",
    image: "Shifting_Tombs.png",
    members: true,
    stage: "Late game",
    levels: { Dungeoneering: 50, Agility: 50, Thieving: 50, Construction: 50 },
    quests: ["the-jack-of-spades"],
    how: "Turn off every statue and brazier in the lobby to be paid in coins instead of XP, then finish all three objectives and leave by the rope. The pace needs 90 in those four skills and in Crafting, Prayer, Runecrafting and Divination.",
    hourly: { stated: 2_000_000 },
    basis: "14 full tombs",
  },
  {
    id: "smith-primal-platebodies",
    title: "Smith primal platebodies",
    wiki: "Primal platebody + 5",
    image: "Primal_platebody_+_5.png",
    members: true,
    stage: "Late game",
    levels: { Smithing: 100, Mining: 100 },
    how: "Mine the ten primal ores around Daemonheim, smith the armour up to + 5 and alch it for 3,200,000. The pace assumes high-end gear and boosts. From 90 Mining and Smithing, an elder rune platebody + 5 alchs for 1,600,000.",
    // 320 ores at 175 an hour, 32 smelts, then 38,500 progress at 92,500 an hour.
    hourly: {
      actions: 1 / (320 / 175 + 32 / 3000 + 38_500 / 92_500),
      loot: [alch("Primal platebody + 5", 1, 3_200_000)],
    },
    basis: "about 2¼ hours each, mining included",
  },
  {
    id: "nightmares",
    title: "Nightmares",
    wiki: "Nightmare",
    image: "Nightmare.png",
    members: true,
    stage: "Late game",
    levels: { Slayer: 80 },
    quests: ["children-of-mah"],
    how: "Fight groups at the Freneskae Ritual Site with Protect from Ranged and a cannon, which uses about 2,900 cannonballs an hour. The pace assumes tier 90 Magic or Necromancy. Spines do not stack, so bank them with signs of the porter.",
    hourly: {
      actions: 600,
      loot: [
        coins((14_000 * 170 + 10_000 * 144) / 1024),
        alch("Large bladed rune salvage", (2 * 80) / 1024, 32_000),
        alch("Medium spiky rune salvage", (2 * 80) / 1024, 24_000),
        alch("Dragon battleaxe", (2 * 15) / 1024, 120_000),
        alch("Muspah spine", 5 / 12 + 2 / 12, 2100),
      ],
      repairs: 30_000,
    },
    basis: "600 kills with a cannon",
  },
  {
    id: "ripper-demons",
    title: "Ripper demons",
    wiki: "Ripper Demon",
    image: "Ripper_demon.png",
    members: true,
    stage: "Late game",
    levels: { Slayer: 96 },
    how: "Kill groups with tier 90 weapons and area attacks. Step away when a demon jumps: landing on you deals 32,000 damage. Single-target setups manage closer to 140 kills an hour.",
    hourly: {
      actions: 830,
      loot: [
        coins((12_000 * 8) / 128),
        alch("Medium spiky rune salvage", (2 * 10) / 128, 24_000),
        alch("Huge plated rune salvage", 6 / 128, 40_000),
        alch("Large plated rune salvage", 6 / 128, 32_000),
      ],
    },
    basis: "830 kills in groups",
  },
  {
    id: "rune-dragons",
    title: "Rune dragons",
    wiki: "Rune dragon",
    image: "Rune_dragon_(armoured).png",
    members: true,
    stage: "Late game",
    quests: ["fate-of-the-gods", "ritual-of-the-mahjarrat"],
    how: "Every kill on Mount Firewake drops rune salvage worth 16,000. The pace assumes tier 90 Ranged, Jas dragonbane arrows and a dwarven siege engine.",
    hourly: {
      actions: 200,
      loot: [
        alch("Small plated rune salvage", 1, 16_000),
        alch("Large plated rune salvage", 27 / 128, 32_000),
        alch("Onyx bolt tips", (8 * 6) / 128, 5400),
        alch("Dragon longsword", (2 * 4) / 128, 60_000),
        coins((14_000 * 6) / 128),
        alch("Draconic visage", 1 / 512, 450_000),
        alch("Dragon platelegs or plateskirt", 2 / 256, 162_000),
      ],
      repairs: 250_000,
    },
    basis: "200 kills",
  },
  {
    id: "abyssal-savages",
    title: "Abyssal savages",
    wiki: "Abyssal savage",
    image: "Abyssal_savage.png",
    members: true,
    stage: "Late game",
    levels: { Slayer: 95 },
    how: "Kill them in the Senntisten Asylum with area attacks and Deflect Magic. The pace needs strong gear and demon slayer equipment. They also drop noted herbs and pure essence.",
    hourly: {
      actions: 1300,
      loot: [
        coins(5000 * 0.12),
        alch("Medium blunt rune salvage", 0.06, 24_000),
        alch("Large bladed rune salvage", 0.04, 32_000),
        alch("Tiny spiky rune salvage", 0.14, 8000),
      ],
    },
    basis: "1,300 kills",
  },
  {
    id: "iorwerth-scouts",
    title: "Iorwerth scouts",
    wiki: "Iorwerth scout",
    image: "Iorwerth_scout.png",
    members: true,
    stage: "Late game",
    quests: ["plagues-end"],
    how: "No Slayer level needed. Lure six elves near Morvran in Prifddinas and hit them together with a halberd. The pace assumes tier 90 Attack on a Slayer task.",
    hourly: {
      actions: 775,
      loot: [
        coins((8000 * 27 + 12_000 * 14) / 128),
        alch("Huge plated rune salvage", 6 / 128, 40_000),
        alch("Large bladed rune salvage", 6 / 128, 32_000),
      ],
    },
    basis: "775 kills on a task",
  },
  {
    id: "vyrelords",
    title: "Vyrelords",
    wiki: "Vyrelord",
    image: "Vyrewatch_(4)_chathead.png",
    members: true,
    stage: "Late game",
    quests: ["the-lord-of-vampyrium"],
    how: "Low-attention combat in Darkmeyer. Use a Sunspear for the extra drops, plus Prayer and Firemaking XP. The pace assumes the reforged Sunspear from River of Blood.",
    hourly: {
      actions: 800,
      loot: [
        coins((4000 * 12) / 128),
        alch("Splitbark helm", 6 / 128, 6000),
        alch("Splitbark body", 4 / 128, 27_000),
        alch("Medium spiky rune salvage", 4 / 128 + 12 / 925, 24_000),
        alch("Tiny plated rune salvage", 6 / 925, 8000),
        alch("Large plated rune salvage", 6 / 925, 32_000),
        alch("Dragon spear", 2 / 925, 37_440),
      ],
    },
    basis: "800 kills",
  },
  {
    id: "spiritual-warriors",
    title: "Spiritual warriors",
    wiki: "Spiritual warrior",
    image: "Large_plated_rune_salvage.png",
    members: true,
    stage: "Late game",
    levels: { Slayer: 68 },
    how: "Coins and rune salvage from low-attention combat. They are in the God Wars Dungeon, which needs Dad beaten in Troll Stronghold and 60 Strength or Agility. The pace assumes tier 90 Magic, a salve amulet (e) and your own room in the Sunken Pyramid, at 99 Slayer.",
    hourly: {
      actions: 750,
      loot: [
        coins(9000 / 21.3 + 7000 / 9.14),
        alch("Medium bladed adamant salvage", 1 / 10.7, 6000),
        alch("Large plated rune salvage", 1 / 32, 32_000),
        alch("Tiny spiky rune salvage", 1 / 21.3, 8000),
        alch("Huge bladed rune salvage", 2 / 64, 40_000),
        alch("Medium bladed rune salvage", 1 / 32, 24_000),
      ],
    },
    basis: "750 kills in the Sunken Pyramid",
  },
  {
    id: "arch-glacor",
    title: "Arch-Glacor hard mode streaks",
    wiki: "Arch-Glacor",
    image: "Arch-Glacor.png",
    members: true,
    stage: "Late game",
    how: "Unlock hard mode by beating the boss solo with all five mechanics on. Each kill in a streak raises the enrage and the value of the drops, but deaths are unsafe and lose part of the loot.",
    hourly: {
      actions: 24,
      loot: [
        coins((586_553 * 2) / 16),
        alch("Water battlestaff", (76 * 2) / 16, 9300),
        alch("Hydrix bolt tips", 39 / 16, 6000),
        alch("Medium blunt orikalkum salvage", 18 / 32, 75_000),
        alch("Onyx dust", 59 / 32, 10_800),
        alch("Uncut onyx", 1.55 / 256, 1_080_000),
      ],
      repairs: 2_000_000,
    },
    basis: "24 kills, streaking to 250% enrage",
  },
  {
    id: "nex",
    title: "Nex",
    wiki: "Nex",
    image: "Nex.png",
    members: true,
    stage: "Late game",
    levels: { Ranged: 70, Strength: 70, Constitution: 70, Agility: 70 },
    quests: ["the-dig-site"],
    how: "Drops stacks of 375 onyx bolts (e) to alch. Spare Nex armour breaks down into Praesulic essence. The levels and quest are for the frozen key, and you must beat Dad in Troll Stronghold. The pace assumes tier 90 weapons.",
    hourly: {
      actions: 25,
      loot: [alch("Onyx bolts (e)", (375 * 10) / 128, 9000)],
      repairs: 1_150_000,
    },
    basis: "25 solo kills",
  },
  {
    id: "zamorak-lord-of-chaos",
    title: "Zamorak, Lord of Chaos",
    wiki: "Zamorak, Lord of Chaos",
    image: "Zamorak,_Lord_of_Chaos.png",
    members: true,
    stage: "Late game",
    how: "Clear the Zamorakian Undercity once and you can go straight to the boss. Alch the chaos relics, salvage and bolt tips. The pace assumes tier 90 weapons and armour.",
    // 22 loot points a kill, shared out by the money making guide's formula: quantity x points x chance / cost.
    hourly: {
      actions: 18,
      loot: [
        alch("Chaos relic (rare)", (22 * 2) / 39 / 6, 1_000_000),
        alch("Chaos relic (uncommon)", (15 * 22) / 39 / 6, 25_000),
        alch("Huge bladed rune salvage", (6.5 * 22) / 13 / 3, 40_000),
        alch("Small plated orikalkum salvage", (6.5 * 22) / 13 / 4, 50_000),
        alch("Hydrix bolt tips", (50 * 22) / 13 / 4, 6000),
        alch("Onyx bolt tips", (61 * 22) / 13 / 5, 5400),
      ],
      repairs: 3_500_000,
    },
    basis: "18 kills at 50% enrage",
  },
  {
    id: "araxxor",
    title: "Araxxor",
    wiki: "Araxxi",
    image: "Araxxi.png",
    members: true,
    stage: "Late game",
    how: "Beat Araxxor, then Araxxi, and loot her body. Uncut onyx is about half the value: keep it and the rate falls to about 1.7 million.",
    // 17 main drops, equally likely.
    hourly: {
      actions: 14,
      loot: [
        coins(424_992 / 17),
        alch("Uncut onyx", 2 / 17, 1_080_000),
        alch("Onyx bolts (e)", 175.5 / 17, 9000),
        alch("Huge plated rune salvage", 10 / 17, 40_000),
        alch("Battlestaff", 60 / 17, 4200),
        alch("Hydrix bolt tips", 40 / 17, 6000),
        alch("Sirenic scale", 2.5 / 17, 6000),
      ],
      repairs: 700_000,
    },
    basis: "14 kills",
  },
  {
    id: "rasial",
    title: "Rasial, the First Necromancer",
    wiki: "Rasial, the First Necromancer",
    image: "Rasial,_the_First_Necromancer.png",
    members: true,
    stage: "Late game",
    levels: { Necromancy: 95 },
    quests: ["alpha-vs-omega"],
    how: "A solo boss above the City of Um. Alch the onyx dust, bolt tips and salvage. The pace assumes tier 90 Necromancy gear.",
    hourly: {
      actions: 28,
      loot: [
        alch("Onyx dust", (45 * 10) / 128, 10_800),
        alch("Medium spiky orikalkum salvage", (6 * 8) / 128, 75_000),
        alch("Hydrix bolt tips", (60 * 10) / 128, 6000),
        alch("Onyx bolt tips", (65 * 10) / 128, 5400),
        alch("Large blunt necronium salvage", 6 / 128, 325_000),
      ],
      repairs: 1_000_000,
    },
    basis: "28 kills",
  },
  {
    id: "rex-matriarchs",
    title: "Rex Matriarchs",
    wiki: "Rex Matriarchs",
    image: "Orikalka.png",
    members: true,
    stage: "Late game",
    how: "Kill one matriarch on Anachronia in a fast instance: Orikalka with Magic, Rathis with melee or Pthentraken with Ranged. Alch the dinosaur hide and rune salvage. The pace assumes tier 90 weapons.",
    // Orikalka's table.
    hourly: {
      actions: 50,
      loot: [
        coins(100_000 * 0.1 + 600_000 * 0.015),
        alch("Damaged dinosaur hide", 5 + 50 * 0.015, 5000),
        alch("Large spiky rune salvage", 5 * 0.1035, 32_000),
        alch("Medium blunt rune salvage", 6 * 0.1035, 24_000),
        alch("Onyx bolt tips", 20 * 0.1, 5400),
      ],
      repairs: 2_000_000,
    },
    basis: "50 kills of one matriarch",
  },
  {
    id: "zemouregal-and-vorkath",
    title: "Zemouregal and Vorkath",
    wiki: "Zemouregal & Vorkath",
    image: "Vorkath.png",
    members: true,
    stage: "Late game",
    quests: ["battle-of-forinthry"],
    how: "Fight them in normal mode at Fort Forinthry and open the reward chest for four drops. The pace assumes tier 90 Necromancy gear.",
    hourly: {
      actions: 28,
      loot: [
        coins(4 * 70_000 * 0.075),
        alch("Small plated necronium salvage", 4 * 0.03, 175_000),
        alch("Large blunt rune salvage", 4 * 4 * 0.04, 32_000),
        alch("Onyx dust", 4 * 21 * 0.015, 10_800),
        alch("Black stone heart", 4 * 0.004, 96_000),
      ],
      repairs: 500_000,
    },
    basis: "28 kills, normal mode",
  },
  {
    id: "the-ambassador",
    title: "The Ambassador",
    wiki: "The Ambassador",
    image: "The_Ambassador.png",
    members: true,
    stage: "Late game",
    how: "The last boss of the Shadow Reef, an Elite Dungeon east of Daemonheim. You must clear the dungeon to reach it each time. Solo kills pay the most: alch the black stone hearts, rune salvage and onyx drops.",
    basis: "about 850,000 a solo kill",
  },
];

/** Coins an hour to two significant figures, or undefined when the method has no hourly rate. */
export function coinsPerHour({ hourly }: MoneyMethod): number | undefined {
  if (!hourly) return undefined;
  if ("stated" in hourly) return hourly.stated;
  const perAction = hourly.loot.reduce((n, l) => n + l.average * l.coins, 0);
  return Number(
    (hourly.actions * perAction - (hourly.repairs ?? 0)).toPrecision(2),
  );
}

/** Each level a method needs beside the player's own, which is undefined when it isn't recorded. */
export const moneyLevels = (profile: Profile, { levels = {} }: MoneyMethod) =>
  Object.entries(levels).map(([skill, need]) => {
    const have: number | undefined =
      skill === "Combat" ? combatLevel(profile.levels) : profile.levels[skill];
    return { skill, need, have, status: levelStatus(have, need) };
  });

export const moneyReady = (profile: Profile, method: MoneyMethod): boolean =>
  moneyLevels(profile, method).every((l) => l.status === "met") &&
  (method.quests ?? []).every((q) => profile.completedQuests.includes(q));

/** The methods a player can see, by stage: best hourly rate first, then those without one. */
export function moneyStages(mode: Profile["mode"]) {
  return MONEY_STAGES.map((stage) => ({
    stage,
    methods: MONEY_METHODS.filter(
      (m) => m.stage === stage && (mode === "members" || !m.members),
    ).sort((a, b) => (coinsPerHour(b) ?? 0) - (coinsPerHour(a) ?? 0)),
  })).filter((s) => s.methods.length);
}
