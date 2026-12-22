import test from "node:test";
import assert from "node:assert/strict";
import {
  DAY,
  MAX_POINTS,
  addPoint,
  gainSince,
  isHistory,
  overtakes,
  ratesPerDay,
  takePoint,
  trend,
} from "../src/lib/xpProgress.ts";

const NOW = 100 * DAY;
const pt = (daysAgo, overall, mining = 0) => ({
  t: NOW - daysAgo * DAY,
  xp: { Overall: overall, Mining: mining },
});

test("takePoint reads overall and skill xp, and needs overall", () => {
  const p = takePoint({
    statistics: {
      fetchedAt: 5,
      overall: { xp: 100 },
      skills: { Mining: { xp: 40 }, Magic: {} },
    },
  });
  assert.deepEqual(p, { t: 5, xp: { Overall: 100, Mining: 40 } });
  assert.equal(takePoint({}), undefined);
  assert.equal(
    takePoint({ statistics: { fetchedAt: 1, overall: {}, skills: {} } }),
    undefined,
  );
});

test("addPoint ignores stale points and collapses idle stretches", () => {
  let h = [pt(3, 100)];
  assert.equal(addPoint(h, pt(4, 90)), h);
  h = addPoint(h, pt(2, 100));
  h = addPoint(h, pt(1, 100));
  assert.equal(h.length, 2);
  assert.equal(h.at(-1).t, NOW - DAY);
});

test("addPoint merges refreshes under an hour past the point before", () => {
  let h = addPoint([pt(1, 100)], {
    t: NOW - DAY + 600_000,
    xp: { Overall: 150 },
  });
  h = addPoint(h, { t: NOW - DAY + 1_200_000, xp: { Overall: 160 } });
  assert.equal(h.length, 2);
  assert.equal(h.at(-1).xp.Overall, 160);
});

test("weeks of 10-minute refreshes keep week and month gains", () => {
  const STEP = 600_000;
  const run = (days) => {
    let h = [];
    for (let i = 0; i <= days * 144; i++)
      h = addPoint(h, { t: i * STEP, xp: { Overall: i } });
    return h;
  };
  const week = gainSince(run(10), 3 * DAY);
  assert.ok(week.total >= 7 * 144 && week.total <= 7 * 144 + 24, week.total);
  assert.equal(week.covers, true);
  const long = run(40);
  assert.ok(long.length <= MAX_POINTS);
  const month = gainSince(long, 10 * DAY);
  assert.ok(month.total >= 30 * 144 && month.total <= 31 * 144, month.total);
  assert.equal(month.covers, true);
});

test("gainSince says so when the baseline is over a day before the window", () => {
  assert.equal(gainSince([pt(20, 0), pt(0, 9)], NOW - 7 * DAY).covers, false);
  // Unchanged across the gap: the figure is exactly the window's.
  const idle = [pt(20, 5), pt(2, 5), pt(0, 9)];
  assert.equal(gainSince(idle, NOW - 7 * DAY).covers, true);
});

test("addPoint prunes beyond the keep window but keeps a baseline, and caps size", () => {
  let h = [];
  for (let i = 0; i < 10; i++)
    h = addPoint(h, { t: i * 10 * DAY, xp: { Overall: i } });
  assert.ok(h[0].t <= 90 * DAY - 45 * DAY);
  assert.ok(h.length < 10);
  let big = [];
  for (let i = 0; i < MAX_POINTS + 50; i++)
    big = addPoint(big, { t: i * 2 * 3600_000, xp: { Overall: i } });
  assert.ok(big.length <= MAX_POINTS);
});

test("gainSince measures from the latest point at or before the window start", () => {
  const h = [pt(20, 0, 0), pt(10, 500, 100), pt(3, 800, 300), pt(0, 1000, 450)];
  const week = gainSince(h, NOW - 7 * DAY);
  assert.equal(week.total, 500);
  assert.deepEqual(week.skills, { Mining: 350 });
  // The baseline is three days before the window.
  assert.equal(week.covers, false);
  const month = gainSince(h, NOW - 30 * DAY);
  assert.equal(month.covers, false);
  assert.equal(month.total, 1000);
});

test("gainSince is undefined with one point", () => {
  assert.equal(gainSince([pt(0, 5)], NOW - DAY), undefined);
  assert.equal(gainSince([], NOW), undefined);
});

test("ratesPerDay needs a day between points", () => {
  assert.equal(ratesPerDay([pt(0.5, 0), pt(0, 100)], NOW), undefined);
  const r = ratesPerDay([pt(4, 0, 0), pt(0, 400, 200)], NOW);
  assert.equal(r.Overall, 100);
  assert.equal(r.Mining, 50);
});

test("overtakes forecasts the soonest pass per pair and skips thin data", () => {
  const rival = {
    name: "Rival",
    history: [pt(4, 0, 900), pt(0, 400, 1300)],
  };
  const me = { name: "Me", history: [pt(4, 0, 1000), pt(0, 800, 1400)] };
  // Rival is behind overall? 400 vs 800: Rival trails, rates 100 vs 200 -> never closes.
  assert.deepEqual(overtakes([rival, me], NOW), []);
  const fast = { name: "Fast", history: [pt(4, 0, 0), pt(0, 400, 400)] };
  const slow = { name: "Slow", history: [pt(4, 0, 0), pt(0, 200, 200)] };
  const slowAhead = { name: "Slow", history: [pt(4, 0, 400), pt(0, 200, 600)] };
  const list = overtakes([fast, slowAhead], NOW);
  const mining = list.find((o) => o.skill === "Mining");
  assert.equal(mining.chaser, "Fast");
  // gap 200, closing 100-50=50/day -> 4 days
  assert.equal(mining.days, 4);
  assert.equal(list.filter((o) => o.chaser === "Fast").length, 1);
  assert.deepEqual(
    overtakes([fast, { name: "New", history: [pt(0, 9, 9)] }], NOW),
    [],
  );
  assert.ok(slow);
});

test("overtakes drops forecasts beyond 90 days", () => {
  const a = { name: "A", history: [pt(4, 0, 0), pt(0, 4, 4)] };
  const b = {
    name: "B",
    history: [pt(4, 0, 10_000_000), pt(0, 0, 10_000_000)],
  };
  assert.deepEqual(overtakes([a, b], NOW), []);
});

test("trend starts at zero and is cumulative", () => {
  const h = [pt(20, 100), pt(5, 300), pt(0, 450)];
  const t = trend(h, NOW, 7);
  assert.deepEqual(
    t.map((p) => p.v),
    [0, 200, 350],
  );
  assert.equal(t[0].t, NOW - 7 * DAY);
  assert.deepEqual(trend([pt(0, 1)], NOW, 7), []);
});

test("isHistory rejects malformed or unordered stored data", () => {
  assert.equal(isHistory([pt(2, 1), pt(1, 2)]), true);
  assert.equal(isHistory([pt(1, 1), pt(2, 2)]), false);
  assert.equal(isHistory([{ t: 1, xp: { Mining: 1 } }]), false);
  assert.equal(isHistory("x"), false);
});
