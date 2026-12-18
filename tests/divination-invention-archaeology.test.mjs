import assert from "node:assert/strict";
import test from "node:test";
import { SKILLS, availableTrainingOptions } from "../src/data.ts";
import { LOCATIONS } from "../src/locations.ts";

const skill = (name) => SKILLS.find((s) => s.name === name);
const stageAt = (name, level) =>
  skill(name).stages.find((s) => s.from <= level && level < s.to);
const firstId = (name, level, mode = "members", kind) =>
  availableTrainingOptions(stageAt(name, level), mode, kind)[0].id;
const ids = (name, level, kind) =>
  availableTrainingOptions(stageAt(name, level), "members", kind).map(
    (o) => o.id,
  );

test("Divination follows the Wiki ladder: Senntisten at 65, Hall of Memories at 70, Colossi at 77", () => {
  assert.equal(firstId("Divination", 66), "senntisten-crystals");
  assert.equal(firstId("Divination", 72), "hall-of-memories");
  const colossi = availableTrainingOptions(
    stageAt("Divination", 80),
    "members",
  )[0];
  assert.equal(colossi.id, "colossi-divination");
  assert.ok(colossi.requirements.includes("Heralds of Crimson (partial)"));
  assert.equal(firstId("Divination", 3, "f2p"), "pale-wisps");
});

test("Divination wisp colonies sit where their Wiki pages say, including Elder and Radiant", () => {
  const all = skill("Divination").stages.flatMap((s) => s.options);
  const elder = all.find((o) => o.id === "elder-wisps");
  assert.ok(elder.requirements.includes("Fate of the Gods"));
  assert.match(LOCATIONS["Radiant wisp colony"].summary, /Dragontooth Island/);
  assert.match(LOCATIONS["Incandescent wisp colony"].summary, /Poison Waste/);
  assert.ok(ids("Divination", 85).includes("radiant-wisps"));
});

test("Invention siphons from 27, adds the mechanised siphon at 77 and ancient gizmos at 85", () => {
  assert.equal(firstId("Invention", 30), "augment-siphon");
  const mech = skill("Invention")
    .stages.flatMap((s) => s.options)
    .find((o) => o.id === "mechanised-siphon");
  assert.ok(mech.requirements.includes("77 Invention"));
  assert.ok(ids("Invention", 70).includes("mechanised-siphon"));
  assert.ok(ids("Invention", 90).includes("ancient-gizmos"));
  assert.ok(ids("Invention", 90).includes("shattered-worlds"));
});

test("Invention starts with Tears of Guthix only for Ironmen", () => {
  assert.ok(
    ids("Invention", 10, "Solo Ironman").includes("invention-tears-of-guthix"),
  );
  assert.ok(
    !ids("Invention", 10, "Regular account").includes(
      "invention-tears-of-guthix",
    ),
  );
});

test("Archaeology has Moonrise at 52 and Senntisten at 60, and Orthen needs the Associate qualification", () => {
  assert.equal(firstId("Archaeology", 55), "moonrise");
  assert.equal(firstId("Archaeology", 65), "senntisten");
  const orthen = skill("Archaeology")
    .stages.flatMap((s) => s.options)
    .find((o) => o.id === "orthen");
  assert.ok(orthen.requirements.includes("Associate qualification"));
  assert.ok(!orthen.requirements.some((r) => /professor/i.test(r)));
});

test("Archaeology puts the dragonkin coffins at 99 only and the Praetorium at 107, 114 and 118", () => {
  const coffins = stageAt("Archaeology", 99);
  assert.deepEqual([coffins.from, coffins.to], [99, 100]);
  assert.equal(coffins.options[0].id, "coffin");
  const text = (level) => stageAt("Archaeology", level).options[0].method;
  assert.match(text(107), /ancient magick munitions/);
  assert.match(text(114), /praetorian remains/);
  assert.match(text(118), /war table debris/);
});

test("Archaeology keeps a free route to 20 and tags the Ironman materials method", () => {
  assert.equal(firstId("Archaeology", 10, "f2p"), "kharid-et");
  assert.ok(
    ids("Archaeology", 60, "Solo Ironman").includes(
      "archaeology-ironman-materials",
    ),
  );
  assert.ok(
    !ids("Archaeology", 60, "Regular account").includes(
      "archaeology-ironman-materials",
    ),
  );
});
