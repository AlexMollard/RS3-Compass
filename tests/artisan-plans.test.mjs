import assert from "node:assert/strict";
import test from "node:test";
import { SKILLS, availableTrainingOptions } from "../src/data.ts";

const skill = (name) => SKILLS.find((s) => s.name === name);
const at = (name, level, mode = "members") => {
  const stage = skill(name).stages.find((s) => level >= s.from && level < s.to);
  return availableTrainingOptions(stage, mode).map((o) => o.id);
};

test("Cooking, Woodcutting, Fletching and Firemaking stages are contiguous to their cap", () => {
  for (const name of ["Cooking", "Woodcutting", "Fletching", "Firemaking"]) {
    const { stages, maxLevel } = skill(name);
    assert.equal(stages[0].from, 1, name);
    assert.equal(stages.at(-1).to, maxLevel, name);
    stages.forEach((s, i) => i && assert.equal(s.from, stages[i - 1].to, name));
    for (const s of stages)
      assert.ok(
        availableTrainingOptions(s, "f2p").length,
        `${name} ${s.from} has no free method`,
      );
  }
});

test("Cooking adds salmon, tuna and the Menaphos and Um soles at the Wiki levels", () => {
  assert.ok(at("Cooking", 25, "f2p").includes("salmon"));
  assert.ok(at("Cooking", 30, "f2p").includes("tuna"));
  assert.ok(at("Cooking", 55).includes("desert-sole"));
  assert.ok(at("Cooking", 70).includes("cook-ghostly-sole"));
  assert.ok(at("Cooking", 96).includes("cook-blue-blubber"));
  assert.ok(!at("Cooking", 96, "f2p").includes("cook-blue-blubber"));
});

test("Woodcutting uses free teak and maple, and the members tiers above 65", () => {
  assert.ok(at("Woodcutting", 30, "f2p").includes("teak"));
  assert.ok(at("Woodcutting", 40, "f2p").includes("maple"));
  assert.ok(at("Woodcutting", 66).includes("petrified-roots"));
  assert.ok(at("Woodcutting", 70, "f2p").includes("yew"));
  assert.ok(at("Woodcutting", 100).includes("eternal-magic"));
  assert.ok(!at("Woodcutting", 100, "f2p").includes("eternal-magic"));
});

test("Fletching makes longbows at the Wiki levels and broad arrows are the Ironman pick", () => {
  const early = ["headless-shafts", "temple-of-ikov"];
  assert.deepEqual(at("Fletching", 5), ["longbow", ...early]);
  assert.deepEqual(at("Fletching", 15), ["oak-longbow", ...early]);
  assert.deepEqual(at("Fletching", 45, "f2p"), ["maple-longbow"]);
  const broad = skill("Fletching").stages[8].options.find(
    (o) => o.id === "broad-arrows",
  );
  assert.equal(broad.account, "ironman");
  assert.ok(at("Fletching", 56, "f2p").includes("acadia-longbow"));
});

test("Firemaking burns magic logs for free players and teak from 35", () => {
  assert.deepEqual(at("Firemaking", 35, "f2p"), ["teak-bonfire"]);
  assert.ok(at("Firemaking", 80, "f2p").includes("magic-bonfire"));
  assert.ok(at("Firemaking", 80).includes("accidental-firemaking"));
  assert.ok(!at("Firemaking", 80, "f2p").includes("accidental-firemaking"));
});

test("Option ids stay unique across every skill", () => {
  const mine = ["Cooking", "Woodcutting", "Fletching", "Firemaking"];
  const owners = new Map();
  for (const s of SKILLS)
    for (const st of s.stages)
      for (const o of st.options) {
        const set = owners.get(o.id) ?? new Set();
        owners.set(o.id, set.add(s.name));
      }
  for (const [id, set] of owners)
    if (mine.some((n) => set.has(n)))
      assert.equal(set.size, 1, `${id} shared by ${[...set]}`);
});
