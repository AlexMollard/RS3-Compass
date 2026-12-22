import test from "node:test";
import assert from "node:assert/strict";
import {
  bossesTogether,
  closestBlockers,
  questsTogether,
  tonightPicks,
} from "../src/lib/groupTogether.ts";

const maxed = Object.fromEntries(
  [
    "Attack",
    "Strength",
    "Defence",
    "Constitution",
    "Ranged",
    "Magic",
    "Prayer",
  ].map((s) => [s, 99]),
);
const profile = (levels, completedQuests = [], records) => ({
  mode: "members",
  levels,
  completedQuests,
  hiscoresLevels: levels,
  ...(records
    ? { questProgress: { records, questPoints: 0, fetchedAt: 0 } }
    : {}),
});
const boss = (id, requirements = [], tier = "Free", level = 1) => ({
  id,
  name: id,
  tier,
  level,
  members: true,
  requirements,
});
const skill = (name, level) => ({ kind: "skill", skill: name, level });

test("lists bosses everyone is ready for and near misses with who is short", () => {
  const members = [
    { name: "Alba", profile: profile({ ...maxed, Prayer: 60 }) },
    { name: "Bo", profile: profile(maxed) },
    { name: "Cy", profile: profile({ ...maxed, Prayer: 50 }) },
  ];
  const bosses = [
    boss("easy"),
    boss("pray70", [skill("Prayer", 70)]),
    boss("pray55", [skill("Prayer", 55)]),
    boss("pray99+magic", [skill("Prayer", 99)]),
  ];
  const { everyone, near } = bossesTogether(members, bosses);
  assert.deepEqual(
    everyone.map((b) => b.id),
    ["easy"],
  );
  // Ready bosses: useful ones first, hardest first.
  const all = [
    boss("low", [], "Free", 1),
    boss("high", [], "High", 9),
    boss("dud", [], "High", 99),
  ];
  const maxedOnly = [{ name: "Bo", profile: profile(maxed) }];
  assert.deepEqual(
    bossesTogether(maxedOnly, all, (b) => b.id !== "dud").everyone.map(
      (b) => b.id,
    ),
    ["high", "low", "dud"],
  );
  // Fewest short first; the ladder's order breaks ties.
  assert.deepEqual(
    near.map((n) => n.boss.id),
    ["pray55", "pray70", "pray99+magic"],
  );
  assert.deepEqual(near[0].short, [{ name: "Cy", need: "55 Prayer" }]);
  assert.deepEqual(
    near[1].short.map((s) => s.name),
    ["Alba", "Cy"],
  );
});

test("a member without data or levels hides the boss instead of blaming anyone", () => {
  const bosses = [boss("easy")];
  const missing = [{ name: "A", profile: profile(maxed) }, { name: "B" }];
  assert.deepEqual(bossesTogether(missing, bosses), { everyone: [], near: [] });
  const blank = [
    { name: "A", profile: profile(maxed) },
    { name: "B", profile: profile({}) },
  ];
  assert.deepEqual(bossesTogether(blank, bosses), { everyone: [], near: [] });
});

const quest = (id, name, requirements = []) => ({
  id,
  name,
  requirements,
  questRequirements: [],
});
const rec = (title, status, eligible = true) => ({ title, status, eligible });

test("splits quests nobody has done into ready together and blocked by one", () => {
  const quests = [
    quest("a", "Quest A"),
    quest("b", "Quest B", [{ skill: "Magic", level: 70 }]),
    quest("c", "Quest C"),
    quest("d", "Quest D"),
  ];
  const log = (magic, cStatus) =>
    [
      rec("Quest A", "NOT_STARTED"),
      rec("Quest B", "NOT_STARTED"),
      rec("Quest C", cStatus),
      rec("Quest D", "NOT_STARTED"),
    ].map((r) => (r.title === "Quest B" ? { ...r, eligible: true } : r));
  const members = [
    {
      name: "Alba",
      profile: profile({ Magic: 90 }, [], log(90, "NOT_STARTED")),
    },
    { name: "Bo", profile: profile({ Magic: 60 }, [], log(60, "COMPLETED")) },
  ];
  const { ready, blocked } = questsTogether(members, quests);
  // C is done by Bo, so it is out; B is blocked by Bo's Magic.
  assert.deepEqual(
    ready.map((q) => q.id),
    ["a", "d"],
  );
  assert.deepEqual(
    blocked.map((b) => [b.quest.id, b.short]),
    [["b", { name: "Bo", need: "Magic 60/70" }]],
  );
});

test("a quest with no quest log for someone is skipped", () => {
  const members = [
    { name: "Alba", profile: profile({}, [], [rec("Quest A", "NOT_STARTED")]) },
    { name: "Bo", profile: profile({}) },
  ];
  assert.deepEqual(questsTogether(members, [quest("a", "Quest A")]), {
    resume: [],
    ready: [],
    blocked: [],
  });
});

const logged = (name, statuses, levels = maxed) => ({
  name,
  profile: profile(
    levels,
    [],
    Object.entries(statuses).map(([title, status]) =>
      rec(title, status, status !== "BLOCKED"),
    ),
  ),
});

test("resume lists started quests nobody finished, group quests first", () => {
  const quests = [
    quest("x", "Solo"),
    quest("plague-city", "Plague City"),
    quest("done", "Done"),
    quest("stuck", "Stuck", [{ skill: "Prayer", level: 120 }]),
  ];
  const members = [
    logged("Alba", {
      Solo: "STARTED",
      "Plague City": "STARTED",
      Done: "STARTED",
      Stuck: "STARTED",
    }),
    logged("Bo", {
      Solo: "STARTED",
      "Plague City": "NOT_STARTED",
      Done: "COMPLETED",
      Stuck: "NOT_STARTED",
    }),
  ];
  const { resume, ready, blocked } = questsTogether(members, quests);
  assert.deepEqual(
    resume.map((r) => [r.quest.id, r.started]),
    [
      ["plague-city", ["Alba"]],
      ["x", ["Alba", "Bo"]],
    ],
  );
  assert.deepEqual(ready, []);
  assert.deepEqual(
    blocked.map((b) => b.quest.id),
    ["stuck"],
  );
});

test("ready puts group plan quests before the rest", () => {
  const quests = [quest("x", "Solo"), quest("plague-city", "Plague City")];
  const all = { Solo: "NOT_STARTED", "Plague City": "NOT_STARTED" };
  const picks = questsTogether(
    [logged("Alba", all), logged("Bo", all)],
    quests,
  );
  assert.deepEqual(
    picks.ready.map((q) => q.id),
    ["plague-city", "x"],
  );
  assert.deepEqual(
    tonightPicks(picks, { everyone: [boss("b")], near: [] }).map((p) => [
      p.label,
      p.id,
    ]),
    [
      ["Ready now", "plague-city"],
      ["Boss", "b"],
    ],
  );
});

test("closest blocker is the smallest gap only that member has", () => {
  const prayer = (level) => [{ skill: "Prayer", level }];
  const quests = [
    quest("far", "Far", prayer(80)),
    quest("near", "Near", prayer(63)),
    quest("plague-city", "Plague City", prayer(63)),
    quest("both", "Both", prayer(100)),
  ];
  const all = Object.fromEntries(quests.map((q) => [q.name, "NOT_STARTED"]));
  const members = [
    logged("Alba", all),
    logged("Bo", all, { ...maxed, Prayer: 60 }),
  ];
  // Tied at 3 levels with "Near": the group quest wins. "Both" blocks two, so never counts.
  assert.deepEqual(closestBlockers(members, quests, []), [
    {
      name: "Bo",
      need: "3 more Prayer",
      kind: "quest",
      id: "plague-city",
      target: "Plague City",
    },
  ]);
  const bosses = [boss("b", [skill("Prayer", 62)])];
  assert.equal(closestBlockers(members, quests, bosses)[0].id, "b");
  // Unknown data is never a shortfall, and a missing profile silences everything.
  assert.deepEqual(
    closestBlockers([members[0], logged("Cy", {})], quests, []),
    [],
  );
  assert.deepEqual(
    closestBlockers([...members, { name: "Cy" }], quests, bosses),
    [],
  );
});

test("a boss quest requirement is unknown without a quest log", () => {
  const needsQuest = boss("q", [{ kind: "quest", quest: "x" }]);
  const members = [{ name: "Alba", profile: profile(maxed) }];
  assert.deepEqual(bossesTogether(members, [needsQuest]), {
    everyone: [],
    near: [],
  });
});
