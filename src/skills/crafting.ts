import type { LocationRecord } from "../locations.ts";
import type { SkillRecord } from "../data.ts";
import { option, pin, stage } from "./optionKit.ts";

const P2P = "Pay-to-play Crafting training";
const F2P = "Free-to-play Crafting training";
const IRON = "Ironman Mode/Guide/Crafting";

const none = "Craft at any bank; no fixed resource node is required.";

const bowstrings = option({
  id: "flax",
  title: "Spin bowstrings",
  wiki: "Bowstring",
  image: "Bowstring.png",
  where: ["Taverley"],
  free: true,
  how: "Pick Flax and spin it into Bowstring at a spinning wheel; bank the bowstrings.",
  why: "The Wiki's level 1-22 method in both guides; up to 2,000 an hour at the wheel in the Ranger's Workroom, and bowstrings supply Fletching.",
  needs: ["1 Crafting"],
  supplies: ["Flax"],
  sites: [
    pin("Falador spinning wheel", "Spinning wheel", 2981, 3314),
    pin("Taverley flax", "Flax", 2881, 3471, undefined, "Flax.png"),
  ],
  src: [P2P, F2P],
});
const leatherShields = option({
  id: "leather-shields",
  title: "Leather shields",
  wiki: "Hard leather shield",
  image: "Hard_leather_shield.png",
  free: true,
  how: "Kill cows for cowhides and have a tanner turn them into Leather. Make leather shields to level 10, then have cowhides made into Hard leather (3 coins each) and make hard leather shields. Each shield takes 4 pieces.",
  why: "80 experience a leather shield and 120 a hard leather shield, against 15 for a bowstring. You can gather everything yourself.",
  needs: ["1 Crafting", "10 Crafting for hard leather shields"],
  supplies: ["Leather", "Hard leather", "Needle", "Thread"],
  risks: "Four hides a shield, so gathering cowhides takes most of the time.",
  note: "Ellis the tanner is in Al Kharid. Craft at any bank.",
  src: ["Leather shield", "Hard leather shield", "Hard leather", "Tanner"],
});
const studdedShields = option({
  id: "studded-shields",
  title: "Studded leather shields",
  wiki: "Studded leather shield",
  image: "Studded_leather_shield.png",
  free: true,
  how: "Make a leather shield from 4 Leather, then add Steel studs to it. Smith each set of studs from one Steel bar at an anvil.",
  why: "80 experience for the leather shield and 120 for the studs, 200 in all, against 55 for a sapphire necklace. Smithing the studs adds 75 Smithing experience.",
  needs: ["20 Crafting", "20 Smithing to make the studs"],
  supplies: ["Leather", "Steel studs", "Needle", "Thread"],
  note: none,
  src: ["Studded leather shield", "Leather shield", "Steel studs"],
});
const chaps = option({
  id: "leather-chaps",
  title: "Leather chaps",
  wiki: "Leather chaps",
  image: "Leather_chaps.png",
  free: true,
  how: "Use a needle and thread on 2 Leather to make leather chaps, 40 experience each.",
  why: "Available at level 1; the members guide lists chaps, or low-level quests, as the fastest way to level 20.",
  needs: ["1 Crafting"],
  supplies: ["Leather", "Needle", "Thread"],
  note: none,
  src: [P2P, "Leather chaps"],
});
const quests = option({
  id: "crafting-quests",
  title: "Crafting quests",
  wiki: "Quests/Experience rewards",
  image: "Quest_points.png",
  how: "Complete Goblin Diplomacy, Sheep Shearer, Gunnar's Ground (needs 5 Crafting) and Murder Mystery for Crafting experience.",
  why: "The Ironman guide's opening, since Ironmen cannot buy materials: 2,206 experience in all, enough for level 14.",
  needs: [
    "Goblin Diplomacy",
    "Sheep Shearer",
    "Gunnar's Ground",
    "Murder Mystery",
  ],
  account: "ironman",
  src: [IRON, P2P],
});
const crafteneering = option({
  id: "crafteneering",
  title: "Crafteneering",
  wiki: "Protoleather body",
  image: "Protoleather_body.png",
  free: true,
  how: "Run a complex Dungeoneering floor for rusty coins, buy Protomastyx hide and thread from the Smuggler, craft protoleather bodies and sell them back for 420 rusty coins each.",
  why: "Needs no gold, from level 9. Members reach up to about 84,000 base experience an hour with a maxed artisan ring of kinship, Bladed Dive and double Surge.",
  needs: ["9 Crafting", "Daemonheim access"],
  supplies: ["Protomastyx hide", "Thread", "Rusty coins"],
  account: "ironman",
  note: "Daemonheim has no card of its own; the method runs on a Dungeoneering floor.",
  src: [IRON, P2P],
});
const commonRocks = option({
  id: "common-gem-rocks",
  title: "Common gem rocks",
  wiki: "Common gem rock",
  image: "Common_gem_rock.png",
  free: true,
  how: "Mine common gem rocks for opals, lapis lazuli, jade and red topaz and cut them. Cut lapis first, as it cannot be crushed.",
  why: "The Ironman guide's level 16-20 method. Any Mining level works, but only 16 Mining gives every gem.",
  needs: ["Pickaxe", "16 Mining for every gem"],
  account: "ironman",
  risks: "Opal, jade and red topaz can be crushed into useless crushed gems.",
  note: "Common gem rocks are in the Al Kharid and Burthorpe mines.",
  src: [IRON, F2P, "Common gem rock"],
});
const uncommonRocks = option({
  id: "uncommon-gem-rocks",
  title: "Uncommon gem rocks",
  wiki: "Uncommon gem rock",
  image: "Uncommon_gem_rock.png",
  free: true,
  how: "Mine uncommon gem rocks for sapphires, emeralds and rubies, which cannot be crushed, then cut them. A gem bag extends each trip; keep gems for porters.",
  why: "The Ironman guide's level 20-75 method; the Wiki's gem rocks page shows higher rocks are never worth it per durability.",
  needs: ["20 Mining", "27 Mining for emeralds", "34 Mining for rubies"],
  supplies: ["Pickaxe", "Chisel"],
  account: "ironman",
  note: "Mystical sand seed or a poor locator reach the Al Kharid mine quickly.",
  src: [IRON, F2P],
});

const cut = (id: string, gem: string, level: number, free = true) =>
  option({
    id,
    title: `Cut ${gem}s`,
    wiki: `Uncut ${gem}`,
    image: `Uncut_${gem}.png`,
    free,
    how: `Use a Chisel on Uncut ${gem}s at a bank and bank the cut gems.`,
    why: "The Wiki's fastest Crafting method from level 20 to 99, with no extra requirements; about 5,600 gems an hour.",
    needs: [`${level} Crafting`],
    supplies: [`Uncut ${gem}`, "Chisel"],
    note: none,
    src: [P2P, F2P],
  });
const sapphire = cut("sapphire", "sapphire", 20);
const emerald = cut("emerald", "emerald", 27);
const ruby = cut("ruby", "ruby", 34);
const diamond = cut("diamond", "diamond", 43);
const dragonstone = cut("dragonstone", "dragonstone", 55, false);

const jewel = (
  id: string,
  title: string,
  level: number,
  gem: string,
  why: string,
) =>
  option({
    id,
    title,
    wiki: title,
    image: `${title.replaceAll(" ", "_")}.png`,
    where: ["City of Um"],
    free: true,
    how: `Use a Gold bar and a cut ${gem} on a furnace to make ${title.toLowerCase()}s; bank the finished jewellery.`,
    why,
    needs: [`${level} Crafting`],
    supplies: [
      "Gold bar",
      gem[0].toUpperCase() + gem.slice(1),
      title.endsWith("ring") ? "Ring mould" : "Necklace mould",
    ],
    note: "The Wiki smelts jewellery at the City of Um furnace, which has a bank chest four tiles away.",
    src: [F2P],
  });
const sapphireNecklace = jewel(
  "sapphire-necklace",
  "Sapphire necklace",
  22,
  "sapphire",
  "The free-to-play ladder's level 22-27 step.",
);
const emeraldRing = jewel(
  "emerald-ring",
  "Emerald ring",
  27,
  "emerald",
  "The free-to-play ladder's level 27-29 step.",
);
const emeraldNecklace = jewel(
  "emerald-necklace",
  "Emerald necklace",
  29,
  "emerald",
  "The free-to-play ladder's level 29-34 step; the Wiki also lists it as slow but profitable.",
);
const rubyRing = jewel(
  "ruby-ring",
  "Ruby ring",
  34,
  "ruby",
  "The free-to-play ladder's level 34-40 step.",
);
const rubyNecklace = jewel(
  "ruby-necklace",
  "Ruby necklace",
  40,
  "ruby",
  "The free-to-play ladder's level 40-43 step.",
);
const diamondRing = jewel(
  "diamond-ring",
  "Diamond ring",
  43,
  "diamond",
  "The free-to-play ladder's level 43-56 step.",
);
const diamondNecklace = jewel(
  "diamond-necklace",
  "Diamond necklace",
  56,
  "diamond",
  "The free-to-play ladder's level 56-99 step; the slow way to 99 without members.",
);

const hide = (
  id: string,
  colour: string,
  level: number,
  body: number,
  shield: string,
  free = false,
) =>
  option({
    id,
    title: `${colour} dragonhide`,
    wiki: "Dragonhide armour",
    image: `${colour}_dragonhide_body.png`,
    free,
    how: `Use a needle and thread on ${colour} dragon leather to make ${colour.toLowerCase()} dragonhide bodies (${body} experience each)${shield}. High Level Alchemy recovers coins and trains Magic.`,
    why: "Dragonhide armour gives at least 300,000 experience an hour, at a higher up-front cost than gems.",
    needs: [`${level} Crafting`],
    supplies: [`${colour} dragon leather`, "Needle", "Thread"],
    note: none,
    src: [P2P, F2P],
  });
const green = hide(
  "green-dragonhide",
  "Green",
  40,
  186,
  "; shields give 248",
  true,
);
const blue = hide(
  "blue-dragonhide",
  "Blue",
  50,
  210,
  "; shields give 280",
  true,
);
const red = hide("red-dragonhide", "Red", 55, 234, "; shields give 312");
const black = hide("black-dragonhide", "Black", 60, 258, "; shields give 344");
const royal = hide("royal-dragonhide", "Royal", 65, 282, "");

const staves = option({
  id: "battlestaves",
  title: "Battlestaves",
  wiki: "Battlestaff",
  image: "Water_battlestaff.png",
  how: "Add an orb to a Battlestaff: water at 54, earth at 58, fire at 62 and air at 66 Crafting. Bank the elemental staves.",
  why: "Fast experience for its level: 220,000 an hour for water up to 302,500 for air. The Grand Exchange limits staff purchases to 5,000 every four hours.",
  needs: ["54 Crafting", "58 for earth", "62 for fire", "66 for air"],
  supplies: ["Battlestaff", "Elemental orbs"],
  note: none,
  src: [P2P],
});
const urns = option({
  id: "decorated-urns",
  title: "Decorated urns",
  wiki: "Decorated fishing urn (no rune)",
  image: "Decorated_fishing_urn_(no_rune).png",
  where: ["Crafting Guild"],
  how: "Shape, fire and decorate urns, from fishing and woodcutting urns at 76 up to farming urns at 84. The Fire Urn spell replaces the oven and more than doubles profit and experience.",
  why: "Slow, but very profitable: about 737 urns an hour.",
  needs: ["76 Crafting"],
  supplies: ["Soft clay", "Urn decorations"],
  note: "The nearest pottery oven and wheel to a bank are in the Crafting Guild.",
  src: [P2P],
});
const harps = option({
  id: "harps",
  title: "Ithell harps",
  wiki: "Harp",
  image: "Harp.png",
  where: ["Ithell harps"],
  how: "Play the four harmonium harps in the Ithell district. They go out of tune in steps and must be retuned.",
  why: "About 80,000 experience an hour (100,000 with Voice of Seren), little attention, and harmonic dust for crystal tools.",
  needs: ["75 Crafting", "Plague's End"],
  sites: [pin("Ithell harmonium harps", "Harp", 2132, 3338, "Plague's End")],
  src: [P2P, IRON],
});
const flasks = option({
  id: "potion-flasks",
  title: "Potion flasks",
  wiki: "Potion flask",
  image: "Potion_flask.png",
  how: "Mine red sandstone, make robust glass at a robust glass machine, then use a Glassblowing pipe on the glass. Each flask gives 100 experience.",
  why: "Six-dose containers for your own potions, and flasks sell well.",
  needs: ["89 Crafting", "81 Mining", "As a First Resort"],
  supplies: ["Red sandstone", "Robust glass", "Glassblowing pipe"],
  sites: [
    pin(
      "Oo'glog red sandstone",
      "Red sandstone (rock)",
      2585,
      2874,
      "81 Mining",
      "Red_sandstone_(rock,_full).png",
    ),
  ],
  src: [P2P],
});
const crystalFlasks = option({
  id: "crystal-flasks",
  title: "Crystal flasks",
  wiki: "Crystal flask",
  image: "Crystal_flask.png",
  where: ["Ithell harps"],
  how: "Mine crystal-flecked sandstone in Ithell, make crystal glass and blow it into flasks. Each gives 150 experience, 20% more during Ithell's Voice of Seren.",
  why: "Needed for combination potions, including supreme overloads.",
  needs: ["89 Crafting", "81 Mining", "Plague's End", "As a First Resort"],
  supplies: ["Crystal-flecked sandstone", "Glassblowing pipe"],
  sites: [
    pin(
      "Ithell crystal-flecked sandstone",
      "Crystal-flecked sandstone",
      2144,
      3354,
      "Plague's End; 81 Mining",
      "Crystal-flecked_sandstone_(rock,_full).png",
    ),
  ],
  src: [P2P],
});
const tannery = option({
  id: "iaia-tannery",
  title: "Dream of Iaia tannery",
  wiki: "Dream of Iaia",
  image: "Dream_of_Iaia.png",
  how: "Build the tannery in the Dream of Iaia, then assign Anachronia base camp workers to gathering hides to restock it: each worker yields 720 experience a day. Dye leather at the tannery to collect the stored experience.",
  why: "The Ironman guide's level 75-99 pick; much quicker per hour played than harps.",
  needs: [
    "75 Crafting",
    "Extinction",
    "50,000 of each Anachronia base camp resource to build",
  ],
  account: "ironman",
  note: "The Dream of Iaia is reached from the Effigy Incubator laboratory on Anachronia.",
  src: [IRON, "Dream of Iaia", "Tannery"],
});
const adorning = option({
  id: "adorning",
  title: "Adorn starbloom or apex gear",
  wiki: "Tailoring",
  image: "Starbloom_robe_top_+_5.png",
  how: "Adorn a full +5 set of starbloom robes or apex hide armour, destroying the set. Each set gives 304,128 experience; about eight sets an hour.",
  why: "The Wiki's fastest method from level 100: about 2.4 million experience an hour.",
  needs: ["100 Crafting"],
  supplies: ["Full +5 starbloom or apex set"],
  note: none,
  src: [P2P],
});
const exquisite = option({
  id: "exquisite-urns",
  title: "Exquisite urns",
  wiki: "Exquisite mining urn (no rune)",
  image: "Exquisite_mining_urn_(no_rune).png",
  where: ["Crafting Guild"],
  how: "Shape, fire and decorate exquisite urns; each type unlocks at its own level from 102.",
  why: "About 750 urns an hour from scratch, at 318 experience for the mining urn, and profitable.",
  needs: ["102 Crafting"],
  supplies: ["Soft porcelain clay", "Gems"],
  note: "The nearest pottery oven and wheel to a bank are in the Crafting Guild.",
  src: [P2P],
});

export const CRAFTING: SkillRecord = {
  name: "Crafting",
  category: "Artisan",
  icon: "Crafting-icon.png",
  goal: 110,
  maxLevel: 110,
  description:
    "Turn fibres, hides and gems into useful materials and jewellery.",
  payoff: "Produce bowstrings, jewellery, armour and flasks for other skills.",
  wiki: "Crafting",
  trainingWiki: P2P,
  membersNote:
    "Free players can reach 99 with jewellery, cut gems and green or blue dragonhide; members add red, black and royal dragonhide, battlestaves, urns, harps and the level 100+ adorning methods.",
  stages: [
    stage(1, 22, "Bowstrings and leather", [
      bowstrings,
      leatherShields,
      chaps,
      quests,
      crafteneering,
      commonRocks,
    ]),
    stage(22, 27, "Sapphires", [
      sapphire,
      sapphireNecklace,
      studdedShields,
      uncommonRocks,
    ]),
    stage(27, 34, "Emeralds", [
      emerald,
      emeraldRing,
      emeraldNecklace,
      studdedShields,
      uncommonRocks,
    ]),
    stage(34, 43, "Rubies and green dragonhide", [
      ruby,
      green,
      rubyRing,
      rubyNecklace,
      uncommonRocks,
    ]),
    stage(43, 56, "Diamonds, dragonhide and battlestaves", [
      diamond,
      blue,
      red,
      staves,
      diamondRing,
      uncommonRocks,
    ]),
    stage(56, 75, "Dragonstones, dragonhide and battlestaves", [
      dragonstone,
      black,
      royal,
      staves,
      blue,
      diamond,
      diamondNecklace,
      uncommonRocks,
    ]),
    stage(75, 89, "Gems, harps and urns", [
      dragonstone,
      harps,
      urns,
      blue,
      diamond,
      diamondNecklace,
      tannery,
    ]),
    stage(89, 100, "Gems, flasks and harps", [
      dragonstone,
      flasks,
      crystalFlasks,
      harps,
      urns,
      blue,
      diamond,
      diamondNecklace,
      tannery,
    ]),
    // The guides list nothing free above 99, so free players keep cutting diamonds.
    stage(100, 110, "Adorning and exquisite urns", [
      adorning,
      exquisite,
      diamond,
      diamondNecklace,
    ]),
  ],
};

// Location images are the files shown by their linked Wiki articles.
export const CRAFTING_LOCATIONS: Record<string, LocationRecord> = {
  "Crafting Guild": {
    name: "Crafting Guild",
    wiki: "Crafting Guild",
    image: "Crafting_Guild_exterior.png",
    members: true,
    summary: "Has a pottery oven and wheel close to a bank, used for urns.",
  },
};
