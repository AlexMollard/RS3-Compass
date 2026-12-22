import test from "node:test";
import assert from "node:assert/strict";
import { get } from "svelte/store";
import { recordXp, xpHistory } from "../src/lib/xpHistoryStore.ts";

const KEY = "rs3-compass-xp-history-v1";
const player = (name, fetchedAt, xp) => ({
  name,
  statistics: { fetchedAt, overall: { xp }, skills: {} },
});

test("recordXp builds on what is stored and keeps memory when storage fails", () => {
  const map = new Map();
  let full = false;
  let blocked = false;
  globalThis.localStorage = {
    getItem: (key) => {
      if (blocked) throw new Error("blocked");
      return map.get(key) ?? null;
    },
    setItem: (key, value) => {
      if (full || blocked) throw new Error("full");
      map.set(key, value);
    },
  };
  const stored = () => Object.keys(JSON.parse(map.get(KEY)));

  recordXp([player("A", 1, 10)]);
  // An import or another tab replaced the history: it is not overwritten.
  map.set(KEY, JSON.stringify({ b: [{ t: 1, xp: { Overall: 1 } }] }));
  recordXp([player("C", 2, 10)]);
  assert.deepEqual(stored(), ["b", "c"]);

  full = true;
  recordXp([player("D", 3, 10)]);
  recordXp([]);
  assert.ok(get(xpHistory).d);
  full = false;
  recordXp([]);
  assert.deepEqual(stored(), ["b", "c", "d"]);

  blocked = true;
  recordXp([player("E", 4, 10)]);
  assert.deepEqual(Object.keys(get(xpHistory)), ["b", "c", "d", "e"]);
  delete globalThis.localStorage;
});
