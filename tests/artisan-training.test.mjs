import assert from "node:assert/strict";
import test from "node:test";
import { availableTrainingOptions, skillByName } from "../src/data.ts";

const stageAt = (name, level) =>
  skillByName(name).stages.find((s) => level >= s.from && level < s.to);
const ids = (name, level, mode = "members") =>
  availableTrainingOptions(stageAt(name, level), mode).map((o) => o.id);

test("Crafting follows the Wiki: gem cutting, the free jewellery ladder, harps and adorning", () => {
  assert.equal(ids("Crafting", 30)[0], "emerald");
  assert.deepEqual(ids("Crafting", 30, "f2p").slice(0, 2), [
    "emerald",
    "emerald-ring",
  ]);
  assert.ok(ids("Crafting", 60).includes("black-dragonhide"));
  assert.ok(ids("Crafting", 80).includes("harps"));
  assert.ok(ids("Crafting", 95).includes("crystal-flasks"));
  assert.equal(ids("Crafting", 105)[0], "adorning");
  const harps = stageAt("Crafting", 80).options.find((o) => o.id === "harps");
  assert.ok(harps.requirements.includes("75 Crafting"));
  const iron = skillByName("Crafting").stages[0].options.find(
    (o) => o.id === "crafting-quests",
  );
  assert.equal(iron.account, "ironman");
});

test("Herblore uses the Wiki's potion ladder and recommends harralander tar from 19", () => {
  const first = (level) => ids("Herblore", level)[0];
  assert.equal(first(15), "strength-potion");
  assert.equal(first(30), "energy-potion");
  assert.equal(first(40), "prayer-potion");
  assert.equal(first(60), "super-strength");
  assert.equal(first(75), "super-ranging");
  assert.equal(first(85), "saradomin-brew");
  assert.equal(first(97), "overload");
  assert.equal(first(100), "poison-bomb");
  assert.equal(first(104), "sticky-bomb");
  assert.equal(first(110), "vulnerability-bomb");
  assert.equal(first(119), "feats-powerburst");
  assert.ok(ids("Herblore", 20).includes("swamp-tar"));
  // The elder overload belongs to one stage, not a duplicate in the next.
  const withElder = skillByName("Herblore").stages.filter((s) =>
    s.options.some((o) => o.id === "elder-overload"),
  );
  assert.ok(
    withElder.every(
      (s) => s.options.filter((o) => o.id === "elder-overload").length === 1,
    ),
  );
});

test("Farming leads with the manure mound to 15 and unlocks the Wiki's special trees on time", () => {
  assert.equal(ids("Farming", 10)[0], "manure-mound");
  assert.deepEqual(ids("Farming", 2, "f2p"), ["potatoes"]);
  assert.ok(ids("Farming", 10).includes("seedicide-tortoise"));
  assert.ok(ids("Farming", 35).includes("hets-oasis-bushes"));
  assert.ok(ids("Farming", 62).includes("calquat-tree"));
  assert.equal(ids("Farming", 90)[0], "elder-tree");
  assert.equal(ids("Farming", 100)[0], "farming-crystal-tree");
  assert.equal(ids("Farming", 110)[0], "supreme-growth-fruit");
  const dino = stageAt("Farming", 90).options.find(
    (o) => o.id === "dinosaur-farm",
  );
  assert.ok(
    dino.requirements.some((r) =>
      r.startsWith("98 Farming and 90 Construction"),
    ),
  );
});

test("Hunter follows the Wiki ladder through Het's Oasis whirligigs and has one chinchompa option", () => {
  const first = (level) => ids("Hunter", level)[0];
  assert.equal(first(15), "cerulean-twitch");
  assert.equal(first(25), "wagtail");
  assert.equal(first(40), "gliding-whirligig");
  assert.equal(first(55), "swift-whirligig");
  assert.equal(first(60), "red-salamander");
  assert.equal(first(65), "chinchompa");
  assert.equal(first(80), "hasty-whirligig");
  assert.equal(first(89), "charming-moths");
  assert.equal(first(92), "speedy-whirligig");
  assert.equal(first(100), "havenhythe-big-game");
  const all = skillByName("Hunter").stages.flatMap((s) =>
    s.options.map((o) => o.id),
  );
  assert.equal(all.filter((id) => id === "chinchompa").length, 1);
  const moths = stageAt("Hunter", 89).options.find(
    (o) => o.id === "charming-moths",
  );
  assert.ok(moths.requirements.includes("83 Agility"));
});
