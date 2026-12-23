import assert from "node:assert/strict";
import test from "node:test";
import {
  TIER_ORDER,
  TIER_STATS,
  bossStatus,
  defaultDropVersion,
  ladder,
  ladderPosition,
  meetsTier,
  stageOf,
  visibleBosses,
} from "../src/lib/bossLadder.ts";

const boss = (id, tier, level, extra = {}) => ({
  id,
  name: id,
  wiki: id,
  level,
  tier,
  team: "Solo",
  members: false,
  requirements: [],
  drops: {},
  uniques: ["Thing"],
  achievements: [],
  ...extra,
});
const profile = (extra = {}) => ({
  mode: "members",
  levels: { Attack: 99, Strength: 99, Defence: 99, Constitution: 99 },
  completedQuests: [],
  ...extra,
});

test("constants", () => {
  assert.deepEqual(TIER_STATS, { Free: 60, Low: 75, Mid: 85, High: 95 });
  assert.ok(
    TIER_ORDER.Free < TIER_ORDER.Low && TIER_ORDER.Mid < TIER_ORDER.High,
  );
  assert.equal(stageOf("Free"), "Start here");
  assert.equal(stageOf("Low"), "Early members");
  assert.equal(stageOf("Mid"), "Mid-game");
  assert.equal(stageOf("High"), "Endgame");
});

test("ladder orders by tier, level, then name", () => {
  const out = ladder([
    boss("low", "Low", 150),
    boss("b", "Free", 276),
    boss("a", "Free", 230),
    boss("a2", "Free", 230),
  ]).map((b) => b.id);
  assert.deepEqual(out, ["a", "a2", "b", "low"]);
});

test("f2p profiles hide members bosses", () => {
  const bosses = [
    boss("m", "Free", 1, { members: true }),
    boss("f", "Free", 2),
  ];
  assert.deepEqual(
    visibleBosses(profile({ mode: "f2p" }), bosses).map((b) => b.id),
    ["f"],
  );
  assert.equal(visibleBosses(profile(), bosses).length, 2);
});

test("ladderPosition falls back to the full ladder for a boss off the player's ladder", () => {
  const bosses = [
    boss("f1", "Free", 1),
    boss("m", "Free", 2, { members: true }),
    boss("f2", "Free", 3),
    boss("low", "Low", 1, { members: true }),
  ];
  const f2p = profile({ mode: "f2p" });
  // On the F2P ladder: steps through F2P bosses only.
  const onLadder = ladderPosition(f2p, bosses, "f1");
  assert.deepEqual(
    onLadder.list.map((b) => b.id),
    ["f1", "f2"],
  );
  assert.equal(onLadder.next?.id, "f2");
  assert.equal(onLadder.previous, undefined);
  // A members boss opened in F2P mode: the full ladder, so it still has neighbours.
  const off = ladderPosition(f2p, bosses, "m");
  assert.equal(off.at, 1);
  assert.equal(off.previous?.id, "f1");
  assert.equal(off.next?.id, "f2");
  assert.equal(ladderPosition(f2p, bosses, "low").next, undefined);
  assert.equal(ladderPosition(f2p, bosses, "nope").at, -1);
});

test("status rules in order", () => {
  const m = boss("m", "Free", 1, { members: true });
  assert.equal(bossStatus(profile({ mode: "f2p" }), m).text, "Members only");

  const q = boss("q", "Free", 1, {
    requirements: [{ kind: "quest", quest: "plagues-end" }],
  });
  assert.deepEqual(bossStatus(profile(), q), {
    kind: "quest",
    text: "After Plague's End",
    quest: "plagues-end",
  });
  assert.equal(
    bossStatus(profile({ completedQuests: ["plagues-end"] }), q).kind,
    "ready",
  );

  const s = boss("s", "Free", 1, {
    requirements: [
      { kind: "text", text: "Access to Morytania" },
      { kind: "skill", skill: "Slayer", level: 95 },
    ],
  });
  const slayer80 = profile({ levels: { ...profile().levels, Slayer: 80 } });
  assert.deepEqual(bossStatus(slayer80, s), {
    kind: "skill",
    text: "Needs 95 Slayer",
  });
  // A missing skill key is unknown, not level 1.
  assert.equal(bossStatus(profile(), s).kind, "unknown");
});

test("unrecorded combat stats are unknown unless a known level proves a shortfall", () => {
  const b = boss("b", "Mid", 1);
  const kind = (levels) => bossStatus(profile({ levels }), b).kind;
  assert.equal(kind({ Attack: 99, Strength: 99 }), "unknown");
  assert.equal(kind({ Defence: 40 }), "levels");
  assert.equal(kind({ Constitution: 40 }), "levels");
  // One known style that meets the tier is enough; one weak style proves nothing.
  assert.equal(kind({ Magic: 90, Defence: 90, Constitution: 90 }), "ready");
  assert.equal(kind({ Magic: 10, Defence: 90, Constitution: 90 }), "unknown");
  const weakStyles = { Attack: 10, Ranged: 10, Magic: 10, Necromancy: 10 };
  assert.equal(kind({ ...weakStyles, Defence: 90 }), "levels");
});

test("ready, levels and unknown statuses", () => {
  const b = boss("b", "Mid", 1);
  assert.equal(bossStatus(profile(), b).text, "Ready now");
  const weak = profile({
    levels: { Attack: 50, Strength: 50, Defence: 50, Constitution: 50 },
  });
  assert.deepEqual(bossStatus(weak, b), {
    kind: "levels",
    text: "Needs 85 Defence (50) and 85 Constitution (50)",
  });
  assert.deepEqual(bossStatus(profile({ levels: {} }), b), {
    kind: "unknown",
    text: "Levels not recorded",
  });
});

test("meetsTier", () => {
  const base = { Attack: 60, Strength: 62, Defence: 60, Constitution: 60 };
  assert.equal(meetsTier(base, "Free"), true);
  assert.equal(meetsTier({ ...base, Defence: 59 }, "Free"), false);
  assert.equal(
    meetsTier({ Magic: 80, Defence: 80, Constitution: 80 }, "Low"),
    true,
  );
  assert.equal(
    meetsTier(
      { Attack: 99, Strength: 10, Defence: 99, Constitution: 99 },
      "Free",
    ),
    false,
  );
});

test("meetsTier counts a Necromancy main", () => {
  const others = { Attack: 70, Strength: 70, Ranged: 70, Magic: 70 };
  const tanky = { Defence: 99, Constitution: 99 };
  assert.equal(
    meetsTier({ ...others, ...tanky, Necromancy: 99 }, "High"),
    true,
  );
  assert.equal(
    meetsTier({ ...others, ...tanky, Necromancy: 70 }, "High"),
    false,
  );
});

test("defaultDropVersion", () => {
  const drops = { Normal: [], "Normal F2P": [], "Hard Mode": [] };
  assert.equal(
    defaultDropVersion(boss("x", "Free", 1, { drops }), "f2p"),
    "Normal F2P",
  );
  assert.equal(
    defaultDropVersion(boss("x", "Free", 1, { drops }), "members"),
    "Normal",
  );
  assert.equal(defaultDropVersion(boss("x", "Free", 1), "members"), undefined);
  assert.equal(
    defaultDropVersion(boss("x", "Free", 1, { drops: { Hard: [] } }), "f2p"),
    "Hard",
  );
  // Some tables name the free version "Free-to-play" rather than "F2P".
  const named = { Members: [], "Free-to-play": [] };
  assert.equal(
    defaultDropVersion(boss("x", "Free", 1, { drops: named }), "f2p"),
    "Free-to-play",
  );
  assert.equal(
    defaultDropVersion(boss("x", "Free", 1, { drops: named }), "members"),
    "Members",
  );
});
