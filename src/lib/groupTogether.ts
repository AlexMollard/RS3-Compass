import type { Profile, QuestRecord } from "../data.ts";
import type { BossRecord } from "../bossTypes.ts";
import { GROUP_SECTIONS } from "../questPlan.ts";
import { bossStatus, ladder, meetsTier } from "./bossLadder.ts";
import { blockerText, memberQuestState } from "./questPlanStatus.ts";

export interface TogetherMember {
  name: string;
  profile?: Profile;
}

/** Someone who stands between the group and a boss or quest, and why. */
export interface Short {
  name: string;
  need: string;
}

export interface BossTogether {
  /** Bosses every member is ready for: ones with unique drops first, hardest first. */
  everyone: BossRecord[];
  /** Bosses one or two members are short on, closest first. */
  near: { boss: BossRecord; short: Short[] }[];
}

const NEAR = 2;

/** A boss quest requirement can't be judged for someone without a public quest log. */
function standing(profile: Profile, boss: BossRecord) {
  const status = bossStatus(profile, boss);
  return status.kind === "quest" && !profile.questProgress
    ? ({ kind: "unknown", text: status.text } as const)
    : status;
}

/**
 * Boss readiness across the group, from the same check the boss ladder uses. A boss is
 * skipped when any member's standing is unknown, so nobody is blamed without data.
 */
export function bossesTogether(
  members: readonly TogetherMember[],
  bosses: readonly BossRecord[],
  useful: (boss: BossRecord) => boolean = () => true,
): BossTogether {
  const everyone: BossRecord[] = [];
  const near: BossTogether["near"] = [];
  if (!members.length || members.some((m) => !m.profile))
    return { everyone, near };
  for (const boss of ladder(bosses)) {
    const states = members.map((m) => standing(m.profile!, boss));
    if (states.some((s) => s.kind === "unknown")) continue;
    const short = members.flatMap((m, i) =>
      states[i].kind === "ready"
        ? []
        : [{ name: m.name, need: need(states[i].text) }],
    );
    if (!short.length) everyone.push(boss);
    else if (short.length <= NEAR) near.push({ boss, short });
  }
  everyone.reverse().sort((a, b) => Number(useful(b)) - Number(useful(a)));
  // Stable sort keeps the ladder order inside each count.
  near.sort((a, b) => a.short.length - b.short.length);
  return { everyone, near };
}

/** Turns a status line into the thing the member lacks, so "<name> needs <need>" reads. */
const need = (text: string) =>
  text
    .replace(/^(Needs|After|Around) /, "")
    .replace(/^Members only$/, "membership");

const GROUP_ORDER = new Map(
  GROUP_SECTIONS.flatMap((s) => s.quests)
    .flatMap((q) => (q.id ? [q.id] : []))
    .map((id, index) => [id, index]),
);
export const isGroupQuest = (quest: QuestRecord) => GROUP_ORDER.has(quest.id);
/** Group plan quests first, in plan order; everything else keeps its order. */
const planRank = (quest: QuestRecord) =>
  GROUP_ORDER.get(quest.id) ?? GROUP_ORDER.size;

export interface QuestTogether {
  /** Someone has started it, nobody has finished, and the rest are ready or started. */
  resume: { quest: QuestRecord; started: string[] }[];
  /** Nobody has started these and every member could start now. */
  ready: QuestRecord[];
  /** Nobody has done these and exactly one member is blocked. */
  blocked: { quest: QuestRecord; short: Short }[];
}

/**
 * Quests nobody has done, split by whether the group could do them together. Uses the
 * quest plan's per-member state, so members without a public quest log are skipped.
 */
export function questsTogether(
  members: readonly TogetherMember[],
  quests: readonly QuestRecord[],
): QuestTogether {
  const resume: QuestTogether["resume"] = [];
  const ready: QuestRecord[] = [];
  const blocked: QuestTogether["blocked"] = [];
  const byId = new Map(quests.map((q) => [q.id, q]));
  if (!members.length) return { resume, ready, blocked };
  for (const quest of quests) {
    const plan = { id: quest.id, title: quest.name };
    const states = members.map((m) =>
      memberQuestState(plan, quest, m.profile, byId),
    );
    if (states.some((s) => s.kind === "done" || s.kind === "unknown")) continue;
    const stuck = states.flatMap((s, i) => (s.kind === "blocked" ? [i] : []));
    if (!stuck.length) {
      const started = members.flatMap((m, i) =>
        states[i].kind === "started" ? [m.name] : [],
      );
      if (started.length) resume.push({ quest, started });
      else ready.push(quest);
    } else if (stuck.length === 1) {
      const state = states[stuck[0]];
      if (state.kind === "blocked")
        blocked.push({
          quest,
          short: {
            name: members[stuck[0]].name,
            need: blockerText(state).replace(
              /^Jagex says .*/,
              "its requirements",
            ),
          },
        });
    }
  }
  resume.sort(
    (a, b) =>
      planRank(a.quest) - planRank(b.quest) ||
      b.started.length - a.started.length,
  );
  ready.sort((a, b) => planRank(a) - planRank(b));
  return { resume, ready, blocked };
}

export interface Blocker {
  name: string;
  need: string;
  kind: "boss" | "quest";
  id: string;
  target: string;
}

/** Ranks an unfinished earlier quest behind any number of missing levels. */
const QUEST_GAP = 1000;

/**
 * Per member, the smallest thing that only they are missing: levels first, by how many,
 * then a single earlier quest. Only known shortfalls count; a member with none is left out.
 */
export function closestBlockers(
  members: readonly TogetherMember[],
  quests: readonly QuestRecord[],
  bosses: readonly BossRecord[],
): Blocker[] {
  type Candidate = Blocker & { gap: number; rank: number };
  const found: Candidate[] = [];
  if (!members.length || members.some((m) => !m.profile)) return [];
  const byId = new Map(quests.map((q) => [q.id, q]));
  const missing = (levels: { skill: string; short: number }[]) =>
    levels.map((l) => `${l.short} more ${l.skill}`).join(" and ");
  for (const quest of quests) {
    const plan = { id: quest.id, title: quest.name };
    const states = members.map((m) =>
      memberQuestState(plan, quest, m.profile, byId),
    );
    if (states.some((s) => s.kind === "done" || s.kind === "unknown")) continue;
    const stuck = states.flatMap((s, i) => (s.kind === "blocked" ? [i] : []));
    if (stuck.length !== 1) continue;
    const state = states[stuck[0]];
    if (state.kind !== "blocked") continue;
    const levels = state.levels.map((l) => ({
      skill: l.skill,
      short: l.need - l.have,
    }));
    const earlier = [...state.quests, ...(state.later ?? [])];
    // Levels and quests together, or Jagex's bare flag, have no single measurable gap.
    if (levels.length ? earlier.length : earlier.length !== 1) continue;
    found.push({
      name: members[stuck[0]].name,
      need: levels.length ? missing(levels) : earlier[0],
      kind: "quest",
      id: quest.id,
      target: quest.name,
      gap: levels.length
        ? levels.reduce((sum, l) => sum + l.short, 0)
        : QUEST_GAP,
      rank: planRank(quest),
    });
  }
  for (const boss of bosses) {
    const states = members.map((m) => standing(m.profile!, boss));
    if (states.some((s) => s.kind === "unknown")) continue;
    const stuck = states.flatMap((s, i) => (s.kind === "ready" ? [] : [i]));
    if (stuck.length !== 1 || states[stuck[0]].kind !== "skill") continue;
    const { levels } = members[stuck[0]].profile!;
    const unmet = boss.requirements.flatMap((r) =>
      r.kind === "skill" && (levels[r.skill] ?? r.level) < r.level
        ? [{ skill: r.skill, level: r.level, short: r.level - levels[r.skill] }]
        : [],
    );
    const raised = { ...levels };
    for (const u of unmet) raised[u.skill] = u.level;
    // Meeting the requirement must be enough; otherwise it isn't the thing in the way.
    if (!unmet.length || !meetsTier(raised, boss.tier)) continue;
    found.push({
      name: members[stuck[0]].name,
      need: missing(unmet),
      kind: "boss",
      id: boss.id,
      target: boss.name,
      gap: unmet.reduce((sum, u) => sum + u.short, 0),
      // Behind quests of the same gap.
      rank: GROUP_ORDER.size + 1,
    });
  }
  found.sort(
    (a, b) =>
      a.gap - b.gap || a.rank - b.rank || a.target.localeCompare(b.target),
  );
  return members.flatMap((m) => {
    const best = found.find((c) => c.name === m.name);
    if (!best) return [];
    const { gap: _gap, rank: _rank, ...blocker } = best;
    return [blocker];
  });
}

export interface Pick {
  label: string;
  kind: "boss" | "quest";
  id: string;
  name: string;
}

/** The best of each list, in the Tonight view's order, for the home page. */
export function tonightPicks(
  quests: QuestTogether,
  bosses: BossTogether,
): Pick[] {
  const pick = (
    label: string,
    kind: Pick["kind"],
    item: { id: string; name: string } | undefined,
  ) => (item ? [{ label, kind, id: item.id, name: item.name }] : []);
  return [
    ...pick("Pick up", "quest", quests.resume[0]?.quest),
    ...pick("Ready now", "quest", quests.ready[0]),
    ...pick("Boss", "boss", bosses.everyone[0]),
  ];
}
