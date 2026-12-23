import type { SkillRecord } from "../data.ts";
import { option, pin, stage } from "./optionKit.ts";

const TRAINING = "Herblore training";
const IRON = "Ironman Mode/Guide/Herblore";
const mixAnywhere = "Mix potions at any bank; no fixed station is required.";

const potion = (
  id: string,
  title: string,
  wiki: string,
  image: string,
  level: number,
  how: string,
  why: string,
  supplies: string[],
  extra: { account?: "ironman" | "regular"; src?: string[] } = {},
) =>
  option({
    id,
    title,
    wiki,
    image,
    how,
    why,
    needs: [`${level} Herblore`],
    supplies,
    note: mixAnywhere,
    src: [TRAINING, wiki, ...(extra.src ?? [])],
    account: extra.account,
  });

const attack = option({
  id: "attack-potion",
  title: "Attack potions",
  wiki: "Attack potion",
  image: "Attack_potion_(3).png",
  free: true,
  how: "Combine a Clean guam with a Vial of water to make an unfinished potion, then add Eye of newt.",
  why: "Available from level 1 and the only Herblore free players can train (to level 5); 25 experience each.",
  needs: ["1 Herblore"],
  supplies: ["Clean guam", "Vial of water", "Eye of newt"],
  note: mixAnywhere,
  src: [TRAINING, "Attack potion"],
});
const quests = option({
  id: "herblore-quests",
  title: "Herblore quests",
  wiki: "Quests/Experience rewards",
  image: "Quest_points.png",
  how: "Complete Druidic Ritual, Jungle Potion, Recruitment Drive and The Dig Site for Herblore experience.",
  why: "The Wiki's way from level 1 to 19. Without The Dig Site's requirements, make attack potions from 9 to 12 instead.",
  needs: [
    "Druidic Ritual",
    "Jungle Potion",
    "Recruitment Drive",
    "The Dig Site",
  ],
  src: [TRAINING],
});
const herbs = option({
  id: "ironman-herbs",
  title: "Ironman herb supply",
  wiki: "Managing Miscellania",
  image: "Clean_ranarr.png",
  how: "Collect herbs from Managing Miscellania (61 random tarromin to dwarf weed a day, for 50,000 coins) and from Temple Trekking, whose easy route gives 10-30 guam to harralander herbs.",
  why: "Up to level 90, Herblore needs many herbs; Ironmen cannot buy them.",
  account: "ironman",
  note: "Herbs also come from your own herb runs; see the Farming plan.",
  src: [IRON],
});
const strength = potion(
  "strength-potion",
  "Strength potions",
  "Strength potion",
  "Strength_potion_(3).png",
  7,
  "Combine unfinished tarromin potions with Limpwurt root.",
  "The Wiki's level 12-26 method: 40 experience each, 176 potions to reach 26.",
  ["Tarromin potion (unfinished)", "Limpwurt root"],
);
const tar = option({
  id: "swamp-tar",
  title: "Swamp tar",
  wiki: "Harralander tar",
  image: "Harralander_tar.png",
  how: "Combine a clean herb with 15 Swamp tar to make 15 tar: from 19 Herblore, with harralander tar at 44 for 72.5 experience per batch of 15. Swamp tar stacks, so up to 27 tar fit an inventory.",
  why: "A relaxed method: about 140,000 experience an hour with harralander tar, but swamp tar must be gathered or bought ahead.",
  needs: ["19 Herblore", "44 Herblore for harralander tar"],
  supplies: ["Clean harralander", "Swamp tar"],
  note: mixAnywhere,
  src: [TRAINING, "Harralander tar", "Guam tar"],
});
const grindTar = option({
  id: "telekinetic-grind-tar",
  title: "Harralander tar with Telekinetic Grind",
  wiki: "Telekinetic Grind",
  image: "Telekinetic_Grind_icon.png",
  how: "Hold 27 clean harralander and 405 swamp tar, then cast Telekinetic Grind to turn the whole inventory into tar at once. Reload with a bank preset and cast again.",
  why: "The Wiki's fastest Herblore method: 1,957.5 experience a cast, about 3,900,000 an hour. Your swamp tar supply is the limit: each cast uses 405, so a million experience takes about 207,000.",
  needs: ["44 Herblore", "85 Magic", "Lunar Diplomacy"],
  supplies: ["Clean harralander", "Swamp tar", "Astral rune", "Law rune"],
  note: "Cast it beside any bank. Chickens and salamanders on your player-owned farms produce swamp tar.",
  src: [
    TRAINING,
    "Harralander tar",
    "Telekinetic Grind",
    "Lunar spells",
    "Farming training",
  ],
});
const apothecary = option({
  id: "dream-of-iaia-apothecary",
  title: "Dream of Iaia apothecary",
  wiki: "Dream of Iaia",
  image: "Apothecary_(scenery).png",
  where: ["Anachronia"],
  how: "Build the apothecary with 50,000 of each Anachronia base camp resource, set your base camp workers to leaves, then stock the station with them. Every two leaves store 1 experience, which you collect by mixing tinctures.",
  why: "Herblore experience with no herbs: 350,000 an hour while you mix, and up to 50,400 a day if all 70 workers gather leaves. Building it gives 15,000 at once and stores 135,000 more.",
  needs: ["75 Herblore", "Extinction"],
  risks:
    "The station holds at most 350,000 experience and the base camp 150,000 leaves, so visit every day or so.",
  note: "Enter through the hibernation pod in the Effigy Incubator laboratory, north of the Anachronia lodestone.",
  src: [TRAINING, IRON, "Dream of Iaia", "Apothecary (scenery)"],
});
const energy = potion(
  "energy-potion",
  "Energy potions",
  "Energy potion",
  "Energy_potion_(3).png",
  26,
  "Combine unfinished harralander potions with Chocolate dust.",
  "The Wiki's level 26-38 method: 67.5 experience each, 322 potions to reach 38.",
  ["Harralander potion (unfinished)", "Chocolate dust"],
);
const prayer = potion(
  "prayer-potion",
  "Prayer potions",
  "Prayer potion",
  "Prayer_potion_(3).png",
  38,
  "Combine unfinished ranarr potions with Snape grass.",
  "The Wiki's level 38-55 method: 87.5 experience each; the potions restore Prayer.",
  ["Ranarr potion (unfinished)", "Snape grass"],
);
const superStrength = potion(
  "super-strength",
  "Super strength potions",
  "Super strength",
  "Super_strength_(4).png",
  55,
  "Combine unfinished kwuarm potions with Limpwurt root.",
  "The Wiki's level 55-63 method: 125 experience each.",
  ["Kwuarm potion (unfinished)", "Limpwurt root"],
);
const superAntisanguine = option({
  id: "super-antisanguine",
  title: "Super antisanguine",
  wiki: "Super antisanguine",
  image: "Super_antisanguine_(3).png",
  how: "Combine unfinished kwuarm potions with exalted essence. Mine the essence at the Exalted Quarry on Havenhythe and process it there with 51 Crafting.",
  why: "The same 125 experience as a super strength potion, without needing limpwurt roots. A dose gives 40% protection from sanguine attacks for 6 minutes, useful on Havenhythe.",
  needs: ["55 Herblore", "Partial completion of Heralds of Crimson"],
  supplies: ["Kwuarm potion (unfinished)", "Exalted essence"],
  note: mixAnywhere,
  src: ["Super antisanguine", "Exalted essence", "Exalted essence mine"],
});
const superRestore = potion(
  "super-restore",
  "Super restores",
  "Super restore",
  "Super_restore_(3).png",
  63,
  "Combine unfinished snapdragon potions with Red spiders' eggs.",
  "The Wiki's level 63-72 method: 142.5 experience each; restores Prayer and drained stats.",
  ["Snapdragon potion (unfinished)", "Red spiders' eggs"],
);
const superRanging = potion(
  "super-ranging",
  "Super ranging potions",
  "Super ranging potion",
  "Super_ranging_potion_(4).png",
  72,
  "Combine unfinished dwarf weed potions with Wine of Zamorak.",
  "The Wiki's level 72-81 method: 162.5 experience each.",
  ["Dwarf weed potion (unfinished)", "Wine of Zamorak"],
);
const brew = potion(
  "saradomin-brew",
  "Saradomin brews",
  "Saradomin brew",
  "Saradomin_brew_(4).png",
  81,
  "Combine unfinished toadflax potions with Crushed nest.",
  "The Wiki's level 81-88 method: 180 experience each.",
  ["Toadflax potion (unfinished)", "Crushed nest"],
);
const extremes = potion(
  "extreme-attack",
  "Extreme potions",
  "Extreme attack",
  "Extreme_attack_(3).png",
  88,
  "Brew the highest extreme potion you can, from a three-dose super potion plus a secondary: attack 88 (clean avantoe), strength 89 (clean dwarf weed), defence 90 (clean lantadyme), magic 91 (ground mud runes), ranging 92 (5 grenwall spikes), necromancy 93 (ground miasma rune).",
  "The Wiki's level 88-99 method; attack gives 220 experience, and every extreme is an overload ingredient.",
  ["Super attack (3 doses)", "Clean avantoe"],
);
const primal = option({
  id: "primal-extract",
  title: "Primal extract",
  wiki: "Primal extract",
  image: "Primal_extract.png",
  how: "Combine Primal fruit pulp with empty vials: about 1,800 to 2,450 pulp an hour, 145 experience each.",
  why: "Roughly 260,000 to 355,000 experience an hour, and primal extract is a bomb ingredient. The Ironman guide's main method from 90.",
  needs: ["90 Herblore", "Primal fruit pulp"],
  supplies: ["Primal fruit pulp", "Vial"],
  note: "Pulp needs 90 Cooking, and its fruit needs 95 Farming to grow.",
  src: [TRAINING, IRON, "Primal extract"],
});
const overload = potion(
  "overload",
  "Overloads",
  "Overload",
  "Overload_(3).png",
  96,
  "Combine three-dose Extreme attack, strength, defence, ranging, magic and necromancy with one Clean torstol. Make all six extremes first.",
  "Each overload gives 1,000 experience, so 3,350 take you from 96 to 99; they are untradeable and useful in boss fights.",
  [
    "Extreme attack (3 doses)",
    "Extreme strength (3 doses)",
    "Extreme defence (3 doses)",
    "Extreme ranging (3 doses)",
    "Extreme magic (3 doses)",
    "Extreme necromancy (3 doses)",
    "Clean torstol",
  ],
);
const supreme = potion(
  "supreme-overload",
  "Supreme overloads",
  "Supreme overload potion",
  "Supreme_overload_potion_(6).png",
  98,
  "Make supreme overload potions at 98 Herblore, for 600 experience each. The recipe costs 900,000 coins from the Meilyr clan in Prifddinas, so you need Plague's End. Each one uses a crystal flask, an overload and all six super potions, four doses each. With 120 Herblore and the Herblore master cape's perk, a batch makes four potions from three potions' ingredients.",
  "A stronger overload; the Wiki's Overload variants calculator compares the costs.",
  [
    "Crystal flask",
    "Overload (4)",
    "Super attack (4)",
    "Super strength (4)",
    "Super defence (4)",
    "Super ranging potion (4)",
    "Super magic potion (4)",
    "Super necromancy (4)",
  ],
);
const poisonBomb = potion(
  "poison-bomb",
  "Poison bombs",
  "Poison bomb",
  "Poison_bomb.png",
  99,
  "Combine Primal extract, Clean irit, 2 Poison slime and Weapon poison++ (4) in a Bomb vial.",
  "The Wiki's level 99-101 method: 950 experience each, 3,005 bombs to reach 101.",
  [
    "Bomb vial",
    "Primal extract",
    "Clean irit",
    "Poison slime",
    "Weapon poison++ (4)",
  ],
);
const stickyBomb = potion(
  "sticky-bomb",
  "Sticky bombs",
  "Sticky bomb",
  "Sticky_bomb.png",
  101,
  "Combine Primal extract, 2 Beak snot, 2 Dinosaur claws and Clean cadantine in a Bomb vial; one of each from level 105.",
  "The Wiki's level 101-107 method: 1,000 experience each.",
  [
    "Bomb vial",
    "Primal extract",
    "Beak snot",
    "Dinosaur claws",
    "Clean cadantine",
  ],
);
const vulnerability = option({
  id: "vulnerability-bomb",
  title: "Vulnerability bombs",
  wiki: "Vulnerability bomb",
  image: "Vulnerability_bomb.png",
  how: "Combine Primal extract, soul runes, chaos runes, bottled dinosaur roars and Clean dwarf weed in a Bomb vial. From level 107 it takes 3 of each rune and one roar.",
  why: "The Wiki's level 107-118 method: 1,100 experience each, 51,598 bombs to reach 118.",
  needs: ["103 Herblore"],
  supplies: [
    "Bomb vial",
    "Primal extract",
    "Soul rune",
    "Chaos rune",
    "Bottled dinosaur roar",
    "Clean dwarf weed",
  ],
  sites: [
    pin(
      "Anachronia Dinosaur Farm rexes",
      "Corbicula rex (player-owned farm)",
      3646,
      4294,
      "Raise rexes to collect bottled dinosaur roar",
      "Corbicula_rex_(player-owned_farm).png",
    ),
  ],
  note: mixAnywhere,
  src: [TRAINING, "Vulnerability bomb"],
});
const elder = option({
  id: "elder-overload",
  title: "Elder overloads",
  wiki: "Elder overload potion",
  image: "Elder_overload_potion_(6).png",
  how: "Make elder overload potions; the recipe is bought from the Meilyr clan in Prifddinas.",
  why: "The strongest overload; the Wiki's Overload variants calculator compares the costs.",
  needs: ["106 Herblore", "Plague's End"],
  supplies: [
    "Supreme overload potion (6)",
    "Primal extract",
    "Clean fellstalk",
  ],
  note: mixAnywhere,
  src: [TRAINING, "Elder overload potion"],
});
const sorcery = option({
  id: "sorcery-powerburst",
  title: "Powerbursts of sorcery",
  wiki: "Powerburst of sorcery",
  image: "Powerburst_of_sorcery_(4).png",
  how: "Combine Primal extract, a four-dose Super runecrafting potion, Blood runes and Beak snot in a Powerburst vial.",
  why: "Useful for Runecrafting; beak snot comes from apoterrasaurs raised at the dinosaur farm.",
  needs: ["109 Herblore"],
  supplies: [
    "Primal extract",
    "Super runecrafting potion",
    "Blood rune",
    "Beak snot",
    "Powerburst vial",
  ],
  sites: [
    pin(
      "Anachronia Dinosaur Farm apoterrasaurs",
      "Arcane apoterrasaur (player-owned farm)",
      3646,
      4294,
      "Raise apoterrasaurs to collect beak snot",
      "Arcane_apoterrasaur_(player-owned_farm).png",
    ),
  ],
  note: mixAnywhere,
  src: [TRAINING, "Powerburst of sorcery"],
});
const feats = potion(
  "feats-powerburst",
  "Powerbursts of feats",
  "Powerburst of feats",
  "Powerburst_of_feats_(4).png",
  114,
  "Combine Primal extract, Clean snapdragon, a Summoning potion and a Bottled dinosaur roar in a Powerburst vial.",
  "The Wiki's level 118-120 method: 1,600 experience each, 11,709 potions to reach 120.",
  [
    "Powerburst vial",
    "Primal extract",
    "Clean snapdragon",
    "Summoning potion (3)",
    "Bottled dinosaur roar",
  ],
);

// Free players stop at level 5, so every stage after the first is members-only.
const members = (...args: Parameters<typeof stage>) => ({
  ...stage(...args),
  members: true,
});

export const HERBLORE: SkillRecord = {
  name: "Herblore",
  category: "Artisan",
  icon: "Herblore-icon.png",
  goal: 120,
  maxLevel: 120,
  freeToPlayCap: 5,
  description:
    "Combine herbs and secondary ingredients into potions. The free trial stops at level 5.",
  payoff: "Make combat and utility potions.",
  wiki: "Herblore",
  trainingWiki: TRAINING,
  membersNote:
    "Members can train beyond level 5. Druidic Ritual is optional for these basic recipes, not a prerequisite.",
  stages: [
    stage(1, 5, "Trial potions", [attack]),
    members(5, 12, "Quests and attack potions", [quests, attack, herbs]),
    members(12, 26, "Strength potions", [strength, tar, herbs]),
    members(26, 38, "Energy potions", [energy, tar, herbs]),
    members(38, 55, "Prayer potions", [prayer, tar, herbs]),
    members(55, 63, "Super strength", [
      superStrength,
      superAntisanguine,
      grindTar,
      tar,
    ]),
    members(63, 72, "Super restores", [superRestore, grindTar, tar]),
    members(72, 81, "Super ranging", [superRanging, grindTar, tar]),
    members(81, 88, "Saradomin brews", [brew, grindTar, apothecary, tar]),
    members(88, 96, "Extreme potions", [
      extremes,
      primal,
      grindTar,
      apothecary,
      tar,
    ]),
    members(96, 99, "Overloads", [
      overload,
      supreme,
      primal,
      grindTar,
      apothecary,
      tar,
    ]),
    members(99, 101, "Poison bombs", [
      poisonBomb,
      overload,
      primal,
      grindTar,
      apothecary,
    ]),
    members(101, 107, "Sticky bombs", [
      stickyBomb,
      vulnerability,
      elder,
      primal,
      grindTar,
      apothecary,
    ]),
    members(107, 118, "Vulnerability bombs", [
      vulnerability,
      elder,
      sorcery,
      primal,
      grindTar,
      apothecary,
    ]),
    members(118, 120, "Powerbursts of feats", [
      feats,
      vulnerability,
      sorcery,
      grindTar,
      apothecary,
    ]),
  ],
};
