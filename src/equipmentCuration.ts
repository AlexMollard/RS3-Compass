// Hand-checked judgement on top of src/equipmentImported.ts. Routes are derived from Wiki facts by
// scripts/import-equipment.mjs; this file only covers what that derivation can't, each with a Wiki source.
import type {
  GearCuration,
  GearRoute,
  GearRouteKind,
  ImportedItem,
} from "./equipmentTypes.ts";

const checked = "2026-11-16";
/** The date and Wiki pages a hand-checked entry rests on. */
const wiki = (...pages: string[]) => ({
  checked,
  sources: pages.map(
    (p) => `https://runescape.wiki/w/${p.replaceAll(" ", "_")}`,
  ),
});

export const EQUIPMENT_CURATION: GearCuration = {
  checked,
  excludeCategories: {
    "Dyed equipment":
      "Cosmetic recolours of an item that is imported under its base name.",
    "Forsaken equipment":
      "Formerly lucky equipment: a forsaken dye kit copy with the stats of an item imported under its base name (checked 2026-12-11).",
    "Equipment applied cosmetic changes":
      "Cosmetic kits applied to an item that is imported under its base name.",
    "Ornamental armour":
      "Trimmed, gilded and ornament kits of armour imported under its base name.",
    "Heraldic armour":
      "Heraldic designs of armour imported under its base name.",
    "Heraldic POH items": "Player-owned house banners and heraldic shields.",
    "Augmented items": "Augmented items count as their base item.",
    "Dungeoneering items": "Only usable inside Daemonheim.",
    "Location restricted equipment":
      "Only usable in one place (minigames, quests, Dimension of Disaster).",
    "Stealing Creation": "Only usable inside the Stealing Creation minigame.",
    "Removed content": "No longer in the game.",
    "Holiday items": "Holiday event items.",
    "Fun weapons":
      "Novelty weapons (rubber chicken, mouse toy, flowers) with tier-1 stats, not training gear.",
  },
  exclude: [
    // Their Infobox Bonuses has no tier (checked 2026-11-16), so they can't sit on a tier ladder.
    "Barb-tail harpoon", // a Fishing tool
    "Boxing gloves (blue)", // a minigame novelty
    "Boxing gloves (red)",
    "Dramen staff", // a quest item
    "Empty Easter basket", // holiday items
    "Full Easter basket",
    // Its requirements include "{{sc|combat|40}}" (combat level 40), which wear (skill levels) can't hold; a
    // tier-10 Slayer-task boost, not training armour (checked 2026-11-16).
    "Black mask",
    // Lucky equipment is now Forsaken equipment, excluded by category above.
    // Golden godswords, chaotics and Akrisae's war mace: limited-edition copies won from Balthazar's Big Raffle
    // (checked 2026-11-16). Golden cane is a Treasure Hunter rare-token item and Golden katana a Premier Token
    // Store item: promotions, not training gear.
    "Golden Akrisae's war mace",
    "Golden Armadyl godsword",
    "Golden Bandos godsword",
    "Golden Saradomin godsword",
    "Golden Zamorak godsword",
    "Golden chaotic claw",
    "Golden chaotic crossbow",
    "Golden chaotic longsword",
    "Golden chaotic maul",
    "Golden chaotic rapier",
    "Golden chaotic spear",
    "Golden chaotic staff",
    "Golden off-hand chaotic claw",
    "Golden off-hand chaotic crossbow",
    "Golden off-hand chaotic longsword",
    "Golden off-hand chaotic rapier",
    "Golden cane",
    "Golden katana",
    // Golden Barrows, Bandos, Armadyl and subjugation sets: cosmetic copies won from Balthazar's Big Raffle or
    // Leonard's Lucky Dip, with the bonuses of the regular item (checked 2026-11-16).
    "Golden Ahrim's hood",
    "Golden Ahrim's robe skirt",
    "Golden Ahrim's robe top",
    "Golden Ahrim's staff",
    "Golden Armadyl boots",
    "Golden Armadyl chainskirt",
    "Golden Armadyl chestplate",
    "Golden Armadyl gloves",
    "Golden Armadyl helmet",
    "Golden Bandos boots",
    "Golden Bandos chestplate",
    "Golden Bandos gloves",
    "Golden Bandos helmet",
    "Golden Bandos tassets",
    "Golden boots of subjugation",
    "Golden Dharok's greataxe",
    "Golden Dharok's helm",
    "Golden Dharok's platebody",
    "Golden Dharok's platelegs",
    "Golden garb of subjugation",
    "Golden gloves of subjugation",
    "Golden gown of subjugation",
    "Golden Guthan's chainskirt",
    "Golden Guthan's helm",
    "Golden Guthan's platebody",
    "Golden Guthan's warspear",
    "Golden hood of subjugation",
    "Golden Karil's coif",
    "Golden Karil's crossbow",
    "Golden Karil's skirt",
    "Golden Karil's top",
    // A golden copy of Linza's armour from the September 2019 raffle; "You cannot obtain this armour again".
    "Golden Linza's cuirass",
    "Golden Linza's greaves",
    "Golden Linza's hammer",
    "Golden Linza's helmet",
    "Golden Linza's shield",
    "Golden Torag's hammer",
    "Golden Torag's helm",
    "Golden Torag's platebody",
    "Golden Torag's platelegs",
    "Golden Verac's brassard",
    "Golden Verac's flail",
    "Golden Verac's helm",
    "Golden Verac's plateskirt",
    // Starfire and Starfury weapons: Squeal of Fortune and Treasure Hunter promotions, now a Trader's Store
    // cosmetic override (checked 2026-11-16). The Wiki took their armour out of the equipment categories.
    "Starfire bow",
    "Starfire staff",
    "Starfire sword",
    "Starfury bow", // upgraded Starfire weapons; Starfire and starborn diamonds came from the same promotion
    "Starfury staff",
    "Starfury sword",
    // Treasure Hunter prizes and promotions: no way to earn them in normal play (checked 2026-11-16).
    "Diamond Cane",
    "Emerald Cane",
    "Ruby Cane",
    "Exquisite 2h sword",
    "Exquisite battleaxe",
    "Exquisite claw",
    "Exquisite crossbow",
    "Exquisite halberd",
    "Exquisite mace",
    "Exquisite orb",
    "Exquisite shortbow",
    "Exquisite spear",
    "Exquisite staff",
    "Exquisite sword",
    "Exquisite wand",
    "Exquisite whip",
    "Off-hand exquisite battleaxe",
    "Off-hand exquisite claw",
    "Off-hand exquisite crossbow",
    "Off-hand exquisite longsword",
    "Off-hand exquisite mace",
    "Off-hand exquisite sword",
    "Handheld masquerade mask",
    "Hoe",
    "Lost sword of King Raddallin",
    "Scythe (soul)",
    "Shadow gem Virtus boots",
    "Shadow gem Virtus gloves",
    "Shadow gem Virtus mask",
    "Shadow gem Virtus robe legs",
    "Shadow gem Virtus robe top",
    "White stag bow",
    // Treasure Hunter (mtx) prizes and discontinued promotion weapons: each page carries {{R2Rbox/mtx}},
    // "restriction = th" or a {{Discontinued item}} banner (checked 2026-11-16).
    "Ardent mace",
    "Auspicious Katana",
    "Balancing wand",
    "Ban hammer",
    "Off-hand ban hammer",
    "Broken heart",
    "Deathtouched dart",
    "Dominion Tower maul",
    "Festive mistletoe",
    "Goblin basher",
    "Heartseeker crossbow",
    "Imcando arcane focus",
    "Imcando axe",
    "Off-hand Imcando axe",
    "Imcando channeling rod",
    "Imcando pistol",
    "Off-hand imcando pistol",
    "Lightning staff",
    "Monkey mace",
    "Queen's guard staff",
    "Serpentine 2h crossbow",
    "Serpentine rapier",
    "Off-hand serpentine rapier",
    "Serpentine wand",
    "Shark fist",
    "Slayer Tower shortbow",
    "Spear of despite",
    "Twang crossbow",
    "Off-hand twang crossbow",
    "TzHaar whip",
    "Wizards' Tower staff",
    "Two-handed swordfish", // Talk like a Pirate Treasure Hunter promotion and Deathbeard's Demise event boxes
    "Ornate katana", // a Premier Token Store vanity item
    // Holiday items outside the Holiday items category (checked 2026-11-16).
    "Rubber turkey", // Christmas presents, 2014 to 2022
    "Off-hand rubber turkey",
    "Gift wrap scythe", // Santa's Grotto Treasure Hunter promotion and Christmas presents
    "Sparkler (2025 Halloween event)", // Halloween clan competition rewards
    "Reaping scythe",
    // A novelty thrown weapon: tier 30 accuracy but 0 damage ("Snowball" page), from the Christmas Village or
    // glacor remnants. With no requirement it would be "best" for every Ranged level under 30.
    "Snowball",
    // Quest-stage items: made or handed over during a quest and used up by it (checked 2026-11-16).
    "Lunar staff - pt1", // Lunar Diplomacy: becomes a lunar staff
    "Lunar staff - pt2",
    "Lunar staff - pt3",
    "Relomia's wand", // the Fortunes miniquest
    "Slender blade", // Devious Minds: becomes a bow-sword
    "Argonlike battleaxe", // Succession: the argonlike set is smithed and worn to speak to Vengeance
    "Argonlike boots",
    "Argonlike full helm",
    "Argonlike gauntlets",
    "Argonlike kiteshield",
    "Argonlike platebody",
    "Argonlike platelegs",
    // Shattered Worlds: given by "equip me" on entering the minigame, restricted to it (checked 2026-11-16).
    "Abyssal adamant crossbow",
    "Abyssal bat spellbook",
    "Abyssal bat wand",
    "Abyssal bronze crossbow",
    "Abyssal dragon crossbow",
    "Abyssal grifolic orb",
    "Abyssal grifolic wand",
    "Abyssal imp horn wand",
    "Abyssal imphide book",
    "Abyssal iron crossbow",
    "Abyssal mithril crossbow",
    "Abyssal mystic orb",
    "Abyssal mystic wand",
    "Abyssal rune crossbow",
    "Abyssal spider orb",
    "Abyssal spider wand",
    "Abyssal splitbark orb",
    "Abyssal splitbark wand",
    "Abyssal steel crossbow",
    "Abyssal wizard's book",
    "Abyssal wizard's wand",
    "Adamant abyssal sword",
    "Bronze abyssal sword",
    "Dragon abyssal sword",
    "Iron abyssal sword",
    "Mithril abyssal sword",
    "Off-hand abyssal adamant crossbow",
    "Off-hand abyssal bronze crossbow",
    "Off-hand abyssal dragon crossbow",
    "Off-hand abyssal iron crossbow",
    "Off-hand abyssal mithril crossbow",
    "Off-hand abyssal rune crossbow",
    "Off-hand abyssal steel crossbow",
    "Off-hand adamant abyssal sword",
    "Off-hand bronze abyssal sword",
    "Off-hand dragon abyssal sword",
    "Off-hand iron abyssal sword",
    "Off-hand mithril abyssal sword",
    "Off-hand rune abyssal sword",
    "Off-hand steel abyssal sword",
    "Rune abyssal sword",
    "Steel abyssal sword",
    // Fresh Start Worlds only, unlocked by a boon (checked 2026-11-16).
    "Challenger javelin",
    "Challenger lance",
    "Challenger staff",
    // Only usable in one place or one quest: a Dominion Tower fight, Dimension of Disaster, The Death of Chivalry.
    "Air staff (Dominion Tower)",
    "Shield of Arrav (Dimension of Disaster: Shield of Arrav)",
    "Sir Owen Sonde's shield",
    // Holiday items, and items that are discontinued or were never released (checked 2026-11-16).
    "Black Christmas scythe", // 2024 Advent Calendar
    "Christmas scythe", // December 2014 Christmas presents
    "Picture (Zaros mjolnir)", // an unobtainable item
    "Poisoned dart (p)", // an unobtainable item
    "Training bow", // discontinued beginner gear
    "Training shield",
    "Training sword",
    "Wand of treachery", // unobtainable since the Wilderness Warbands were removed
    "Eva's longsword", // an unobtainable item (Salt in the Wound)
    "Poisoned dagger (p)", // an unobtainable item
    "Cattleprod", // a quest item used only during Sheep Herder
    "Mystical staff", // a Build-A-Fayre event reward
    "Pitchfork of justice", // no longer given for voting at Botany Bay
    "Pitchfork of vigilantism",
    "Starved mask of Amascut", // a limited-time Squeal of Fortune prize
    "Energised arm cannon", // Heart of Gielinor: Encampment event and Oddments promotion
    "Off-hand energised arm cannon",
    "Off-hand goblin basher", // a promotional weapon
    "Off-hand shark fist", // a Treasure Hunter prize
    "Off-hand ardent mace", // Valentine's day event prizes
    "Off-hand heartseeker crossbow",
    "Staff of devotion", // 2017 Valentine's Day event
    "Vial of bile", // 2018 Halloween event
    "War's javelin",
    "Bronze torch", // Gielinor Games prizes
    "Gold torch",
    "Silver torch",
  ],
  routes: {
    // Not from a drop or a recipe the Wiki's Bucket tables hold; each note names its Wiki page.
    "Enhanced ancient staff": {
      kind: "reward",
      note: "Use an ancient staff on the Clay golem in Uzer after the elite Desert achievements.",
      levels: [{ skill: "Magic", level: 80 }],
      unlocks: ["Elite Desert achievements", "An ancient staff"],
      members: true,
      ...wiki("Enhanced ancient staff"),
    },
    "Enhanced Excalibur": {
      kind: "reward",
      note: "Enhance Excalibur with the Lady of the Lake after the hard Seers' Village achievements (Seer's headband 3).",
      unlocks: ["Hard Seers' Village achievements", "Seer's headband 3"],
      members: true,
      ...wiki("Enhanced Excalibur"),
    },
    "Hellfire bow": {
      kind: "rare-drop",
      note: "Spawns at a random Wilderness location, so it is a PvP-risk pickup, not a reliable route.",
      members: true,
      ...wiki("Hellfire bow"),
    },
    "Mechanised chinchompa": {
      kind: "craft",
      note: "Made at an inventor's workbench from red chinchompas and parts, once the blueprint is discovered.",
      levels: [{ skill: "Invention", level: 50 }],
      members: true,
      ...wiki("Mechanised chinchompa", "Mechanised chinchompa (blueprint)"),
    },
    "Penance master trident": {
      kind: "reward",
      note: "Upgrade a Penance trident for 220 Honour Points in each Barbarian Assault role.",
      unlocks: [
        "A Penance trident",
        "220 Honour Points in each Barbarian Assault role",
      ],
      members: true,
      ...wiki("Penance master trident"),
    },
    Sunspear: {
      kind: "quest",
      note: "Reward for The Lord of Vampyrium.",
      quests: ["the-lord-of-vampyrium"],
      members: true,
      ...wiki("Sunspear"),
    },
    "Primed keris": {
      kind: "quest",
      note: "Reward for Beneath Scabaras' Sands.",
      quests: ["beneath-scabaras-sands"],
      members: true,
      ...wiki("Primed keris"),
    },
    "Consecrated keris": {
      kind: "quest",
      note: "Upgrade the Beneath Scabaras' Sands keris by killing 200 elite profane scabarites, or buy one from Scabaras.",
      quests: ["beneath-scabaras-sands"],
      members: true,
      ...wiki("Consecrated keris"),
    },
    "Helm of Neitiznot": {
      kind: "quest",
      note: "Reward for The Fremennik Isles; Mawnis Burowgar sells a replacement.",
      quests: ["the-fremennik-isles"],
      members: true,
      ...wiki("Helm of Neitiznot"),
    },
    "Ancient mace": {
      kind: "quest",
      note: "Reward for Another Slice of H.A.M.",
      quests: ["another-slice-of-ham"],
      members: true,
      ...wiki("Ancient mace"),
    },
    "Barrelchest anchor": {
      kind: "quest",
      note: "Reward for The Great Brain Robbery.",
      quests: ["the-great-brain-robbery"],
      members: true,
      ...wiki("Barrelchest anchor"),
    },
    "Tower mindspike": {
      kind: "quest",
      note: "Given during Rune Mysteries.",
      quests: ["rune-mysteries"],
      ...wiki("Tower mindspike"),
    },
  },
  families: [
    {
      match: "^(Achromatic|Cobalt|Crimson|Viridian) Balmung$",
      route: {
        kind: "quest",
        note: "Reward for the Koschei's Troubles miniquest (a coloured jewel handed to Kharshai).",
        quests: ["koscheis-troubles-miniquest"],
        members: true,
        ...wiki(
          "Cobalt Balmung",
          "Viridian Balmung",
          "Crimson Balmung",
          "Achromatic Balmung",
        ),
      },
    },
    {
      match: "^(Bloodied|Honourable) kyzaj$",
      route: {
        kind: "quest",
        note: "Reward for The Mighty Fall; the choice at the end of the quest picks which kyzaj.",
        quests: ["the-mighty-fall"],
        members: true,
        ...wiki("Bloodied kyzaj", "Honourable kyzaj"),
      },
    },
    {
      match: "^Superior (bloodied|honourable) kyzaj$",
      route: {
        kind: "rare-drop",
        note: "A kyzaj from The Mighty Fall with a Bandos hilt, a rare drop of General Graardor (1/384).",
        quests: ["the-mighty-fall"],
        members: true,
        ...wiki(
          "Superior bloodied kyzaj",
          "Superior honourable kyzaj",
          "Bandos hilt",
        ),
      },
    },
    {
      match: "^Custom-fit masterwork (magic|ranged) ",
      route: {
        kind: "rare-drop",
        note: "Custom-fitted at the Master Crafter from masterwork armour, which needs Croesus flakes or Undead dragonhide (boss drops).",
        members: true,
        ...wiki(
          "Custom-fit masterwork magic hat",
          "Custom-fit masterwork ranged body",
        ),
      },
    },
    {
      match: "^Elite (Robin Hood |ranger boots)",
      route: {
        kind: "rare-drop",
        note: "Robin Hood armour (a hard clue reward) upgraded with a golden thread, a master clue reward casket drop (1/1,176).",
        members: true,
        ...wiki(
          "Elite Robin Hood hat",
          "Elite ranger boots",
          "Golden thread",
          "Robin Hood hat",
        ),
      },
    },
    {
      match: "^Wilderness sword [1-4]$",
      route: {
        kind: "reward",
        note: "Reward for the Wilderness achievements (easy to elite), from Mr Ex, Mandrith, Quercus or Kolodion.",
        unlocks: [
          "Wilderness achievements: easy for sword 1, up to elite for sword 4",
        ],
        members: true,
        ...wiki(
          "Wilderness sword 1",
          "Wilderness sword 2",
          "Wilderness sword 3",
          "Wilderness sword 4",
        ),
      },
    },
    // Dominion Tower gloves: each page lists the Tower bosses to beat (named by quest) and the skill levels those
    // quests need, which it says "effectively function as additional requirements".
    {
      match: "^Goliath gloves \\(",
      route: {
        kind: "reward",
        note: "Dominion Tower reward from the Strange face; the Goliath gloves page lists the Tower bosses to beat.",
        quests: [
          "nomads-requiem",
          "do-no-evil",
          "blood-runs-deep",
          "dream-mentor",
          "while-guthix-sleeps",
          "the-temple-at-senntisten",
        ],
        levels: [
          { skill: "Agility", level: 61 },
          { skill: "Attack", level: 75 },
          { skill: "Construction", level: 64 },
          { skill: "Cooking", level: 70 },
          { skill: "Crafting", level: 68 },
          { skill: "Defence", level: 40 },
          { skill: "Farming", level: 65 },
          { skill: "Firemaking", level: 50 },
          { skill: "Fishing", level: 53 },
          { skill: "Fletching", level: 50 },
          { skill: "Herblore", level: 65 },
          { skill: "Hunter", level: 65 },
          { skill: "Magic", level: 75 },
          { skill: "Mining", level: 66 },
          { skill: "Prayer", level: 70 },
          { skill: "Ranged", level: 64 },
          { skill: "Runecrafting", level: 50 },
          { skill: "Slayer", level: 65 },
          { skill: "Smithing", level: 65 },
          { skill: "Strength", level: 75 },
          { skill: "Summoning", level: 41 },
          { skill: "Thieving", level: 70 },
          { skill: "Woodcutting", level: 56 },
        ],
        unlocks: [
          "Defeat 500 bosses in Dominion Tower Climber or Endurance matches",
          "Beat the listed Tower bosses once",
        ],
        members: true,
        ...wiki("Goliath gloves", "Goliath gloves (black)"),
      },
    },
    {
      match: "^Spellcaster gloves$",
      route: {
        kind: "reward",
        note: "Dominion Tower reward from the Strange face; the page lists the Tower bosses to beat.",
        quests: [
          "nomads-requiem",
          "blood-runs-deep",
          "dream-mentor",
          "legends-quest",
          "the-curse-of-arrav",
          "my-arms-big-adventure",
        ],
        levels: [
          { skill: "Attack", level: 75 },
          { skill: "Mining", level: 66 },
          { skill: "Strength", level: 75 },
          { skill: "Agility", level: 61 },
          { skill: "Smithing", level: 50 },
          { skill: "Defence", level: 65 },
          { skill: "Herblore", level: 57 },
          { skill: "Fishing", level: 55 },
          { skill: "Ranged", level: 64 },
          { skill: "Thieving", level: 66 },
          { skill: "Cooking", level: 53 },
          { skill: "Prayer", level: 70 },
          { skill: "Crafting", level: 61 },
          { skill: "Firemaking", level: 52 },
          { skill: "Magic", level: 75 },
          { skill: "Fletching", level: 25 },
          { skill: "Woodcutting", level: 56 },
          { skill: "Runecrafting", level: 35 },
          { skill: "Slayer", level: 65 },
          { skill: "Farming", level: 49 },
          { skill: "Construction", level: 60 },
          { skill: "Hunter", level: 65 },
          { skill: "Summoning", level: 41 },
        ],
        unlocks: [
          "Defeat 500 bosses in Dominion Tower Climber or Endurance matches",
          "Beat the listed Tower bosses once",
        ],
        members: true,
        ...wiki("Spellcaster gloves"),
      },
    },
    {
      match: "^Swift gloves$",
      route: {
        kind: "reward",
        note: "Dominion Tower reward from the Strange face; the page lists the Tower bosses to beat.",
        quests: [
          "the-void-stares-back",
          "love-story",
          "desert-treasure",
          "recipe-for-disaster",
          "monkey-madness",
          "dream-mentor",
        ],
        levels: [
          { skill: "Attack", level: 78 },
          { skill: "Mining", level: 60 },
          { skill: "Strength", level: 78 },
          { skill: "Agility", level: 50 },
          { skill: "Smithing", level: 70 },
          { skill: "Defence", level: 40 },
          { skill: "Herblore", level: 49 },
          { skill: "Fishing", level: 62 },
          { skill: "Ranged", level: 80 },
          { skill: "Thieving", level: 54 },
          { skill: "Cooking", level: 70 },
          { skill: "Prayer", level: 42 },
          { skill: "Crafting", level: 70 },
          { skill: "Firemaking", level: 71 },
          { skill: "Magic", level: 80 },
          { skill: "Fletching", level: 10 },
          { skill: "Woodcutting", level: 52 },
          { skill: "Slayer", level: 10 },
          { skill: "Farming", level: 25 },
          { skill: "Construction", level: 70 },
          { skill: "Hunter", level: 46 },
          { skill: "Summoning", level: 55 },
        ],
        unlocks: [
          "Defeat 500 bosses in Dominion Tower Climber or Endurance matches",
          "Beat the listed Tower bosses once",
        ],
        members: true,
        ...wiki("Swift gloves"),
      },
    },
    {
      match: "^(Hardened |Penance gloves$)",
      route: {
        kind: "reward",
        note: "Barbarian Assault: Penance armour for Honour Points, upgraded with a patch from Commander Connad.",
        unlocks: [
          "150 Honour Points in each Barbarian Assault role for Penance gloves; 100 Honour Points for each upgrade patch",
        ],
        members: true,
        ...wiki(
          "Penance gloves",
          "Hardened penance gloves",
          "Barbarian assault armour patch",
        ),
      },
    },
    {
      match: "^Superior void knight ",
      route: {
        kind: "reward",
        note: "Pest Control: use a Void knight armour patch (200 commendation points) on the matching void knight helm.",
        unlocks: [
          "A void knight helm",
          "A Void knight armour patch (200 Void Knight commendation points)",
        ],
        members: true,
        ...wiki(
          "Superior void knight melee helm",
          "Superior void knight mage helm",
          "Superior void knight ranger helm",
          "Void knight armour patch",
        ),
      },
    },
    {
      match: "^First tower ",
      route: {
        kind: "quest",
        note: "Given during the Rune Mysteries quest.",
        quests: ["rune-mysteries"],
        ...wiki("First tower hat (blue)"),
      },
    },
    // Player-owned port gear: made in the port workshop from port resources (plate, lacquer, chi).
    {
      match: "^Tetsu (body|helm|platelegs)$",
      route: {
        kind: "smith",
        note: "Smithed at the player-owned port anvil from plate, a port resource, once its scroll is unlocked.",
        levels: [{ skill: "Smithing", level: 90 }],
        members: true,
        ...wiki("Tetsu body", "Tetsu helm", "Tetsu platelegs"),
      },
    },
    {
      match: "^Tetsu (katana|wakizashi)$",
      route: {
        kind: "smith",
        note: "Smithed at the player-owned port anvil from plate, tengu tsuba and pearls, port resources, once its scroll is unlocked.",
        levels: [{ skill: "Smithing", level: 92 }],
        members: true,
        ...wiki("Tetsu katana", "Tetsu wakizashi"),
      },
    },
    {
      match: "^Death Lotus (chaps|chestplate|hood)$",
      route: {
        kind: "craft",
        note: "Made at the player-owned port workshop from lacquer, a port resource, once its scroll is unlocked.",
        levels: [{ skill: "Crafting", level: 90 }],
        members: true,
        ...wiki(
          "Death Lotus chaps",
          "Death Lotus chestplate",
          "Death Lotus hood",
        ),
      },
    },
    {
      match: "^Death Lotus dart$",
      route: {
        kind: "craft",
        note: "Made at the player-owned port workshop from ancient bones and an Ascension shard, port resources, once its scroll is unlocked.",
        levels: [{ skill: "Fletching", level: 92 }],
        members: true,
        ...wiki("Death Lotus dart"),
      },
    },
    {
      match: "^Seasinger's (hood|robe bottom|robe top)$",
      route: {
        kind: "craft",
        note: "Made at the player-owned port workshop from chi, a port resource, once its scroll is unlocked.",
        levels: [{ skill: "Runecrafting", level: 90 }],
        members: true,
        ...wiki(
          "Seasinger's hood",
          "Seasinger's robe bottom",
          "Seasinger's robe top",
        ),
      },
    },
    {
      match: "^Seasinger (kiba|makigai)$",
      route: {
        kind: "craft",
        note: "Made at the player-owned port workshop from chi, koi scales and gemstone kaseki, port resources, once its scroll is unlocked.",
        levels: [{ skill: "Runecrafting", level: 92 }],
        members: true,
        ...wiki("Seasinger kiba", "Seasinger makigai"),
      },
    },
  ],
  wearQuests: {
    "Helm of Neitiznot": {
      quests: ["the-fremennik-isles"],
      ...wiki("Helm of Neitiznot"),
    },
    "Ancient mace": {
      quests: ["another-slice-of-ham"],
      ...wiki("Ancient mace"),
    },
  },
  // Tool infoboxes list only the level to wield (Attack for hatchets); the level to chop or mine is in the
  // Hatchets table ("Woodcutting level" column) and the Inferno adze's own page ("{{Infobox pickaxe|level = 50}}":
  // "Using the adze as a hatchet or pickaxe requires level 60 Woodcutting and 50 Mining").
  toolLevels: [
    ...(
      [
        ["^Bronze hatchet$", 1],
        ["^Iron hatchet$", 10],
        ["^Steel hatchet$", 20],
        ["^Black hatchet$", 25],
        ["^(Mithril|Blessed) hatchet$", 30],
        ["^Adamant hatchet$", 40],
        ["^Rune hatchet$", 50],
        ["^(Orikalkum|Dragon) hatchet$", 60],
        ["^Necronium hatchet$", 70],
        ["^(Bane|Imcando) hatchet$", 80],
        ["^(Elder rune hatchet|Hatchet of ember and glade)$", 90],
        [
          "^(Primal hatchet|Hatchet of bloom and blight|Hawthorn's hatchet)$",
          100,
        ],
      ] as const
    ).map(([match, level]) => ({
      match,
      skill: "Woodcutting" as const,
      level,
      ...wiki("Hatchets"),
    })),
    {
      match: "^Inferno adze$",
      skill: "Mining",
      level: 50,
      ...wiki("Inferno adze"),
    },
  ],
  // Each page's Infobox Bonuses says "requirements = None" (checked 2026-11-16); an empty `wear` here is a fact.
  noWearRequirement: {
    "Ben's spare hat": wiki("Ben's spare hat"),
    "Enhanced Excalibur": wiki("Enhanced Excalibur"),
    "Guthix halo": wiki("Guthix halo"),
    "Saradomin halo": wiki("Saradomin halo"),
    "Zamorak halo": wiki("Zamorak halo"),
  },
};

/** Easy routes, most ordinary first: at equal tier, Easier and Wear at least take the earlier kind. */
export const EASY_KINDS: GearRouteKind[] = [
  "smith",
  "craft",
  "shop",
  "common-drop",
  "quest",
  "reward",
];

const UNKNOWN: GearRoute = {
  kind: "unknown",
  note: "See the Wiki for how to get it.",
};

/** How to get an item: a curated route, then a curated family, then the route derived from Wiki data. */
export function routeFor(item: ImportedItem): GearRoute {
  return (
    EQUIPMENT_CURATION.routes[item.name] ??
    EQUIPMENT_CURATION.families.find((f) => new RegExp(f.match).test(item.name))
      ?.route ??
    item.route ??
    UNKNOWN
  );
}
