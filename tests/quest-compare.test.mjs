import test from "node:test";
import assert from "node:assert/strict";
import {
  bestNextStep,
  filterQuests,
  guideQuests,
  overlapCounts,
  questLines,
  togetherQuests,
} from "../src/lib/questCompare.ts";

const log = (statuses, extra = {}) => ({
  questProgress: {
    records: Object.entries(statuses).map(([title, status]) => ({
      title,
      status,
      eligible: true,
      members: extra[title]?.members ?? true,
      difficulty: 0,
      questPoints: extra[title]?.qp ?? 1,
    })),
  },
});
const READY = { kind: "ready" };
const STARTED = { kind: "started" };
const DONE = { kind: "done" };
const blocked = (levels = [], quests = []) => ({
  kind: "blocked",
  levels,
  quests,
});

test("quest lines merge logs by title and need two players with data", () => {
  const a = log({ "Cook's Assistant": "COMPLETED", Regicide: "NOT_STARTED" });
  const b = log({ "Cook's Assistant": "STARTED", "Plague City": "COMPLETED" });
  const lines = questLines([a, b]);
  assert.deepEqual(
    lines.map((l) => [l.title, l.status, l.doneBy]),
    [
      ["Cook's Assistant", ["COMPLETED", "STARTED"], [0]],
      ["Plague City", [undefined, "COMPLETED"], [1]],
      ["Regicide", ["NOT_STARTED", undefined], []],
    ],
  );
  assert.equal(questLines([a, {}]), undefined);
});

test("overlap counts done by all, some and nobody among players with data", () => {
  const lines = questLines([
    log({ A: "COMPLETED", B: "COMPLETED", C: "NOT_STARTED" }),
    {},
    log({ A: "COMPLETED", B: "NOT_STARTED", C: "STARTED" }),
  ]);
  // The middle player has no quest data, so A counts as done by all.
  assert.deepEqual(overlapCounts(lines, [0, 2]), { all: 1, some: 1, none: 1 });
});

test("together splits quests nobody has done into everyone-ready and waiting on one", () => {
  const lines = questLines([
    log({
      Ready: "NOT_STARTED",
      Wait: "NOT_STARTED",
      Two: "NOT_STARTED",
      Done: "COMPLETED",
    }),
    log({
      Ready: "STARTED",
      Wait: "NOT_STARTED",
      Two: "NOT_STARTED",
      Done: "NOT_STARTED",
    }),
    log({
      Ready: "NOT_STARTED",
      Wait: "NOT_STARTED",
      Two: "NOT_STARTED",
      Done: "NOT_STARTED",
    }),
  ]);
  const skill = blocked([{ skill: "Agility", have: 65, need: 70 }]);
  const byTitle = {
    Done: [DONE, READY, READY],
    Ready: [READY, STARTED, READY],
    Two: [skill, skill, READY],
    Wait: [READY, READY, skill],
  };
  const states = lines.map((l) => byTitle[l.title]);
  const { ready, waiting } = togetherQuests(lines, states, [0, 1, 2]);
  assert.deepEqual(
    ready.map((l) => l.title),
    ["Ready"],
  );
  assert.deepEqual(
    waiting.map((w) => [w.line.title, w.player]),
    [["Wait", 2]],
  );
  // Unknown data keeps a quest out rather than guessing.
  const unknown = lines.map((l) =>
    l.title === "Ready"
      ? [READY, { kind: "unknown" }, READY]
      : byTitle[l.title],
  );
  assert.deepEqual(togetherQuests(lines, unknown, [0, 1, 2]).ready, []);
});

test("guide quests pair the players who finished it with those who can start it", () => {
  const lines = questLines([
    log(
      { Regicide: "COMPLETED", Lunar: "NOT_STARTED" },
      { Regicide: { qp: 3 } },
    ),
    log({ Regicide: "NOT_STARTED", Lunar: "COMPLETED" }),
    log({ Regicide: "NOT_STARTED", Lunar: "NOT_STARTED" }),
  ]);
  const byTitle = {
    Lunar: [READY, DONE, blocked([], ["Lost City"])],
    Regicide: [DONE, READY, STARTED],
  };
  const guides = guideQuests(
    lines,
    lines.map((l) => byTitle[l.title]),
    [0, 1, 2],
  );
  assert.deepEqual(
    guides.map((g) => [g.line.title, g.doers, g.ready]),
    [
      ["Regicide", [0], [1, 2]],
      ["Lunar", [1], [0]],
    ],
  );
});

test("best next step picks the single blocker that opens the most quests", () => {
  const con = (need) => blocked([{ skill: "Construction", have: 79, need }]);
  const rows = [
    { title: "Desperate Measures", questPoints: 3, state: con(80) },
    { title: "Kindred Spirits", questPoints: 2, state: con(80) },
    { title: "Ritual", questPoints: 2, state: con(85) },
    { title: "Sliske", questPoints: 5, state: blocked([], ["Nomad's Elegy"]) },
    // Two blockers: closing one gap alone does not open it.
    {
      title: "Both",
      questPoints: 9,
      state: blocked([{ skill: "Slayer", have: 1, need: 2 }], ["X"]),
    },
    { title: "Open", questPoints: 1, state: READY },
  ];
  assert.deepEqual(bestNextStep(rows), {
    kind: "skill",
    skill: "Construction",
    from: 79,
    to: 85,
    opens: ["Desperate Measures", "Kindred Spirits", "Ritual"],
    questPoints: 7,
  });
  // A tie on quests opened goes to fewer levels, and finishing a quest counts as none.
  assert.deepEqual(bestNextStep(rows.slice(2, 4)), {
    kind: "quest",
    name: "Nomad's Elegy",
    opens: ["Sliske"],
    questPoints: 5,
  });
  assert.equal(bestNextStep(rows.slice(4)), undefined);
});

test("filters narrow by search, membership and difficulty, then sort", () => {
  const quests = [
    { title: "Regicide", questPoints: 3, members: true, difficulty: "Master" },
    {
      title: "Cook's Assistant",
      questPoints: 1,
      members: false,
      difficulty: "Novice",
    },
    {
      title: "Recipe for Disaster",
      questPoints: 10,
      members: true,
      difficulty: "Special",
    },
  ];
  const f = { search: "", members: "all", difficulty: "", sort: "qp" };
  const titles = (o) =>
    filterQuests(quests, (q) => q, { ...f, ...o }).map((q) => q.title);
  assert.deepEqual(titles({}), [
    "Recipe for Disaster",
    "Regicide",
    "Cook's Assistant",
  ]);
  assert.deepEqual(titles({ search: "re" }), [
    "Recipe for Disaster",
    "Regicide",
  ]);
  assert.deepEqual(titles({ members: "f2p" }), ["Cook's Assistant"]);
  assert.deepEqual(titles({ difficulty: "Master" }), ["Regicide"]);
  assert.deepEqual(titles({ sort: "name" }), [
    "Cook's Assistant",
    "Recipe for Disaster",
    "Regicide",
  ]);
  assert.deepEqual(titles({ sort: "difficulty" }), [
    "Recipe for Disaster",
    "Regicide",
    "Cook's Assistant",
  ]);
});
