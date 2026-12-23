import test from "node:test";
import assert from "node:assert/strict";
import {
  linkedMembers,
  pageUrl,
  parseRoster,
  rosterLink,
} from "../src/lib/rosterLink.ts";

test("views linked names with saved public data only", () => {
  const profiles = [
    { id: "rs3:bo", name: "Bo", source: "hiscores" },
    { id: "rs3:cy", name: "Cy", source: "sample" },
  ];
  assert.deepEqual(
    linkedMembers(["bo", "Cy"], profiles).map((m) => [
      m.member.name,
      m.profile?.id,
    ]),
    [
      ["Bo", "rs3:bo"],
      ["Cy", undefined],
    ],
  );
});

test("picking a group drops the link's players; other choices keep them", () => {
  const href = "https://x.test/groups?players=A,B&view=goal&group=1";
  const goal = pageUrl(href, { goal: "plagues-end" });
  assert.deepEqual(parseRoster(goal.search), ["A", "B"]);
  assert.equal(goal.searchParams.get("goal"), "plagues-end");
  for (const group of ["2", undefined]) {
    const picked = pageUrl(href, { group });
    assert.deepEqual(parseRoster(picked.search), []);
    assert.equal(picked.searchParams.get("group"), group ?? null);
    assert.equal(picked.searchParams.get("view"), "goal");
  }
});

test("round-trips names and replaces only the players", () => {
  const link = rosterLink("https://x.test/groups?view=goal&players=Old", [
    "Mr Crash B",
    "MsCocoB",
    "mscocob",
  ]);
  assert.equal(
    link,
    "https://x.test/groups?view=goal&players=Mr%20Crash%20B,MsCocoB",
  );
  assert.deepEqual(parseRoster(new URL(link).search), [
    "Mr Crash B",
    "MsCocoB",
  ]);
});

test("treats a crafted link as untrusted", () => {
  assert.deepEqual(
    parseRoster("?players=<script>,,a_b,A%20B,waytoolongname1,c,d,e,f,g"),
    ["a b", "c", "d", "e", "f"],
  );
  assert.deepEqual(parseRoster("?other=1"), []);
  assert.deepEqual(parseRoster("?players=" + "!,".repeat(100000) + "a"), []);
});
