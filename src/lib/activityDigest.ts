import { BOSSES } from "../bosses.ts";
import type { BossRecord } from "../bossTypes.ts";
import type { ActivityRow } from "./activityFeed.ts";
import { levelUp } from "./levelUp.ts";
import { activitySubject } from "./activityPresentation.ts";
import type { PlayerEvent } from "./playerTypes.ts";

export interface Milestone {
  skill: string;
  xp: number;
}

/** "198000000XP in Thieving" → Thieving at 198m. */
export function parseMilestone(event: PlayerEvent): Milestone | undefined {
  if (event.type !== "rs_plog_xp_milestone") return undefined;
  const match = /^(\d+)\s*XP in (.+?)\.?$/i.exec(event.text.trim());
  if (!match) return undefined;
  const xp = Number(match[1]);
  return Number.isSafeInteger(xp) ? { skill: match[2], xp } : undefined;
}

export interface Kill {
  /** The boss's name when it is in Compass, else Jagex's name. */
  name: string;
  count: number;
  boss?: BossRecord;
}

const squash = (s: string) =>
  s.toLocaleLowerCase("en").replace(/[^a-z0-9]/g, "");
const bossIndex = new Map<string, BossRecord>();
for (const boss of BOSSES)
  for (const key of [
    boss.name,
    boss.name.split(/,| &/)[0],
    boss.name.replace(/^The /, ""),
  ])
    if (!bossIndex.has(squash(key))) bossIndex.set(squash(key), boss);

/** Jagex pluralises names ("Croesus's", "Kerapacs", "Araxxi", "(Hard mode) Gregorovics"); Compass names its bosses in full. */
export function matchBoss(jagexName: string): BossRecord | undefined {
  const name = jagexName.replace(/^\(hard mode\)\s*/i, "");
  for (const candidate of [
    name,
    name.replace(/'s$/i, ""),
    name.replace(/s$/i, ""),
    name.replace(/es$/i, ""),
  ]) {
    const boss = bossIndex.get(squash(candidate));
    if (boss) return boss;
  }
  return undefined;
}

/** "I killed 10 Croesus's." → Croesus ×10. */
export function parseKill(event: PlayerEvent): Kill | undefined {
  if (!event.type.startsWith("rs_plog_npc_kill")) return undefined;
  // A first kill has no number: "I killed  Telos."
  // Jagex writes a single kill as "I killed the King Black Dragon."
  const match = /^I killed\s+(?:(\d+|an?)\s+)?(?:the\s+)?(.+?)\.?$/i.exec(
    event.text.trim(),
  );
  if (!match) return undefined;
  const count = match[1] && /^\d+$/.test(match[1]) ? Number(match[1]) : 1;
  const boss = matchBoss(match[2]);
  return {
    name: boss?.name ?? match[2].replace(/'s$/i, ""),
    count,
    boss,
  };
}

/** 198000000 → "198m", 1500000 → "1.5m", 850000 → "850k". */
export function shortXp(xp: number): string {
  const trim = (n: number) => String(Number(n.toFixed(n < 10 ? 1 : 0)));
  if (xp >= 1e9) return trim(xp / 1e9) + "b";
  if (xp >= 1e6) return trim(xp / 1e6) + "m";
  if (xp >= 1e3) return trim(xp / 1e3) + "k";
  return String(xp);
}

export interface SkillGain {
  skill: string;
  /** XP gained in the period; 0 when a single milestone has nothing earlier to measure from. */
  gain: number;
  from: number;
  to: number;
}

export interface BossTally {
  name: string;
  kills: number;
  boss?: BossRecord;
}

export interface Drop {
  name: string;
  row: ActivityRow;
  rare: boolean;
}

export interface LevelGain {
  skill: string;
  /** Lowest and highest level reached; unknown when Jagex's text names none. */
  from?: number;
  to?: number;
  count: number;
  /** Levels climbed: each message names the level reached, so to - from + 1, else the message count. */
  gained: number;
  playerId: string;
  playerName: string;
}

export interface Digest {
  xp: number;
  skills: SkillGain[];
  kills: number;
  bosses: BossTally[];
  drops: Drop[];
  quests: number;
  questList: { name: string; row: ActivityRow }[];
  levels: number;
  levelUps: LevelGain[];
  activeDays: number;
  events: number;
}

const dayOf = (time: number) => new Date(time).toDateString();

/**
 * Totals for rows at or after `since`. Milestones are lower bounds, so a
 * skill's gain is its highest milestone in the period minus the milestone just
 * before the period, or minus the period's lowest when there is none earlier.
 */
export function digest(rows: readonly ActivityRow[], since: number): Digest {
  const skills = new Map<string, SkillGain>();
  const before = new Map<string, number>();
  const bosses = new Map<string, BossTally>();
  const drops: Drop[] = [];
  const questList: Digest["questList"] = [];
  const levelGains = new Map<string, LevelGain>();
  const days = new Set<string>();
  let quests = 0,
    levels = 0,
    events = 0;
  for (const row of rows) {
    const time = Date.parse(row.event.date);
    if (!Number.isFinite(time)) continue;
    const milestone = parseMilestone(row.event);
    // Keyed per player: two players' milestones in one skill are separate climbs.
    const key = milestone && `${row.playerId}\n${milestone.skill}`;
    if (time < since) {
      if (milestone && key)
        before.set(key, Math.max(before.get(key) ?? 0, milestone.xp));
      continue;
    }
    events++;
    days.add(dayOf(time));
    if (milestone && key) {
      const gain = skills.get(key) ?? {
        skill: milestone.skill,
        gain: 0,
        from: milestone.xp,
        to: milestone.xp,
      };
      gain.from = Math.min(gain.from, milestone.xp);
      gain.to = Math.max(gain.to, milestone.xp);
      skills.set(key, gain);
      continue;
    }
    const kill = parseKill(row.event);
    if (kill) {
      const tally = bosses.get(kill.name) ?? {
        name: kill.name,
        kills: 0,
        boss: kill.boss,
      };
      tally.kills += kill.count;
      bosses.set(kill.name, tally);
      continue;
    }
    const up = levelUp(row.event);
    if (up) {
      const levelKey = `${row.playerId}\n${up.skill}`;
      const gain = levelGains.get(levelKey) ?? {
        skill: up.skill,
        count: 0,
        gained: 0,
        playerId: row.playerId,
        playerName: row.playerName,
      };
      gain.count++;
      if (up.level) {
        gain.from = Math.min(gain.from ?? up.level, up.level);
        gain.to = Math.max(gain.to ?? up.level, up.level);
      }
      levelGains.set(levelKey, gain);
    } else if (row.category === "Item drop" || row.category === "Item found") {
      const subject = activitySubject(row.event);
      if (subject)
        drops.push({
          name: subject.name,
          row,
          rare: row.category === "Item drop",
        });
    } else if (row.category === "Quest completed") {
      quests++;
      const subject = activitySubject(row.event);
      if (subject) questList.push({ name: subject.name, row });
    }
  }
  const gains = new Map<string, SkillGain>();
  for (const [key, gain] of skills) {
    const base = before.has(key)
      ? Math.min(before.get(key)!, gain.from)
      : gain.from;
    const merged = gains.get(gain.skill);
    const next = {
      skill: gain.skill,
      gain: gain.to - base,
      from: base,
      to: gain.to,
    };
    // Several players in one skill: add their gains, keep the widest range.
    gains.set(
      gain.skill,
      merged
        ? {
            skill: gain.skill,
            gain: merged.gain + next.gain,
            from: Math.min(merged.from, next.from),
            to: Math.max(merged.to, next.to),
          }
        : next,
    );
  }
  for (const gain of levelGains.values()) {
    gain.gained =
      gain.from != null && gain.to != null
        ? Math.max(gain.count, gain.to - gain.from + 1)
        : gain.count;
    levels += gain.gained;
  }
  const skillList = [...gains.values()].sort(
    (a, b) => b.gain - a.gain || b.to - a.to,
  );
  const bossList = [...bosses.values()].sort((a, b) => b.kills - a.kills);
  return {
    xp: skillList.reduce((sum, s) => sum + s.gain, 0),
    skills: skillList,
    kills: bossList.reduce((sum, b) => sum + b.kills, 0),
    bosses: bossList,
    drops,
    quests,
    questList,
    levels,
    levelUps: [...levelGains.values()].sort(
      (a, b) => b.gained - a.gained || (b.to ?? 0) - (a.to ?? 0),
    ),
    activeDays: days.size,
    events,
  };
}

export type ActivityKind = "level" | "xp" | "boss" | "quest" | "drop" | "other";

export interface DayEntry {
  label: string;
  /** Skill name for its icon, or a boss for its art and page. */
  skill?: string;
  boss?: BossRecord;
}

export interface DayGroup {
  kind: ActivityKind;
  /** Events behind the group: each level-up, milestone, kill line, drop… */
  events: number;
  entries: DayEntry[];
}

export interface DayCell {
  events: number;
  groups: DayGroup[];
}

const KIND_ORDER: ActivityKind[] = [
  "level",
  "xp",
  "boss",
  "quest",
  "drop",
  "other",
];

/** Local calendar day, the same key groupActivity uses. */
export const dayKey = (time: number) => {
  const d = new Date(time);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

/** `span` consecutive local days ending today, oldest first. */
export function calendarDays(
  now: number,
  span: number,
): { key: string; date: Date }[] {
  const days = [];
  for (let back = span - 1; back >= 0; back--) {
    const date = new Date(now);
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - back);
    days.push({ key: dayKey(date.getTime()), date });
  }
  return days;
}

const capital = (s: string) => s.charAt(0).toLocaleUpperCase("en") + s.slice(1);

/** Everything each player did on each day, keyed `playerId\nday`, merged by kind so nothing is cut off. */
export function dayCells(rows: readonly ActivityRow[]): Map<string, DayCell> {
  const raw = new Map<
    string,
    {
      events: number;
      kinds: Map<
        ActivityKind,
        {
          events: number;
          entries: Map<
            string,
            DayEntry & { lo?: number; hi?: number; n: number }
          >;
        }
      >;
    }
  >();
  for (const row of rows) {
    const time = Date.parse(row.event.date);
    if (!Number.isFinite(time)) continue;
    const key = `${row.playerId}\n${dayKey(time)}`;
    const cell = raw.get(key) ?? { events: 0, kinds: new Map() };
    raw.set(key, cell);
    cell.events++;
    const add = (
      kind: ActivityKind,
      id: string,
      entry: DayEntry,
      value?: number,
      n = 1,
    ) => {
      const group = cell.kinds.get(kind) ?? { events: 0, entries: new Map() };
      cell.kinds.set(kind, group);
      group.events++;
      const existing = group.entries.get(id) ?? { ...entry, n: 0 };
      existing.n += n;
      if (value != null) {
        existing.lo = Math.min(existing.lo ?? value, value);
        existing.hi = Math.max(existing.hi ?? value, value);
      }
      group.entries.set(id, existing);
    };
    const milestone = parseMilestone(row.event);
    const kill = !milestone && parseKill(row.event);
    const up = !milestone && !kill && levelUp(row.event);
    if (milestone)
      add(
        "xp",
        milestone.skill,
        { label: milestone.skill, skill: milestone.skill },
        milestone.xp,
      );
    else if (kill)
      add(
        "boss",
        kill.name,
        { label: kill.name, boss: kill.boss },
        undefined,
        kill.count,
      );
    else if (up)
      add("level", up.skill, { label: up.skill, skill: up.skill }, up.level);
    else if (row.category === "Quest completed") {
      const name = activitySubject(row.event)?.name ?? row.event.text;
      add("quest", name, { label: name });
    } else if (row.category === "Item drop" || row.category === "Item found") {
      const name = capital(activitySubject(row.event)?.name ?? row.event.text);
      add("drop", name, { label: name });
    } else {
      const text = capital(
        row.event.text.trim().replace(/^I /, "").replace(/\.$/, ""),
      );
      add("other", text, { label: text });
    }
  }
  const cells = new Map<string, DayCell>();
  for (const [key, cell] of raw) {
    const groups = KIND_ORDER.filter((kind) => cell.kinds.has(kind)).map(
      (kind) => {
        const group = cell.kinds.get(kind)!;
        const entries = [...group.entries.values()].map(
          ({ lo, hi, n, ...entry }) => ({
            ...entry,
            label:
              kind === "xp"
                ? lo !== hi
                  ? `${entry.label} ${shortXp(lo!)} → ${shortXp(hi!)}`
                  : `${entry.label} ${shortXp(hi!)}`
                : kind === "level"
                  ? hi == null
                    ? entry.label
                    : lo !== hi
                      ? `${entry.label} ${lo} → ${hi}`
                      : `${entry.label} ${hi}`
                  : kind === "boss"
                    ? `${entry.label} ×${n}`
                    : n > 1
                      ? `${entry.label} ×${n}`
                      : entry.label,
          }),
        );
        return { kind, events: group.events, entries };
      },
    );
    cells.set(key, { events: cell.events, groups });
  }
  return cells;
}

/** One line for a calendar cell: the entry itself when there is one, else a count. */
export function groupSummary(group: DayGroup): string {
  if (group.entries.length === 1) return group.entries[0].label;
  const n = group.entries.length;
  switch (group.kind) {
    case "level":
      return `${group.events} levels`;
    case "xp":
      return group.entries.map((e) => e.skill).join(", ");
    case "boss":
      return `${n} bosses`;
    case "quest":
      return `${n} quests`;
    case "drop":
      return `${n} drops`;
    default:
      return `${n} other`;
  }
}

export const PERIODS = [
  { label: "Today", days: 0 },
  { label: "Since yesterday", days: 1 },
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
] as const;

/**
 * Start of a period: local midnight for Today (0) and Since yesterday (1), else `days`
 * back from now. Calendar arithmetic, so a daylight-saving change can't shift midnight.
 */
export function periodStart(days: number, now: number): number {
  if (days > 1) return now - days * 24 * 60 * 60 * 1000;
  const start = new Date(now);
  start.setDate(start.getDate() - days);
  start.setHours(0, 0, 0, 0);
  return start.getTime();
}

/** The shortest of 7 or 30 days that has any events, so the page never opens empty when it need not. */
export function defaultPeriod(
  rows: readonly ActivityRow[],
  now: number,
): number {
  const since = periodStart(7, now);
  return rows.some((row) => Date.parse(row.event.date) >= since) ? 7 : 30;
}
