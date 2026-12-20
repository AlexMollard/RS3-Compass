import { parseKill, parseMilestone, type Kill } from "./activityDigest.ts";
import { activityCategory } from "./activityPresentation.ts";
import type { PlayerEvent, PlayerImportStatus } from "./playerTypes";

export interface ActivitySource {
  playerId: string;
  name: string;
  events?: PlayerEvent[];
  fetchedAt?: number;
  status?: PlayerImportStatus;
  /** Stretches where Jagex's 20-event window moved past unseen events. */
  gaps?: { after: string; before: string }[];
}

export interface ActivityRow {
  key: string;
  playerId: string;
  playerName: string;
  event: PlayerEvent;
  category: string;
}

/** Saved logs hold every event seen across refreshes, which can still have gaps. */
export function mergeActivity(
  sources: readonly ActivitySource[],
): ActivityRow[] {
  const seen = new Set<string>();
  const rows: ActivityRow[] = [];
  for (const source of sources) {
    for (const event of source.events ?? []) {
      const key = JSON.stringify([
        source.playerId,
        event.date,
        event.type,
        event.text,
        event.details,
      ]);
      if (seen.has(key)) continue;
      seen.add(key);
      rows.push({
        key,
        playerId: source.playerId,
        playerName: source.name,
        event,
        category: activityCategory(event.type),
      });
    }
  }
  return rows.sort((a, b) => {
    const aTime = Date.parse(a.event.date),
      bTime = Date.parse(b.event.date);
    return (
      (Number.isFinite(bTime) ? bTime : 0) -
        (Number.isFinite(aTime) ? aTime : 0) || a.key.localeCompare(b.key)
    );
  });
}

/** The feed's filter chips: a few broad groups over activityCategory's labels. */
export const FILTER_GROUPS = ["Levels", "Drops", "Quests", "Combat", "Other"];

export function filterGroup(category: string): string {
  if (category === "Level gained" || category === "XP milestone")
    return "Levels";
  if (category === "Item drop" || category === "Item found") return "Drops";
  if (category === "Quest completed" || category === "Quest points")
    return "Quests";
  if (category === "Combat" || category === "Dungeoneering") return "Combat";
  return "Other";
}

export interface LevelUp {
  skill: string;
  /** Unknown when Jagex's details text names no level. */
  level?: number;
}

export function levelUp(event: PlayerEvent): LevelUp | undefined {
  if (!event.type.startsWith("rs_plog_levelup")) return undefined;
  const skill = /^Levell?ed up (.+?)\.?$/i.exec(event.text.trim())?.[1];
  if (!skill) return undefined;
  const level = Number(/\blevel (\d+)/i.exec(event.details)?.[1]);
  return { skill, level: level > 0 ? level : undefined };
}

const highlightLevel = (level?: number) => level === 99 || level === 120;

/** Rare drops and level 99 or 120. */
export function isHighlight(event: PlayerEvent): boolean {
  return (
    event.type === "rs_plog_item_drop" || highlightLevel(levelUp(event)?.level)
  );
}

/** One skill within a batch: the lowest and highest level reached that day. */
export interface SkillRun {
  skill: string;
  from?: number;
  to?: number;
  count: number;
}

/** One skill's XP milestones within a day: lowest and highest reached. */
export interface XpRun {
  skill: string;
  from: number;
  to: number;
  count: number;
}

export type FeedItem =
  | { kind: "event"; key: string; row: ActivityRow }
  | {
      kind: "levels";
      key: string;
      playerId: string;
      playerName: string;
      rows: ActivityRow[];
      skills: SkillRun[];
      highlight: boolean;
    }
  | {
      kind: "xp";
      key: string;
      playerId: string;
      playerName: string;
      rows: ActivityRow[];
      runs: XpRun[];
    }
  | {
      kind: "kills";
      key: string;
      playerId: string;
      playerName: string;
      rows: ActivityRow[];
      kills: Kill[];
      total: number;
    };

export interface FeedDay {
  key: string;
  label: string;
  /** Events in the day; a batch of level-ups counts each level. */
  count: number;
  items: FeedItem[];
}

const localDay = (time: number) => {
  const d = new Date(time);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

export function dayLabel(time: number, now: number): string {
  if (localDay(time) === localDay(now)) return "Today";
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (localDay(time) === localDay(yesterday.getTime())) return "Yesterday";
  const date = new Date(time);
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year:
      date.getFullYear() === new Date(now).getFullYear()
        ? undefined
        : "numeric",
  });
}

function skillRuns(rows: readonly ActivityRow[]): SkillRun[] {
  const runs = new Map<string, SkillRun>();
  for (const row of rows) {
    const { skill, level } = levelUp(row.event)!;
    const run = runs.get(skill) ?? { skill, count: 0 };
    run.count++;
    // Min and max, not first and last, in case Jagex reports levels out of order.
    if (level) {
      run.from = Math.min(run.from ?? level, level);
      run.to = Math.max(run.to ?? level, level);
    }
    runs.set(skill, run);
  }
  return [...runs.values()];
}

function xpRuns(rows: readonly ActivityRow[]): XpRun[] {
  const runs = new Map<string, XpRun>();
  for (const row of rows) {
    const { skill, xp } = parseMilestone(row.event)!;
    const run = runs.get(skill) ?? { skill, from: xp, to: xp, count: 0 };
    run.count++;
    run.from = Math.min(run.from, xp);
    run.to = Math.max(run.to, xp);
    runs.set(skill, run);
  }
  return [...runs.values()];
}

function killTallies(rows: readonly ActivityRow[]): Kill[] {
  const kills = new Map<string, Kill>();
  for (const row of rows) {
    const kill = parseKill(row.event)!;
    const tally = kills.get(kill.name);
    if (tally) tally.count += kill.count;
    else kills.set(kill.name, { ...kill });
  }
  return [...kills.values()].sort((a, b) => b.count - a.count);
}

/**
 * Groups newest-first rows by local day. Within a day, all of one player's
 * level-ups fold into a batch at the position of their newest level-up, and
 * all their XP milestones and boss kills fold the same way (always, so even a
 * single one reads in plain words).
 */
export function groupActivity(
  rows: readonly ActivityRow[],
  now: number,
): FeedDay[] {
  const days: FeedDay[] = [];
  let folded = new Map<string, Extract<FeedItem, { kind: "xp" | "kills" }>>();
  // Index of each player's first level-up item in the current day.
  let firstLevel = new Map<string, number>();
  for (const row of rows) {
    const time = Date.parse(row.event.date);
    const known = Number.isFinite(time);
    const key = known ? localDay(time) : "unknown";
    let day = days.at(-1);
    if (day?.key !== key) {
      day = {
        key,
        label: known ? dayLabel(time, now) : "Date unknown",
        count: 0,
        items: [],
      };
      days.push(day);
      firstLevel = new Map();
      folded = new Map();
    }
    day.count++;
    const foldKind = parseMilestone(row.event)
      ? ("xp" as const)
      : parseKill(row.event)
        ? ("kills" as const)
        : undefined;
    if (foldKind) {
      const foldKey = `${foldKind}\n${row.playerId}`;
      const existing = folded.get(foldKey);
      if (existing) existing.rows.push(row);
      else {
        const item =
          foldKind === "xp"
            ? {
                kind: "xp" as const,
                key: row.key,
                playerId: row.playerId,
                playerName: row.playerName,
                rows: [row],
                runs: [],
              }
            : {
                kind: "kills" as const,
                key: row.key,
                playerId: row.playerId,
                playerName: row.playerName,
                rows: [row],
                kills: [],
                total: 0,
              };
        folded.set(foldKey, item);
        day.items.push(item);
      }
      continue;
    }
    const index = firstLevel.get(row.playerId);
    if (!levelUp(row.event) || index == null) {
      if (levelUp(row.event)) firstLevel.set(row.playerId, day.items.length);
      day.items.push({ kind: "event", key: row.key, row });
      continue;
    }
    const first = day.items[index];
    const batch: Extract<FeedItem, { kind: "levels" }> =
      first.kind === "levels"
        ? first
        : {
            kind: "levels",
            key: first.key,
            playerId: row.playerId,
            playerName: row.playerName,
            // firstLevel only ever points at a level-up event or its batch.
            rows: [(first as Extract<FeedItem, { kind: "event" }>).row],
            skills: [],
            highlight: false,
          };
    batch.rows.push(row);
    day.items[index] = batch;
  }
  for (const day of days)
    for (const item of day.items)
      if (item.kind === "levels") {
        item.skills = skillRuns(item.rows);
        item.highlight = item.rows.some((r) => isHighlight(r.event));
      } else if (item.kind === "xp") item.runs = xpRuns(item.rows);
      else if (item.kind === "kills") {
        item.kills = killTallies(item.rows);
        item.total = item.kills.reduce((sum, k) => sum + k.count, 0);
      }
  return days;
}
