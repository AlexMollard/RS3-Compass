import assert from "node:assert/strict";
import test from "node:test";
import { makersPath, searchExtras } from "../src/lib/searchExtras.ts";

test("search finds bosses and the products people type by piece", () => {
  assert.deepEqual(
    searchExtras("giant mole").bosses.map((b) => b.id),
    ["giant-mole"],
  );
  const [rune] = searchExtras("rune platebody").products;
  assert.equal(rune.title, "Rune equipment");
  assert.equal(
    makersPath(rune),
    "/groups?view=makers&product=Rune%20equipment",
  );
  assert.deepEqual(searchExtras(" "), { bosses: [], products: [] });
});
