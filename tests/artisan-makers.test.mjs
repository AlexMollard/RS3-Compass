import test from "node:test";
import assert from "node:assert/strict";
import { SKILLS } from "../src/data.ts";
import {
  PRODUCT_IDS,
  artisanProducts,
  matchesQuery,
  productMakers,
  requiredLevel,
} from "../src/lib/artisanMakers.ts";

const player = (name, levels) => ({
  member: { name },
  profile: levels && { hiscoresLevels: levels },
});

test("required level reads only the plain own-skill requirement", () => {
  assert.equal(requiredLevel("Herblore", ["96 Herblore"]), 96);
  assert.equal(requiredLevel("Cooking", ["25 Cooking", "30 Fishing"]), 25);
  assert.equal(requiredLevel("Herblore", ["19 Herblore for tar"]), undefined);
  assert.equal(requiredLevel("Herblore", ["Druidic Ritual"]), undefined);
});

test("every listed product exists in the plans with a level", () => {
  const found = artisanProducts(SKILLS);
  for (const [skill, ids] of Object.entries(PRODUCT_IDS))
    for (const id of ids)
      assert.ok(
        found.some((p) => p.skill === skill && p.id === id),
        `${skill} ${id}`,
      );
  const overload = found.find((p) => p.id === "overload");
  assert.equal(overload.level, 96);
  assert.equal(overload.skill, "Herblore");
});

test("makers: best is the highest able member, others show their gap", () => {
  const product = {
    skill: "Herblore",
    id: "overload",
    title: "Overloads",
    level: 96,
    wiki: "",
    image: "",
  };
  const r = productMakers(product, [
    player("Low", { Herblore: 80 }),
    player("Mid", { Herblore: 96 }),
    player("Top", { Herblore: 110 }),
    player("Hidden"),
  ]);
  assert.deepEqual(r.best, ["Top"]);
  assert.deepEqual(
    r.makers.map((m) => [m.name, m.short]),
    [
      ["Top", 0],
      ["Mid", 0],
      ["Low", 16],
      ["Hidden", undefined],
    ],
  );
});

test("makers: nobody able gives no best and nearest first", () => {
  const product = {
    skill: "Herblore",
    id: "x",
    title: "X",
    level: 50,
    wiki: "",
    image: "",
  };
  const r = productMakers(product, [
    player("A", { Herblore: 10 }),
    player("B", { Herblore: 40 }),
  ]);
  assert.deepEqual(r.best, []);
  assert.equal(r.makers[0].name, "B");
});

test("tied top members are all best", () => {
  const product = {
    skill: "Cooking",
    id: "x",
    title: "X",
    level: 1,
    wiki: "",
    image: "",
  };
  const r = productMakers(product, [
    player("A", { Cooking: 50 }),
    player("B", { Cooking: 50 }),
  ]);
  assert.deepEqual(r.best.sort(), ["A", "B"]);
});

test("query matches words in title or skill", () => {
  const p = { skill: "Herblore", title: "Super restores" };
  assert.ok(matchesQuery(p, "super rest"));
  assert.ok(matchesQuery(p, "herb"));
  assert.ok(!matchesQuery(p, "bolt"));
  assert.ok(matchesQuery(p, ""));
});
