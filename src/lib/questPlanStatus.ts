import type { Profile, QuestRecord } from "../data.ts";
import type { PlanQuest } from "../questPlan.ts";
import { questTitleKey } from "./playerProgress.ts";

/** What stands between one player and a quest, from the catalogue's requirements. */
export interface Blockers {
  /** Published levels below a required level; unpublished levels are not counted. */
  levels: { skill: string; have: number; need: number }[];
  /** Names of unfinished earlier quests to do next: none of them waits on another one listed. */
  quests: string[];
  /** Unfinished earlier quests that wait on one in `quests`; absent when there are none. */
  later?: string[];
}

export type MemberQuestState =
  | { kind: "done" }
  /** `levels` is set when they are below a requirement, so can't carry on yet. */
  | { kind: "started"; levels?: Blockers["levels"] }
  | { kind: "ready" }
  | ({ kind: "blocked" } & Blockers)
  /** No public quest data, or Jagex does not list the quest for this player. */
  | { kind: "unknown" };

/** "split": some players have finished a quest the group meant to do together. */
export type GroupVerdict = "done" | "split" | "ready" | "waiting" | "unknown";

type Records = NonNullable<Profile["questProgress"]>["records"];
/** Group views ask about hundreds of quests per log, so each log is indexed once. */
const INDEXES = new WeakMap<Records, Map<string, Records[number]>>();

function indexByTitle(records: Records) {
  let index = INDEXES.get(records);
  if (!index) {
    index = new Map(records.map((r) => [questTitleKey(r.title), r]));
    INDEXES.set(records, index);
  }
  return index;
}

/**
 * One player's standing on a quest. A quest ticked in Compass is done; otherwise their
 * quest log decides done and started. Ready also
 * needs published levels that meet the catalogue's requirements, because Jagex's eligible
 * flag counts boostable levels as met (Family Crest's boostable Magic 59 shows eligible at
 * 47 Magic).
 */
export function memberQuestState(
  plan: PlanQuest,
  quest: QuestRecord | undefined,
  profile: Profile | undefined,
  questsById: ReadonlyMap<string, QuestRecord>,
): MemberQuestState {
  const records = profile?.questProgress?.records;
  if (!records) return { kind: "unknown" };
  const byTitle = indexByTitle(records);
  const record = byTitle.get(questTitleKey(quest?.name ?? plan.title));
  if (!record) return { kind: "unknown" };
  const ticked = (id: string | undefined) =>
    !!id && !!profile.completedQuests?.includes(id);
  if (record.status === "COMPLETED" || ticked(quest?.id ?? plan.id))
    return { kind: "done" };
  const levels: Blockers["levels"] = [];
  const published = profile?.hiscoresLevels ?? {};
  for (const { skill, level: need, recommended } of quest?.requirements ?? []) {
    const have = published[skill];
    if (!recommended && have !== undefined && have < need)
      levels.push({ skill, have, need });
  }
  if (record.status === "STARTED")
    return levels.length ? { kind: "started", levels } : { kind: "started" };
  // Jagex's flag does cover earlier quests and quest points, so trust it for those.
  if (record.eligible)
    return levels.length
      ? { kind: "blocked", levels, quests: [] }
      : { kind: "ready" };
  const missing = (quest?.questRequirements ?? []).filter((id) => {
    const earlier = questsById.get(id);
    return (
      earlier &&
      !ticked(id) &&
      byTitle.get(questTitleKey(earlier.name))?.status !== "COMPLETED"
    );
  });
  // A missing quest that needs another missing one waits behind it, so it is listed as later.
  const waits = (id: string) => {
    const tree = requirementTree(id, questsById);
    return missing.some((other) => other !== id && tree.has(other));
  };
  const name = (id: string) => questsById.get(id)!.name;
  const later = missing.filter(waits).map(name);
  const quests = missing.filter((id) => !waits(id)).map(name);
  return {
    kind: "blocked",
    levels,
    quests,
    ...(later.length ? { later } : {}),
  };
}

function requirementTree(
  id: string,
  questsById: ReadonlyMap<string, QuestRecord>,
  seen = new Set<string>(),
): Set<string> {
  for (const r of questsById.get(id)?.questRequirements ?? [])
    if (!seen.has(r)) {
      seen.add(r);
      requirementTree(r, questsById, seen);
    }
  return seen;
}

/**
 * The group's standing: done when everyone is, split when only some are, waiting while
 * anyone is blocked, unknown when someone's data is missing and nobody is blocked,
 * otherwise ready.
 */
export function groupVerdict(
  states: readonly MemberQuestState[],
): GroupVerdict {
  if (!states.length) return "unknown";
  if (states.every((s) => s.kind === "done")) return "done";
  if (states.some((s) => s.kind === "done")) return "split";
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
