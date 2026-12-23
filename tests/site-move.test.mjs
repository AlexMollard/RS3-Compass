import assert from "node:assert/strict";
import test from "node:test";
import { deflateRawSync } from "node:zlib";
import {
  applyMove,
  collectProgress,
  isOldSite,
  moveUrl,
  NEW_SITE,
  readMove,
  showsMove,
} from "../src/lib/siteMove.ts";

const MAIN = JSON.stringify({ version: 1, activeId: "", profiles: [] });

/** A minimal Storage over a Map. */
function storage(entries = {}) {
  const map = new Map(Object.entries(entries));
  return {
    get length() {
      return map.size;
    },
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
    map,
  };
}
const fragment = (data) =>
  "#move=" +
  deflateRawSync(Buffer.from(JSON.stringify(data))).toString("base64url");

test("only the old Deno address shows the move", () => {
  assert.equal(isOldSite("rs3-compass.mollard.deno.net"), true);
  assert.equal(isOldSite(new URL(NEW_SITE).hostname), false);
  assert.equal(isOldSite("localhost"), false);
});

test("the Deno build asks people to move from February 2027", () => {
  const host = "rs3-compass.mollard.deno.net";
  const feb = Date.UTC(2027, 1, 1);
  assert.equal(showsMove(host, "deno", feb - 1), false);
  assert.equal(showsMove(host, "deno", feb), true);
  assert.equal(showsMove(new URL(NEW_SITE).hostname, "deno", feb), false);
});

test("a save too big to move by link makes no link", async () => {
  const save = { "rs3-compass-design-v1": MAIN };
  assert.equal(
    await moveUrl({ ...save, "compass.big": "x".repeat(5_000_000) }),
    undefined,
  );
  // Random text barely compresses, so the address itself gets too long.
  const noise = Buffer.from(
    crypto.getRandomValues(new Uint8Array(65536)),
  ).toString("base64");
  let big = noise;
  for (let i = 0; i < 24; i++)
    big += Buffer.from(crypto.getRandomValues(new Uint8Array(65536))).toString(
      "base64",
    );
  assert.equal(await moveUrl({ ...save, "compass.big": big }), undefined);
});

test("progress survives the trip through the address, and only Compass keys go", async () => {
  const old = storage({
    "rs3-compass-design-v1": MAIN,
    "rs3-compass-xp-history-v1": JSON.stringify({ a: [1, 2, 3] }),
    "rs3-compass-theme": "dark",
    "compass.questGoal.a": "cooks-assistant",
    "unrelated-site-key": "secret",
  });
  const progress = collectProgress(old);
  assert.deepEqual(Object.keys(progress).sort(), [
    "compass.questGoal.a",
    "rs3-compass-design-v1",
    "rs3-compass-theme",
    "rs3-compass-xp-history-v1",
  ]);
  const url = await moveUrl(progress);
  assert.ok(url.startsWith(`${NEW_SITE}/#move=`));
  const moved = await readMove(new URL(url).hash);
  assert.deepEqual(moved, progress);

  const fresh = storage({
    "rs3-compass-theme": "light",
    "compass.questGoal.b": "x",
    other: "kept",
  });
  applyMove(fresh, moved);
  assert.deepEqual(Object.fromEntries(fresh.map), {
    other: "kept",
    ...progress,
    "rs3-compass-theme-backup": "light",
    "compass.questGoal.b-backup": "x",
  });
});

test("a move that can't be written changes nothing", () => {
  const before = { "rs3-compass-theme": "light", "compass.questGoal.b": "x" };
  const full = storage(before);
  const write = full.setItem;
  full.setItem = (key, value) => {
    if (key === "rs3-compass-design-v1") throw new Error("full");
    write(key, value);
  };
  assert.throws(() => applyMove(full, { "rs3-compass-design-v1": MAIN }));
  assert.deepEqual(Object.fromEntries(full.map), before);
});

test("large histories still fit through the address", async () => {
  const big = {
    "rs3-compass-design-v1": MAIN,
    "rs3-compass-xp-history-v1": JSON.stringify(
      Array.from({ length: 60_000 }, (_, i) => i),
    ),
  };
  assert.deepEqual(await readMove(new URL(await moveUrl(big)).hash), big);
});

test("crafted or broken links are refused", async () => {
  for (const hash of [
    "",
    "#other",
    "#move=",
    "#move=not-base64!!",
    fragment(["rs3-compass-theme"]),
    fragment({}),
    fragment({ "evil-key": "x" }),
    fragment({ "rs3-compass-theme": 5 }),
    // No main save, or one the app could not read.
    fragment({ "rs3-compass-theme": "dark" }),
    fragment({ "rs3-compass-design-v1": "{}" }),
    // A decompression bomb: tiny in the address, over the size cap once inflated.
    "#move=" +
      deflateRawSync(Buffer.alloc(6_000_000, 32)).toString("base64url"),
  ])
    assert.equal(await readMove(hash), undefined, hash.slice(0, 30));
});
