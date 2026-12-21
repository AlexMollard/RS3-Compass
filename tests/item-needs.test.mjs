import test from "node:test";
import assert from "node:assert/strict";
import { supplyNeeds } from "../src/lib/itemNeeds.ts";
import { ITEM_SOURCES } from "../src/itemSourcesImported.ts";

const SOURCES = {
  "Lava rune": {
    recipes: [{ skills: [["Runecrafting", 23]], materials: ["Pure essence", "Fire rune"], members: true }],
  },
  "Fire rune": { recipes: [{ skills: [["Runecrafting", 14]], materials: ["Pure essence"] }] },
  "Pure essence": {
    gather: ["Mining", 30],
    recipes: [{ skills: [["Crafting", 51]], materials: ["Essence lump"], members: true }],
  },
  Rope: { shop: true, recipes: [{ skills: [["Crafting", 30]], materials: ["Hair"] }] },
  Clay: { gather: ["Mining", 1] },
  Loop: { recipes: [{ skills: [["Smithing", 5]], materials: ["Loop"] }] },
};

test("follows the whole chain and keeps the highest level per skill", () => {
  assert.deepEqual(supplyNeeds(["Lava rune"], SOURCES, true), [
    { skill: "Mining", level: 30, via: "Pure essence", item: "Lava rune" },
    { skill: "Runecrafting", level: 23, via: "Lava rune", item: "Lava rune" },
  ]);
});

test("a shop item needs nothing, and so do level 1 and unknown items", () => {
  assert.deepEqual(supplyNeeds(["Rope", "Clay", "Fire talisman"], SOURCES, true), []);
});

test("free-to-play players skip members recipes", () => {
  assert.deepEqual(supplyNeeds(["Lava rune"], SOURCES, false), []);
  assert.deepEqual(
    supplyNeeds(["Fire rune"], SOURCES, false).map((n) => [n.skill, n.level]),
    [["Mining", 30], ["Runecrafting", 14]],
  );
});

test("a recipe that loops back on itself is no route", () => {
  assert.deepEqual(supplyNeeds(["Loop"], SOURCES, true), []);
});

test("Swan Song's lava runes need Runecrafting 23 in the imported data", () => {
  const rc = supplyNeeds(["Lava rune"], ITEM_SOURCES, true).find((n) => n.skill === "Runecrafting");
  assert.equal(rc?.level, 23);
});
