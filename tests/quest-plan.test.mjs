import test from "node:test";
import assert from "node:assert/strict";
import { QUESTS } from "../src/data.ts";
import { GROUP_SECTIONS, SOLO_SECTIONS } from "../src/questPlan.ts";
import {
  blockerText,
  groupVerdict,
  memberQuestState,
} from "../src/lib/questPlanStatus.ts";

const byId = new Map(QUESTS.map((q) => [q.id, q]));
const groupIds = new Set(
  GROUP_SECTIONS.flatMap((s) => s.quests.flatMap((q) => (q.id ? [q.id] : []))),
);

test("every planned quest with an id is in the catalogue under the same name", () => {
  for (const section of [...GROUP_SECTIONS, ...SOLO_SECTIONS])
    for (const plan of section.quests) {
      if (!plan.id) continue;
      const quest = byId.get(plan.id);
      assert.ok(quest, plan.id);
      assert.equal(quest.name.replace(/ \(quest\)$/, ""), plan.title);
    }
});

test("solo quests never repeat a group quest, and their prerequisites are group quests", () => {
  for (const section of SOLO_SECTIONS)
    for (const plan of section.quests) {
      assert.ok(!groupIds.has(plan.id), plan.title);
      for (const id of plan.after ?? []) assert.ok(groupIds.has(id), id);
    }
});

test("a solo quest names every group quest its requirement tree reaches", () => {
  const tree = (id, seen = new Set()) => {
    for (const r of byId.get(id)?.questRequirements ?? [])
      if (!seen.has(r)) (seen.add(r), tree(r, seen));
    return seen;
  };
  for (const section of SOLO_SECTIONS)
    for (const plan of section.quests) {
      const covered = new Set(plan.after ?? []);
      for (const id of plan.after ?? [])
        for (const r of tree(id)) covered.add(r);
      for (const id of tree(plan.id))
        if (groupIds.has(id))
          assert.ok(covered.has(id), `${plan.id} needs ${id}`);
    }
});

const plagueEnd = byId.get("plagues-end");
const plan = { id: "plagues-end", title: "Plague's End" };
const profile = (records, hiscoresLevels = {}) => ({
  questProgress: { records, questPoints: 0, maxQuestPoints: 0, fetchedAt: 1 },
  hiscoresLevels,
});
const record = (title, status, eligible = false) => ({
  title,
  status,
  eligible,
});

test("Jagex decides done, started and ready", () => {
  const state = (s, e) =>
    memberQuestState(
      plan,
      plagueEnd,
      profile([record("Plague's End", s, e)]),
      byId,
    ).kind;
  assert.equal(state("COMPLETED"), "done");
  assert.equal(state("STARTED"), "started");
  assert.equal(state("NOT_STARTED", true), "ready");
});

test("Jagex's eligible flag is not ready while a published level is short", () => {
  const familyCrest = byId.get("family-crest");
  const crestPlan = { id: "family-crest", title: familyCrest.name };
  const state = (magic) =>
    memberQuestState(
      crestPlan,
      familyCrest,
      profile([record(familyCrest.name, "NOT_STARTED", true)], {
        Magic: magic,
      }),
      byId,
    );
  assert.deepEqual(state(47), {
    kind: "blocked",
    levels: [{ skill: "Magic", have: 47, need: 59 }],
    quests: [],
  });
  assert.equal(state(59).kind, "ready");
  // An unpublished level is not counted against the player.
  assert.equal(state(undefined).kind, "ready");
});

test("a blocked player lists published levels short and earlier quests not done", () => {
  const need = plagueEnd.requirements.find((r) => !r.recommended);
  const earlier = byId.get(plagueEnd.questRequirements[0]);
  const state = memberQuestState(
    plan,
    plagueEnd,
    profile(
      [record("Plague's End", "NOT_STARTED"), record(earlier.name, "STARTED")],
      { [need.skill]: need.level - 3 },
    ),
    byId,
  );
  assert.equal(state.kind, "blocked");
  assert.deepEqual(state.levels, [
    { skill: need.skill, have: need.level - 3, need: need.level },
  ]);
  assert.ok(state.quests.includes(earlier.name));
  assert.match(blockerText(state), new RegExp(`^${need.skill} `));
});

test("a blocked player sees the quests to do next, and the ones waiting behind them as later", () => {
  const finale = byId.get("recipe-for-disaster-defeating-the-culinaromancer");
  const state = memberQuestState(
    { id: finale.id, title: finale.name },
    finale,
    profile([record(finale.name, "NOT_STARTED")]),
    byId,
  );
  assert.deepEqual(state.quests, [
    "Recipe for Disaster: Another Cook's Quest",
    "Desert Treasure",
    "Horror from the Deep",
  ]);
  // Every council chapter waits on Another Cook's Quest.
  assert.equal(state.later.length, 8);
  assert.ok(state.later.includes("Recipe for Disaster: Freeing Evil Dave"));
});

test("private or missing quest data is unknown, never zero", () => {
  assert.equal(
    memberQuestState(plan, plagueEnd, undefined, byId).kind,
    "unknown",
  );
  assert.equal(memberQuestState(plan, plagueEnd, {}, byId).kind, "unknown");
  assert.equal(
    memberQuestState(plan, plagueEnd, profile([]), byId).kind,
    "unknown",
  );
});

test("a quest missing from the catalogue is matched by its Jagex title", () => {
  const curse = { title: "The Curse of Arposandra" };
  const state = memberQuestState(
    curse,
    undefined,
    profile([record("The Curse of Arposandra", "NOT_STARTED")]),
    byId,
  );
  assert.deepEqual(state, { kind: "blocked", levels: [], quests: [] });
  assert.equal(blockerText(state), "Jagex says requirements not met");
});

test("the group verdict waits on anyone blocked before admitting unknowns", () => {
  const done = { kind: "done" };
  const ready = { kind: "ready" };
  const blocked = { kind: "blocked", levels: [], quests: [] };
  const unknown = { kind: "unknown" };
  assert.equal(groupVerdict([done, done]), "done");
  assert.equal(groupVerdict([ready, ready, { kind: "started" }]), "ready");
  // Anyone done while others are not is a split, whatever else is going on.
  assert.equal(groupVerdict([done, ready, { kind: "started" }]), "split");
  assert.equal(groupVerdict([done, blocked, unknown]), "split");
  assert.equal(groupVerdict([ready, unknown, blocked]), "waiting");
  assert.equal(groupVerdict([ready, unknown]), "unknown");
  assert.equal(groupVerdict([]), "unknown");
});
