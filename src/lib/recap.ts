import { parseKill } from "./activityDigest.ts";
import { activityCategory, activitySubject } from "./activityPresentation.ts";
import { playerKey } from "./playerName.ts";

/** A player's key; saved names Jagex would reject still get one rather than throwing. */
export const keyOf = (name: string) => {
  try {
    return playerKey(name);
  } catch {
    return name.trim().toLowerCase();
  }
};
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
  /** When the previous visit last saw fresh data; what "since" means. Missing on a first visit. */
  since?: number;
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
  return { visitStart: now, since: store?.seenAt, seenAt: now, players };
}

/** Records fresh data without touching `base`. */
export function observe(
  store: RecapStore,
  name: string,
  snapshot: Snapshot,
  now: number,
): RecapStore {
  const key = keyOf(name);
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

export interface SkillRecap {
  skill: string;
  xp: number;
  /** Levels at the base and now; equal when no level was gained. */
  from: number;
  to: number;
}

export interface PlayerRecap {
  name: string;
  /** No earlier visit to compare with. */
  first: boolean;
  levels: LevelGain[];
  /** Skills that gained XP or levels, biggest XP first. */
  skills: SkillRecap[];
  xp: number;
  /** Completed quest ids new since the visit. */
  quests: string[];
  drops: string[];
  kills: { name: string; count: number; bossId?: string; image?: string }[];
  changed: boolean;
}

export function diffPlayer(
  name: string,
  base: Snapshot | undefined,
  profile: RecapProfile,
): PlayerRecap {
  const now = takeSnapshot(profile);
  const empty: PlayerRecap = {
    name, first: !base, levels: [], skills: [], xp: 0, quests: [], drops: [], kills: [], changed: false,
  };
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
  const kills = new Map<string, PlayerRecap["kills"][number]>();
  for (const event of profile.eventLog?.events ?? []) {
    if (eventTime(event) <= base.lastEvent) continue;
    const kill = parseKill(event);
    if (kill) {
      const tally = kills.get(kill.name) ?? {
        name: kill.name, count: 0, bossId: kill.boss?.id, image: kill.boss?.image,
      };
      tally.count += kill.count;
      kills.set(kill.name, tally);
      continue;
    }
    if (activityCategory(event.type) === "Item drop") {
      const subject = activitySubject(event);
      if (subject) drops.push(subject.name);
    }
  }
  const killList = [...kills.values()].sort((a, b) => b.count - a.count);
  const skills: SkillRecap[] = [];
  for (const [skill, to] of Object.entries(now.levels)) {
    const gained = Math.max(0, (now.xp[skill] ?? 0) - (base.xp[skill] ?? now.xp[skill] ?? 0));
    const from = base.levels[skill] ?? to;
    if (gained || to > from) skills.push({ skill, xp: gained, from, to: Math.max(to, from) });
  }
  skills.sort((a, b) => b.xp - a.xp || b.to - b.from - (a.to - a.from));
  return {
    name,
    first: false,
    levels: levels.sort((a, b) => b.to - b.from - (a.to - a.from) || b.to - a.to),
    skills,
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
  const members = new Set(groupNames.map(keyOf));
  const inGroup = players.filter((p) => members.has(keyOf(p.name)));
  return [...inGroup, ...players.filter((p) => !members.has(keyOf(p.name)))];
}
