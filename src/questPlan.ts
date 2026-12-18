// The group's agreed quest plan: which quests wait for the whole group, and the solo quests
// worth doing early. Membership is the group's own rule (Discord, December 2026); difficulty,
// series order, unlocks and rewards were checked on the RuneScape Wiki on 18 December 2026:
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
      // Unreleased: announced at RuneFest 2026 for summer 2027.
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
      q(
        "underground-pass",
        "Underground Pass",
        "Iban's staff; needed for Regicide",
      ),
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
      q(
        "within-the-light",
        "Within the Light",
        "Seren prayers and the Temple of Light teleport",
      ),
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
      q(
        "nature-spirit",
        "Nature Spirit",
        "Mort Myre, Mort'ton, Barrows and southern Morytania",
      ),
      q(
        "troll-stronghold",
        "Troll Stronghold",
        "Trollheim and the God Wars Dungeon",
      ),
      q(
        "the-fremennik-trials",
        "The Fremennik Trials",
        "Miscellania, Etceteria and Rellekka citizenship",
      ),
      q("impressing-the-locals", "Impressing the Locals", "The Arc"),
      q("lost-city", "Lost City", "Zanaris"),
      q("monkey-madness", "Monkey Madness", "Ape Atoll"),
      q("icthlarins-little-helper", "Icthlarin's Little Helper", "Sophanem"),
      q("the-jack-of-spades", "The Jack of Spades", "Menaphos"),
      q("shilo-village", "Shilo Village", "Shilo Village"),
      q("cabin-fever", "Cabin Fever", "Mos Le'Harmless"),
      q("in-aid-of-the-myreque", "In Aid of the Myreque", "Burgh de Rott"),
      q(
        "the-darkness-of-hallowvale",
        "The Darkness of Hallowvale",
        "Meiyerditch",
      ),
      q("the-branches-of-darkmeyer", "The Branches of Darkmeyer", "Darkmeyer"),
      q("visions-of-havenhythe", "Visions of Havenhythe", "Havenhythe"),
      q("secrets-of-amberfell", "Secrets of Amberfell", "Amberfell"),
      q(
        "heralds-of-crimson",
        "Heralds of Crimson",
        "The rest of Havenhythe",
      ),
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
        "vessel-of-the-harbinger",
        "Vessel of the Harbinger",
        "10,000 Necromancy and 5,000 Prayer XP lamps; leads to The Spirit of War.",
      ),
      q(
        "the-spirit-of-war",
        "The Spirit of War",
        "45,000 Necromancy XP; Hermodic plate, needed for Necromancy gear above tier 70 and Deathdealer.",
      ),
      q("druidic-ritual", "Druidic Ritual", "The Herblore skill; 250 Herblore XP."),
      q(
        "wolf-whistle",
        "Wolf Whistle",
        "The Summoning skill; 276 Summoning XP and 275 gold charms.",
      ),
      q(
        "new-foundations",
        "New Foundations",
        "Fort Forinthry and its facilities; about 40,000 Construction XP while you build it.",
      ),
      q(
        "family-crest",
        "Family Crest",
        "Smelting, cooking or chaos gauntlets. Smelting gauntlets bank bars as you smelt and allow 60 per Make-X.",
      ),
      q("dwarf-cannon", "Dwarf Cannon", "The Dwarf multicannon."),
      q(
        "theres-no-place-like-home",
        "There's No Place Like Home...",
        "Player-owned house and House Teleport.",
      ),
      q(
        "the-dig-site",
        "The Dig Site",
        "Codex Ultimatus: Shadow Tendrils, Smoke Tendrils and Ice Asylum abilities; 17,300 XP.",
      ),
      q(
        "haunted-mine",
        "Haunted Mine",
        "Salve amulet against undead; 22,000 Strength XP lamp.",
      ),
      q(
        "one-small-favour",
        "One Small Favour",
        "Steel key ring and two 10,000 XP lamps.",
        ["shilo-village"],
      ),
      q(
        "rune-memories",
        "Rune Memories",
        "Sedridor's chest of free pure essence that grows with your Runecrafting level.",
      ),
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
    ],
  },
  {
    id: "recipe-for-disaster",
    icon: "Recipe_for_Disaster_icon.png",
    title: "Recipe for Disaster",
    why: "Ten chapters, played one at a time. Another Cook's Quest opens the Culinaromancer's Chest and its gloves 1; each council member freed, in any order, unlocks the next tier, and the finale unlocks gloves 10, the best hybrid gloves. Two chapters and the finale wait on group quests.",
    quests: [
      q(
        "recipe-for-disaster-another-cooks-quest",
        "Recipe for Disaster: Another Cook's Quest",
        "Opens the Culinaromancer's Chest; Culinaromancer's gloves 1.",
      ),
      q(
        "recipe-for-disaster-freeing-the-goblin-generals",
        "Recipe for Disaster: Freeing the Goblin Generals",
        "1,000 XP each in Cooking, Farming and Crafting.",
      ),
      q(
        "recipe-for-disaster-freeing-the-mountain-dwarf",
        "Recipe for Disaster: Freeing the Mountain Dwarf",
        "1,000 XP each in Slayer and Cooking.",
      ),
      q(
        "recipe-for-disaster-freeing-pirate-pete",
        "Recipe for Disaster: Freeing Pirate Pete",
        "1,000 XP each in Cooking, Crafting, Fishing and Smithing; crab diving at Mogre Camp.",
      ),
      q(
        "recipe-for-disaster-freeing-the-lumbridge-sage",
        "Recipe for Disaster: Freeing the Lumbridge Sage",
        "2,500 XP each in Cooking and Magic.",
      ),
      q(
        "recipe-for-disaster-freeing-skrach-uglogwee",
        "Recipe for Disaster: Freeing Skrach Uglogwee",
        "1,500 XP each in Woodcutting, Cooking, Crafting and Ranged; Karamja to Feldip Hills boat.",
      ),
      q(
        "recipe-for-disaster-freeing-evil-dave",
        "Recipe for Disaster: Freeing Evil Dave",
        "7,000 Cooking XP; hellrats, a hellcat and spicy stews.",
      ),
      q(
        "recipe-for-disaster-freeing-sir-amik-varze",
        "Recipe for Disaster: Freeing Sir Amik Varze",
        "4,000 XP each in Cooking and Constitution; the Evil Chicken's Lair black dragons.",
        ["lost-city"],
      ),
      q(
        "recipe-for-disaster-freeing-king-awowogei",
        "Recipe for Disaster: Freeing King Awowogei",
        "10,000 XP each in Cooking and Agility; Ape Atoll Teleport.",
        ["monkey-madness"],
      ),
      q(
        "recipe-for-disaster-defeating-the-culinaromancer",
        "Recipe for Disaster: Defeating the Culinaromancer",
        "20,000 XP lamp for a skill above 50; Culinaromancer's gloves 10 and the full chest.",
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
        ["lost-city", "nature-spirit"],
      ),
      q(
        "enlightened-journey",
        "Enlightened Journey",
        "Balloon transport; 10,500 XP.",
      ),
      q(
        "the-grand-tree",
        "The Grand Tree",
        "Gnome gliders and the Grand Tree spirit tree; 28,450 XP.",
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
        ["troll-stronghold"],
      ),
      q(
        "my-arms-big-adventure",
        "My Arm's Big Adventure",
        "Disease-free herb patch; 10,000 Herblore and 5,000 Farming XP.",
        ["troll-stronghold"],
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
      q(
        "throne-of-miscellania",
        "Throne of Miscellania",
        "Miscellania kingdom: resources collected for you every day; Miscellania teleport.",
        ["the-fremennik-trials"],
      ),
      q(
        "royal-trouble",
        "Royal Trouble",
        "More kingdom resources and the Miscellania dungeon; 5,000 XP lamps for Agility, Slayer and Constitution.",
        ["the-fremennik-trials"],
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
      q(
        "dragon-slayer",
        "Dragon Slayer",
        "Two 18,650 XP lamps for Strength and Defence, a rune platebody and an anti-dragon shield.",
      ),
      q(
        "knights-sword",
        "The Knight's Sword",
        "12,725 Smithing XP lamp for 10 Mining.",
      ),
      q(
        "daughter-of-chaos",
        "Daughter of Chaos",
        "30,000 Divination and 30,000 Archaeology XP lamps at level 40 in each.",
      ),
      q(
        "evil-daves-big-day-out",
        "Evil Dave's Big Day Out",
        "110,000 XP in lamps: 50k Magic and 20k each in Herblore, Agility and Cooking.",
      ),
      q(
        "beneath-cursed-tides",
        "Beneath Cursed Tides",
        "10,000 XP combat-skill lamp, 5,000 XP Fishing and Cooking lamps, and the monthly Giant Oyster (Fishing and Farming XP plus a clue reward roll).",
      ),
      q("grim-tales", "Grim Tales", "40,000 XP, including 14,000 Woodcutting."),
      q(
        "missing-presumed-death",
        "Missing, Presumed Death",
        "Empyrean Citadel; then 50,000 Constitution, 50,000 Thieving and 30,000 any-skill XP at level 75.",
      ),
      q(
        "housing-of-parliament",
        "Housing of Parliament",
        "20,000 Necromancy XP lamp for a short quest.",
      ),
      q(
        "contact",
        "Contact!",
        "Sophanem bank and the Keris; 7,000 Thieving XP and two 7,000 XP combat lamps.",
        ["icthlarins-little-helper"],
      ),
      q(
        "ancient-awakening",
        "Ancient Awakening",
        "15,000 Necromancy and 10,000 any-skill XP lamps; the Botanist's Workbench at Fort Forinthry.",
      ),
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
  {
    id: "higher",
    icon: "Skills_icon.png",
    title: "Bigger rewards at higher levels",
    why: "These need levels from the 60s to the high 70s, and pay back with six-figure XP or lasting unlocks. Roughly in order of the levels they need.",
    quests: [
      q(
        "salt-in-the-wound",
        "Salt in the Wound",
        "95,000 XP, including 45,000 Defence; more bound ammunition and runes in Daemonheim.",
      ),
      q(
        "succession",
        "Succession",
        "110,000 XP: a 50,000 XP combat lamp and a 60,000 XP lamp for any skill; Infernal Puzzle Box on the tool belt.",
      ),
      q(
        "kindred-spirits",
        "Kindred Spirits",
        "Four 25,000 XP lamps for Herblore, Crafting, Smithing and Agility; Linza, a new Barrows sister.",
      ),
      q(
        "the-path-of-glouphrie",
        "The Path of Glouphrie",
        "60,000 XP, including 30,000 Strength; spirit trees teleport directly to each other.",
      ),
      q(
        "the-prisoner-of-glouphrie",
        "The Prisoner of Glouphrie",
        "215,000 XP in Thieving, Agility, Construction and Runecrafting; Prifddinas spirit tree and a shortcut to Lletya.",
        ["roving-elves"],
      ),
      q(
        "do-no-evil",
        "Do No Evil",
        "170,000 XP; Ava's alerter, the cramulet and the monkey colony.",
        ["monkey-madness", "icthlarins-little-helper", "desert-treasure"],
      ),
      q(
        "stellar-born",
        "Stellar Born",
        "30,000 Mining and 30,000 Divination XP lamps; Zolarea, meteorite cannonballs and 5% more shooting star XP.",
      ),
      q(
        "city-of-senntisten",
        "City of Senntisten",
        "200,000 XP across Archaeology, Slayer, Magic and a combat skill; four new Ancient Magicks spells.",
      ),
      q(
        "the-elder-kiln",
        "The Elder Kiln",
        "180,000 XP, including a 100,000 XP combat lamp; the Fight Kiln and TokHaar-Kal capes.",
      ),
      q(
        "blood-runs-deep",
        "Blood Runs Deep",
        "450,000 combat XP in three 150,000 XP lamps, and the Balmung for dagannoths.",
        ["the-fremennik-trials", "lunar-diplomacy"],
      ),
      q(
        "the-firemakers-curse",
        "The Firemaker's Curse",
        "186,000 XP: 80k Firemaking, 76k Constitution, 30k Agility; the Book of Char.",
      ),
      q(
        "love-story",
        "Love Story",
        "180,000 XP in Construction, Magic, Smithing and Crafting; chipped Teleport to house tablets.",
      ),
      q(
        "king-of-the-dwarves",
        "King of the Dwarves",
        "150,000 XP in Strength, Smithing and Mining; the Lava Flow Mine and golden mining suit.",
        ["troll-stronghold"],
      ),
      q(
        "the-lord-of-vampyrium",
        "The Lord of Vampyrium",
        "175,000 XP plus a tome worth three 75,000 XP charges; the Myreque storyline finale.",
        ["the-branches-of-darkmeyer"],
      ),
      q(
        "the-mighty-fall",
        "The Mighty Fall",
        "285,000 XP, including 80,000 each in Attack and Strength; the Kyzaj and God Wars Dungeon Teleport.",
        ["death-to-the-dorgeshuun"],
      ),
      q(
        "battle-of-forinthry",
        "Battle of Forinthry",
        "30,000 Necromancy XP lamp; the Vorkath boss.",
      ),
      q(
        "tomes-of-the-warlock",
        "Tomes of the Warlock",
        "60,000 Necromancy and 40,000 Archaeology XP; four Ancient Necromancy spells.",
        ["the-jack-of-spades"],
      ),
      q(
        "requiem-for-a-dragon",
        "Requiem for a Dragon",
        "100,000 Necromancy and 100,000 Archaeology XP; Ungael Teleport.",
        ["the-jack-of-spades"],
      ),
      q(
        "ode-of-the-devourer",
        "Ode of the Devourer",
        "200,000 XP in four 50,000 XP lamps; the Amulet of Offerings and the Gate of Elidinis.",
        ["the-jack-of-spades"],
      ),
    ],
  },
];
