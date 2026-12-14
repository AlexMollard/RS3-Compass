import type { SkillRecord, TrainingOption } from "../data.ts";

const W = "https://runescape.wiki/w/";
const SOURCES = [
  W + "Pay-to-play_Dungeoneering_training",
  W + "Dungeoneering_floors",
  W + "Complexity",
  W + "Dungeoneering_Remastered",
];
// Every floor range and level below is from the Dungeoneering floors page; the advice is from the Pay-to-play guide.
const ADVICE =
  "Open the party interface from your ring of kinship, pick your highest unlocked floor on high complexity (low complexity cuts the XP by 75%) and clear it. The first clear of a floor gives bonus XP.";
const BUFFS =
  "Each floor you finish ticks off a floor of its theme and adds a floor buff; when every floor open to you is ticked, the buffs reset.";
const DEATHS = "Each death costs 6% of the floor's XP, up to 24%.";
const floors = (
  id: string,
  title: string,
  theme: string,
  range: string,
  members: boolean,
  requirements: string[],
  size: string,
  benefit: string,
  image = "Daemonheim_entrance.png",
): TrainingOption => ({
  id,
  title,
  wiki: "Dungeoneering floors",
  image,
  members,
  locations: ["Daemonheim"],
  sites: [
    {
      label: "Daemonheim entrance",
      wiki: "Daemonheim",
      map: { x: 3449, y: 3714, plane: 0 },
      access: "Dungeon floors are generated separately.",
    },
  ],
  locationNote:
    "The pin marks the entrance; dungeon rooms and resources are procedurally generated.",
  method: `Clear the ${theme} floors (${range}). ${ADVICE} ${size} ${BUFFS}`,
  benefit,
  requirements,
  risks: `Bosses and rooms can kill you. ${DEATHS}`,
  supplies: ["Ring of kinship"],
  checked: "2026-12-15",
  sources: SOURCES,
});
const SMALL =
  "Run small dungeons: the guide says small is the most efficient up to floor 18, and use the highest floor you can enter.";
const frozen = floors(
  "daemonheim-floors",
  "Frozen floors",
  "Frozen",
  "floors 1-11, levels 1-21",
  false,
  ["Ring of kinship"],
  SMALL,
  "Frozen floors need no other skill; free players can run every floor to 35 and still reach 120.",
  "Frozen_symbol.png",
);
const abandoned1 = floors(
  "abandoned-floors",
  "Abandoned floors",
  "Abandoned 1",
  "floors 12-17, levels 23-33",
  false,
  ["23 Dungeoneering"],
  SMALL,
  "Higher floors give more XP. Antipoison can be needed from here.",
  "Abandoned_symbol.png",
);
const furnished = floors(
  "furnished-floors",
  "Furnished floors",
  "Furnished",
  "floors 18-29, levels 35-57",
  false,
  ["35 Dungeoneering"],
  "Go to medium or larger dungeons from floor 18; with a full party of 5, large dungeons at 5:5 give the most XP but take much longer.",
  "Larger dungeons give more XP than small ones. Open as many doors as you can, even off the boss path.",
  "Furnished_symbol.png",
);
const abandoned2 = floors(
  "abandoned-2-floors",
  "Abandoned 2 floors",
  "Abandoned 2",
  "floors 30-35, levels 59-69",
  false,
  ["59 Dungeoneering"],
  "Solo players are better off in medium dungeons; large dungeons at 5:5 suit a full party.",
  "Floor 35 (level 69) is the deepest floor free players can enter; they keep repeating floors 1-35 to 120.",
  "Abandoned_symbol.png",
);
const occult = floors(
  "member-deep-floors",
  "Occult floors",
  "Occult",
  "floors 36-47, levels 71-93",
  true,
  ["71 Dungeoneering"],
  "Join a large 5:5 party when you can; solo players do better in medium dungeons. At higher levels rush the lower floors rather than spending time on bonus rooms.",
  "The first members-only floors, with more XP per floor than floor 35.",
  "Occult_symbol.png",
);
const warped = floors(
  "warped-floors",
  "Warped floors",
  "Warped",
  "floors 48-60, levels 95-119",
  true,
  ["95 Dungeoneering"],
  "Join a large 5:5 party when you can; solo players do better in medium dungeons.",
  "The deepest floors and the most XP per floor.",
  "Warped_symbol.png",
);
const stage = (
  from: number,
  to: number,
  title: string,
  options: TrainingOption[],
  members = false,
) => ({ from, to, title, members, supplies: [] as string[], options });

export const DUNGEONEERING: SkillRecord = {
  name: "Dungeoneering",
  category: "Support",
  icon: "Dungeoneering-icon.png",
  description: "Explore Daemonheim floors alone or with a party.",
  goal: 40,
  maxLevel: 120,
  payoff: "Earn tokens and unlock deeper floors.",
  wiki: "Dungeoneering",
  trainingWiki: "Pay-to-play_Dungeoneering_training",
  membersNote:
    "Free players can enter floors 1-35 and still reach 120; the occult and warped floors, some rooms and most rewards are members-only.",
  stages: [
    stage(1, 23, "Frozen floors", [frozen]),
    stage(23, 35, "Abandoned floors", [abandoned1]),
    stage(35, 59, "Furnished floors", [furnished]),
    stage(59, 71, "Abandoned 2 floors", [abandoned2]),
    stage(71, 95, "Occult floors", [occult, abandoned2]),
    stage(95, 120, "Warped floors", [warped, abandoned2]),
  ],
};
