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
  checked: "2026-12-23",
  sources: SOURCES,
});
const SMALL =
  "Run small dungeons: the guide says small is the most efficient up to floor 18, and use the highest floor you can enter.";
const SOLO =
  "Solo, pick the size by your own times: medium beats large if a large takes you more than about 1.7 times as long.";
const frozen = floors(
  "daemonheim-floors",
  "Frozen floors",
  "Frozen",
  "floors 1-11, levels 1-21",
  false,
  ["Ring of kinship"],
  `Your first dungeon has to be low complexity; finishing it unlocks high. ${SMALL}`,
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
  `Large dungeons at 5:5 suit a full party. ${SOLO}`,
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
  `Join a large 5:5 party when you can. ${SOLO} At higher levels rush the lower floors rather than spending time on bonus rooms.`,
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
  `Join a large 5:5 party when you can. ${SOLO}`,
  "The deepest floors and the most XP per floor.",
  "Warped_symbol.png",
);
const resourceDungeons: TrainingOption = {
  id: "resource-dungeons",
  title: "First visits to resource dungeons",
  wiki: "Resource dungeon",
  image: "Teleporting_resource_dungeon.png",
  members: false,
  locations: [
    "Edgeville Dungeon hill giants",
    "Karamja Volcano",
    "Daemonheim Peninsula Island",
    "Mining Guild",
  ],
  sites: [],
  locationNote:
    "The cards show four of them; the Wiki's resource dungeon page maps the rest.",
  method:
    "Walk into each resource dungeon once as you reach its level, then leave. Free players can enter the Dwarven Mine (15, 1,500 XP), Edgeville hill giants (20, 1,600), Karamja Volcano (25, 2,100), Daemonheim Peninsula (30, 2,400), Mining Guild (45, 4,400) and Al Kharid (75, 11,400). Members add more, up to Edimmu (92, 100,000 XP) and the Slayer Tower (100, 35,000).",
  benefit:
    "One-off XP for a single visit, with no fighting needed to get it. The early ones are worth at least a level each.",
  requirements: [
    "The dungeon's Dungeoneering level (boosts do not work)",
    "Plague's End for the Edimmu dungeon",
  ],
  risks: "Some have aggressive monsters inside.",
  supplies: [],
  checked: "2026-12-23",
  sources: [SOURCES[0], W + "Resource_dungeon"],
};
const trinkets: TrainingOption = {
  id: "necklace-trinkets",
  title: "Necklace trinkets after You Are It",
  wiki: "Necklace trinket",
  image: "Necklace_of_Charos.png",
  members: true,
  locations: [],
  sites: [],
  locationNote:
    "No single spot: see the Wiki's necklace trinket page for a map of all five.",
  method:
    "Finish You Are It and keep the old necklace, then dig at five spots: the doors of Castle Drakan, Fenkenstrain's Castle garden, the beacon south of Paterdomus, north of Aggie's house in Draynor and the grapple tree on Catherby beach. Scanning needs 50 Dungeoneering, but digging at a known spot does not.",
  benefit:
    "10,000 XP a trinket, 50,000 in total, with no Dungeoneering level needed. The four outside Darkmeyer take a new player to level 40.",
  requirements: [
    "You Are It",
    "Access to Morytania (Priest in Peril, or defeat the ghoul under Paterdomus) for the Fenkenstrain trinket",
    "The Branches of Darkmeyer (partial) for the Castle Drakan trinket",
  ],
  supplies: ["Old necklace"],
  checked: "2026-12-23",
  sources: [SOURCES[0], W + "Necklace_trinket", W + "You_Are_It"],
};
const eliteDungeons: TrainingOption = {
  id: "elite-dungeons",
  title: "Elite Dungeons for strong fighters",
  wiki: "Elite Dungeons",
  image: "Dragonkin_Laboratory.png",
  members: true,
  locations: [],
  sites: [],
  locationNote:
    "The Dragonkin Laboratory is north of Daemonheim in the Deep Wilderness Castle Ruins. The area itself is safe. The treasure chest by the Fremennik ship on the Daemonheim peninsula also teleports to it once you finish Impressing the Locals.",
  method:
    "Kill the early monsters and mini-bosses in the Dragonkin Laboratory, the easiest one to start with, alone or in a team of up to three. Use normal mode: story mode cuts the tokens by 90%.",
  benefit:
    "The Wiki says a team of three can pass 130,000 Dungeoneering XP an hour, but gives no date for that figure. You also get combat XP, and 5,000 tokens for each boss or mini-boss.",
  requirements: ["80 or higher combat skills recommended"],
  risks: "The monsters attack in groups and can kill you.",
  supplies: ["Food", "Prayer potions"],
  checked: "2026-12-23",
  sources: [SOURCES[0], W + "Elite_Dungeons", W + "Dragonkin_Laboratory"],
};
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
    stage(1, 23, "Frozen floors", [frozen, trinkets, resourceDungeons]),
    stage(23, 35, "Abandoned floors", [abandoned1, resourceDungeons]),
    stage(35, 59, "Furnished floors", [
      furnished,
      eliteDungeons,
      resourceDungeons,
    ]),
    stage(59, 71, "Abandoned 2 floors", [
      abandoned2,
      eliteDungeons,
      resourceDungeons,
    ]),
    stage(71, 95, "Occult floors", [occult, abandoned2, resourceDungeons]),
    stage(95, 120, "Warped floors", [warped, abandoned2, resourceDungeons]),
  ],
};
