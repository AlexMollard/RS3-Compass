import type { SkillRecord } from "../data.ts";
import { method, stage } from "./artisanKit.ts";
import { option } from "./optionKit.ts";

// Sources: https://runescape.wiki/w/Pay-to-play_Firemaking_training, /w/Free-to-play_Firemaking_training,
// /w/Ironman_Mode/Guide/Firemaking and each log's own page, read 2026-12-23.
// XP per log is the Wiki's group-bonfire figure (five or more players, or a permanent bonfire).
const P2P = "Pay-to-play Firemaking training";
const F2P = "Free-to-play Firemaking training";
const IRON = "Ironman Mode/Guide/Firemaking";
const WHERE =
  "Burn at any bonfire near a bank. The Yeti Town bonfire (Violet is Blue) is permanent and free to play.";

const burn = (
  id: string,
  logs: string,
  level: number,
  xp: string,
  extra: Partial<Parameters<typeof method>[0]> = {},
) =>
  method({
    id,
    title: `Burn ${logs}`,
    wiki: logs,
    image: `${logs.replaceAll(" ", "_")}.png`,
    location: "Lumbridge",
    method: `Add ${logs} to a bonfire near a bank, or light them in a line for more XP an hour with more attention.`,
    benefit: `${xp} XP per log on a group bonfire.`,
    requirements: [`${level} Firemaking`],
    supplies: [logs, "Tinderbox"],
    locationNote: WHERE,
    pages: [P2P, F2P, IRON, logs],
    ...extra,
  });

const logs = burn("logs-bonfire", "Logs", 1, "52.5");
const oak = burn("oak-bonfire", "Oak logs", 15, "88.5");
const willow = burn("willow-bonfire", "Willow logs", 30, "110.25");
const teak = burn("teak-bonfire", "Teak logs", 35, "126");
const maple = burn("maple-bonfire", "Maple logs", 45, "140", {
  benefit: "140 XP per log on a group bonfire at 45, rising to 182 at 99.",
});
const mapleKingdom = option({
  id: "maple-miscellania",
  title: "Burn maple logs from Miscellania",
  wiki: "Managing Miscellania",
  image: "Maple_logs.png",
  account: "ironman",
  how: "Put ten subjects on wood in Managing Miscellania, collect the maple logs and burn them at a permanent bonfire.",
  why: "133,000 to 160,000 XP an hour. The Ironman guide's route from 45 to 82: about 14,600 logs, which the kingdom makes in about 16 days, so you never cut them.",
  needs: [
    "45 Firemaking",
    "Throne of Miscellania",
    "Violet is Blue for the Yeti Town bonfire",
  ],
  supplies: ["Maple logs", "Tinderbox"],
  risks:
    "The same subjects also gather mahogany and herbs, so switch them to wood just before you collect.",
  note: "Burn at the Yeti Town bonfire, close to a bank.",
  src: [IRON, "Ironman Mode/Guide/Woodcutting", "Managing Miscellania"],
});
const acadia = burn("acadia-bonfire", "Acadia logs", 47, "147", {
  account: "ironman",
  benefit:
    "Slightly more XP per log than maple, rising with your level to 180 at 99 on a bonfire. The Ironman guide burns the logs left over from training Woodcutting to 65 in place of maple logs.",
});
const mahogany = burn("mahogany-bonfire", "Mahogany logs", 50, "189");
const eucalyptus = burn("eucalyptus-bonfire", "Eucalyptus logs", 58, "204.75", {
  members: true,
});
const yew = burn("yew-bonfire", "Yew logs", 60, "270.25");
const magic = burn("magic-bonfire", "Magic logs", 75, "320", {
  benefit:
    "320 XP per log on a group bonfire. Magic logs are free to play to burn, but players cannot cut magic trees without membership.",
});
const elder = burn("elder-bonfire", "Elder logs", 90, "468", { members: true });
const eternal = burn("eternal-bonfire", "Eternal magic logs", 100, "575", {
  members: true,
});

const vyrelords = method({
  id: "firemaking-vyrelords",
  title: "Kill vyrelords",
  wiki: "Vyrewatch/Strategies",
  image: "Vyrelord.png",
  location: "Darkmeyer",
  method:
    "Kill vyrelords and vyreladies in Darkmeyer with the Sunspear, which cremates them automatically. The basic Sunspear works; the reforged one is only a stronger weapon.",
  benefit:
    "150 Firemaking XP a kill, or 200 from level 90, with combat and Prayer XP and drops as well. Expect about 70,000 an hour with level 80 combat stats and 200,000 or more at high levels; the Wiki's 280,000 figure needs Morytania legs 4 and 500 cremated vyres.",
  requirements: [
    "The Lord of Vampyrium",
    "75 Attack to wield the Sunspear",
    "Optional: River of Blood (76 Firemaking) and 78 Attack, Ranged or Magic for the reforged Sunspear",
  ],
  supplies: ["Sunspear"],
  risks: "A real combat method; use Soul Split or Eclipsed Soul and food.",
  members: true,
  pages: [P2P, IRON, "Vyrewatch/Strategies"],
});
const accidental = method({
  id: "accidental-firemaking",
  title: "'Accidental' Firemaking",
  wiki: "'Accidental' Fletching and Firemaking",
  image: "'Accidental'_Fletching_and_Firemaking.png",
  location: "Anachronia",
  method:
    "Zygomite Carestyling from 82, Seggregation from 87 and Eggperimentation from 95, at the Anachronia Dinosaur Farm.",
  benefit:
    "No logs needed and the Ironman guide recommends it from 82; carestyling gives 249.6 XP per action, Seggregation 276.4 per egg and Eggperimentation 1,057.1 per ignition.",
  requirements: ["82 Firemaking", "Extinction"],
  members: true,
  account: "ironman",
  pages: [P2P, IRON, "'Accidental' Fletching and Firemaking"],
});
const curly = method({
  id: "curly-roots",
  title: "Curly roots",
  wiki: "Curly root",
  image: "Curly_root.png",
  location: "Jadinko Lair",
  method:
    "Chop curly jade roots in the Jadinko Lair and burn the roots in the nearby firepits.",
  benefit:
    "378.7 XP per root and about 250,000 Firemaking XP an hour from the firepits at the minimum levels with a ring of fire; free to do. Burning the roots as you cut them is much faster if you have Always Adze or Superheat Form.",
  requirements: ["83 Firemaking", "83 Woodcutting"],
  supplies: ["Hatchet"],
  members: true,
  pages: [P2P, IRON, "Curly root", "Jadinko Lair"],
});
const curlyBurnt = option({
  id: "curly-roots-burnt",
  title: "Curly roots, burnt as you cut",
  wiki: "Curly root",
  image: "Curly_root.png",
  where: ["Jadinko Lair"],
  how: "Turn on the Always Adze relic power or Superheat Form, then cut and collect curly jade roots. Every root burns as you take it, so you never visit a firepit.",
  why: "670,000 to 700,000 Firemaking XP an hour with the ring of fire and flame gloves, plus about 70,000 Woodcutting XP. The Ironman guide calls it the fastest method from 83. It uses no logs.",
  needs: [
    "83 Firemaking",
    "83 Woodcutting",
    "Always Adze (83 Archaeology and 79 Firemaking) or Superheat Form (91 Prayer and The Light Within)",
  ],
  supplies: ["Hatchet", "Prayer potions if you use Superheat Form"],
  risks:
    "Needs a click every few seconds. Roots burnt this way give no Jadinko Favour. Hide the attack option so you do not attack jadinkos by accident.",
  src: [IRON, "Curly root", P2P],
});
const charCave = option({
  id: "char-training-cave",
  title: "Char's training cave",
  wiki: "Char's training cave",
  image: "Char's_training_cave.png",
  how: "Talk to Char to start a five-minute session, take a pitch can and light fires on the grid in the patterns from the Book of Char. Repeat the spiral.",
  why: "680,000 to 745,000 Firemaking XP an hour with no logs, and no relic or prayer needed.",
  needs: ["91 Firemaking, not boostable", "The Firemaker's Curse"],
  supplies: ["The Book of Char"],
  risks: "Constant clicking. You cannot light fires without the book.",
  note: "South of Eagles' Peak; the Book of Char teleports you to the entrance once a day.",
  src: [IRON, "Char's training cave"],
});

export const FIREMAKING: SkillRecord = {
  name: "Firemaking",
  category: "Artisan",
  icon: "Firemaking-icon.png",
  goal: 110,
  maxLevel: 110,
  description:
    "Light logs or feed a bonfire. Teak, mahogany and magic logs are free to play to burn.",
  payoff: "Make cooking fires and unlock higher-tier burning materials.",
  wiki: "Firemaking",
  trainingWiki: "Free-to-play Firemaking training",
  membersNote:
    "Free players burn logs up to magic logs to 110, buying what they cannot cut. Members add eucalyptus, elder and eternal magic logs, vyrelords, curly roots, 'Accidental' Firemaking and Char's training cave.",
  stages: [
    stage(1, 15, "Logs", [logs]),
    stage(15, 30, "Oak logs", [oak]),
    stage(30, 35, "Willow logs", [willow]),
    stage(35, 45, "Teak logs", [teak]),
    stage(45, 50, "Maple logs", [maple, mapleKingdom, acadia]),
    stage(50, 58, "Mahogany logs", [mahogany, mapleKingdom, acadia]),
    stage(58, 60, "Eucalyptus or mahogany", [
      eucalyptus,
      mapleKingdom,
      mahogany,
      acadia,
    ]),
    stage(60, 75, "Yew logs", [yew, mapleKingdom, acadia]),
    stage(75, 90, "Magic logs and alternatives", [
      magic,
      vyrelords,
      mapleKingdom,
      curlyBurnt,
      curly,
      accidental,
    ]),
    stage(90, 100, "Elder logs and logless methods", [
      curlyBurnt,
      charCave,
      elder,
      vyrelords,
      curly,
      accidental,
      magic,
    ]),
    stage(100, 110, "Eternal magic logs and logless methods", [
      curlyBurnt,
      charCave,
      eternal,
      vyrelords,
      curly,
      accidental,
      elder,
      magic,
    ]),
  ],
};
