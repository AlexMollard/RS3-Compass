import test from "node:test";
import assert from "node:assert/strict";
import { SKILLS, availableTrainingOptions } from "../src/data.ts";

const skill = (name) => SKILLS.find((s) => s.name === name);
const stageAt = (name, level) =>
  skill(name).stages.find((s) => s.from <= level && level < s.to);
const ids = (name, level, mode = "members") =>
  availableTrainingOptions(stageAt(name, level), mode).map((o) => o.id);
const option = (name, level, id) =>
  stageAt(name, level).options.find((o) => o.id === id);

test("Prayer follows the Wiki: quests first, then altars, vyres and crystals", () => {
  assert.equal(ids("Prayer", 1)[0], "restless-ghost");
  assert.equal(ids("Prayer", 9)[0], "ghosts-ahoy");
  assert.deepEqual(ids("Prayer", 9, "f2p"), ["surface-altar"]);
  assert.equal(option("Prayer", 20, "ectofuntus").account, "ironman");
  assert.ok(ids("Prayer", 20, "f2p").includes("cremation"));
  assert.ok(ids("Prayer", 50).includes("gilded-altar"));
  assert.ok(
    option("Prayer", 50, "gilded-altar").requirements.includes(
      "75 Construction",
    ),
  );
  assert.ok(
    option("Prayer", 80, "vyres-sunspear").requirements.includes(
      "River of Blood",
    ),
  );
  assert.ok(
    option("Prayer", 80, "cleansing-crystals").requirements.includes(
      "Plague's End",
    ),
  );
  const dragons = option("Prayer", 50, "dragon-bones");
  assert.doesNotMatch(dragons.method, /bury or bank/i);
  assert.equal(option("Prayer", 20, "demon-ashes").title, "Impious ashes");
});

test("Summoning follows the Ironman guide's pouch ladder", () => {
  const stages = skill("Summoning").stages;
  assert.equal(stages.at(-1).options[0].id, "pack-yak");
  assert.deepEqual(ids("Summoning", 33), [
    "beaver",
    "honey-badger",
    "shrine-of-inanna",
  ]);
  assert.deepEqual(ids("Summoning", 50), ["bloated-leech", "shrine-of-inanna"]);
  assert.equal(ids("Summoning", 87)[0], "rune-minotaur");
  assert.equal(ids("Summoning", 90)[0], "geyser-titan");
  assert.equal(ids("Summoning", 20).includes("bull-ant"), false);
  assert.deepEqual(ids("Summoning", 1, "f2p"), ["wolf-whistle", "spirit-wolf"]);
  assert.deepEqual(ids("Summoning", 4, "f2p"), ["dreadfowl"]);
});

test("Fishing adds the farm, ghostly sole, Frenzy and wobbegongs, and drops sailfish", () => {
  const all = skill("Fishing").stages.flatMap((s) =>
    s.options.map((o) => o.id),
  );
  assert.equal(all.includes("sailfish"), false);
  assert.equal(all.includes("blue-blubber"), false);
  assert.equal(ids("Fishing", 45)[0], "wendlewick-farm");
  assert.ok(
    option("Fishing", 45, "wendlewick-farm").requirements.includes(
      "25 Farming",
    ),
  );
  assert.ok(
    option("Fishing", 66, "ghostly-sole").requirements.includes("Necromancy!"),
  );
  assert.equal(ids("Fishing", 94)[0], "fishing-frenzy");
  assert.equal(ids("Fishing", 96)[1], "wobbegongs");
  assert.deepEqual(ids("Fishing", 60, "f2p"), [
    "fly-fishing",
    "tuna-swordfish",
  ]);
  assert.deepEqual(ids("Fishing", 10, "f2p"), ["crayfish"]);
});

test("Mining adds corrupted ore, alaea crablets and F2P Shooting Stars", () => {
  assert.equal(ids("Mining", 89)[0], "corrupted-ore");
  assert.ok(
    option("Mining", 89, "corrupted-ore").requirements.includes("Plague's End"),
  );
  assert.equal(ids("Mining", 97)[0], "alaea-crablets");
  assert.ok(ids("Mining", 50, "f2p").includes("shooting-star"));
  assert.ok(ids("Mining", 105, "f2p").includes("shooting-star"));
});

test("Smithing starts with The Knight's Sword and moves to burial from adamant", () => {
  assert.deepEqual(ids("Smithing", 1, "f2p"), [
    "knights-sword",
    "bronze",
    "whats-mine-is-yours",
  ]);
  assert.equal(ids("Smithing", 25)[0], "knights-sword");
  assert.deepEqual(ids("Smithing", 40, "f2p"), [
    "adamant-burial",
    "adamant-equipment",
  ]);
  assert.equal(ids("Smithing", 60)[0], "orikalkum-burial");
});
