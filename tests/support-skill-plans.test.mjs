import test from "node:test";
import assert from "node:assert/strict";
import { availableTrainingOptions, skillByName } from "../src/data.ts";

const first = (skill, level, mode = "members") => {
  const stage = skillByName(skill).stages.find(
    (s) => s.from <= level && level < s.to,
  );
  return availableTrainingOptions(stage, mode)[0];
};
const ids = (skill, level, mode = "members") => {
  const stage = skillByName(skill).stages.find(
    (s) => s.from <= level && level < s.to,
  );
  return availableTrainingOptions(stage, mode).map((o) => o.id);
};

test("Agility follows the Wiki guide, with Ironman-only routes tagged", () => {
  assert.equal(first("Agility", 3, "f2p").id, "burthorpe-course");
  assert.ok(ids("Agility", 10).includes("gnome-course"));
  assert.equal(first("Agility", 27).account, "ironman");
  assert.equal(first("Agility", 40).account, "ironman");
  assert.equal(
    skillByName("Agility")
      .stages.find((s) => s.from === 30)
      .options.find((o) => !o.account).id,
    "penguin-course",
  );
  assert.equal(first("Agility", 55).id, "wilderness-course");
  assert.equal(first("Agility", 66).id, "hets-oasis-course");
  const hefin = first("Agility", 78);
  assert.equal(hefin.id, "prifddinas-course");
  assert.deepEqual(hefin.requirements, [
    "77 Agility (not boostable)",
    "Plague's End",
  ]);
  assert.equal(first("Agility", 82).id, "spirit-moths");
  assert.equal(first("Agility", 90).id, "anachronia-full");
});

test("Thieving moves from pickpocketing to safes at 62 and heists at 95", () => {
  const thieving = skillByName("Thieving");
  assert.equal(first("Thieving", 3, "f2p").id, "men");
  assert.equal(first("Thieving", 55).id, "knights-of-ardougne");
  assert.equal(first("Thieving", 62).id, "safecracking");
  assert.equal(first("Thieving", 76).id, "safecracking-asgarnia");
  assert.equal(first("Thieving", 83).id, "safecracking-kandarin");
  assert.equal(first("Thieving", 90).id, "safecracking-hidden");
  assert.equal(first("Thieving", 95).id, "vault-of-hereditas");
  // The Arsenal opens at 108, but its safes need a boost that only works from 110.
  assert.equal(first("Thieving", 109).id, "vault-of-hereditas");
  assert.equal(first("Thieving", 110).id, "asuran-arsenal");
  assert.ok(
    first("Thieving", 62).requirements.some((r) =>
      r.startsWith("A Guild of Our Own"),
    ),
  );
  assert.ok(
    !thieving.stages.some((s) =>
      s.options.some((o) => o.id === "vyrewatch-tither"),
    ),
  );
});

test("Construction trains New Foundations, then Fort Forinthry and furniture, with Ironman contracts", () => {
  assert.equal(first("Construction", 10, "f2p").id, "crude-chairs");
  assert.equal(first("Construction", 10).id, "new-foundations");
  assert.deepEqual(
    skillByName("Construction")
      .stages.slice(2)
      .map((s) => [s.from, s.to]),
    [
      [41, 50],
      [50, 56],
      [56, 60],
      [60, 70],
      [70, 75],
      [75, 80],
      [80, 90],
      [90, 95],
      [95, 100],
      [100, 105],
      [105, 110],
      [110, 120],
    ],
  );
  const regular = (level) =>
    availableTrainingOptions(
      skillByName("Construction").stages.find(
        (s) => s.from <= level && level < s.to,
      ),
      "members",
    ).find((o) => o.account !== "ironman");
  assert.equal(regular(45).id, "fort-guardhouse-t1");
  assert.equal(regular(65).id, "fort-grove-t3");
  assert.equal(regular(85).id, "potion-cauldron");
  assert.equal(regular(115).id, "eternal-tables");
  assert.equal(first("Construction", 85).id, "mahogany-contracts");
  assert.equal(first("Construction", 115).id, "eternal-contracts");
});

test("Dungeoneering follows floor themes and no longer mentions prestige", () => {
  const dg = skillByName("Dungeoneering");
  assert.equal(dg.trainingWiki, "Pay-to-play_Dungeoneering_training");
  assert.deepEqual(
    dg.stages.map((s) => [s.from, s.to]),
    [
      [1, 23],
      [23, 35],
      [35, 59],
      [59, 71],
      [71, 95],
      [95, 120],
    ],
  );
  assert.equal(first("Dungeoneering", 80).id, "member-deep-floors");
  assert.equal(first("Dungeoneering", 80, "f2p").id, "abandoned-2-floors");
  assert.equal(first("Dungeoneering", 100).id, "warped-floors");
  const text = JSON.stringify(dg).toLowerCase();
  assert.ok(!text.includes("prestige"));
  assert.ok(!text.includes("complexity 6"));
  assert.ok(text.includes("high complexity"));
  assert.ok(text.includes("small dungeons"));
  assert.ok(text.includes("each death costs 6%"));
});
