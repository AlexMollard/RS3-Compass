import { SKILLS, type Profile, type QuestRecord } from "../data.ts";
import type { GroupLookup, GroupMember } from "./groupTypes.ts";
import { keyOf } from "./playerName.ts";
import { questTitleKey } from "./playerProgress.ts";
import type { PlayerStatistics } from "./playerTypes.ts";
import { memberQuestState } from "./questPlanStatus.ts";

/** Any player being compared: a group member or a saved player, by name. */
export interface ComparedPlayer {
  member: { name: string };
  profile?: Profile;
}

export interface GroupPlayer extends ComparedPlayer {
  member: GroupMember;
}

/**
 * The membership to compare a player by: what Jagex reports, else their planning choice.
 * A player's own pages keep using `profile.mode`.
 */
export const effectiveMode = (
  profile: Pick<Profile, "mode" | "jagexMembership">,
): Profile["mode"] => profile.jagexMembership ?? profile.mode;

const skillXp = (profile: Profile | undefined, skill: string) =>
  profile?.statistics?.skills?.[skill]?.xp;

/**
 * Of players level on top, those with the most XP. When any of them has no
 * known XP the tie can’t be broken, so all of them stay.
 */
function mostXp<T>(leaders: T[], xp: (leader: T) => number | undefined): T[] {
  const values = leaders.map(xp);
  if (values.some((v) => v === undefined)) return leaders;
  const most = Math.max(...(values as number[]));
  return leaders.filter((_, i) => values[i] === most);
}

/**
 * Per player, the skills they lead alone (highest level, then most XP); plus the skills with a shared top,
 * all in `skills` order. Only skills every player with published levels
 * publishes count; a player without published levels gets undefined, never [].
 */
export function leadSplit(
  profiles: readonly Profile[],
  skills: readonly string[],
): { sole: (string[] | undefined)[]; tied: string[] } {
  const ranked = profiles.filter((p) => p.hiscoresLevels);
  const sole = new Map(ranked.map((p) => [p, [] as string[]]));
  const tied: string[] = [];
  if (ranked.length >= 2)
    for (const skill of skills) {
      const levels = ranked.map((p) => p.hiscoresLevels![skill]);
      if (levels.some((level) => level === undefined)) continue;
      const highest = Math.max(...(levels as number[]));
      const leaders = mostXp(
        ranked.filter((_, i) => levels[i] === highest),
        (p) => skillXp(p, skill),
      );
      if (leaders.length > 1) tied.push(skill);
      else sole.get(leaders[0])!.push(skill);
    }
  return { sole: profiles.map((p) => sole.get(p)), tied };
}

export interface StatStanding {
  best: boolean;
  /** The best value is shared with another player. */
  tied: boolean;
  /** Distance from the best value; undefined when unknown or unbeaten by anyone. */
  behind: number | undefined;
}

/**
 * Each value's place against the best one. Unknown values stay unknown, and
 * with fewer than two known values nobody leads.
 */
export function statStandings(
  values: readonly (number | undefined)[],
  lowerIsBetter = false,
): StatStanding[] {
  const known = values.filter((v): v is number => v !== undefined);
  if (known.length < 2)
    return values.map(() => ({ best: false, tied: false, behind: undefined }));
  const best = lowerIsBetter ? Math.min(...known) : Math.max(...known);
  const tied = known.filter((v) => v === best).length > 1;
  return values.map((v) =>
    v === undefined
      ? { best: false, tied: false, behind: undefined }
      : {
          best: v === best,
          tied: v === best && tied,
          behind: Math.abs(v - best),
        },
  );
}

export interface SkillSpread {
  /** Skills at or above each threshold in `SPREAD_THRESHOLDS`. */
  atLeast: Record<number, number>;
  median: number;
  lowest: { level: number; skills: string[] };
}

export const SPREAD_THRESHOLDS = [50, 70, 90] as const;

/** How rounded an account is, from its published levels; undefined with none. */
export function skillSpread(
  levels: Readonly<Record<string, number>> | undefined,
): SkillSpread | undefined {
  const entries = Object.entries(levels ?? {});
  if (!entries.length) return undefined;
  const sorted = entries.map(([, level]) => level).sort((x, y) => x - y);
  const mid = sorted.length >> 1;
  // Invention is an unlock on its own XP curve, so its 1 says nothing about neglect.
  const rated = entries.filter(([skill]) => skill !== "Invention");
  const pool = rated.length ? rated : entries;
  const lowest = Math.min(...pool.map(([, level]) => level));
  return {
    atLeast: Object.fromEntries(
      SPREAD_THRESHOLDS.map((t) => [t, sorted.filter((l) => l >= t).length]),
    ),
    median:
      sorted.length % 2
        ? sorted[mid]
        : Math.floor((sorted[mid - 1] + sorted[mid]) / 2),
    lowest: {
      level: lowest,
      skills: pool.filter(([, l]) => l === lowest).map(([skill]) => skill),
    },
  };
}

export const CLUE_TIERS = [
  "Easy",
  "Medium",
  "Hard",
  "Elite",
  "Master",
] as const;

/**
 * What a player's public data says about achievements: Jagex publishes only the RuneScore
 * total, so the rest is drawn from levels, XP and Hiscores activities. Undefined without levels.
 */
export function achievementSummary(p: Profile) {
  const levels = Object.values(p.hiscoresLevels ?? {});
  if (!levels.length) return undefined;
  const activities = p.statistics?.activities ?? [];
  const score = activities.find((a) => a.name === "RuneScore");
  const clues = CLUE_TIERS.map((tier) => ({
    tier,
    count:
      activities.find((a) => a.name === `Clue Scrolls (${tier.toLowerCase()})`)
        ?.score ?? 0,
  }));
  return {
    score: score?.score,
    rank: score?.rank,
    skills: levels.length,
    at99: levels.filter((l) => l >= 99).length,
    at120: levels.filter((l) => l >= 120).length,
    at200m: Object.values(p.statistics?.skills ?? {}).filter(
      (s) => (s.xp ?? 0) >= 200_000_000,
    ).length,
    clues,
    clueTotal: clues.reduce((sum, c) => sum + c.count, 0),
  };
}

/** The skill holding the most XP and its share of total XP; undefined without XP. */
export function topSkillShare(
  statistics: Pick<PlayerStatistics, "overall" | "skills"> | undefined,
): { skill: string; share: number } | undefined {
  const total = statistics?.overall.xp;
  if (!total) return undefined;
  let top: [string, number] | undefined;
  for (const [skill, { xp }] of Object.entries(statistics.skills))
    if (xp !== undefined && (!top || xp > top[1])) top = [skill, xp];
  return top && { skill: top[0], share: top[1] / total };
}

/** Hiscore activities that are not minigames, for counting minigames played. */
const NOT_MINIGAMES =
  /^(RuneScore|Clue Scrolls|Leagues|Cow tips|Rats Slaughtered)/;
const activity = (p: Profile, test: (name: string) => boolean) => {
  const found = p.statistics?.activities.filter((a) => test(a.name));
  return found?.length ? found : undefined;
};

/** Titles in priority order: a player who leads several takes the first. */
const TITLES: {
  title: string;
  reason: string;
  value: (p: Profile) => number | undefined;
  lowerIsBetter?: boolean;
}[] = [
  {
    title: "Best overall",
    reason: "Best overall rank",
    value: (p) => p.statistics?.overall.rank,
    lowerIsBetter: true,
  },
  {
    title: "Best quester",
    reason: "Most quest points",
    value: (p) => p.questProgress?.questPoints,
  },
  {
    title: "Achievement hunter",
    reason: "Highest RuneScore",
    value: (p) => activity(p, (n) => n === "RuneScore")?.[0].score,
  },
  {
    title: "Most well-rounded",
    reason: "Highest median skill level",
    value: (p) => skillSpread(p.hiscoresLevels)?.median,
  },
  {
    title: "XP grinder",
    reason: "Most total XP",
    value: (p) => p.statistics?.overall.xp,
  },
  {
    title: "Clue chaser",
    reason: "Most clue scrolls",
    value: (p) =>
      activity(p, (n) => n.startsWith("Clue Scrolls"))?.reduce(
        (s, a) => s + (a.score ?? 0),
        0,
      ),
  },
  {
    title: "The social gamer",
    reason: "Played the most minigames",
    value: (p) =>
      activity(p, (n) => !NOT_MINIGAMES.test(n))?.filter(
        (a) => (a.score ?? 0) > 0,
      ).length,
  },
  {
    title: "No weak links",
    reason: "Highest lowest skill",
    value: (p) => lowestLevel(p),
  },
  {
    title: "Cape collector",
    reason: "Most skills at 99+",
    value: (p) => levelCount(p, 99),
  },
  {
    title: "True master",
    reason: "Most skills at 120",
    value: (p) => levelCount(p, 120),
  },
  {
    title: "200m club",
    reason: "Most skills at 200m XP",
    value: (p) => achievementSummary(p)?.at200m,
  },
  {
    title: "Battle-hardened",
    reason: "Most combat XP",
    value: (p) => categoryXp(p, "Combat"),
  },
  {
    title: "Master gatherer",
    reason: "Most gathering XP",
    value: (p) => categoryXp(p, "Gathering"),
  },
  {
    title: "Master artisan",
    reason: "Most artisan XP",
    value: (p) => categoryXp(p, "Artisan"),
  },
  {
    title: "Jack of all trades",
    reason: "Most support XP",
    value: (p) => categoryXp(p, "Support"),
  },
  {
    title: "Elite skiller",
    reason: "Most elite skill XP",
    value: (p) => categoryXp(p, "Elite"),
  },
  {
    title: "Slayer master",
    reason: "Most Slayer XP",
    value: (p) => skillXp(p, "Slayer"),
  },
  {
    title: "Necromancer",
    reason: "Most Necromancy XP",
    value: (p) => skillXp(p, "Necromancy"),
  },
  {
    title: "Archaeologist",
    reason: "Most Archaeology XP",
    value: (p) => skillXp(p, "Archaeology"),
  },
  {
    title: "Inventor",
    reason: "Most Invention XP",
    value: (p) => skillXp(p, "Invention"),
  },
  {
    title: "Dungeon delver",
    reason: "Most Dungeoneering XP",
    value: (p) => skillXp(p, "Dungeoneering"),
  },
  {
    title: "Treasure hunter",
    reason: "Most elite and master clues",
    value: (p) =>
      activity(p, (n) => /^Clue Scrolls \((elite|master)\)/.test(n))?.reduce(
        (s, a) => s + (a.score ?? 0),
        0,
      ),
  },
  {
    title: "Quest juggler",
    reason: "Most quests in progress",
    value: (p) =>
      p.questProgress?.records.filter((r) => r.status === "STARTED").length,
  },
];

function lowestLevel(p: Profile) {
  const levels = Object.values(p.hiscoresLevels ?? {});
  return levels.length ? Math.min(...levels) : undefined;
}
function levelCount(p: Profile, at: number) {
  const levels = Object.values(p.hiscoresLevels ?? {});
  return levels.length ? levels.filter((l) => l >= at).length : undefined;
}
function categoryXp(p: Profile, category: string) {
  if (!p.statistics) return undefined;
  return SKILLS.filter((s) => s.category === category).reduce(
    (sum, s) => sum + (skillXp(p, s.name) ?? 0),
    0,
  );
}

/** How many titles each player shows. */
const TITLES_SHOWN = 2;

/**
 * Up to two titles per player, each held by them alone: the highest-priority titles they lead
 * outright. A player leading nothing gets a specialist title when one skill holds over half
 * their XP, else "Rising adventurer". Nobody leads with a zero or a tie. `title` and `reason`
 * describe the first title; `titles` lists all shown.
 */
export function playerTitles(profiles: readonly Profile[]): {
  title: string;
  reason: string;
  titles: { title: string; reason: string }[];
}[] {
  const won = profiles.map(() => [] as { title: string; reason: string }[]);
  for (const t of TITLES) {
    const s = statStandings(profiles.map(t.value), t.lowerIsBetter);
    const i = s.findIndex((x) => x.best && !x.tied);
    if (i !== -1 && (t.lowerIsBetter || t.value(profiles[i])! > 0))
      won[i].push({ title: t.title, reason: t.reason });
  }
  return profiles.map((p, i) => {
    if (won[i].length) {
      const titles = won[i].slice(0, TITLES_SHOWN);
      return { ...titles[0], titles };
    }
    const fallback = fallbackTitle(p);
    return { ...fallback, titles: [fallback] };
  });
}

function fallbackTitle(p: Profile): { title: string; reason: string } {
  const top = topSkillShare(p.statistics);
  return top && top.share > 0.5
    ? {
        title: `${top.skill} specialist`,
        reason: `${Math.round(top.share * 100)}% of their XP is ${top.skill}`,
      }
    : { title: "Rising adventurer", reason: "Doesn't lead a category yet" };
}

/** Catalogue quests a player could start now; undefined without public quest data. */
export function readyQuestCount(
  profile: Profile | undefined,
  quests: readonly QuestRecord[],
  questsById: ReadonlyMap<string, QuestRecord>,
): number | undefined {
  if (!profile?.questProgress) return undefined;
  return quests.filter(
    (q) =>
      memberQuestState({ title: q.name }, q, profile, questsById).kind ===
      "ready",
  ).length;
}

export interface QuestGap {
  title: string;
  questPoints: number;
  members: boolean;
  /** Jagex's difficulty, 0 (novice) upwards. */
  difficulty: number;
  /** Indexes of the compared players who completed it. */
  doneBy: number[];
  /** Indexes of the compared players who started it. */
  startedBy: number[];
}

/**
 * Per player, the quests at least one other player completed and they did not. Players
 * without public quest data get undefined and count for nobody; fewer than two with data
 * gives undefined. Lists are in title order.
 */
export function questGaps(
  profiles: readonly (Profile | undefined)[],
): (QuestGap[] | undefined)[] | undefined {
  const logs = profiles.map((p) => p?.questProgress?.records);
  if (logs.filter(Boolean).length < 2) return undefined;
  const byKey = new Map<string, QuestGap>();
  logs.forEach((records, i) => {
    for (const r of records ?? []) {
      const key = questTitleKey(r.title);
      let gap = byKey.get(key);
      if (!gap) {
        gap = {
          title: r.title,
          questPoints: r.questPoints,
          members: r.members,
          difficulty: r.difficulty,
          doneBy: [],
          startedBy: [],
        };
        byKey.set(key, gap);
      }
      if (r.status === "COMPLETED") gap.doneBy.push(i);
      else if (r.status === "STARTED") gap.startedBy.push(i);
    }
  });
  const all = [...byKey.values()].sort((x, y) =>
    x.title.localeCompare(y.title, "en"),
  );
  return logs.map(
    (records, i) =>
      records && all.filter((g) => g.doneBy.length && !g.doneBy.includes(i)),
  );
}

export interface SkillStanding {
  name: string;
  /** Published level; undefined when unrecorded, never 0. */
  level: number | undefined;
  /** Holds the highest published level; ties all hold it. */
  top: boolean;
  /** Levels below the highest; undefined unless two players publish the skill. */
  behind: number | undefined;
}

/** Each player's published level in a skill, the shared highlight and how far each trails the leader. */
export function skillStandings(
  players: readonly ComparedPlayer[],
  skill: string,
): SkillStanding[] {
  const { highest, known, leaders } = groupSkillSummary(players, skill);
  return players.map(({ member, profile }) => {
    const level = profile?.hiscoresLevels?.[skill];
    return {
      name: member.name,
      level,
      top: leaders.includes(member.name),
      behind:
        level !== undefined && highest !== undefined && known >= 2
          ? highest - level
          : undefined,
    };
  });
}

/**
 * Four-letter column labels. Names that would share one drop the prefix
 * they have in common, so "GIM Alba" and "GIM Bran" read ALBA and BRAN.
 */
export function shortLabels(names: readonly string[]): string[] {
  const four = (name: string) => name.trim().slice(0, 4).toUpperCase();
  return names.map((name) => {
    const clashes = names.filter((other) => four(other) === four(name));
    if (clashes.length < 2) return four(name);
    let common = 0;
    while (
      clashes.every(
        (other) =>
          other.length > common &&
          other[common].toLowerCase() === clashes[0][common].toLowerCase(),
      )
    )
      common++;
    return four(name.slice(common)) || four(name);
  });
}

export function groupPlayers(
  group: GroupLookup,
  profiles: readonly Profile[],
): GroupPlayer[] {
  const byName = new Map(
    profiles
      .filter((p) => p.source === "hiscores")
      .map((p) => [keyOf(p.name), p]),
  );
  return group.members.map((member) => ({
    member,
    profile: byName.get(keyOf(member.name)),
  }));
}

export function groupSkillSummary(
  players: readonly ComparedPlayer[],
  skill: string,
) {
  let highest: number | undefined;
  let known = 0;
  let top: ComparedPlayer[] = [];
  for (const player of players) {
    const level = player.profile?.hiscoresLevels?.[skill];
    if (level === undefined) continue;
    known++;
    if (highest === undefined || level > highest) {
      highest = level;
      top = [player];
    } else if (level === highest) top.push(player);
  }
  // At the same level, more XP leads.
  const leaders = mostXp(top, (p) => skillXp(p.profile, skill)).map(
    (p) => p.member.name,
  );
  return { highest, known, leaders };
}

export interface GapPlayer {
  name: string;
  level: number;
  xp?: number;
}

export interface SkillGap {
  skill: string;
  /** Published XP spread; absent unless every listed player publishes XP. */
  xpGap?: number;
  levelGap: number;
  /** Every player with a published level, in player order. */
  players: GapPlayer[];
}

/**
 * Compare roster: a click adds a player (replacing the third when three are
 * picked) or removes a picked one, never leaving fewer than two.
 */
export function togglePick(picked: readonly string[], id: string): string[] {
  if (picked.includes(id))
    return picked.length > 2 ? picked.filter((p) => p !== id) : [...picked];
  return picked.length < 3 ? [...picked, id] : [...picked.slice(0, 2), id];
}

const spread = (values: number[]) => Math.max(...values) - Math.min(...values);

/** Each player's published level and XP in a skill, in player order; undefined without a level. */
export function publishedIn(
  players: readonly ComparedPlayer[],
  skill: string,
): (GapPlayer | undefined)[] {
  return players.map(({ member, profile }) => {
    const level = profile?.hiscoresLevels?.[skill];
    if (level === undefined) return undefined;
    const xp = profile?.statistics?.skills?.[skill]?.xp;
    return { name: member.name, level, ...(xp === undefined ? {} : { xp }) };
  });
}

/** A player's published XP per skill, in `order`, skipping zero; undefined without XP data. */
export function xpBySkill(
  profile: Pick<Profile, "statistics"> | undefined,
  order: readonly string[],
): { total: number; skills: { skill: string; xp: number }[] } | undefined {
  const skills = order.flatMap((skill) => {
    const xp = profile?.statistics?.skills?.[skill]?.xp;
    return xp ? [{ skill, xp }] : [];
  });
  if (!skills.length) return undefined;
  return { total: skills.reduce((sum, s) => sum + s.xp, 0), skills };
}

/**
 * "game" order; widest XP "gap" or "level-gap" first; `trails:<index>` for that
 * player's deepest deficits first; `leads:<index>` for their widest leads first.
 */
export type SkillSort =
  "game" | "gap" | "level-gap" | `trails:${number}` | `leads:${number}`;

/**
 * Skill names in the chosen order. Gaps and margins count in XP when every
 * player with a level publishes XP, else in levels after the XP ones; skills
 * with no gap or margin keep game order at the end.
 */
export function sortSkills(
  players: readonly ComparedPlayer[],
  skills: readonly string[],
  sort: SkillSort,
): string[] {
  if (sort === "game") return [...skills];
  // [XP measure, level measure]; only one is used, the other stays -1.
  const key = (skill: string): [number, number] => {
    const all = publishedIn(players, skill);
    const known = all.flatMap((p) => (p ? [p] : []));
    const byXp = known.every((k) => k.xp !== undefined);
    if (sort === "gap" || sort === "level-gap") {
      if (known.length < 2) return [-1, -1];
      const levelGap = spread(known.map((k) => k.level));
      if (sort === "level-gap") return [-1, levelGap];
      return byXp ? [spread(known.map((k) => k.xp!)), -1] : [-1, levelGap];
    }
    const [kind, at] = sort.split(":");
    const mine = all[Number(at)];
    const others = known.filter((k) => k !== mine);
    if (!mine || !others.length) return [-1, -1];
    if (kind === "leads")
      return byXp
        ? [mine.xp! - Math.max(...others.map((o) => o.xp!)), -1]
        : [-1, mine.level - Math.max(...others.map((o) => o.level))];
    return byXp
      ? [Math.max(...known.map((k) => k.xp!)) - mine.xp!, -1]
      : [-1, Math.max(...known.map((k) => k.level)) - mine.level];
  };
  const rank = (n: number) => (n > 0 ? n : -1);
  // Array.sort is stable, so equal keys keep the in-game order.
  return skills
    .map((skill) => ({ skill, key: key(skill) }))
    .sort(
      (a, b) =>
        rank(b.key[0]) - rank(a.key[0]) || rank(b.key[1]) - rank(a.key[1]),
    )
    .map((k) => k.skill);
}

/**
 * Published spreads, widest XP gap first, then skills missing someone's XP by
 * level gap. `skills` order is the in-game tie-break.
 */
export function widestGaps(
  players: readonly ComparedPlayer[],
  skills: readonly string[],
  limit = Infinity,
): SkillGap[] {
  const gaps: SkillGap[] = [];
  for (const skill of skills) {
    const known = publishedIn(players, skill).flatMap((p) => (p ? [p] : []));
    if (known.length < 2) continue;
    const levelGap = spread(known.map((k) => k.level));
    const xpGap = known.every((k) => k.xp !== undefined)
      ? spread(known.map((k) => k.xp!))
      : undefined;
    if (!levelGap && !xpGap) continue;
    gaps.push({
      skill,
      ...(xpGap === undefined ? {} : { xpGap }),
      levelGap,
      players: known,
    });
  }
  // Array.sort is stable, so equal gaps keep the in-game order.
  return gaps
    .sort(
      (a, b) => (b.xpGap ?? -1) - (a.xpGap ?? -1) || b.levelGap - a.levelGap,
    )
    .slice(0, limit);
}
