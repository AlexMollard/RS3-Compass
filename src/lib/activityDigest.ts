import { BOSSES } from "../bosses.ts";
import type { BossRecord } from "../bossTypes.ts";
import type { ActivityRow } from "./activityFeed.ts";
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

const squash = (s: string) => s.toLocaleLowerCase("en").replace(/[^a-z0-9]/g, "");
const bossIndex = new Map<string, BossRecord>();
for (const boss of BOSSES)
  for (const key of [boss.name, boss.name.split(/,| &/)[0], boss.name.replace(/^The /, "")])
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
  const match = /^I killed (\d+|an?) (.+?)\.?$/i.exec(event.text.trim());
  if (!match) return undefined;
  const count = /^\d+$/.test(match[1]) ? Number(match[1]) : 1;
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

export interface Digest {
  xp: number;
  skills: SkillGain[];
  kills: number;
  bosses: BossTally[];
  drops: Drop[];
  quests: number;
  levels: number;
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
      const tally = bosses.get(kill.name) ?? { name: kill.name, kills: 0, boss: kill.boss };
      tally.kills += kill.count;
      bosses.set(kill.name, tally);
      continue;
    }
    if (row.category === "Item drop" || row.category === "Item found") {
      const subject = activitySubject(row.event);
      if (subject)
        drops.push({ name: subject.name, row, rare: row.category === "Item drop" });
    } else if (row.category === "Quest completed") quests++;
    else if (row.category === "Level gained") levels++;
  }
  const gains = new Map<string, SkillGain>();
  for (const [key, gain] of skills) {
    const base = before.has(key) ? Math.min(before.get(key)!, gain.from) : gain.from;
    const merged = gains.get(gain.skill);
    const next = { skill: gain.skill, gain: gain.to - base, from: base, to: gain.to };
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
  const skillList = [...gains.values()].sort((a, b) => b.gain - a.gain || b.to - a.to);
  const bossList = [...bosses.values()].sort((a, b) => b.kills - a.kills);
  return {
    xp: skillList.reduce((sum, s) => sum + s.gain, 0),
    skills: skillList,
    kills: bossList.reduce((sum, b) => sum + b.kills, 0),
    bosses: bossList,
    drops,
    quests,
    levels,
    activeDays: days.size,
    events,
  };
}

export const PERIODS = [
  { label: "Today", days: 0 },
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
] as const;

/** Start of a period: local midnight for Today, else `days` back from now. */
export function periodStart(days: number, now: number): number {
  if (days > 0) return now - days * 24 * 60 * 60 * 1000;
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  return start.getTime();
}

/** The shortest of 7 or 30 days that has any events, so the page never opens empty when it need not. */
export function defaultPeriod(rows: readonly ActivityRow[], now: number): number {
  const since = periodStart(7, now);
  return rows.some((row) => Date.parse(row.event.date) >= since) ? 7 : 30;
}
