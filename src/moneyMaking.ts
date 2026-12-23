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
  /** Quest id. */
  quest?: string;
  how: string;
  /** Coins an hour, worked out from the loot or stated by the Wiki. */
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
    how: "Mine a fallen star and hand 200 stardust to the Star Sprite. You also get 70 cosmic runes, 30 astral runes and 40 gold stone spirits.",
    basis: "35,000 a hand-in",
  },
  {
    id: "corrupted-scarabs",
    title: "Burst corrupted scarabs",
    wiki: "Corrupted Scarab (Menaphos)",
    image: "Corrupted_Scarab_(Menaphos).png",
    members: true,
    stage: "Early game",
    how: "Burst the scarabs that spawn around Menaphos. Each burst hurts you, so heal at a bank chest. Events last 5 minutes and return every 60 to 120 minutes on each world.",
    hourly: { stated: 1_400_000 },
    basis: "only while an event is up",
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
    quest: "a-guild-of-our-own-miniquest",
    how: "Fill a loot bag from the three-dial safes in Misthalin and fence it at the Thieves' Guild.",
    // 900 pilfer points an hour, against the middle of a full huge bag's 676-757 points and 294,750-393,250 coins.
    hourly: { actions: 900 / 716.5, loot: [coins(344_000)] },
    basis: "about 1¼ huge loot bags",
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
    quest: "the-jack-of-spades",
    how: "The best pickpocket for coins here, with adamant salvage to alch.",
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
    levels: { Thieving: 95 },
    how: "Loot the chests and leave with coins, rune salvage and onyx bolt tips. The Wiki suggests 102 Thieving and 72 Agility before your first heist, for the best chance at the rare drops.",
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
        alch("Damaged dinosaur hide", 17.415, 5000),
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
    how: "Gives salvage and battlestaves to alch, with apex hides, spirits, seeds and herbs.",
    basis: "no rate on the Wiki",
  },
  {
    id: "vyrelords",
    title: "Vyrelords",
    wiki: "Vyrelord",
    image: "Vyrewatch_(4)_chathead.png",
    members: true,
    stage: "Late game",
    quest: "the-lord-of-vampyrium",
    how: "Low-attention combat in Darkmeyer. Use a Sunspear for the extra drops, plus Prayer and Firemaking XP.",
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
    how: "Coins and rune salvage from low-attention combat, with god components for Invention. The pace assumes tier 90 Magic and a salve amulet (e).",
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
    basis: "750 kills",
  },
  {
    id: "arch-glacor",
    title: "Arch-Glacor hard mode streaks",
    wiki: "Arch-Glacor",
    image: "Arch-Glacor.png",
    members: true,
    stage: "Late game",
    quest: "city-of-senntisten",
    how: "Each kill in a streak raises the enrage and the value of the drops. Longer streaks pay more than this estimate.",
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
    how: "Drops stacks of 375 onyx bolts (e) to alch. Spare Nex armour breaks down into Praesulic essence. The levels are for the frozen key; the pace assumes tier 90 weapons.",
    hourly: {
      actions: 25,
      loot: [alch("Onyx bolts (e)", (375 * 10) / 128, 9000)],
      repairs: 1_150_000,
    },
    basis: "25 solo kills",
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

export type MoneyStatus = {
  kind: "ready" | "blocked" | "unknown";
  text: string;
};

/** "Needs 75 Hunter and 55 Slayer", or empty when there are no levels. */
export const needsText = (levels: MoneyMethod["levels"] = {}): string => {
  const parts = Object.entries(levels).map(([skill, n]) => `${n} ${skill}`);
  return parts.length
    ? `Needs ${new Intl.ListFormat("en-GB").format(parts)}`
    : "";
};

export function moneyStatus(
  profile: Profile,
  method: MoneyMethod,
): MoneyStatus {
  const needs = Object.entries(method.levels ?? {}).map(([skill, level]) => ({
    skill,
    level,
    status: levelStatus(
      skill === "Combat" ? combatLevel(profile.levels) : profile.levels[skill],
      level,
    ),
  }));
  const below = needs.filter((n) => n.status === "below");
  if (below.length)
    return {
      kind: "blocked",
      text: needsText(Object.fromEntries(below.map((n) => [n.skill, n.level]))),
    };
  if (needs.some((n) => n.status === "unknown"))
    return { kind: "unknown", text: "Level not recorded" };
  if (method.quest && !profile.completedQuests.includes(method.quest))
    return { kind: "blocked", text: "Quest not done" };
  return { kind: "ready", text: "Ready" };
}

/** The methods a player can see, by stage: best hourly rate first, then those without one. */
export function moneyStages(mode: Profile["mode"]) {
  return MONEY_STAGES.map((stage) => ({
    stage,
    methods: MONEY_METHODS.filter(
      (m) => m.stage === stage && (mode === "members" || !m.members),
    ).sort((a, b) => (coinsPerHour(b) ?? 0) - (coinsPerHour(a) ?? 0)),
  })).filter((s) => s.methods.length);
}
