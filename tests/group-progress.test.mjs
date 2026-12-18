import test from "node:test";
import assert from "node:assert/strict";
import {
  achievementSummary,
  groupPlayers,
  groupSkillSummary,
  readyQuestCount,
  skillSpread,
  topSkillShare,
  widestGaps,
  xpBySkill,
} from "../src/lib/groupProgress.ts";
import { QUESTS } from "../src/data.ts";

test("achievement summary counts milestones and clue tiers", () => {
  const s = achievementSummary({
    hiscoresLevels: { Attack: 120, Thieving: 99, Cooking: 98 },
    statistics: {
      overall: {},
      skills: { Attack: { xp: 200_000_000 }, Thieving: { xp: 13_034_431 } },
      activities: [
        { name: "RuneScore", score: 1780, rank: 488556 },
        { name: "Clue Scrolls (easy)", score: 2 },
        { name: "Clue Scrolls (master)", score: 1 },
      ],
    },
  });
  assert.deepEqual(
    { ...s, clues: s.clues.map((c) => c.count) },
    {
      score: 1780,
      rank: 488556,
      skills: 3,
      at99: 2,
      at120: 1,
      at200m: 1,
      clues: [2, 0, 0, 0, 1],
      clueTotal: 3,
    },
  );
  assert.equal(achievementSummary({}), undefined);
});

test("ready quest count skips done, started and level-blocked quests", () => {
  const byId = new Map(QUESTS.map((q) => [q.id, q]));
  const familyCrest = byId.get("family-crest");
  const record = (title, status) => ({ title, status, eligible: true });
  const records = [
    record("Plague's End", "NOT_STARTED"),
    record(familyCrest.name, "NOT_STARTED"),
    record("Cook's Assistant", "COMPLETED"),
    record("Dragon Slayer", "STARTED"),
  ];
  const profile = (hiscoresLevels) => ({
    questProgress: { records, questPoints: 0, maxQuestPoints: 0, fetchedAt: 1 },
    hiscoresLevels,
  });
  assert.equal(readyQuestCount(profile({ Magic: 47 }), QUESTS, byId), 1);
  assert.equal(readyQuestCount(profile({ Magic: 59 }), QUESTS, byId), 2);
  assert.equal(readyQuestCount({}, QUESTS, byId), undefined);
});

test("skill spread counts thresholds, takes the median and names every lowest skill", () => {
  assert.deepEqual(
    skillSpread({
      Attack: 99,
      Thieving: 72,
      Cooking: 50,
      Agility: 10,
      Mining: 10,
    }),
    {
      atLeast: { 50: 3, 70: 2, 90: 1 },
      median: 50,
      lowest: { level: 10, skills: ["Agility", "Mining"] },
    },
  );
  assert.equal(skillSpread({ Attack: 40, Magic: 51 }).median, 45);
  // Invention is left out of the lowest skill, unless it is all there is.
  assert.deepEqual(skillSpread({ Invention: 1, Attack: 30 }).lowest, {
    level: 30,
    skills: ["Attack"],
  });
  assert.deepEqual(skillSpread({ Invention: 1 }).lowest, {
    level: 1,
    skills: ["Invention"],
  });
  assert.equal(skillSpread({}), undefined);
  assert.equal(skillSpread(undefined), undefined);
});

test("player titles give each player their highest-priority lead, else a fallback", async () => {
  const { playerTitles } = await import("../src/lib/groupProgress.ts");
  const p = ({
    rank,
    xp,
    qp,
    runescore = 0,
    clues = 0,
    skills = { Thieving: xp },
  }) => ({
    hiscoresLevels: { Attack: 50, Magic: 50 },
    questProgress: { questPoints: qp, records: [] },
    statistics: {
      overall: { rank, xp },
      skills: Object.fromEntries(
        Object.entries(skills).map(([s, x]) => [s, { xp: x }]),
      ),
      activities: [
        { name: "RuneScore", score: runescore },
        { name: "Clue Scrolls (easy)", score: clues },
        { name: "Castle Wars Games", score: 0 },
      ],
    },
  });
  const best = p({
    rank: 10,
    xp: 100,
    qp: 300,
    runescore: 9000,
    skills: { Attack: 50, Magic: 50 },
  });
  const grinder = p({ rank: 900, xp: 5000, qp: 100, clues: 5 });
  const titles = playerTitles([best, grinder]);
  assert.equal(titles[0].title, "Best overall");
  // Two titles at most, in priority order, each held by one player only.
  assert.deepEqual(
    titles[0].titles.map((t) => t.title),
    ["Best overall", "Best quester"],
  );
  assert.equal(titles[1].title, "XP grinder");
  const held = titles.flatMap((t) => t.titles.map((x) => x.title));
  assert.equal(new Set(held).size, held.length);
  // Leading nothing falls back to a specialist title, then to Rising adventurer.
  const third = p({ rank: 950, xp: 80, qp: 10 });
  assert.equal(
    playerTitles([best, grinder, third])[2].title,
    "Thieving specialist",
  );
  third.statistics.skills = { Thieving: { xp: 40 }, Attack: { xp: 40 } };
  assert.equal(
    playerTitles([best, grinder, third])[2].title,
    "Rising adventurer",
  );
});

test("top skill share is the biggest skill's part of total XP", () => {
  assert.deepEqual(
    topSkillShare({
      overall: { xp: 1000 },
      skills: { Thieving: { xp: 710 }, Attack: { xp: 290 }, Magic: {} },
    }),
    { skill: "Thieving", share: 0.71 },
  );
  assert.equal(topSkillShare({ overall: {}, skills: {} }), undefined);
  assert.equal(topSkillShare(undefined), undefined);
});

const group = {
  members: [{ name: "Alice" }, { name: "Bob" }, { name: "Missing" }],
};
const player = (name, levels, source = "hiscores") => ({
  name,
  levels,
  source,
  hiscoresLevels: source === "hiscores" ? { ...levels } : undefined,
});

test("group matching follows the published roster, normalizes names and excludes fictional progress", () => {
  const rows = groupPlayers(group, [
    player("BOB", { Smithing: 30 }),
    player("Alice", { Smithing: 99 }, "sample"),
    player("Other", { Smithing: 120 }),
  ]);
  assert.deepEqual(
    rows.map((r) => r.member.name),
    ["Alice", "Bob", "Missing"],
  );
  assert.equal(rows[0].profile, undefined);
  assert.equal(rows[1].profile.name, "BOB");
  assert.equal(rows[2].profile, undefined);
  assert.deepEqual(groupSkillSummary(rows, "Smithing"), {
    highest: 30,
    known: 1,
    leaders: ["Bob"],
  });
});

test("group comparisons retain ties and distinguish unknown levels from zero or ownership", () => {
  const rows = groupPlayers(group, [
    player("Alice", { Smithing: 50 }),
    player("Bob", { Smithing: 50 }),
  ]);
  assert.deepEqual(groupSkillSummary(rows, "Smithing"), {
    highest: 50,
    known: 2,
    leaders: ["Alice", "Bob"],
  });
  assert.deepEqual(groupSkillSummary(rows, "Mining"), {
    highest: undefined,
    known: 0,
    leaders: [],
  });
});

test("manual planning edits and legacy unsourced levels cannot become published group leaders", () => {
  const alice = player("Alice", { Smithing: 30 });
  alice.levels.Smithing = 120;
  const bob = { name: "Bob", source: "hiscores", levels: { Smithing: 110 } };
  const rows = groupPlayers(group, [alice, bob]);
  assert.deepEqual(groupSkillSummary(rows, "Smithing"), {
    highest: 30,
    known: 1,
    leaders: ["Alice"],
  });
});

test("widest gaps rank published spreads, skip single-member and level skills and ignore unknown members", () => {
  const three = {
    members: [{ name: "Alice" }, { name: "Bob" }, { name: "Cara" }],
  };
  const rows = groupPlayers(three, [
    player("Alice", { Mining: 40, Smithing: 50, Cooking: 20, Fishing: 9 }),
    player("Bob", { Mining: 12, Smithing: 50, Cooking: 20 }),
    player("Cara", { Smithing: 50, Cooking: 8 }, "sample"),
  ]);
  const skills = ["Mining", "Smithing", "Cooking", "Fishing"];
  assert.deepEqual(widestGaps(rows, skills), [
    {
      skill: "Mining",
      levelGap: 28,
      players: [
        { name: "Alice", level: 40 },
        { name: "Bob", level: 12 },
      ],
    },
  ]);
});

const withXp = (name, levels, xp) => ({
  ...player(name, levels),
  statistics: {
    skills: Object.fromEntries(
      Object.entries(xp).map(([skill, value]) => [skill, { xp: value }]),
    ),
  },
});

test("widest gaps rank by XP, keep maxed players with an XP spread and list every player", () => {
  const three = {
    members: [{ name: "Alice" }, { name: "Bob" }, { name: "Cara" }],
  };
  const rows = groupPlayers(three, [
    withXp(
      "Alice",
      { Attack: 99, Mining: 90, Cooking: 50 },
      { Attack: 200_000_000, Mining: 5_346_332, Cooking: 101_333 },
    ),
    withXp(
      "Bob",
      { Attack: 99, Mining: 99, Cooking: 10 },
      { Attack: 13_034_431, Mining: 13_034_431, Cooking: 1_154 },
    ),
    withXp(
      "Cara",
      { Attack: 99, Mining: 70, Cooking: 30 },
      { Attack: 13_034_431, Mining: 737_627, Cooking: 13_363 },
    ),
  ]);
  const gaps = widestGaps(rows, ["Mining", "Cooking", "Attack"]);
  // Attack has no level spread at all, yet its 187m XP spread leads.
  assert.deepEqual(
    gaps.map((g) => [g.skill, g.xpGap, g.levelGap]),
    [
      ["Attack", 186_965_569, 0],
      ["Mining", 12_296_804, 29],
      ["Cooking", 100_179, 40],
    ],
  );
  assert.deepEqual(gaps[1].players, [
    { name: "Alice", level: 90, xp: 5_346_332 },
    { name: "Bob", level: 99, xp: 13_034_431 },
    { name: "Cara", level: 70, xp: 737_627 },
  ]);
  assert.deepEqual(
    widestGaps(rows, ["Mining", "Cooking", "Attack"], 1).map((g) => g.skill),
    ["Attack"],
  );
});

test("widest gaps rank a skill by level gap after the XP gaps when a player has no published XP", () => {
  const rows = groupPlayers(group, [
    withXp("Alice", { Mining: 90, Cooking: 20 }, { Cooking: 4_470 }),
    withXp(
      "Bob",
      { Mining: 10, Cooking: 19 },
      { Mining: 1_154, Cooking: 3_973 },
    ),
  ]);
  assert.deepEqual(widestGaps(rows, ["Mining", "Cooking"]), [
    {
      skill: "Cooking",
      xpGap: 497,
      levelGap: 1,
      players: [
        { name: "Alice", level: 20, xp: 4_470 },
        { name: "Bob", level: 19, xp: 3_973 },
      ],
    },
    {
      skill: "Mining",
      levelGap: 80,
      players: [
        { name: "Alice", level: 90 },
        { name: "Bob", level: 10, xp: 1_154 },
      ],
    },
  ]);
});

test("skill sorts keep game order, put the widest gaps first, or put a player's deepest deficits first", async () => {
  const { sortSkills } = await import("../src/lib/groupProgress.ts");
  const trio = {
    members: [{ name: "Alice" }, { name: "Bob" }, { name: "Cara" }],
  };
  const rows = groupPlayers(trio, [
    withXp(
      "Alice",
      { Attack: 99, Mining: 90, Cooking: 50, Fishing: 40 },
      {
        Attack: 200_000_000,
        Mining: 5_346_332,
        Cooking: 101_333,
        Fishing: 37_224,
      },
    ),
    withXp(
      "Bob",
      { Attack: 99, Mining: 99, Cooking: 10, Fishing: 40 },
      {
        Attack: 13_034_431,
        Mining: 13_034_431,
        Cooking: 1_154,
        Fishing: 37_224,
      },
    ),
    // Cara has no published Cooking XP, so her Cooking deficit counts in levels.
    withXp(
      "Cara",
      { Attack: 99, Mining: 70, Cooking: 30 },
      { Attack: 13_034_431, Mining: 737_627 },
    ),
  ]);
  const order = ["Fishing", "Cooking", "Mining", "Attack"];
  assert.deepEqual(sortSkills(rows, order, "game"), order);
  assert.deepEqual(sortSkills(rows, order, "gap"), [
    "Attack",
    "Mining",
    "Cooking",
    "Fishing",
  ]);
  // Bob trails in Attack and Cooking; he leads Mining and ties Fishing.
  assert.deepEqual(sortSkills(rows, order, "trails:1"), [
    "Attack",
    "Cooking",
    "Fishing",
    "Mining",
  ]);
  // Cara's XP deficits come first; Cooking (level only) follows; no Fishing level.
  assert.deepEqual(sortSkills(rows, order, "trails:2"), [
    "Attack",
    "Mining",
    "Cooking",
    "Fishing",
  ]);
  // Level gaps ignore XP, so the all-99 Attack falls to the end with the tied Fishing.
  assert.deepEqual(sortSkills(rows, order, "level-gap"), [
    "Cooking",
    "Mining",
    "Fishing",
    "Attack",
  ]);
  // Alice leads Attack by 187m XP and Cooking by 20 levels; she ties Fishing and trails Mining.
  assert.deepEqual(sortSkills(rows, order, "leads:0"), [
    "Attack",
    "Cooking",
    "Fishing",
    "Mining",
  ]);
  // Bob leads only Mining, by 7.7m XP over Alice.
  assert.deepEqual(sortSkills(rows, order, "leads:1"), [
    "Mining",
    "Fishing",
    "Cooking",
    "Attack",
  ]);
});

test("stat standings mark the best value, share ties, measure the gap and keep unknowns unknown", async () => {
  const { statStandings } = await import("../src/lib/groupProgress.ts");
  assert.deepEqual(statStandings([3160, 3082, 3060]), [
    { best: true, tied: false, behind: 0 },
    { best: false, tied: false, behind: 78 },
    { best: false, tied: false, behind: 100 },
  ]);
  assert.deepEqual(statStandings([476, 476, 448]), [
    { best: true, tied: true, behind: 0 },
    { best: true, tied: true, behind: 0 },
    { best: false, tied: false, behind: 28 },
  ]);
  // Rank: lower is better, and the gap is still a positive distance.
  assert.deepEqual(
    statStandings([44917, 71392], true).map((s) => [s.best, s.behind]),
    [
      [true, 0],
      [false, 26475],
    ],
  );
  // One known value has nothing to beat.
  assert.deepEqual(statStandings([undefined, 10]), [
    { best: false, tied: false, behind: undefined },
    { best: false, tied: false, behind: undefined },
  ]);
});

test("lead split names the skills each player leads alone and those with a shared top", async () => {
  const { leadSplit } = await import("../src/lib/groupProgress.ts");
  const a = player("A", { Mining: 50, Smithing: 40, Cooking: 10 });
  const b = player("B", { Mining: 60, Smithing: 40, Cooking: 1 });
  const c = player("C", { Mining: 60, Smithing: 12, Cooking: 10 });
  assert.deepEqual(
    leadSplit([a, b, c], ["Mining", "Smithing", "Cooking", "Fishing"]),
    {
      sole: [[], [], []],
      tied: ["Mining", "Smithing", "Cooking"],
    },
  );
  assert.deepEqual(leadSplit([a, b], ["Mining", "Smithing", "Cooking"]), {
    sole: [["Cooking"], ["Mining"]],
    tied: ["Smithing"],
  });
  assert.deepEqual(leadSplit([a, player("D", {}, "sample")], ["Mining"]), {
    sole: [[], undefined],
    tied: [],
  });
});

test("at the same level more XP leads, unless someone's XP is unknown", async () => {
  const { leadSplit, skillStandings } =
    await import("../src/lib/groupProgress.ts");
  const withXp = (name, levels, xp) => ({
    ...player(name, levels),
    statistics: {
      skills: Object.fromEntries(
        Object.entries(xp).map(([s, v]) => [s, { xp: v }]),
      ),
    },
  });
  const a = withXp(
    "A",
    { Mining: 99, Cooking: 99 },
    { Mining: 14_000_000, Cooking: 200_000_000 },
  );
  const b = withXp(
    "B",
    { Mining: 99, Cooking: 99 },
    { Mining: 13_100_000, Cooking: 200_000_000 },
  );
  const c = player("C", { Mining: 99, Cooking: 50 });
  assert.deepEqual(leadSplit([a, b], ["Mining", "Cooking"]), {
    sole: [["Mining"], []],
    tied: ["Cooking"],
  });
  // C's Mining XP is unknown, so the 99s stay tied.
  assert.deepEqual(leadSplit([a, b, c], ["Mining"]), {
    sole: [[], [], []],
    tied: ["Mining"],
  });
  const rows = [a, b].map((profile) => ({
    member: { name: profile.name },
    profile,
  }));
  assert.deepEqual(
    skillStandings(rows, "Mining").map((s) => [s.top, s.behind]),
    [
      [true, 0],
      [false, 0],
    ],
  );
});

test("roster picks add up to three, replace the third when full and never drop below two", async () => {
  const { togglePick } = await import("../src/lib/groupProgress.ts");
  assert.deepEqual(togglePick(["a", "b"], "c"), ["a", "b", "c"]);
  assert.deepEqual(togglePick(["a", "b", "c"], "d"), ["a", "b", "d"]);
  // Removing keeps the others in their picked order.
  assert.deepEqual(togglePick(["a", "b", "c"], "a"), ["b", "c"]);
  assert.deepEqual(togglePick(["a", "b", "c"], "c"), ["a", "b"]);
  assert.deepEqual(togglePick(["a", "b"], "a"), ["a", "b"]);
});

test("widest gaps break ties by skill order and honour the limit", () => {
  const rows = groupPlayers(group, [
    player("Alice", { Mining: 30, Smithing: 30, Cooking: 50 }),
    player("Bob", { Mining: 10, Smithing: 10, Cooking: 10 }),
  ]);
  const order = ["Smithing", "Mining", "Cooking"];
  assert.deepEqual(
    widestGaps(rows, order).map((g) => g.skill),
    ["Cooking", "Smithing", "Mining"],
  );
  assert.deepEqual(
    widestGaps(rows, order, 1).map((g) => g.skill),
    ["Cooking"],
  );
});

test("three-way standings share the gold on ties, measure each gap from the leader and keep unknown levels unknown", async () => {
  const { skillStandings } = await import("../src/lib/groupProgress.ts");
  const trio = {
    members: [{ name: "Alice" }, { name: "Bob" }, { name: "Cara" }],
  };
  const alice = player("Alice", { Mining: 70, Smithing: 50, Cooking: 30 });
  alice.levels.Cooking = 99; // a manual plan edit never leads
  const rows = groupPlayers(trio, [
    alice,
    player("Bob", { Mining: 70, Smithing: 41, Cooking: 45 }),
    player("Cara", { Mining: 58, Cooking: 45 }),
  ]);
  const view = (skill) =>
    skillStandings(rows, skill).map(({ level, top, behind }) => [
      level,
      top,
      behind,
    ]);
  assert.deepEqual(view("Mining"), [
    [70, true, 0],
    [70, true, 0],
    [58, false, 12],
  ]);
  assert.deepEqual(view("Smithing"), [
    [50, true, 0],
    [41, false, 9],
    [undefined, false, undefined],
  ]);
  assert.deepEqual(view("Cooking"), [
    [30, false, 15],
    [45, true, 0],
    [45, true, 0],
  ]);
  // One known level is still the highest, but there is nothing to trail.
  const solo = groupPlayers(trio, [player("Cara", { Mining: 5 })]);
  assert.deepEqual(
    skillStandings(solo, "Mining").map((s) => [s.level, s.top, s.behind]),
    [
      [undefined, false, undefined],
      [undefined, false, undefined],
      [5, true, undefined],
    ],
  );
});

test("lead split only counts skills every ranked player publishes", async () => {
  const { leadSplit } = await import("../src/lib/groupProgress.ts");
  // Fishing is A's alone and Crafting nobody's, so neither counts.
  const a = player("A", { Mining: 50, Smithing: 40, Cooking: 10, Fishing: 5 });
  const b = player("B", { Mining: 60, Smithing: 40, Cooking: 1 });
  const skills = ["Mining", "Smithing", "Cooking", "Fishing", "Crafting"];
  assert.deepEqual(leadSplit([a, b], skills), {
    sole: [["Cooking"], ["Mining"]],
    tied: ["Smithing"],
  });
});

test("short labels drop a shared prefix only when four letters would clash", async () => {
  const { shortLabels } = await import("../src/lib/groupProgress.ts");
  assert.deepEqual(shortLabels(["GIM Alba", "GIM Bran", "Cara"]), [
    "ALBA",
    "BRAN",
    "CARA",
  ]);
  assert.deepEqual(shortLabels(["Bob", "Bobby"]), ["BOB", "BOBB"]);
});

test("quest gaps list what each player is missing", async () => {
  const { questGaps } = await import("../src/lib/groupProgress.ts");
  const TITLES = [
    "Blood Pact",
    "Cook's Assistant",
    "Dragon Slayer",
    "Druidic Ritual",
    "Ernest the Chicken",
  ];
  const quests = (done, started = []) => ({
    questProgress: {
      records: TITLES.map((title) => ({
        title,
        status: done.includes(title)
          ? "COMPLETED"
          : started.includes(title)
            ? "STARTED"
            : "NOT_STARTED",
        questPoints: 1,
        members: false,
        difficulty: 0,
      })),
    },
  });
  const titles = (gaps) => gaps?.map((g) => g.title);
  const a = quests(["Cook's Assistant", "Dragon Slayer"]);
  const b = quests(["Cook's Assistant", "Blood Pact"], ["Dragon Slayer"]);
  const two = questGaps([a, b]);
  assert.deepEqual(two.map(titles), [["Blood Pact"], ["Dragon Slayer"]]);
  assert.deepEqual(two[1][0].startedBy, [1]);
  // Two of three done still shows as missing for the third.
  const three = questGaps([a, b, quests(["Dragon Slayer"])]);
  assert.deepEqual(three.map(titles), [
    ["Blood Pact"],
    ["Dragon Slayer"],
    ["Blood Pact", "Cook's Assistant"],
  ]);
  assert.deepEqual(three[2][1].doneBy, [0, 1]);
  // Players without quest data are left out of everyone's comparison.
  assert.deepEqual(questGaps([a, {}, b]).map(titles), [
    ["Blood Pact"],
    undefined,
    ["Dragon Slayer"],
  ]);
  assert.equal(questGaps([a, {}]), undefined);
});

test("XP by skill keeps the given order, skips zero and totals the rest", () => {
  const profile = {
    statistics: {
      overall: {},
      skills: { Attack: { xp: 300 }, Mining: { xp: 0 }, Cooking: { xp: 100 } },
      activities: [],
    },
  };
  assert.deepEqual(
    xpBySkill(profile, ["Cooking", "Mining", "Attack", "Magic"]),
    {
      total: 400,
      skills: [
        { skill: "Cooking", xp: 100 },
        { skill: "Attack", xp: 300 },
      ],
    },
  );
  assert.equal(xpBySkill({}, ["Attack"]), undefined);
  assert.equal(xpBySkill(undefined, ["Attack"]), undefined);
});
