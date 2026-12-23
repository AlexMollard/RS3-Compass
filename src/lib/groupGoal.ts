import type { Profile, QuestRecord } from "../data.ts";
import { GROUP_SECTIONS } from "../questPlan.ts";
import { productMakers, type ProductMakers } from "./artisanMakers.ts";
import { effectiveMode } from "./groupProgress.ts";
import type { TogetherMember } from "./groupTogether.ts";
import { supplyNeeds, type ItemSource, type SupplyNeed } from "./itemNeeds.ts";
import { questTitleKey } from "./playerProgress.ts";
import type { PlayerQuest } from "./playerTypes.ts";
import { memberQuestState } from "./questPlanStatus.ts";

export interface LevelNeed {
  skill: string;
  have: number;
  need: number;
  /** Jagex counts the quest as open below the level, so a temporary boost works. */
  boost?: boolean;
}

export interface PlayerGoal {
  name: string;
  /** "unknown": no public quest log, or Jagex does not list the goal for them. */
  state: "done" | "todo" | "unknown";
  /** The goal is members-only and their membership is not. */
  needsMembership: boolean;
  /** Quests on the way, the goal included. */
  progress?: { done: number; total: number };
  /** Highest required level per skill still short, smallest gap first. */
  levels: LevelNeed[];
  /** Required skills with no published level. */
  unknownLevels: string[];
  /** The goal's recommended levels they are under. */
  recommended: LevelNeed[];
  /** Unfinished quests, in the order to do them; the goal is last. */
  quests: QuestRecord[];
  /** Quests on the way that their log does not list. */
  unknownQuests: QuestRecord[];
  questPoints?: { have: number; need: number };
  /** The smallest level gap that needs training. */
  closest?: LevelNeed;
}

export interface NextQuest {
  quest: QuestRecord;
  /** Everyone still missing it; all of them can do it now. */
  names: string[];
  started: string[];
}

export interface GoalPlan {
  goal: QuestRecord;
  players: PlayerGoal[];
  /** Needed by everyone still working on the goal. */
  together: NextQuest[];
  /** Needed by only some of them. */
  some: NextQuest[];
}

type Log = Map<string, PlayerQuest>;

const logOf = (profile: Profile | undefined): Log | undefined =>
  profile?.questProgress &&
  new Map(
    profile.questProgress.records.map((r) => [questTitleKey(r.title), r]),
  );

/** Quest-point gates live only in the catalogue's free text. */
const pointsFor = (quest: QuestRecord) =>
  Math.max(
    0,
    ...[...(quest.preparationNotes ?? []), quest.start?.access ?? ""].map(
      (text) => Number(text.match(/^Requires (\d+) quest points/)?.[1] ?? 0),
    ),
  );

/**
 * The goal and every earlier quest, earliest first. A cycle or repeat is visited once,
 * and nothing is walked behind a quest `stop` accepts.
 */
function chain(
  goal: string,
  byId: ReadonlyMap<string, QuestRecord>,
  stop: (quest: QuestRecord) => boolean = () => false,
): QuestRecord[] {
  const seen = new Set<string>();
  const out: QuestRecord[] = [];
  const walk = (id: string) => {
    const quest = byId.get(id);
    if (!quest || seen.has(id)) return;
    seen.add(id);
    if (stop(quest)) return;
    quest.questRequirements.forEach(walk);
    out.push(quest);
  };
  walk(goal);
  return out;
}

/** Whether the player can do this quest now, judged by the quest plan's own rule. */
function canDo(
  quest: QuestRecord,
  profile: Profile,
  log: Log,
  byId: ReadonlyMap<string, QuestRecord>,
) {
  if (quest.members && effectiveMode(profile) !== "members") return false;
  // Only the records it reads: it re-indexes the whole log on every call.
  const records = [quest.id, ...quest.questRequirements].flatMap((id) => {
    const found = byId.get(id);
    const record = found && log.get(questTitleKey(found.name));
    return record ? [record] : [];
  });
  const state = memberQuestState(
    { id: quest.id, title: quest.name },
    quest,
    { ...profile, questProgress: { ...profile.questProgress!, records } },
    byId,
  );
  if (state.kind === "ready") return true;
  // A started quest may still wait on a level.
  return (
    state.kind === "started" &&
    !quest.requirements.some(
      (r) =>
        !r.recommended &&
        (profile.hiscoresLevels?.[r.skill] ?? r.level) < r.level,
    )
  );
}

function playerGoal(
  member: TogetherMember,
  goal: QuestRecord,
  all: readonly QuestRecord[],
  byId: ReadonlyMap<string, QuestRecord>,
  log: Log | undefined,
): PlayerGoal {
  const { name, profile } = member;
  const base: PlayerGoal = {
    name,
    state: "unknown",
    needsMembership: false,
    levels: [],
    unknownLevels: [],
    recommended: [],
    quests: [],
    unknownQuests: [],
  };
  const record = log?.get(questTitleKey(goal.name));
  if (!profile || !log || !record) return base;
  const progress = { done: all.length, total: all.length };
  if (record.status === "COMPLETED")
    return { ...base, state: "done", progress };

  const status = (q: QuestRecord) => log.get(questTitleKey(q.name))?.status;
  const open = chain(goal.id, byId, (q) => status(q) === "COMPLETED");
  const quests = open.filter(status);
  const unknownQuests = open.filter((q) => !status(q));
  progress.done -= open.length;

  const published = profile.hiscoresLevels ?? {};
  const levels = new Map<string, LevelNeed>();
  const unknownLevels = new Set<string>();
  for (const quest of quests) {
    const boost = log.get(questTitleKey(quest.name))!.eligible;
    for (const { skill, level: need, recommended } of quest.requirements) {
      if (recommended) continue;
      const have = published[skill];
      if (have === undefined) {
        unknownLevels.add(skill);
        continue;
      }
      if (have >= need) continue;
      const old = levels.get(skill);
      if (old && (old.need > need || (old.need === need && !old.boost)))
        continue;
      levels.set(skill, { skill, have, need, ...(boost ? { boost } : {}) });
    }
  }
  const sorted = [...levels.values()].sort(
    (a, b) =>
      a.need - a.have - (b.need - b.have) || a.skill.localeCompare(b.skill),
  );
  const recommended = goal.requirements.flatMap((r) => {
    const have = published[r.skill];
    return r.recommended &&
      have !== undefined &&
      have < r.level &&
      r.level > (levels.get(r.skill)?.need ?? 0)
      ? [{ skill: r.skill, have, need: r.level }]
      : [];
  });
  const need = Math.max(0, ...quests.map(pointsFor));
  const have = profile.questProgress!.questPoints;
  const closest = sorted.find((l) => !l.boost);
  return {
    ...base,
    state: "todo",
    needsMembership: goal.members && effectiveMode(profile) !== "members",
    progress,
    levels: sorted,
    unknownLevels: [...unknownLevels].sort(),
    recommended,
    quests,
    unknownQuests,
    ...(have < need ? { questPoints: { have, need } } : {}),
    ...(closest ? { closest } : {}),
  };
}

/** Where the group stands on one goal quest; undefined for an unknown quest id. */
export function goalPlan(
  members: readonly TogetherMember[],
  goalId: string,
  quests: readonly QuestRecord[],
): GoalPlan | undefined {
  const byId = new Map(quests.map((q) => [q.id, q]));
  const goal = byId.get(goalId);
  if (!goal) return;
  const all = chain(goalId, byId);
  const logs = members.map((m) => logOf(m.profile));
  const players = members.map((m, i) =>
    playerGoal(m, goal, all, byId, logs[i]),
  );
  // Someone without membership can't join a members goal, so they don't hold it up.
  const working = players.flatMap((p, i) =>
    p.state === "todo" && !p.needsMembership ? [i] : [],
  );
  const together: NextQuest[] = [];
  const some: NextQuest[] = [];
  for (const quest of all) {
    const needers = working.filter((i) => players[i].quests.includes(quest));
    if (
      !needers.length ||
      !needers.every((i) => canDo(quest, members[i].profile!, logs[i]!, byId))
    )
      continue;
    const next: NextQuest = {
      quest,
      names: needers.map((i) => members[i].name),
      started: needers
        .filter(
          (i) => logs[i]!.get(questTitleKey(quest.name))!.status === "STARTED",
        )
        .map((i) => members[i].name),
    };
    (needers.length === working.length ? together : some).push(next);
  }
  return { goal, players, together, some };
}

/** Big goals from the group plan that someone has not finished: the elven finales first. */
export function suggestedGoals(
  members: readonly TogetherMember[],
  quests: readonly QuestRecord[],
): QuestRecord[] {
  const byId = new Map(quests.map((q) => [q.id, q]));
  const logs = members.map((m) => logOf(m.profile));
  const ids = [
    "plagues-end",
    "the-light-within",
    ...GROUP_SECTIONS.filter((s) => s.id !== "elves").flatMap((s) =>
      s.quests.flatMap((q) => (q.id ? [q.id] : [])),
    ),
  ];
  return ids.flatMap((id) => {
    const quest = byId.get(id);
    if (!quest) return [];
    const done =
      logs.length > 0 &&
      logs.every(
        (log) => log?.get(questTitleKey(quest.name))?.status === "COMPLETED",
      );
    return done ? [] : [quest];
  });
}

export interface SupplySkill {
  need: SupplyNeed;
  makers: ProductMakers;
}

/** The levels a quest's supplies take to make, and who in the group has them. */
export function supplyMakers(
  items: readonly string[],
  sources: Readonly<Record<string, ItemSource>>,
  members: readonly TogetherMember[],
): SupplySkill[] {
  const players = members.map((m) => ({ member: m, profile: m.profile }));
  const paid = members.some(
    (m) => m.profile && effectiveMode(m.profile) === "members",
  );
  return supplyNeeds(items, sources, paid).map((need) => ({
    need,
    makers: productMakers(
      {
        skill: need.skill,
        level: need.level,
        id: need.via,
        title: need.via,
        wiki: need.via,
        image: "",
      },
      players,
    ),
  }));
}

/** One person's closest step towards the goal, in a few words. */
export function nextStep(player: PlayerGoal): string {
  if (player.state === "done") return "done";
  if (player.state === "unknown") return "unknown (no public quest data)";
  if (player.needsMembership) return "needs membership";
  const { closest, quests, levels, questPoints } = player;
  if (closest)
    return `train ${closest.skill} ${closest.have} to ${closest.need}`;
  if (questPoints)
    return `${questPoints.need - questPoints.have} more quest points`;
  if (quests.length) return `do ${quests[0].name}`;
  return levels.length ? `boost ${levels[0].skill}` : "check the quest log";
}

/** A short plain-text summary to paste into a chat. */
export function planText(plan: GoalPlan): string {
  const next = plan.together[0];
  return [
    `Goal: ${plan.goal.name}`,
    `Next together: ${next ? next.quest.name : "nothing yet"}`,
    ...plan.players.map((p) => `${p.name}: ${nextStep(p)}`),
  ].join("\n");
}
