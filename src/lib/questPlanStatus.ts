import type { Profile, QuestRecord } from "../data.ts";
import type { PlanQuest } from "../questPlan.ts";
import { questTitleKey } from "./playerProgress.ts";

/** What stands between one player and a quest, from the catalogue's requirements. */
export interface Blockers {
  /** Published levels below a required level; unpublished levels are not counted. */
  levels: { skill: string; have: number; need: number }[];
  /** Names of earlier quests Jagex does not list as completed. */
  quests: string[];
}

export type MemberQuestState =
  | { kind: "done" }
  | { kind: "started" }
  | { kind: "ready" }
  | ({ kind: "blocked" } & Blockers)
  /** No public quest data, or Jagex does not list the quest for this player. */
  | { kind: "unknown" };

export type GroupVerdict = "done" | "ready" | "waiting" | "unknown";

/**
 * One player's standing on a quest, from public Jagex data only: their quest log decides
 * done, started and ready; the catalogue only explains why a player is not ready yet.
 */
export function memberQuestState(
  plan: PlanQuest,
  quest: QuestRecord | undefined,
  profile: Profile | undefined,
  questsById: ReadonlyMap<string, QuestRecord>,
): MemberQuestState {
  const records = profile?.questProgress?.records;
  if (!records) return { kind: "unknown" };
  const byTitle = new Map(records.map((r) => [questTitleKey(r.title), r]));
  const record = byTitle.get(questTitleKey(quest?.name ?? plan.title));
  if (!record) return { kind: "unknown" };
  if (record.status === "COMPLETED") return { kind: "done" };
  if (record.status === "STARTED") return { kind: "started" };
  if (record.eligible) return { kind: "ready" };
  const levels: Blockers["levels"] = [];
  const published = profile?.hiscoresLevels ?? {};
  for (const { skill, level: need, recommended } of quest?.requirements ?? []) {
    const have = published[skill];
    if (!recommended && have !== undefined && have < need)
      levels.push({ skill, have, need });
  }
  const quests = (quest?.questRequirements ?? []).flatMap((id) => {
    const earlier = questsById.get(id);
    if (!earlier) return [];
    return byTitle.get(questTitleKey(earlier.name))?.status === "COMPLETED"
      ? []
      : [earlier.name];
  });
  return { kind: "blocked", levels, quests };
}

/**
 * The group's standing: done when everyone is, waiting while anyone is blocked, unknown
 * when someone's data is missing and nobody is blocked, otherwise ready.
 */
export function groupVerdict(
  states: readonly MemberQuestState[],
): GroupVerdict {
  if (!states.length) return "unknown";
  if (states.every((s) => s.kind === "done")) return "done";
  if (states.some((s) => s.kind === "blocked")) return "waiting";
  if (states.some((s) => s.kind === "unknown")) return "unknown";
  return "ready";
}

/** A blocked player's reasons in one short line, levels first. */
export function blockerText(state: Blockers): string {
  const parts = [
    ...state.levels.map((l) => `${l.skill} ${l.have}/${l.need}`),
    ...state.quests,
  ];
  return parts.length ? parts.join(", ") : "Jagex says requirements not met";
}
