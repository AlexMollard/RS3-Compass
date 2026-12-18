import type { SkillRecord } from "../data.ts";
import { method, stage } from "./artisanKit.ts";

// Sources: https://runescape.wiki/w/Pay-to-play_Firemaking_training, /w/Free-to-play_Firemaking_training,
// /w/Ironman_Mode/Guide/Firemaking and each log's own page, read 2026-12-15.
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
const maple = burn("maple-bonfire", "Maple logs", 45, "140");
const acadia = burn("acadia-bonfire", "Acadia logs", 47, "147", {
  account: "ironman",
  benefit:
    "147 XP per log; the Ironman guide suggests it from 47 and disassembling the logs, which have about a 4% junk chance.",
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
    "Kill vyrelords and vyreladies in Darkmeyer with the reforged Sunspear, which cremates them automatically.",
  benefit:
    "Around 280,000 Firemaking XP an hour (150 XP a kill) with combat, Prayer and drops as well; low input.",
  requirements: [
    "76 Firemaking",
    "The Lord of Vampyrium",
    "75 Attack to wield the Sunspear",
    "River of Blood for the reforged Sunspear",
  ],
  supplies: ["Sunspear (reforged)"],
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
    "378.7 XP per root and about 250,000 Firemaking XP an hour at the minimum levels with a ring of fire; free to do.",
  requirements: ["83 Firemaking", "83 Woodcutting"],
  supplies: ["Hatchet"],
  members: true,
  pages: [P2P, IRON, "Curly root", "Jadinko Lair"],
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
    "Free players burn logs up to magic logs to 110, buying what they cannot cut. Members add eucalyptus, elder and eternal magic logs, vyrelords, curly roots and 'Accidental' Firemaking.",
  stages: [
    stage(1, 15, "Logs", [logs]),
    stage(15, 30, "Oak logs", [oak]),
    stage(30, 35, "Willow logs", [willow]),
    stage(35, 45, "Teak logs", [teak]),
    stage(45, 50, "Maple logs", [maple, acadia]),
    stage(50, 58, "Mahogany logs", [mahogany, acadia]),
    stage(58, 60, "Eucalyptus or mahogany", [eucalyptus, mahogany, acadia]),
    stage(60, 75, "Yew logs", [yew, acadia]),
    stage(75, 90, "Magic logs and alternatives", [
      magic,
      vyrelords,
      curly,
      accidental,
    ]),
    stage(90, 100, "Elder logs", [elder, vyrelords, curly, accidental, magic]),
    stage(100, 110, "Eternal magic logs", [
      eternal,
      vyrelords,
      curly,
      accidental,
      elder,
      magic,
    ]),
  ],
};
