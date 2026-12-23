import type { SkillRecord } from "../data.ts";
import { method, pin, stage } from "./artisanKit.ts";
import { option } from "./optionKit.ts";

// Sources: https://runescape.wiki/w/Pay-to-play_Woodcutting_training, /w/Free-to-play_Woodcutting_training,
// /w/Ironman_Mode/Guide/Woodcutting and each tree's own page, read 2026-12-23.
const P2P = "Pay-to-play Woodcutting training";
const F2P = "Free-to-play Woodcutting training";
const IRON = "Ironman Mode/Guide/Woodcutting";
const FENMOOR = "Heralds of Crimson (partial)";

const bank = "Hatchet";

const trees = method({
  id: "trees",
  title: "Regular trees",
  wiki: "Tree",
  image: "Dying_tree.png",
  location: "Varrock",
  method:
    "Cut regular or dying trees near the Grand Exchange; claim a dwarven army axe from Major Mary Rancour.",
  benefit: "About 11,000 XP an hour; levels 1 to 10 take around 10 minutes.",
  requirements: ["1 Woodcutting"],
  supplies: [bank],
  sites: [
    pin(
      "Varrock dying trees",
      "Dying tree",
      3219,
      3373,
      undefined,
      "Dying_tree.png",
    ),
  ],
  pages: [P2P, F2P, IRON, "Dying tree"],
});
const oak = method({
  id: "oak",
  title: "Oak trees",
  wiki: "Oak",
  image: "Oak_tree.png",
  location: "Rimmington",
  method:
    "Cut oaks; the Wiki also names east of Draynor Village bank and south-west of Varrock west bank.",
  benefit: "About 14,000 XP an hour.",
  requirements: ["10 Woodcutting"],
  supplies: [bank],
  sites: [pin("Rimmington oaks", "Oak", 2925, 3234, undefined, "Oak_tree.png")],
  pages: [P2P, F2P, "Oak"],
});
const willow = method({
  id: "willow",
  title: "Draynor willows",
  wiki: "Willow",
  image: "Willow_tree.png",
  location: "Draynor Village",
  method: "Cut the willows south-west of the Draynor Village bank.",
  benefit: "About 19,000 XP an hour.",
  requirements: ["20 Woodcutting"],
  supplies: [bank],
  sites: [
    pin("Draynor willows", "Willow", 3082, 3238, undefined, "Willow_tree.png"),
  ],
  pages: [P2P, F2P, "Willow"],
});
const teak = method({
  id: "teak",
  title: "Musa Point teak",
  wiki: "Teak",
  image: "Teak_tree.png",
  location: "Musa Point",
  method:
    "Cut the teak trees at Musa Point on Karamja; drop the logs from the action bar to keep cutting.",
  benefit:
    "About 34,000 XP an hour, and a 2% chance of special teak logs. Free to play.",
  requirements: ["30 Woodcutting"],
  supplies: [bank],
  sites: [
    pin("Musa Point teak", "Teak", 2895, 3150, undefined, "Teak_tree.png"),
  ],
  pages: [P2P, F2P, IRON, "Teak"],
});
const maple = method({
  id: "maple",
  title: "Maple trees",
  wiki: "Maple Tree",
  image: "Maple_tree.png",
  location: "Gower farm",
  method:
    "Cut the maples north of Gower farm (free to play). Members can use Seers' Village, where a Seers' headband 2 adds 10% XP.",
  benefit: "About 40,000 XP an hour. Maple trees are free to play.",
  requirements: ["40 Woodcutting"],
  supplies: [bank],
  sites: [
    pin(
      "Gower farm maples",
      "Maple Tree",
      3248,
      3362,
      undefined,
      "Maple_tree.png",
    ),
  ],
  pages: [P2P, F2P, "Maple Tree"],
});
const acadia = method({
  id: "acadia",
  title: "Het's Oasis acadia trees",
  wiki: "Acadia tree",
  image: "Acadia_tree.png",
  location: "Het's Oasis",
  method:
    "Cut the acadia trees west of Het's Oasis. Members can also use Menaphos after partial The Jack of Spades.",
  benefit: "60,000 to 85,000 XP an hour; free to play.",
  requirements: ["50 Woodcutting"],
  supplies: [bank],
  sites: [
    pin(
      "Acadia west of Het's Oasis",
      "Acadia tree",
      3309,
      3247,
      undefined,
      "Acadia_tree.png",
    ),
  ],
  pages: [P2P, F2P, IRON, "Acadia tree"],
});
const roots = method({
  id: "petrified-roots",
  title: "Petrified roots (Fenmoor Totems)",
  wiki: "Petrified roots",
  image: "Petrified_roots_detail.png",
  location: "Fenmoor Totems",
  method:
    "Cut the patches of petrified roots on the active petrified tree after speaking to Mossteeth. Keep the swamp brazier lit for the Dry Heat buff.",
  benefit: "About 95,000 XP an hour at 65.",
  requirements: ["65 Woodcutting", "65 Fletching", FENMOOR],
  supplies: [bank],
  risks:
    "Higher intensity than ivy. World 16 is the official Fenmoor Totems world.",
  members: true,
  pages: [P2P, "Fenmoor Totems", "Petrified roots"],
});
const ivy = method({
  id: "choking-ivy",
  title: "Choking ivy",
  wiki: "Choking ivy",
  image: "Choking_ivy.png",
  location: "Varrock Palace",
  method:
    "Cut ivy on walls such as the north wall of Varrock Palace. In Prifddinas' Crwys district the Voice of Seren adds 20% base XP.",
  benefit:
    "107,000 to 135,000 XP an hour; low intensity, but no logs. Up to 160,000 with the Voice of Seren.",
  requirements: ["68 Woodcutting"],
  supplies: [bank],
  members: true,
  sites: [
    pin(
      "Varrock Palace north wall ivy",
      "Choking ivy",
      3217,
      3498,
      "Members",
      "Choking_ivy.png",
    ),
  ],
  pages: [P2P, IRON, "Choking ivy"],
});
const crystallise = method({
  id: "acadia-crystallise",
  title: "Acadia trees with Crystallise",
  wiki: "Crystallise",
  image: "Acadia_tree.png",
  location: "Het's Oasis",
  method:
    "Recast Crystallise on an acadia tree every 30 seconds and cut it; Light Form raises the bonus to 40%. No logs are gained.",
  benefit: "About 155,000 XP an hour.",
  requirements: [
    "80 Woodcutting",
    "The Light Within",
    "88 Magic to cast Crystallise",
  ],
  supplies: [bank, "Crystallise runes"],
  risks: "Keep a full backpack so the tree does not deplete.",
  members: true,
  pages: [P2P, IRON, "Crystallise", "The Light Within"],
});
const yew = method({
  id: "yew",
  title: "Rimmington yews",
  wiki: "Yew",
  image: "Yew.png",
  location: "Rimmington",
  method: "Cut yews; the free-to-play route from 70 Woodcutting to 110.",
  benefit: "50,000 to 77,000 XP an hour; free to play.",
  requirements: ["70 Woodcutting"],
  supplies: [bank],
  sites: [pin("Rimmington yews", "Yew", 2925, 3228, undefined, "Yew.png")],
  pages: [F2P, "Yew"],
});
const bark = method({
  id: "petrified-bark",
  title: "Petrified bark (Fenmoor Totems)",
  wiki: "Petrified bark (tree)",
  image: "Petrified_bark_detail.png",
  location: "Fenmoor Totems",
  method:
    "Cut petrified bark on the active petrified tree. Bark cannot go in a wood box; burn it on site or carry it to the totem deposit pile.",
  benefit: "220,000 to 260,000 XP an hour.",
  requirements: ["85 Woodcutting", "65 Fletching", FENMOOR],
  supplies: [bank],
  risks: "High intensity.",
  members: true,
  pages: [P2P, IRON, "Fenmoor Totems", "Petrified bark (tree)"],
});
const crystalTree = method({
  id: "crystal-tree",
  title: "Crystal trees",
  wiki: "Crystal tree",
  image: "Crystal_tree.png",
  location: "Crystal trees",
  method:
    "Cut the active crystal tree; it moves every two hours, and a Max Guild skill portal can be attuned to it.",
  benefit:
    "Low intensity; about 140,000 base XP an hour at 94 with a hatchet of ember and glade.",
  requirements: ["94 Woodcutting"],
  supplies: [bank],
  members: true,
  pages: ["Crystal tree"],
});
const fennIvy = option({
  id: "fenn-ivy",
  title: "Fenn ivy",
  wiki: "Fenn ivy",
  image: "Choking_ivy.png",
  how: "Cut the fenn ivy on the standalone wall in Fenmoor.",
  why: "About 200,000 base XP an hour at 103 with very little attention, a step up from choking ivy. It gives no logs.",
  needs: ["103 Woodcutting", FENMOOR],
  supplies: [bank],
  note: "Half way between Globin Village and Linbog Village in Fenmoor.",
  src: ["Fenn ivy", IRON],
});
const bamboo = method({
  id: "golden-bamboo",
  title: "Golden bamboo",
  wiki: "Golden Bamboo (tree)",
  image: "Golden_bamboo_detail.png",
  location: "Uncharted Isles",
  method:
    "Claim an Uncharted Isle that has golden bamboo and cut about 100 bamboo per tree a day.",
  benefit:
    "About 300,000 XP an hour at 99, with no time counted for finding bamboo.",
  requirements: ["96 Woodcutting", "Impressing the Locals", "Flag Fall"],
  supplies: [bank, "Supplies from Rosie for the voyage"],
  risks: "Trees are found at random and each has a daily cap.",
  members: true,
  pages: [P2P, "Golden Bamboo (tree)"],
});
const eternal = method({
  id: "eternal-magic",
  title: "Eternal magic trees",
  wiki: "Eternal magic tree",
  image: "Eternal_magic_tree.png",
  location: "Eternal magic grove",
  method:
    "Cut the eternal magic trees in the Piscatoris Hunter area. Follow the call-to-action side of the tree for the Lumberjack's Intuition buff.",
  benefit:
    "About 210,000 XP an hour. The only source of eternal magic logs, which Fletching and Construction use.",
  requirements: ["100 Woodcutting"],
  supplies: [bank],
  members: true,
  sites: [
    pin(
      "Piscatoris eternal magic trees",
      "Eternal magic tree",
      2325,
      3583,
      "Members",
      "Eternal_magic_tree.png",
    ),
  ],
  pages: [P2P, IRON, "Eternal magic tree"],
});
const wood = method({
  id: "petrified-wood",
  title: "Petrified wood (Fenmoor Totems)",
  wiki: "Petrified wood",
  image: "Petrified_logs.png",
  location: "Fenmoor Totems",
  method:
    "Return to Fenmoor Totems and cut petrified wood from the active petrified tree.",
  benefit: "375,000 to 430,000 XP an hour.",
  requirements: ["105 Woodcutting", "65 Fletching", FENMOOR],
  supplies: [bank],
  risks: "High intensity.",
  members: true,
  pages: [P2P, IRON, "Petrified wood"],
});

export const WOODCUTTING: SkillRecord = {
  name: "Woodcutting",
  category: "Gathering",
  icon: "Woodcutting-icon.png",
  goal: 110,
  maxLevel: 110,
  description:
    "Cut trees for logs used in Firemaking and Fletching. The best tree at each level is not always the highest-tier one.",
  payoff: "Supply logs and unlock higher-tier trees.",
  wiki: "Woodcutting",
  trainingWiki: "Free-to-play Woodcutting training",
  membersNote:
    "Free players can reach 110 with regular trees, oak, willow, teak, maple, acadia and yew. Members add Fenmoor Totems, choking and fenn ivy, crystal and eternal magic trees.",
  stages: [
    stage(1, 10, "Regular trees", [trees]),
    stage(10, 20, "Oak trees", [oak]),
    stage(20, 30, "Willow trees", [willow]),
    stage(30, 40, "Teak trees", [teak]),
    stage(40, 50, "Maple trees", [maple]),
    stage(50, 65, "Acadia trees", [acadia]),
    stage(65, 68, "Petrified roots or acadia", [roots, acadia]),
    stage(68, 80, "Choking ivy", [ivy, acadia, yew]),
    stage(80, 85, "Crystallise or ivy", [crystallise, ivy, acadia, yew]),
    stage(85, 100, "Petrified bark or ivy", [
      bark,
      crystalTree,
      bamboo,
      ivy,
      acadia,
      yew,
    ]),
    stage(100, 105, "Bark or eternal magic", [
      bark,
      eternal,
      fennIvy,
      bamboo,
      ivy,
      yew,
    ]),
    stage(105, 110, "Petrified wood or eternal magic", [
      wood,
      eternal,
      fennIvy,
      bamboo,
      yew,
    ]),
  ],
};
