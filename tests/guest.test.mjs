import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { get } from "svelte/store";
import { createGuestController } from "../src/lib/guest.ts";
import { createCompassController, SAVE_KEY } from "../src/lib/profileStore.ts";

const current = (controller) => get(controller.state).profiles[0];

test("a guest keeps view choices, asks for a character before saving progress and stores nothing", () => {
  const writes = [];
  globalThis.localStorage = { setItem: (key) => writes.push(key) };
  let prompts = 0;
  const guest = createGuestController(
    createCompassController(),
    () => prompts++,
  );
  guest.updateProfile((p) => ({
    ...p,
    activeTask: "train-Mining",
    trainingRanges: { Mining: 20 },
  }));
  guest.setSlayerTask({ master: "kuradal", task: "gargoyles" });
  assert.equal(prompts, 0);
  assert.equal(current(guest).trainingRanges.Mining, 20);
  for (const change of [
    { completedQuests: ["plague-city"] },
    { packed: ["rope"] },
    { notes: { "train-Mining": "x" } },
    { levels: { Mining: 2 } },
    { collected: ["boss:giant-mole:Mole claw"] },
  ])
    guest.updateProfile((p) => ({ ...p, ...change }));
  guest.selectProfile("guest");
  assert.equal(prompts, 6);
  assert.deepEqual(current(guest).completedQuests, []);
  assert.deepEqual(current(guest).levels, {});
  assert.deepEqual(writes, []);
  delete globalThis.localStorage;
});

test("a refused guest save is kept for the player who is added, never unticking", () => {
  let keep;
  const guest = createGuestController(
    createCompassController(),
    (tried) => (keep = tried),
  );
  const player = {
    ...current(guest),
    completedQuests: ["plague-city"],
    necromancy: { weaponTier: 20 },
  };
  guest.updateProfile((p) => ({ ...p, completedQuests: ["plague-city"] }));
  assert.deepEqual(keep(player).completedQuests, ["plague-city"]);
  guest.setNecromancy({ souls: 500 });
  assert.deepEqual(keep(player).necromancy, { weaponTier: 20, souls: 500 });
  keep = undefined;
  guest.updateProfile((p) => ({ ...p, runecrafting: { attuner: true } }));
  assert.deepEqual(keep(player).runecrafting, { attuner: true });
  assert.deepEqual(current(guest).necromancy, undefined);
});

test("app.html hides the guest guide only when a saved player is coming", () => {
  const html = fs.readFileSync(
    new URL("../src/app.html", import.meta.url),
    "utf8",
  );
  const script = /<script>([\s\S]*?)<\/script>/.exec(html)[1];
  const hidden = (save) => {
    const dataset = {};
    new Function("localStorage", "document", script)(
      { getItem: (key) => (key === SAVE_KEY ? save : null) },
      { documentElement: { dataset } },
    );
    return "saved" in dataset;
  };
  assert.equal(hidden(null), false);
  assert.equal(hidden('{"welcomed":false,"activeId":"sample"}'), false);
  assert.equal(hidden('{"activeId":""}'), false);
  assert.equal(hidden('{"activeId":"a","welcomed":true}'), true);
  assert.equal(hidden('{"activeId":"a"}'), true);
  assert.equal(hidden("not json"), true);
});
