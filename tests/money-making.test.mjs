import test from "node:test";
import assert from "node:assert/strict";
import { QUESTS } from "../src/data.ts";
import { RS3_SKILL_NAMES } from "../src/skillNames.ts";
import {
  MONEY_METHODS,
  coinsPerHour,
  moneyLevels,
  moneyReady,
  moneyStages,
} from "../src/moneyMaking.ts";

const method = (id) => MONEY_METHODS.find((m) => m.id === id);
const player = (levels, completedQuests = []) => ({ levels, completedQuests });

test("every method names real skills and quests", () => {
  assert.equal(
    new Set(MONEY_METHODS.map((m) => m.id)).size,
    MONEY_METHODS.length,
  );
  for (const m of MONEY_METHODS) {
    for (const skill of Object.keys(m.levels ?? {}))
      assert.ok(skill === "Combat" || RS3_SKILL_NAMES.includes(skill), m.id);
    for (const quest of m.quests ?? [])
      assert.ok(
        QUESTS.some((q) => q.id === quest),
        m.id,
      );
  }
});

test("hourly coins add up the loot and take off repairs", () => {
  assert.equal(coinsPerHour(method("knights-of-ardougne")), 100_000);
  assert.equal(coinsPerHour(method("crux-eqal-knights")), 480_000);
  // 25 kills x 29.3 bolts x 9,000 coins, less 1.15M of repairs.
  assert.equal(coinsPerHour(method("nex")), 5_400_000);
  assert.equal(coinsPerHour(method("zamorak-lord-of-chaos")), 9_900_000);
  assert.equal(coinsPerHour(method("smith-primal-platebodies")), 1_400_000);
  assert.equal(coinsPerHour(method("corrupted-scarabs")), 1_400_000);
  assert.equal(coinsPerHour(method("slayer")), undefined);
});

test("loot counted in a rate is worth alching", () => {
  for (const m of MONEY_METHODS)
    for (const l of m.hourly?.loot ?? [])
      assert.ok(l.item === "Coins" || l.coins >= 1000, `${m.id} ${l.item}`);
});

test("levels sit beside the player's own, and an unrecorded level is unknown", () => {
  const levels = (id, have) => moneyLevels(player(have), method(id));
  assert.deepEqual(levels("crux-eqal-knights", { Thieving: 70 }), [
    { skill: "Thieving", need: 83, have: 70, status: "below" },
  ]);
  assert.equal(levels("crux-eqal-knights", {})[0].status, "unknown");
  // Combat level can't be worked out until every combat skill is recorded.
  assert.deepEqual(
    levels("reaper-tasks", { Slayer: 45 }).map((l) => l.status),
    ["met", "unknown"],
  );
});

test("a method is ready once every level and quest is met", () => {
  const ready = (id, ...args) => moneyReady(player(...args), method(id));
  assert.equal(ready("strongholds", {}), true);
  assert.equal(ready("crux-eqal-knights", {}), false);
  assert.equal(ready("crux-eqal-knights", { Thieving: 82 }), false);
  assert.equal(ready("crux-eqal-knights", { Thieving: 83 }), true);
  assert.equal(ready("safecracking", { Thieving: 70 }), false);
  assert.equal(
    ready("safecracking", { Thieving: 70 }, ["a-guild-of-our-own-miniquest"]),
    true,
  );
  // Every listed quest counts, not only the first.
  assert.equal(ready("rune-dragons", {}, ["fate-of-the-gods"]), false);
  assert.equal(
    ready("rune-dragons", {}, ["fate-of-the-gods", "ritual-of-the-mahjarrat"]),
    true,
  );
});

test("F2P players only see free methods", () => {
  assert.deepEqual(
    moneyStages("f2p").flatMap((s) => s.methods.map((m) => m.id)),
    [
      "high-level-alchemy",
      "general-store",
      "green-dragons",
      "cockroach-soldiers",
      "strongholds",
      "shooting-stars",
      "agoroth",
      "king-black-dragon",
      "rune-platebodies",
      "slayer",
    ],
  );
  assert.equal(
    moneyStages("members").flatMap((s) => s.methods).length,
    MONEY_METHODS.length,
  );
});
