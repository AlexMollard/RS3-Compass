import test from "node:test";
import assert from "node:assert/strict";
import {
  goalPlan,
  nextStep,
  planText,
  suggestedGoals,
  supplyMakers,
} from "../src/lib/groupGoal.ts";
import { QUESTS } from "../src/data.ts";

const quest = (id, extra = {}) => ({
  id,
  name: id,
  members: false,
  requirements: [],
  questRequirements: [],
  supplies: [],
  start: {},
  ...extra,
});
const need = (skill, level, recommended) => ({
  skill,
  level,
  ...(recommended ? { recommended } : {}),
});
const quests = [
  quest("a", { requirements: [need("Magic", 20)] }),
  quest("b", { requirements: [need("Magic", 40), need("Mining", 10)] }),
  quest("goal", {
    members: true,
    questRequirements: ["a", "b"],
    requirements: [need("Magic", 30), need("Attack", 70, true)],
    preparationNotes: ["Requires 10 quest points."],
  }),
];

/** `log` maps quest id to "C" completed, "S" started, "N" not started, "E" eligible. */
const member = (name, log, levels = {}, extra = {}) => ({
  name,
  profile: {
    mode: "members",
    hiscoresLevels: levels,
    ...(log && {
      questProgress: {
        questPoints: 5,
        records: Object.entries(log).map(([title, s]) => ({
          title,
          status:
            s === "C" ? "COMPLETED" : s === "S" ? "STARTED" : "NOT_STARTED",
          eligible: s === "E",
        })),
      },
    }),
    ...extra,
  },
});
const levels = { Magic: 25, Mining: 50, Attack: 60 };

test("takes the highest need per skill and splits next quests", () => {
  const plan = goalPlan(
    [
      member("Ann", { a: "E", b: "N", goal: "N" }, levels),
      member("Bo", { a: "E", b: "C", goal: "N" }, levels),
      member("Cy", { a: "C", b: "C", goal: "C" }, levels),
    ],
    "goal",
    quests,
  );
  const [ann, bo, cy] = plan.players;
  assert.deepEqual(ann.levels, [{ skill: "Magic", have: 25, need: 40 }]);
  assert.deepEqual(ann.recommended, [{ skill: "Attack", have: 60, need: 70 }]);
  assert.deepEqual(ann.questPoints, { have: 5, need: 10 });
  assert.deepEqual(ann.progress, { done: 0, total: 3 });
  assert.equal(nextStep(ann), "train Magic 25 to 40");
  assert.deepEqual(bo.progress, { done: 1, total: 3 });
  assert.equal(cy.state, "done");
  assert.deepEqual(cy.levels, []);
  assert.deepEqual(
    plan.together.map((n) => [n.quest.id, n.names]),
    [["a", ["Ann", "Bo"]]],
  );
  assert.equal(
    planText(plan),
    "Goal: goal\nNext together: a\nAnn: train Magic 25 to 40\nBo: train Magic 25 to 30\nCy: done",
  );
});

test("unknown data is never a shortfall", () => {
  const plan = goalPlan(
    [
      member("NoLog", undefined, levels),
      { name: "Missing" },
      member("NoLevels", { a: "N", goal: "N" }),
    ],
    "goal",
    quests,
  );
  const [noLog, missing, noLevels] = plan.players;
  for (const p of [noLog, missing]) {
    assert.equal(p.state, "unknown");
    assert.deepEqual([p.levels, p.quests, p.progress], [[], [], undefined]);
  }
  assert.deepEqual(noLevels.levels, []);
  assert.deepEqual(noLevels.unknownLevels, ["Magic"]);
  assert.deepEqual(
    noLevels.unknownQuests.map((q) => q.id),
    ["b"],
  );
});

test("boosts, started quests, membership, cycles and bad ids", () => {
  const eligible = goalPlan(
    [member("Ann", { a: "C", b: "C", goal: "E" }, levels)],
    "goal",
    quests,
  ).players[0];
  assert.equal(eligible.levels[0].boost, true);
  assert.equal(eligible.closest, undefined);

  const started = goalPlan(
    [member("Ann", { a: "S", b: "S", goal: "N" }, levels)],
    "goal",
    quests,
  );
  // b is started but short on Magic.
  assert.deepEqual(
    started.together.map((n) => [n.quest.id, n.started]),
    [["a", ["Ann"]]],
  );

  const free = goalPlan(
    [
      member("Free", { a: "E", b: "E", goal: "N" }, levels, { mode: "f2p" }),
      member("Paid", { a: "E", b: "C", goal: "N" }, levels, {
        mode: "f2p",
        jagexMembership: "members",
      }),
    ],
    "goal",
    quests,
  );
  assert.equal(free.players[0].needsMembership, true);
  assert.equal(free.players[1].needsMembership, false);
  assert.deepEqual(free.together[0].names, ["Paid"]);

  const loop = [
    quest("x", { questRequirements: ["y", "gone"] }),
    quest("y", { questRequirements: ["x"] }),
  ];
  const cycle = goalPlan([member("A", { x: "N", y: "N" })], "x", loop);
  assert.equal(cycle.players[0].quests.length, 2);
  assert.equal(goalPlan([], "nope", quests), undefined);
});

test("suggests unfinished big goals and names who can make supplies", () => {
  const done = member("A", { "Plague's End": "C" });
  assert.equal(suggestedGoals([done], QUESTS)[0].id, "the-light-within");
  assert.equal(
    suggestedGoals([done, { name: "B" }], QUESTS)[0].id,
    "plagues-end",
  );

  const [rope] = supplyMakers(
    ["Rope"],
    { Rope: { recipes: [{ skills: [["Crafting", 30]], materials: [] }] } },
    [
      member("Low", undefined, { Crafting: 10 }),
      member("High", undefined, { Crafting: 45 }),
    ],
  );
  assert.deepEqual(rope.makers.best, ["High"]);
});

test("plans a real goal for five players in under 20 ms", () => {
  const records = Object.fromEntries(QUESTS.map((q) => [q.name, "E"]));
  const five = [1, 2, 3, 4, 5].map((i) => member("P" + i, records, levels));
  goalPlan(five, "the-light-within", QUESTS);
  const start = performance.now();
  for (let i = 0; i < 5; i++) goalPlan(five, "the-light-within", QUESTS);
  const each = (performance.now() - start) / 5;
  assert.ok(each < 20, `${each} ms`);
});
