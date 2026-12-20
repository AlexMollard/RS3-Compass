import test from "node:test";
import assert from "node:assert/strict";
import {
  INFERRED_LEVELUP,
  isEventLog,
  MAX_LOGGED_EVENTS,
  mergeEventLog,
} from "../src/lib/eventLog.ts";

const at = (minute) => new Date(Date.UTC(2026, 11, 1, 0, minute)).toISOString();
const drop = (minute, item = `Item ${minute}`) => ({
  type: "rs_plog_item_drop",
  date: at(minute),
  text: `I found ${item}.`,
  details: "",
});
const levelled = (minute, skill, level) => ({
  type: "rs_plog_levelup",
  date: at(minute),
  text: `Levelled up ${skill}.`,
  details: `I levelled my ${skill} skill, I am now level ${level}.`,
});
const range = (from, to) =>
  Array.from({ length: to - from }, (_, i) => drop(from + i));

test("a refresh adds to the saved log instead of replacing it", () => {
  const first = mergeEventLog(undefined, range(0, 20), 1);
  const second = mergeEventLog(first, range(10, 30), 2);
  assert.equal(second.events.length, 30);
  assert.equal(second.events[0].date, at(29));
  assert.equal(second.fetchedAt, 2);
  assert.equal(second.gaps, undefined);
});

test("a full read that no longer overlaps the saved log records a gap", () => {
  const first = mergeEventLog(undefined, range(0, 20), 1);
  const second = mergeEventLog(first, range(40, 60), 2);
  assert.deepEqual(second.gaps, [{ after: at(19), before: at(40) }]);
  // A short read means Jagex has nothing older, so no gap.
  const short = mergeEventLog(first, range(40, 45), 2);
  assert.equal(short.gaps, undefined);
});

test("missed level-ups are worked out from Hiscores and replaced by late Jagex events", () => {
  const first = mergeEventLog(undefined, [levelled(0, "Mining", 80)], 1);
  const inferred = mergeEventLog(first, [levelled(0, "Mining", 80)], 2, {
    before: { Mining: 80, Fishing: 50 },
    after: { Mining: 83, Fishing: 50 },
  });
  const added = inferred.events.filter((e) => e.type === INFERRED_LEVELUP);
  assert.deepEqual(added.map((e) => /level (\d+)/.exec(e.details)[1]).sort(), [
    "81",
    "82",
    "83",
  ]);
  const late = mergeEventLog(inferred, [levelled(5, "Mining", 82)], 3);
  assert.equal(
    late.events.filter((e) => e.type === INFERRED_LEVELUP).length,
    2,
  );
  assert.ok(late.events.some((e) => e.details.includes("now level 82")));
  // The same Hiscores jump seen again adds nothing.
  const again = mergeEventLog(late, undefined, 4, {
    before: { Mining: 80 },
    after: { Mining: 83 },
  });
  assert.equal(again, late);
});

test("no inference without an earlier Hiscores read, and nothing changes without input", () => {
  const log = mergeEventLog(undefined, [drop(0)], 1, {
    after: { Mining: 99 },
  });
  assert.equal(log.events.length, 1);
  assert.equal(mergeEventLog(log, undefined, 2), log);
  assert.equal(mergeEventLog(undefined, undefined, 2), undefined);
});

test("the log is capped to the newest events and drops gaps older than what it keeps", () => {
  let log = mergeEventLog(undefined, range(0, 20), 1);
  log = mergeEventLog(log, range(100, 120), 2);
  assert.equal(log.gaps.length, 1);
  // Each read overlaps the last by 10, so no new gaps.
  for (let start = 130; start < 130 + MAX_LOGGED_EVENTS; start += 10)
    log = mergeEventLog(log, range(start - 10, start + 10), 3);
  assert.equal(log.events.length, MAX_LOGGED_EVENTS);
  assert.equal(log.gaps, undefined);
  assert.ok(isEventLog(log));
  assert.ok(!isEventLog({ ...log, events: [...log.events, drop(1)] }));
  assert.ok(!isEventLog({ ...log, gaps: [{ after: "x", before: at(1) }] }));
});
