import { parseKill } from "./activityDigest.ts";
import { activityCategory, activitySubject } from "./activityPresentation.ts";
import { playerKey } from "./playerName.ts";
import type { PlayerEvent, PlayerStatistics, PlayerQuestProgress } from "./playerTypes.ts";

/** The slice of a saved profile the recap reads. */
export interface RecapProfile {
  name: string;
  hiscoresLevels?: Record<string, number>;
  statistics?: PlayerStatistics;
  questProgress?: Pick<PlayerQuestProgress, "records">;
  eventLog?: { events: PlayerEvent[] };
}

export interface Snapshot {
  levels: Record<string, number>;
  xp: Record<string, number>;
  totalXp?: number;
  /** Completed quest ids. */
  quests: string[];
  /** Newest activity event seen, ms; 0 when none. */
  lastEvent: number;
}

/** `base` is the snapshot a visit compares against: the latest one from before this visit. */
export interface RecapStore {
  visitStart: number;
  seenAt: number;
  players: Record<string, { base?: Snapshot; latest: Snapshot }>;
}

export const VISIT_GAP = 30 * 60_000;

const eventTime = (e: PlayerEvent) => {
  const t = Date.parse(e.date);
  return Number.isFinite(t) ? t : 0;
};

/** Undefined until the player has real hiscores levels to remember. */
export function takeSnapshot(profile: RecapProfile): Snapshot | undefined {
  if (!profile.hiscoresLevels) return undefined;
  const skills = profile.statistics?.skills ?? {};
  const xp: Record<string, number> = {};
  for (const [skill, s] of Object.entries(skills))
    if (typeof s.xp === "number" && s.xp >= 0) xp[skill] = s.xp;
  return {
    levels: { ...profile.hiscoresLevels },
    xp,
    totalXp: profile.statistics?.overall?.xp,
    quests: (profile.questProgress?.records ?? [])
      .filter((q) => q.status === "COMPLETED")
      .map((q) => q.id),
    lastEvent: Math.max(0, ...(profile.eventLog?.events ?? []).map(eventTime)),
  };
}

/** A visit ends after VISIT_GAP of silence; the next one compares against where this one left off. */
export function startVisit(store: RecapStore | undefined, now: number): RecapStore {
  if (store && now - store.seenAt <= VISIT_GAP) return { ...store, seenAt: now };
  const players: RecapStore["players"] = {};
  for (const [key, p] of Object.entries(store?.players ?? {}))
    players[key] = { base: p.latest, latest: p.latest };
  return { visitStart: now, seenAt: now, players };
}

/** Records fresh data without touching `base`. */
export function observe(
  store: RecapStore,
  name: string,
  snapshot: Snapshot,
  now: number,
): RecapStore {
  const key = playerKey(name);
  const previous = store.players[key];
  return {
    ...store,
    seenAt: now,
    players: { ...store.players, [key]: { base: previous?.base, latest: snapshot } },
  };
}

export interface LevelGain {
  skill: string;
  from: number;
  to: number;
}

export interface PlayerRecap {
  name: string;
  /** No earlier visit to compare with. */
  first: boolean;
  levels: LevelGain[];
  xp: number;
  /** Completed quest ids new since the visit. */
  quests: string[];
  drops: string[];
  kills: { name: string; count: number }[];
  changed: boolean;
}

export function diffPlayer(
  name: string,
  base: Snapshot | undefined,
  profile: RecapProfile,
): PlayerRecap {
  const now = takeSnapshot(profile);
  const empty = { name, first: !base, levels: [], xp: 0, quests: [], drops: [], kills: [], changed: false };
  if (!base || !now) return empty;
  const levels: LevelGain[] = [];
  for (const [skill, to] of Object.entries(now.levels)) {
    const from = base.levels[skill];
    if (from !== undefined && to > from) levels.push({ skill, from, to });
  }
  let xp = 0;
  if (now.totalXp !== undefined && base.totalXp !== undefined) xp = now.totalXp - base.totalXp;
  else for (const [skill, v] of Object.entries(now.xp)) xp += v - (base.xp[skill] ?? v);
  xp = Math.max(0, xp);
  const had = new Set(base.quests);
  const quests = now.quests.filter((id) => !had.has(id));
  const drops: string[] = [];
  const kills = new Map<string, number>();
  for (const event of profile.eventLog?.events ?? []) {
    if (eventTime(event) <= base.lastEvent) continue;
    const kill = parseKill(event);
    if (kill) {
      kills.set(kill.name, (kills.get(kill.name) ?? 0) + kill.count);
      continue;
    }
    if (activityCategory(event.type) === "Item drop") {
      const subject = activitySubject(event);
      if (subject) drops.push(subject.name);
    }
  }
  const killList = [...kills].map(([n, count]) => ({ name: n, count }));
  return {
    name,
    first: false,
    levels: levels.sort((a, b) => b.to - b.from - (a.to - a.from) || b.to - a.to),
    xp,
    quests,
    drops,
    kills: killList,
    changed: !!(levels.length || xp || quests.length || drops.length || killList.length),
  };
}

/** Group members first, then the rest, each in saved order. */
export function orderPlayers<T extends { name: string }>(
  players: readonly T[],
  groupNames: readonly string[],
): T[] {
  const members = new Set(groupNames.map(playerKey));
  const inGroup = players.filter((p) => members.has(playerKey(p.name)));
  return [...inGroup, ...players.filter((p) => !members.has(playerKey(p.name)))];
}
