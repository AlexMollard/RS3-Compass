import test from "node:test";
import assert from "node:assert/strict";
import {
  finishedBranches,
  firstToDo,
  prerequisiteTree,
} from "../src/lib/questTree.ts";
import { QUESTS } from "../src/data.ts";

const q = (id, ...questRequirements) => ({ id, questRequirements });
// goal needs a and b; a needs c and d; b needs c (shared); d needs a missing quest.
const SMALL = [
  q("goal", "a", "b"),
  q("a", "c", "d"),
  q("b", "c"),
  q("c"),
  q("d", "zz"),
];

test("the tree lists the goal then earlier quests depth first, expanding a shared quest once", () => {
  const rows = prerequisiteTree("goal", SMALL);
  assert.deepEqual(
    rows.map((r) => [r.id, r.depth, r.repeat]),
    [
      ["goal", 0, false],
      ["a", 1, false],
      ["c", 2, false],
      ["d", 2, false],
      ["b", 1, false],
      ["c", 2, true],
    ],
  );
  assert.deepEqual(
    rows.map((r) => r.parent),
    [true, true, false, false, true, false],
  );
});

test("guide lines: last siblings close their elbow and open ancestors keep theirs", () => {
  const rows = prerequisiteTree("goal", SMALL);
  assert.deepEqual(
    rows.map((r) => r.last),
    [true, false, false, true, true, true],
  );
  // c and d sit under a, which still has b below it, so depth 1's line runs through them.
  assert.deepEqual(rows[2].through, [true]);
  assert.deepEqual(rows[5].through, [false]);
});

test("the tree survives a cycle and an unknown goal", () => {
  assert.deepEqual(
    prerequisiteTree("x", [q("x", "y"), q("y", "x")]).map((r) => r.id),
    ["x", "y"],
  );
  assert.deepEqual(prerequisiteTree("nope", SMALL), []);
});

test("first to do is the deepest unfinished quest whose own earlier quests are done", () => {
  assert.equal(firstToDo("goal", SMALL, new Set()), "c");
  assert.equal(firstToDo("goal", SMALL, new Set(["c"])), "d");
  assert.equal(firstToDo("goal", SMALL, new Set(["c", "d", "a", "b"])), undefined);
});

test("first to do prefers one whose levels are met, else falls back to the first ready", () => {
  assert.equal(firstToDo("goal", SMALL, new Set(["c"]), (id) => id !== "d"), "b");
  assert.equal(firstToDo("goal", SMALL, new Set(["c"]), () => false), "d");
});

test("The Mighty Fall's real tree reaches Fishing Contest through Land of the Goblins", () => {
  const rows = prerequisiteTree("the-mighty-fall", QUESTS);
  const ids = rows.map((r) => r.id);
  assert.equal(ids[0], "the-mighty-fall");
  assert.ok(ids.includes("land-of-the-goblins"));
  assert.ok(ids.includes("fishing-contest"));
});

test("finishedBranches folds only branches with nothing left to do", () => {
  const rows = prerequisiteTree("goal", SMALL);
  const at = (id) => rows.findIndex((r) => r.id === id && !r.repeat);
  // a's branch has d unfinished, so only b (whose shared c is done) folds.
  assert.deepEqual(finishedBranches(rows, new Set(["a", "b", "c"])), [at("b")]);
  assert.deepEqual(
    finishedBranches(rows, new Set(["a", "b", "c", "d"])).sort(),
    [at("a"), at("b")].filter((i) => rows[i].parent).sort(),
  );
  assert.deepEqual(finishedBranches(rows, new Set()), []);
});
