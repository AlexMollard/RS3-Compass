import test from "node:test";
import assert from "node:assert/strict";
import { pageMeta } from "../src/lib/pageMeta.ts";

const meta = (routeId, pathname, name, status = 200) =>
  pageMeta({ routeId, pathname, name, status });

test("a detail page is titled by its name and canonical to itself", () => {
  const quest = meta("/quests/[[id]]", "/quests/x", "Dragon Slayer");
  assert.equal(quest.title, "Dragon Slayer · RS3 Compass");
  assert.equal(
    quest.url,
    "https://rs3-compass.alexmollard.workers.dev/quests/x",
  );
});

test("home and section pages have their own titles", () => {
  assert.equal(meta("/", "/").title, "RS3 Compass");
  assert.equal(
    meta("/skills/[[name]]", "/skills").title,
    "Skills · RS3 Compass",
  );
});

test("an error page has no canonical address", () => {
  const missing = meta(null, "/nope", undefined, 404);
  assert.equal(missing.title, "Page not found · RS3 Compass");
  assert.equal(missing.url, undefined);
});
