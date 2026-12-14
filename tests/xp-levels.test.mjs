import test from "node:test";
import assert from "node:assert/strict";
import { levelForXp } from "../src/lib/xpLevels.ts";

test("XP maps to the game's levels, capped at the skill's maximum", () => {
  assert.equal(levelForXp(0), 1);
  assert.equal(levelForXp(82), 1);
  assert.equal(levelForXp(83), 2);
  assert.equal(levelForXp(13_034_430), 98);
  assert.equal(levelForXp(13_034_431), 99);
  assert.equal(levelForXp(200_000_000), 99);
  assert.equal(levelForXp(104_273_167, 120), 120);
  assert.equal(levelForXp(104_273_166, 120), 119);
});
