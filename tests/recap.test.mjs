import test from "node:test";
import assert from "node:assert/strict";
import {
  VISIT_GAP,
  diffPlayer,
  observe,
  orderPlayers,
  startVisit,
  takeSnapshot,
} from "../src/lib/recap.ts";

const ev = (type, text, date) => ({ type, text, details: text, date });
const profile = (over = {}) => ({
  name: "Zezima",
  hiscoresLevels: { Attack: 50, Mining: 60 },
  statistics: {
    overall: { xp: 1000 },
    skills: { Attack: { xp: 400 }, Mining: { xp: 600 } },
    activities: [],
  },
  questProgress: {
    records: [
      { id: "a", status: "COMPLETED" },
      { id: "b", status: "STARTED" },
    ],
  },
  eventLog: {
    events: [
      ev("rs_plog_item_drop", "I found a Dragon claw.", "2026-12-01T00:00:00Z"),
    ],
  },
  ...over,
});

test("snapshot needs hiscores levels and keeps only completed quests", () => {
  assert.equal(takeSnapshot({ name: "x" }), undefined);
  const s = takeSnapshot(profile());
  assert.deepEqual(s.quests, ["a"]);
  assert.equal(s.lastEvent, Date.parse("2026-12-01T00:00:00Z"));
});

test("diff reports levels, xp, quests, drops and kills since the base", () => {
  const base = takeSnapshot(profile());
  const next = profile({
    hiscoresLevels: { Attack: 52, Mining: 60 },
    statistics: {
      overall: { xp: 1500 },
      skills: { Attack: { xp: 900 }, Mining: { xp: 600 } },
      activities: [],
    },
    questProgress: {
      records: [
        { id: "a", status: "COMPLETED" },
        { id: "b", status: "COMPLETED" },
      ],
    },
    eventLog: {
      events: [
        ev(
          "rs_plog_npc_kill_count",
          "I killed 3 Croesus's.",
          "2026-12-03T00:00:00Z",
        ),
        ev(
          "rs_plog_item_drop",
          "I found a Dragon claw.",
          "2026-12-01T00:00:00Z",
        ),
        ev(
          "rs_plog_item_drop",
          "I found a Third age wand.",
          "2026-12-02T00:00:00Z",
        ),
      ],
    },
  });
  const r = diffPlayer("Zezima", base, next);
  assert.deepEqual(r.levels, [{ skill: "Attack", from: 50, to: 52 }]);
  assert.equal(r.xp, 500);
  assert.deepEqual(r.skills, [{ skill: "Attack", xp: 500, from: 50, to: 52 }]);
  assert.deepEqual(r.quests, ["b"]);
  assert.deepEqual(r.drops, ["Third age wand"]);
  assert.equal(r.kills[0].count, 3);
  assert.equal(r.changed, true);
});

test("no change and no base are distinct", () => {
  const base = takeSnapshot(profile());
  assert.equal(diffPlayer("Z", base, profile()).changed, false);
  const first = diffPlayer("Z", undefined, profile());
  assert.equal(first.first, true);
  assert.equal(first.changed, false);
});

test("a visit keeps its base until the gap passes, then advances to the latest", () => {
  const a = takeSnapshot(profile());
  const b = takeSnapshot(
    profile({ hiscoresLevels: { Attack: 51, Mining: 60 } }),
  );
  let store = startVisit(undefined, 0);
  store = observe(store, "Zezima", a, 1);
  assert.equal(store.players.zezima.base, undefined);
  // Next visit: base becomes what was seen last.
  store = startVisit(store, VISIT_GAP + 10);
  assert.equal(store.players.zezima.base, a);
  assert.equal(store.since, 1);
  store = observe(store, "Zezima", b, VISIT_GAP + 11);
  // Reload within the visit keeps the same base, so the recap survives.
  store = startVisit(store, VISIT_GAP + 20);
  assert.equal(store.players.zezima.base, a);
  assert.equal(store.players.zezima.latest, b);
  assert.equal(store.visitStart, VISIT_GAP + 10);
});

test("group members come first", () => {
  const out = orderPlayers(
    [{ name: "A" }, { name: "B" }, { name: "C" }],
    ["c"],
  );
  assert.deepEqual(
    out.map((p) => p.name),
    ["C", "A", "B"],
  );
});

test("a saved name Jagex would reject still orders instead of throwing", () => {
  const out = orderPlayers(
    [{ name: "A" }, { name: "Far Too Long A Name" }],
    ["far too long a name"],
  );
  assert.deepEqual(
    out.map((p) => p.name),
    ["Far Too Long A Name", "A"],
  );
});
