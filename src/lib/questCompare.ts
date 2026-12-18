import type { Profile } from "../data.ts";
import type { PlayerQuest } from "./playerTypes.ts";
import { questTitleKey } from "./playerProgress.ts";
import type { MemberQuestState } from "./questPlanStatus.ts";

/** One quest across the compared players' quest logs. */
export interface QuestLine {
  title: string;
  questPoints: number;
  members: boolean;
  /** Each compared player's log status; undefined without public quest data or when Jagex doesn't list it. */
  status: (PlayerQuest["status"] | undefined)[];
  /** Indexes of the players who completed it. */
  doneBy: number[];
}

/** Every quest in any compared player's log, by title; undefined unless two players publish quest data. */
export function questLines(
  profiles: readonly (Profile | undefined)[],
): QuestLine[] | undefined {
  const logs = profiles.map((p) => p?.questProgress?.records);
  if (logs.filter(Boolean).length < 2) return undefined;
  const byKey = new Map<string, QuestLine>();
  logs.forEach((records, i) => {
    for (const r of records ?? []) {
      const key = questTitleKey(r.title);
      let line = byKey.get(key);
      if (!line) {
        line = {
          title: r.title,
          questPoints: r.questPoints,
          members: r.members,
          status: profiles.map(() => undefined),
          doneBy: [],
        };
        byKey.set(key, line);
      }
      line.status[i] = r.status;
      if (r.status === "COMPLETED") line.doneBy.push(i);
    }
  });
  return [...byKey.values()].sort((x, y) =>
    x.title.localeCompare(y.title, "en"),
  );
}

export type OverlapSet = "all" | "some" | "none";

/** Which overlap segment a quest falls in, counting only players with quest data. */
export function overlapOf(
  line: QuestLine,
  withData: readonly number[],
): OverlapSet {
  const done = line.doneBy.filter((i) => withData.includes(i)).length;
  return done === 0 ? "none" : done === withData.length ? "all" : "some";
}

export function overlapCounts(
  lines: readonly QuestLine[],
  withData: readonly number[],
) {
  const counts: Record<OverlapSet, number> = { all: 0, some: 0, none: 0 };
  for (const line of lines) counts[overlapOf(line, withData)]++;
  return counts;
}

const canStart = (s: MemberQuestState) =>
  s.kind === "ready" || s.kind === "started";

export interface Waiting {
  line: QuestLine;
  /** The one blocked player. */
  player: number;
  state: Extract<MemberQuestState, { kind: "blocked" }>;
}

/**
 * Quests none of the players with data have finished: those every one of them can start,
 * and those only one of them is blocked on. `states[q][i]` is player i's state on lines[q].
 */
export function togetherQuests(
  lines: readonly QuestLine[],
  states: readonly (readonly (MemberQuestState | undefined)[])[],
  withData: readonly number[],
) {
  const ready: QuestLine[] = [];
  const waiting: Waiting[] = [];
  lines.forEach((line, q) => {
    if (line.doneBy.length) return;
    const mine = withData.map((i) => states[q][i]);
    if (mine.some((s) => !s || s.kind === "unknown" || s.kind === "done"))
      return;
    const blocked = withData.filter((_, k) => mine[k]!.kind === "blocked");
    if (!blocked.length) ready.push(line);
    else if (blocked.length === 1 && withData.length > 1)
      waiting.push({
        line,
        player: blocked[0],
        state: states[q][blocked[0]] as Waiting["state"],
      });
  });
  const byQp = (x: QuestLine, y: QuestLine) =>
    y.questPoints - x.questPoints || x.title.localeCompare(y.title, "en");
  ready.sort(byQp);
  waiting.sort((x, y) => byQp(x.line, y.line));
  return { ready, waiting };
}

/** Quests someone has done that another player can start now: the doers can guide. */
export function guideQuests(
  lines: readonly QuestLine[],
  states: readonly (readonly (MemberQuestState | undefined)[])[],
  withData: readonly number[],
) {
  return lines
    .flatMap((line, q) => {
      if (!line.doneBy.length) return [];
      const ready = withData.filter(
        (i) =>
          !line.doneBy.includes(i) && states[q][i] && canStart(states[q][i]!),
      );
      return ready.length
        ? [
            {
              line,
              doers: line.doneBy.filter((i) => withData.includes(i)),
              ready,
            },
          ]
        : [];
    })
    .sort(
      (x, y) =>
        y.line.questPoints - x.line.questPoints ||
        x.line.title.localeCompare(y.line.title, "en"),
    );
}

export type NextStep =
  | {
      kind: "skill";
      skill: string;
      from: number;
      to: number;
      opens: string[];
      questPoints: number;
    }
  | { kind: "quest"; name: string; opens: string[]; questPoints: number };

/**
 * The single gap that opens the most of these quests: a quest is opened only when the gap is
 * its one blocker. A skill step aims at the level that opens the most; ties go to fewer levels
 * (finishing a quest counts as none), then more quest points. Undefined when no quest has a
 * single blocker.
 */
export function bestNextStep(
  rows: readonly {
    title: string;
    questPoints: number;
    state: MemberQuestState;
  }[],
): NextStep | undefined {
  const bySkill = new Map<
    string,
    { have: number; need: number; title: string; questPoints: number }[]
  >();
  const byQuest = new Map<string, { title: string; questPoints: number }[]>();
  for (const { title, questPoints, state } of rows) {
    if (
      state.kind !== "blocked" ||
      state.levels.length + state.quests.length !== 1
    )
      continue;
    const [level] = state.levels;
    if (level) {
      const list = bySkill.get(level.skill) ?? [];
      list.push({ have: level.have, need: level.need, title, questPoints });
      bySkill.set(level.skill, list);
    } else {
      const list = byQuest.get(state.quests[0]) ?? [];
      list.push({ title, questPoints });
      byQuest.set(state.quests[0], list);
    }
  }
  const candidates: (NextStep & { levels: number })[] = [];
  for (const [skill, list] of bySkill) {
    const from = Math.min(...list.map((r) => r.have));
    for (const to of new Set(list.map((r) => r.need))) {
      const opened = list.filter((r) => r.need <= to);
      candidates.push({
        kind: "skill",
        skill,
        from,
        to,
        levels: to - from,
        opens: opened.map((r) => r.title),
        questPoints: opened.reduce((sum, r) => sum + r.questPoints, 0),
      });
    }
  }
  for (const [name, list] of byQuest)
    candidates.push({
      kind: "quest",
      name,
      levels: 0,
      opens: list.map((r) => r.title),
      questPoints: list.reduce((sum, r) => sum + r.questPoints, 0),
    });
  candidates.sort(
    (x, y) =>
      y.opens.length - x.opens.length ||
      x.levels - y.levels ||
      y.questPoints - x.questPoints,
  );
  if (!candidates.length) return undefined;
  const { levels: _, ...best } = candidates[0];
  return best;
}

export type MembersFilter = "all" | "members" | "f2p";
export type QuestSort = "qp" | "name" | "difficulty";
export interface QuestFilters {
  search: string;
  members: MembersFilter;
  /** A catalogue difficulty, or "" for any. */
  difficulty: string;
  sort: QuestSort;
}

export const DIFFICULTIES = [
  "Novice",
  "Intermediate",
  "Experienced",
  "Master",
  "Grandmaster",
  "Special",
];

/** Narrows and orders quests by the toolbar's search, filters and sort. */
export function filterQuests<T>(
  items: readonly T[],
  pick: (item: T) => {
    title: string;
    questPoints: number;
    members: boolean;
    difficulty?: string;
  },
  f: QuestFilters,
): T[] {
  const needle = f.search.trim().toLowerCase();
  const rank = (d?: string) => (d ? DIFFICULTIES.indexOf(d) : -1);
  return items
    .filter((item) => {
      const q = pick(item);
      return (
        (!needle || q.title.toLowerCase().includes(needle)) &&
        (f.members === "all" || q.members === (f.members === "members")) &&
        (!f.difficulty || q.difficulty === f.difficulty)
      );
    })
    .sort((x, y) => {
      const a = pick(x);
      const b = pick(y);
      const byName = a.title.localeCompare(b.title, "en");
      if (f.sort === "name") return byName;
      if (f.sort === "difficulty")
        return rank(b.difficulty) - rank(a.difficulty) || byName;
      return b.questPoints - a.questPoints || byName;
    });
}
