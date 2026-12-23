import test from "node:test";
import assert from "node:assert/strict";
import { QUESTS } from "../src/data.ts";
import { RS3_SKILL_NAMES } from "../src/skillNames.ts";
import {
  MONEY_METHODS,
  coinsPerHour,
  moneyStages,
  moneyStatus,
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
    if (m.quest)
      assert.ok(
        QUESTS.some((q) => q.id === m.quest),
        m.id,
      );
  }
});

test("hourly coins add up the loot and take off repairs", () => {
  assert.equal(coinsPerHour(method("knights-of-ardougne")), 100_000);
  assert.equal(coinsPerHour(method("crux-eqal-knights")), 480_000);
  // 25 kills x 29.3 bolts x 9,000 coins, less 1.15M of repairs.
  assert.equal(coinsPerHour(method("nex")), 5_400_000);
  assert.equal(coinsPerHour(method("corrupted-scarabs")), 1_400_000);
  assert.equal(coinsPerHour(method("slayer")), undefined);
});

test("loot counted in a rate is worth alching", () => {
  for (const m of MONEY_METHODS)
    for (const l of m.hourly?.loot ?? [])
      assert.ok(l.item === "Coins" || l.coins >= 1000, `${m.id} ${l.item}`);
});

test("status follows levels and quests, and an unrecorded level is unknown", () => {
  const status = (id, ...args) => moneyStatus(player(...args), method(id));
  assert.equal(
    status("crux-eqal-knights", { Thieving: 70 }).text,
    "Needs 83 Thieving",
  );
  assert.equal(status("crux-eqal-knights", { Thieving: 83 }).kind, "ready");
  assert.equal(status("crux-eqal-knights", {}).kind, "unknown");
  assert.equal(status("safecracking", { Thieving: 70 }).kind, "blocked");
  assert.equal(
    status("safecracking", { Thieving: 70 }, ["a-guild-of-our-own-miniquest"])
      .kind,
    "ready",
  );
  // Combat level can't be worked out until every combat skill is recorded.
  assert.equal(status("reaper-tasks", { Slayer: 45 }).kind, "unknown");
  assert.equal(status("strongholds", {}).kind, "ready");
});

test("F2P players only see free methods", () => {
  assert.deepEqual(
    moneyStages("f2p").flatMap((s) => s.methods.map((m) => m.id)),
    [
      "high-level-alchemy",
      "general-store",
      "strongholds",
      "shooting-stars",
      "slayer",
    ],
  );
  assert.equal(
    moneyStages("members").flatMap((s) => s.methods).length,
    MONEY_METHODS.length,
  );
});
