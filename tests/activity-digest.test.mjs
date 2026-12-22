import test from "node:test";
import assert from "node:assert/strict";
import {
  calendarDays,
  dayCells,
  groupSummary,
  defaultPeriod,
  digest,
  matchBoss,
  parseKill,
  parseMilestone,
  periodStart,
  shortXp,
} from "../src/lib/activityDigest.ts";

test("since yesterday starts at local midnight, across daylight-saving changes", () => {
  const zone = process.env.TZ;
  process.env.TZ = "Europe/London";
  try {
    // Clocks went forward on 28 March 2027 and back on 31 October 2027.
    for (const [now, start] of [
      ["2027-03-28T23:30:00Z", "2027-03-28T00:00:00Z"],
      ["2027-11-01T00:30:00Z", "2027-10-30T23:00:00Z"],
    ])
      assert.equal(periodStart(1, Date.parse(now)), Date.parse(start));
  } finally {
    if (zone === undefined) delete process.env.TZ;
    else process.env.TZ = zone;
  }
});
import { mergeActivity } from "../src/lib/activityFeed.ts";

const ev = (type, text, date, details = text) => ({
  type,
  text,
  details,
  date,
});
const milestone = (xp, skill, date) =>
  ev("rs_plog_xp_milestone", `${xp}XP in ${skill}`, date);
const kill = (text, date) => ev("rs_plog_npc_kill_count", text, date);
const rows = (id, events) =>
  mergeActivity([{ playerId: id, name: id, events }]);

test("parses Jagex milestone and kill lines", () => {
  assert.deepEqual(
    parseMilestone(milestone(198000000, "Thieving", "2026-12-12T00:00:00Z")),
    {
      skill: "Thieving",
      xp: 198000000,
    },
  );
  assert.equal(
    parseMilestone(ev("rs_plog_quest", "198000000XP in Thieving", "x")),
    undefined,
  );
  const croesus = parseKill(kill("I killed 10 Croesus's.", "x"));
  assert.equal(croesus.count, 10);
  assert.equal(croesus.name.startsWith("Croesus"), true);
  assert.equal(croesus.name.endsWith("'s"), false);
  assert.equal(
    parseKill(kill("I killed 6 Kerapacs.", "x")).boss?.id,
    "kerapac-the-bound",
  );
  assert.equal(
    parseKill(kill("I killed 9 K'ril Tsutsaroths.", "x")).boss?.id,
    "kril-tsutsaroth",
  );
  assert.equal(parseKill(kill("I killed 3 Araxxi.", "x")).boss?.id, "araxxi");
  assert.equal(
    parseKill(kill("I killed 3 Vindictas.", "x")).boss?.id,
    "vindicta-and-gorvek",
  );
  assert.equal(
    parseKill(kill("I killed 4 Chaos Elementals.", "x")).boss?.id,
    "chaos-elemental",
  );
  assert.equal(parseKill(kill("I killed a Telos, the Warden.", "x")).count, 1);
  const first = parseKill(
    kill("I killed  Rasial, the First Necromancer.", "x"),
  );
  assert.deepEqual(
    [first.boss?.id, first.count],
    ["rasial-the-first-necromancer", 1],
  );
  assert.equal(
    parseKill(kill("I killed  Telos.", "x")).boss?.id,
    "telos-the-warden",
  );
  // A single kill reads "the King Black Dragon"; it must tally with "3 King Black Dragons".
  const single = parseKill(kill("I killed the King Black Dragon.", "x"));
  assert.deepEqual(
    [single.name, single.count],
    [parseKill(kill("I killed 3 King Black Dragons.", "x")).name, 1],
  );
  assert.equal(single.name, "King Black Dragon");
  assert.equal(matchBoss("(Hard mode) Gregorovics")?.name, "Gregorovic");
  assert.equal(matchBoss("Magisters")?.name, "The Magister");
  assert.equal(matchBoss("Not A Boss"), undefined);
});

test("shortXp", () => {
  assert.equal(shortXp(198000000), "198m");
  assert.equal(shortXp(1500000), "1.5m");
  assert.equal(shortXp(850000), "850k");
  assert.equal(shortXp(2_000_000_000), "2b");
});

test("measures a skill's gain from the milestone before the period", () => {
  const since = Date.parse("2026-12-10T00:00:00Z");
  const d = digest(
    rows("A", [
      milestone(198000000, "Thieving", "2026-12-12T00:00:00Z"),
      milestone(194000000, "Thieving", "2026-12-11T00:00:00Z"),
      milestone(188000000, "Thieving", "2026-12-09T00:00:00Z"),
      milestone(36000000, "Crafting", "2026-12-11T00:00:00Z"),
      kill("I killed 3 Vindictas.", "2026-12-11T01:00:00Z"),
      kill("I killed 6 Vindictas.", "2026-12-11T02:00:00Z"),
      kill("I killed 10 Croesus's.", "2026-12-08T00:00:00Z"),
      ev(
        "rs_plog_item_drop",
        "I found a Croesus spore sack",
        "2026-12-11T03:00:00Z",
      ),
    ]),
    since,
  );
  assert.deepEqual(d.skills[0], {
    skill: "Thieving",
    gain: 10000000,
    from: 188000000,
    to: 198000000,
  });
  // One milestone with nothing earlier: shown, but no gain claimed.
  assert.deepEqual(d.skills[1], {
    skill: "Crafting",
    gain: 0,
    from: 36000000,
    to: 36000000,
  });
  assert.equal(d.xp, 10000000);
  assert.deepEqual(
    d.bosses.map((b) => [b.boss?.id, b.kills]),
    [["vindicta-and-gorvek", 9]],
  );
  assert.equal(d.kills, 9);
  assert.deepEqual(
    d.drops.map((x) => [x.name, x.rare]),
    [["Croesus spore sack", true]],
  );
  assert.equal(d.activeDays, 2);
});

test("adds two players' gains in one skill separately", () => {
  const all = mergeActivity([
    {
      playerId: "A",
      name: "A",
      events: [
        milestone(20, "Mining", "2026-12-12T00:00:00Z"),
        milestone(10, "Mining", "2026-12-11T00:00:00Z"),
      ],
    },
    {
      playerId: "B",
      name: "B",
      events: [
        milestone(500, "Mining", "2026-12-12T00:00:00Z"),
        milestone(400, "Mining", "2026-12-11T00:00:00Z"),
      ],
    },
  ]);
  const d = digest(all, 0);
  assert.equal(d.skills[0].gain, 110);
});

test("counts levels climbed, not level-up messages", () => {
  const level = (skill, n, date) =>
    ev(
      "rs_plog_levelup",
      `Levelled up ${skill}.`,
      date,
      `I levelled my ${skill} skill, I am now level ${n}.`,
    );
  const d = digest(
    rows("A", [
      level("Archaeology", 38, "2026-12-13T15:00:00"),
      level("Archaeology", 33, "2026-12-13T14:00:00"),
      level("Crafting", 64, "2026-12-13T13:00:00"),
    ]),
    0,
  );
  assert.deepEqual(
    d.levelUps.map((g) => [g.skill, g.gained]),
    [
      ["Archaeology", 6],
      ["Crafting", 1],
    ],
  );
  assert.equal(d.levels, 7);
});

test("calendar days run consecutively to today, across a month end", () => {
  const days = calendarDays(new Date("2026-12-02T09:00:00").getTime(), 4);
  assert.deepEqual(
    days.map((d) => d.key),
    ["2026-11-29", "2026-11-30", "2026-12-1", "2026-12-2"],
  );
});

test("day cells merge a player's day by kind without dropping anything", () => {
  const level = (skill, n, date) =>
    ev(
      "rs_plog_levelup",
      `Levelled up ${skill}.`,
      date,
      `I levelled my ${skill} skill, I am now level ${n}.`,
    );
  const cells = dayCells(
    rows("A", [
      level("Agility", 54, "2026-12-13T15:00:00"),
      level("Agility", 53, "2026-12-13T14:00:00"),
      level("Prayer", 43, "2026-12-13T13:00:00"),
      milestone(14000000, "Thieving", "2026-12-13T12:00:00"),
      kill("I killed 3 Vindictas.", "2026-12-13T11:00:00"),
      kill("I killed 6 Vindictas.", "2026-12-13T10:00:00"),
      ev(
        "rs_plog_quest",
        "Quest complete: Pirate's Treasure",
        "2026-12-13T09:00:00",
      ),
      ev(
        "rs_plog_item_found",
        "I found a soul fragment",
        "2026-12-13T08:00:00",
      ),
      ev(
        "rs_plog_level_total",
        "1400 Total levels gained",
        "2026-12-13T07:00:00",
      ),
    ]),
  );
  const cell = cells.get("A\n2026-12-13");
  assert.equal(cell.events, 9);
  assert.deepEqual(
    cell.groups.map((g) => [
      g.kind,
      g.events,
      g.entries.map((e) => e.label),
      groupSummary(g),
    ]),
    [
      ["level", 3, ["Agility 53 → 54", "Prayer 43"], "3 levels"],
      ["xp", 1, ["Thieving 14m"], "Thieving 14m"],
      ["boss", 2, ["Vindicta & Gorvek ×9"], "Vindicta & Gorvek ×9"],
      ["quest", 1, ["Pirate's Treasure"], "Pirate's Treasure"],
      ["drop", 1, ["Soul fragment"], "Soul fragment"],
      ["other", 1, ["1400 Total levels gained"], "1400 Total levels gained"],
    ],
  );
});

test("defaults to 30 days only when the last 7 are empty", () => {
  const now = Date.parse("2026-12-15T00:00:00Z");
  assert.equal(
    defaultPeriod(
      rows("A", [milestone(1, "Mining", "2026-12-12T00:00:00Z")]),
      now,
    ),
    7,
  );
  assert.equal(
    defaultPeriod(
      rows("A", [milestone(1, "Mining", "2026-12-01T00:00:00Z")]),
      now,
    ),
    30,
  );
});
