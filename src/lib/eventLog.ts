import { levelUp } from "./activityFeed.ts";
import { isRecord } from "./guards.ts";
import { isPlayerEvent } from "./playerData.ts";
import type { PlayerEvent } from "./playerTypes.ts";

/** Jagex shares only this many of a player's newest events per read. */
export const JAGEX_EVENT_WINDOW = 20;
/** Saved events per player, newest kept. */
export const MAX_LOGGED_EVENTS = 500;
/** A level-up the Hiscores show but Jagex's event log never reported. */
export const INFERRED_LEVELUP = "rs_plog_levelup_inferred";

/** Events between these two dates may be missing: `after` is the newest saved before the gap, `before` the oldest read after it. */
export interface EventGap {
  after: string;
  before: string;
}

export interface EventLog {
  events: PlayerEvent[];
  fetchedAt: number;
  gaps?: EventGap[];
}

const keyOf = (e: PlayerEvent) =>
  JSON.stringify([e.date, e.type, e.text, e.details]);
const time = (date: string) => Date.parse(date);

const levelKey = (skill: string, level: number) =>
  `${skill.toLowerCase()}\n${level}`;

/**
 * Adds a fresh Jagex read to the saved log instead of replacing it, records a
 * gap when the read no longer reaches back to what was saved, and adds a
 * level-up for each level the Hiscores gained that no event reported.
 * Returns `previous` itself when nothing changed.
 */
export function mergeEventLog(
  previous: EventLog | undefined,
  fetched: readonly PlayerEvent[] | undefined,
  fetchedAt: number,
  levels?: {
    before?: Readonly<Record<string, number>>;
    after: Readonly<Record<string, number>>;
  },
): EventLog | undefined {
  const prior = previous?.events ?? [];
  const priorKeys = new Set(prior.map(keyOf));
  let gaps = previous?.gaps ?? [];
  if (fetched?.length && prior.length) {
    const newestPrior = prior.reduce((a, b) =>
      time(b.date) > time(a.date) ? b : a,
    );
    const oldestFetched = fetched.reduce((a, b) =>
      time(b.date) < time(a.date) ? b : a,
    );
    if (
      fetched.length >= JAGEX_EVENT_WINDOW &&
      !fetched.some((e) => priorKeys.has(keyOf(e))) &&
      time(oldestFetched.date) > time(newestPrior.date)
    )
      gaps = [...gaps, { after: newestPrior.date, before: oldestFetched.date }];
  }
  const merged = new Map<string, PlayerEvent>();
  for (const e of [...(fetched ?? []), ...prior]) merged.set(keyOf(e), e);

  const reported = new Set<string>();
  for (const e of merged.values()) {
    const up = e.type !== INFERRED_LEVELUP && levelUp(e);
    if (up && up.level) reported.add(levelKey(up.skill, up.level));
  }
  // A late Jagex event replaces the one worked out from the Hiscores.
  for (const [k, e] of merged) {
    const up = e.type === INFERRED_LEVELUP && levelUp(e);
    if (!up || !up.level) continue;
    const key = levelKey(up.skill, up.level);
    if (reported.has(key)) merged.delete(k);
    else reported.add(key);
  }
  if (levels?.before) {
    const date = new Date(fetchedAt).toISOString();
    for (const [skill, to] of Object.entries(levels.after)) {
      const from = levels.before[skill];
      if (!(from > 0) || !(to > from)) continue;
      for (let level = from + 1; level <= to; level++) {
        const inferred: PlayerEvent = {
          type: INFERRED_LEVELUP,
          date,
          text: `Levelled up ${skill}.`,
          details: `Reached level ${level}. Missing from Jagex's event log; worked out from the Hiscores.`,
        };
        const k = levelKey(skill, level);
        if (reported.has(k)) continue;
        reported.add(k);
        merged.set(keyOf(inferred), inferred);
      }
    }
  }

  const events = [...merged.values()]
    .sort((a, b) => time(b.date) - time(a.date))
    .slice(0, MAX_LOGGED_EVENTS);
  const oldest = events.at(-1);
  gaps = oldest ? gaps.filter((g) => time(g.before) >= time(oldest.date)) : [];
  const same =
    previous &&
    !fetched &&
    events.length === prior.length &&
    events.every((e) => priorKeys.has(keyOf(e))) &&
    gaps.length === (previous.gaps?.length ?? 0);
  if (same) return previous;
  if (!events.length && !fetched) return previous;
  return {
    events,
    fetchedAt: fetched ? fetchedAt : (previous?.fetchedAt ?? fetchedAt),
    ...(gaps.length ? { gaps } : {}),
  };
}

/** Shape check for a saved log; anything off is dropped, never repaired. */
export function isEventLog(value: unknown): value is EventLog {
  return (
    isRecord(value) &&
    Array.isArray(value.events) &&
    value.events.length <= MAX_LOGGED_EVENTS &&
    value.events.every(isPlayerEvent) &&
    typeof value.fetchedAt === "number" &&
    Number.isFinite(value.fetchedAt) &&
    (value.gaps === undefined ||
      (Array.isArray(value.gaps) &&
        value.gaps.every(
          (g) =>
            isRecord(g) &&
            typeof g.after === "string" &&
            Number.isFinite(Date.parse(g.after)) &&
            typeof g.before === "string" &&
            Number.isFinite(Date.parse(g.before)),
        )))
  );
}
