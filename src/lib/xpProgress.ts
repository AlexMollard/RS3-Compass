/**
 * XP gains over time from local snapshots. Jagex publishes no XP history
 * (RuneMetrics' xp-monthly host no longer resolves), so each hiscores refresh
 * is stored as a point and every figure here is measured between two points.
 */
export interface XpPoint {
  /** When the hiscores were read, ms. */
  t: number;
  /** Total XP by skill name, with the account total under "Overall". */
  xp: Record<string, number>;
}

export const DAY = 86_400_000;
export const KEEP_DAYS = 45;
export const MAX_POINTS = 200;
/** Refreshes closer than this replace the last point rather than add one. */
export const MIN_GAP = 60 * 60_000;
/** Rates need at least this much time between their two points. */
export const MIN_SPAN = DAY;
/** Overtakes further out than this are noise, not a forecast. */
export const MAX_OVERTAKE_DAYS = 90;
export const RATE_WINDOW_DAYS = 14;

export interface XpProfile {
  statistics?: {
    fetchedAt: number;
    overall?: { xp?: number };
    skills: Record<string, { xp?: number }>;
  };
}

export function takePoint(profile: XpProfile): XpPoint | undefined {
  const s = profile.statistics;
  if (!s) return undefined;
  const xp: Record<string, number> = {};
  if (typeof s.overall?.xp === "number") xp.Overall = s.overall.xp;
  for (const [skill, v] of Object.entries(s.skills))
    if (typeof v.xp === "number" && v.xp >= 0) xp[skill] = v.xp;
  return xp.Overall === undefined ? undefined : { t: s.fetchedAt, xp };
}

const same = (a: XpPoint, b: XpPoint) => {
  const keys = Object.keys(a.xp);
  return (
    keys.length === Object.keys(b.xp).length &&
    keys.every((k) => a.xp[k] === b.xp[k])
  );
};

/** Appends a point, keeping history small: idle stretches collapse and old points drop. */
export function addPoint(history: XpPoint[], point: XpPoint): XpPoint[] {
  const last = history.at(-1);
  if (last && point.t <= last.t) return history;
  let next = [...history];
  const prev = next.at(-2);
  if (last && prev && same(point, last) && same(last, prev)) next.pop();
  // Measured from the kept point before: from the last one, steady refreshes would never add any.
  else if (prev && point.t - prev.t < MIN_GAP) next.pop();
  next.push(point);
  // Thin older points (last of each bucket, plus the first) so MAX_POINTS still spans KEEP_DAYS.
  next = next.filter((p, i) => {
    const age = point.t - p.t;
    if (!i || age <= 2 * DAY) return true;
    const size = age <= 8 * DAY ? DAY / 6 : DAY;
    return Math.floor(p.t / size) !== Math.floor(next[i + 1].t / size);
  });
  const cutoff = point.t - KEEP_DAYS * DAY;
  // Keep one point at or before the cutoff as the baseline for the longest window.
  const firstKept = next.findIndex((p) => p.t > cutoff);
  if (firstKept > 1) next = next.slice(firstKept - 1);
  return next.length > MAX_POINTS ? next.slice(-MAX_POINTS) : next;
}

/** The point a window starting at `since` is measured from, and whether it reaches that far back. */
function baseline(history: XpPoint[], since: number) {
  let base: XpPoint | undefined;
  for (const p of history) if (p.t <= since) base = p;
  return base ? { base, covers: true } : { base: history[0], covers: false };
}

export interface Gain {
  total: number;
  skills: Record<string, number>;
  /** When the comparison point was read. */
  from: number;
  /** False when history starts after the window did, or the comparison point is over a day before it. */
  covers: boolean;
}

export function gainSince(history: XpPoint[], since: number): Gain | undefined {
  const latest = history.at(-1);
  if (!latest) return undefined;
  const { base, covers } = baseline(history, since);
  if (!base || base === latest) return undefined;
  // An older point is still exact when nothing changed up to the point after it.
  const exact =
    since - base.t <= DAY || same(base, history[history.indexOf(base) + 1]);
  const skills: Record<string, number> = {};
  for (const [skill, xp] of Object.entries(latest.xp)) {
    if (skill === "Overall") continue;
    const gained = xp - (base.xp[skill] ?? xp);
    if (gained > 0) skills[skill] = gained;
  }
  return {
    total: Math.max(
      0,
      latest.xp.Overall - (base.xp.Overall ?? latest.xp.Overall),
    ),
    skills,
    from: base.t,
    covers: covers && exact,
  };
}

/** XP per day by skill over the recent window; undefined until two points are a day apart. */
export function ratesPerDay(
  history: XpPoint[],
  now: number,
): Record<string, number> | undefined {
  const latest = history.at(-1);
  if (!latest) return undefined;
  const { base } = baseline(history, now - RATE_WINDOW_DAYS * DAY);
  if (!base || latest.t - base.t < MIN_SPAN) return undefined;
  const days = (latest.t - base.t) / DAY;
  const rates: Record<string, number> = {};
  for (const [skill, xp] of Object.entries(latest.xp))
    rates[skill] = Math.max(0, xp - (base.xp[skill] ?? xp)) / days;
  return rates;
}

export interface Overtake {
  chaser: string;
  leader: string;
  skill: string;
  days: number;
}

export interface TrackedPlayer {
  name: string;
  history: XpPoint[];
}

/** Soonest pass per pair, from recent rates; only players with a usable rate take part. */
export function overtakes(players: TrackedPlayer[], now: number): Overtake[] {
  const tracked = players.flatMap((p) => {
    const rates = ratesPerDay(p.history, now);
    const latest = p.history.at(-1);
    return rates && latest ? [{ name: p.name, rates, xp: latest.xp }] : [];
  });
  const out: Overtake[] = [];
  for (const chaser of tracked)
    for (const leader of tracked) {
      if (chaser === leader) continue;
      let best: Overtake | undefined;
      for (const [skill, mine] of Object.entries(chaser.xp)) {
        const theirs = leader.xp[skill];
        if (theirs === undefined || theirs <= mine) continue;
        const closing = chaser.rates[skill] - (leader.rates[skill] ?? 0);
        if (!(closing > 0)) continue;
        const days = Math.max(1, Math.ceil((theirs - mine) / closing));
        if (days <= MAX_OVERTAKE_DAYS && (!best || days < best.days))
          best = { chaser: chaser.name, leader: leader.name, skill, days };
      }
      if (best) out.push(best);
    }
  return out.sort((a, b) => a.days - b.days);
}

/** Account XP gained since the start of the window, point by point, for a trend line. */
export function trend(
  history: XpPoint[],
  now: number,
  days: number,
): { t: number; v: number }[] {
  const start = now - days * DAY;
  const { base } = baseline(history, start);
  if (!base) return [];
  const zero = base.xp.Overall;
  const points = history
    .filter((p) => p.t > base.t && p.t >= start)
    .map((p) => ({ t: p.t, v: Math.max(0, p.xp.Overall - zero) }));
  return points.length ? [{ t: Math.max(base.t, start), v: 0 }, ...points] : [];
}

/** Shape check for stored history; anything off is dropped, never repaired. */
export function isHistory(value: unknown): value is XpPoint[] {
  return (
    Array.isArray(value) &&
    value.length <= MAX_POINTS &&
    value.every(
      (p) =>
        p &&
        typeof p.t === "number" &&
        Number.isFinite(p.t) &&
        p.xp &&
        typeof p.xp === "object" &&
        typeof p.xp.Overall === "number" &&
        Object.values(p.xp).every((n) => typeof n === "number" && n >= 0),
    ) &&
    value.every((p, i) => i === 0 || p.t > value[i - 1].t)
  );
}
