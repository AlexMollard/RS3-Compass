import test from "node:test";
import assert from "node:assert/strict";
import { bossesTogether, questsTogether } from "../src/lib/groupTogether.ts";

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
    ready: [],
    blocked: [],
  });
});
