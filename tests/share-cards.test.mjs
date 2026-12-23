import test from "node:test";
import assert from "node:assert/strict";
import { activityCard, compareCard } from "../src/lib/shareCards.ts";
import { mergeActivity } from "../src/lib/activityFeed.ts";

const profile = (name, rank, level, xp, qp, levels) => ({
  name,
  statistics: { overall: { rank, level, xp }, skills: {}, activities: [] },
  questProgress: { questPoints: qp },
  hiscoresLevels: levels,
});

test("compare card marks the best value, lowest rank wins", () => {
  const card = compareCard([
    profile("A", 100, 2000, 5e9, 300, { Attack: 99 }),
    profile("B", 50, 2000, 4e9, 310, { Attack: 90 }),
  ]);
  const [rank, level, qp] = card.sections[0].rows;
  assert.deepEqual(rank.best, [false, true]);
  assert.deepEqual(level.best, [false, false]);
  assert.deepEqual(qp.best, [false, true]);
  assert.equal(rank.cells[0], "#100");
  assert.equal(card.sections.at(-1).title, "Widest gaps");
});

test("activity card gives one column per player", () => {
  const events = [
    {
      type: "rs_plog_npc_kill_count",
      text: "I killed 3 Vorago.",
      details: "",
      date: new Date().toISOString(),
    },
  ];
  const rows = mergeActivity([
    { playerId: "a", name: "A", events },
    { playerId: "b", name: "B", events: [] },
  ]);
  const card = activityCard(
    rows,
    [
      { id: "a", name: "A" },
      { id: "b", name: "B" },
    ],
    7,
    Date.now(),
  );
  const kills = card.sections[0].rows.find((r) => r.label === "Boss kills");
  assert.deepEqual(kills.cells, ["3", "0"]);
  assert.deepEqual(kills.best, [true, false]);
  const xp = card.sections[0].rows.find((r) => r.label === "XP gained");
  assert.deepEqual(xp.cells, ["–", "–"]);
});
