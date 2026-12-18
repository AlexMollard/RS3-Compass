import type { Profile, QuestRecord } from "../data.ts";
import type { BossRecord } from "../bossTypes.ts";
import { bossStatus, ladder } from "./bossLadder.ts";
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
  /** Bosses every member is ready for, easiest first. */
  everyone: BossRecord[];
  /** Bosses one or two members are short on, closest first. */
  near: { boss: BossRecord; short: Short[] }[];
}

const NEAR = 2;

/**
 * Boss readiness across the group, from the same check the boss ladder uses. A boss is
 * skipped when any member's standing is unknown, so nobody is blamed without data.
 */
export function bossesTogether(
  members: readonly TogetherMember[],
  bosses: readonly BossRecord[],
): BossTogether {
  const everyone: BossRecord[] = [];
  const near: BossTogether["near"] = [];
  if (!members.length || members.some((m) => !m.profile))
    return { everyone, near };
  for (const boss of ladder(bosses)) {
    const states = members.map((m) => bossStatus(m.profile!, boss));
    if (states.some((s) => s.kind === "unknown")) continue;
    const short = members.flatMap((m, i) =>
      states[i].kind === "ready"
        ? []
        : [{ name: m.name, need: need(states[i].text) }],
    );
    if (!short.length) everyone.push(boss);
    else if (short.length <= NEAR) near.push({ boss, short });
  }
  // Stable sort keeps the ladder order inside each count.
  near.sort((a, b) => a.short.length - b.short.length);
  return { everyone, near };
}

/** Turns a status line into the thing the member lacks, so "<name> needs <need>" reads. */
const need = (text: string) =>
  text
    .replace(/^(Needs|After|Around) /, "")
    .replace(/^Members only$/, "membership");

export interface QuestTogether {
  /** Nobody has done these and every member could start now. */
  ready: QuestRecord[];
  /** Nobody has done these and exactly one member is blocked. */
  blocked: { quest: QuestRecord; short: Short }[];
}

/**
 * Quests nobody has done, split by whether the group could start together. Uses the
 * quest plan's per-member state, so members without a public quest log are skipped.
 */
export function questsTogether(
  members: readonly TogetherMember[],
  quests: readonly QuestRecord[],
): QuestTogether {
  const ready: QuestRecord[] = [];
  const blocked: QuestTogether["blocked"] = [];
  const byId = new Map(quests.map((q) => [q.id, q]));
  if (!members.length) return { ready, blocked };
  for (const quest of quests) {
    const plan = { id: quest.id, title: quest.name };
    const states = members.map((m) =>
      memberQuestState(plan, quest, m.profile, byId),
    );
    if (states.some((s) => s.kind === "done" || s.kind === "unknown")) continue;
    const stuck = states.flatMap((s, i) => (s.kind === "blocked" ? [i] : []));
    if (!stuck.length) {
      // A started quest is not "start now": someone is already ahead.
      if (states.every((s) => s.kind === "ready")) ready.push(quest);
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
  return { ready, blocked };
}
