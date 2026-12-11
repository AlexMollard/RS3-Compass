// The group's agreed quest plan: which quests wait for the whole group, and the solo quests
// worth doing early. Membership is the group's own rule (Discord, December 2026); difficulty,
// series order, unlocks and rewards were checked on the RuneScape Wiki on 11 December 2026:
// https://runescape.wiki/w/Category:Grandmaster_quests and each quest's own article.

export interface PlanQuest {
  /** Catalogue id; absent when Compass has no catalogue entry yet (matched by title instead). */
  id?: string;
  /** Quest name as Jagex and the Wiki spell it. */
  title: string;
  /** What it unlocks, or why it is on the list. */
  why?: string;
  /** Group quests that must be done first, by catalogue id. */
  after?: string[];
}

export interface PlanSection {
  id: string;
  title: string;
  /** Wiki file shown in the section's title bar. */
  icon: string;
  why: string;
  quests: PlanQuest[];
}

const q = (
  id: string,
  title: string,
  why?: string,
  after?: string[],
): PlanQuest => ({
  id,
  title,
  ...(why ? { why } : {}),
  ...(after ? { after } : {}),
});

export const GROUP_SECTIONS: PlanSection[] = [
  {
    id: "grandmasters",
    icon: "Quest.png",
    title: "Grandmaster quests",
    why: "The biggest story moments in the game. Agreed rule: no Grandmasters unless all of us are together. Plague's End and The Light Within are under the elven storyline.",
    quests: [
      q("alpha-vs-omega", "Alpha vs Omega"),
      q("birthright-of-the-dwarves", "Birthright of the Dwarves"),
      q("the-brink-of-extinction", "The Brink of Extinction"),
      q("children-of-mah", "Children of Mah"),
      { title: "The Curse of Arposandra" },
      q("eclipse-of-the-heart", "Eclipse of the Heart"),
      q("extinction", "Extinction"),
      q("fate-of-the-gods", "Fate of the Gods"),
      q("nomads-requiem", "Nomad's Requiem"),
      q("one-of-a-kind", "One of a Kind"),
      q("pieces-of-hate", "Pieces of Hate"),
      q("ritual-of-the-mahjarrat", "Ritual of the Mahjarrat"),
      q("river-of-blood", "River of Blood"),
      q("sins-of-the-father", "Sins of the Father"),
      q("sliskes-endgame", "Sliske's Endgame"),
      q("the-void-stares-back", "The Void Stares Back"),
      q("while-guthix-sleeps", "While Guthix Sleeps"),
      q("the-world-wakes", "The World Wakes"),
    ],
  },
  {
    id: "elves",
    icon: "Prifddinas_lodestone_icon.png",
    title: "Elven storyline",
    why: "Agreed as a group storyline. It runs from Plague City to Prifddinas, the biggest area unlock in the game.",
    quests: [
      q("plague-city", "Plague City", "West Ardougne"),
      q(
        "biohazard",
        "Biohazard",
        "West Ardougne gate and Combat Training Camp",
      ),
      q("underground-pass", "Underground Pass", "Route into Tirannwn"),
      q("regicide", "Regicide", "Isafdar, Arandar and Port Tyras"),
      q("roving-elves", "Roving Elves", "Crystal bow or ward"),
      q(
        "mournings-end-part-i",
        "Mourning's End Part I",
        "Lletya and Death Guard HQ",
      ),
      q(
        "mournings-end-part-ii",
        "Mourning's End Part II",
        "Temple of Light and the Death Altar",
      ),
      q("within-the-light", "Within the Light", "Passage to Prifddinas"),
      q("plagues-end", "Plague's End", "Prifddinas (Grandmaster)"),
      q(
        "the-light-within",
        "The Light Within",
        "Follow-up to Plague's End (Grandmaster)",
      ),
    ],
  },
  {
    id: "unlocks",
    icon: "Lumbridge_lodestone_icon.png",
    title: "Major area and spellbook unlocks",
    why: "Each opens a new city or region, or a new spellbook or prayer book, and we want to see it for the first time together. Do the easy ones early: some solo quests are locked behind them.",
    quests: [
      q("the-giant-dwarf", "The Giant Dwarf", "Keldagrim"),
      q("lost-city", "Lost City", "Zanaris"),
      q("monkey-madness", "Monkey Madness", "Ape Atoll"),
      q("icthlarins-little-helper", "Icthlarin's Little Helper", "Sophanem"),
      q("the-jack-of-spades", "The Jack of Spades", "Menaphos"),
      q("the-branches-of-darkmeyer", "The Branches of Darkmeyer", "Darkmeyer"),
      q("secrets-of-amberfell", "Secrets of Amberfell", "Amberfell"),
      q("heralds-of-crimson", "Heralds of Crimson", "Havenhythe"),
      q(
        "lunar-diplomacy",
        "Lunar Diplomacy",
        "Lunar Isle and the Lunar spellbook",
      ),
      q("death-to-the-dorgeshuun", "Death to the Dorgeshuun", "Dorgesh-Kaan"),
      q("desert-treasure", "Desert Treasure", "Ancient Magicks"),
      q(
        "the-temple-at-senntisten",
        "The Temple at Senntisten",
        "Ancient Curses",
      ),
    ],
  },
];

export const SOLO_SECTIONS: PlanSection[] = [
  {
    id: "tools",
    icon: "Hammer.png",
    title: "Unlocks and tools",
    why: "Each makes training faster or opens something you will use for a long time.",
    quests: [
      q(
        "necromancy",
        "Necromancy!",
        "Access to Necromancy abilities, the newest combat skill.",
      ),
      q(
        "rune-mythos",
        "Rune Mythos",
        "Necromancy runecrafting, City of Um teleport and a 1,500 Necromancy XP lamp.",
      ),
      q("kili-row", "Kili Row", "Upgrades Necromancy gear to tier 20."),
      q(
        "new-foundations",
        "New Foundations",
        "Fort Forinthry and its facilities; about 40,000 Construction XP while you build it.",
      ),
      q(
        "family-crest",
        "Family Crest",
        "Smelting, cooking or chaos gauntlets. Smelting gauntlets are a big Smithing XP boost.",
      ),
      q("dwarf-cannon", "Dwarf Cannon", "The Dwarf multicannon."),
      q(
        "animal-magnetism",
        "Animal Magnetism",
        "Ava's device for ranged ammo; 5,500 XP.",
      ),
      q(
        "buyers-and-cellars",
        "Buyers and Cellars",
        "Thieves' Guild and its training dummy.",
      ),
      q(
        "recipe-for-disaster",
        "Recipe for Disaster",
        "Culinaromancer's Chest gloves, up to Barrows gloves; about 55,000 XP plus a 20,000 XP lamp. Early chapters are solo; the full set needs these group quests.",
        ["lost-city", "monkey-madness", "desert-treasure"],
      ),
    ],
  },
  {
    id: "travel",
    icon: "Fairy_ring.png",
    title: "Travel and quality of life",
    why: "Each saves time on every trip or every week from then on.",
    quests: [
      q(
        "a-fairy-tale-ii-cure-a-queen",
        "A Fairy Tale II - Cure a Queen",
        "Fairy ring network; 8,500 XP.",
        ["lost-city"],
      ),
      q(
        "enlightened-journey",
        "Enlightened Journey",
        "Balloon transport; 10,500 XP.",
      ),
      q(
        "ghosts-ahoy",
        "Ghosts Ahoy",
        "Ectophial: reusable one-click teleport to the Ectofuntus; 2,400 Prayer XP.",
      ),
      q(
        "eadgars-ruse",
        "Eadgar's Ruse",
        "Trollheim Teleport; 11,000 Herblore XP.",
      ),
      q(
        "my-arms-big-adventure",
        "My Arm's Big Adventure",
        "Disease-free herb patch; 10,000 Herblore and 5,000 Farming XP.",
      ),
      q(
        "the-hand-in-the-sand",
        "The Hand in the Sand",
        "294 buckets of sand delivered to your bank every week; 9,000 Crafting XP.",
      ),
      q(
        "tears-of-guthix-quest",
        "Tears of Guthix",
        "Weekly minigame that gives XP in your lowest skill.",
      ),
      q(
        "smoking-kills",
        "Smoking Kills",
        "Sumona, a Slayer master; 5,000 Slayer XP.",
        ["icthlarins-little-helper"],
      ),
    ],
  },
  {
    id: "xp",
    icon: "Antique_lamp.png",
    title: "Big XP rewards",
    why: "Large chunks of XP for the time they take.",
    quests: [
      q(
        "waterfall-quest",
        "Waterfall Quest",
        "13,750 Attack and 13,750 Strength XP, with no requirements.",
      ),
      q(
        "the-tourist-trap",
        "The Tourist Trap",
        "Two rewards of 4,650 XP in Agility, Fletching, Smithing or Thieving.",
      ),
      q(
        "swept-away",
        "Swept Away",
        "Broomstick, plus one-time Magic XP bonuses that grow with your Magic level.",
      ),
      q("grim-tales", "Grim Tales", "40,000 XP, including 14,000 Woodcutting."),
      q(
        "back-to-my-roots",
        "Back to my Roots",
        "102,000 XP: 40k Woodcutting, 24k Farming, 23k Slayer, 15k Agility.",
      ),
      q(
        "deadliest-catch",
        "Deadliest Catch",
        "104,000 XP: 70k Fishing, 26k Hunter, 8k Thieving.",
      ),
    ],
  },
];
