import { QUESTS, type Profile } from "../data.ts";
import type { BossRecord, BossTier } from "../bossTypes.ts";

export const TIER_ORDER: Record<BossTier, number> = {
  Free: 0,
  Low: 1,
  Mid: 2,
  High: 3,
};

/** Recommended raw combat stat per tier (editable in one place). */
export const TIER_STATS: Record<BossTier, number> = {
  Free: 60,
  Low: 75,
  Mid: 85,
  High: 95,
};

const STAGES: Record<BossTier, string> = {
  Free: "Start here",
  Low: "Early members",
  Mid: "Mid-game",
  High: "Endgame",
};

export type BossStatus = {
  kind: "members" | "quest" | "skill" | "ready" | "levels" | "unknown";
  text: string;
  quest?: string;
};

export const stageOf = (tier: BossTier): string => STAGES[tier];

export function ladder(bosses: readonly BossRecord[]): BossRecord[] {
  return [...bosses].sort(
    (a, b) =>
      TIER_ORDER[a.tier] - TIER_ORDER[b.tier] ||
      a.level - b.level ||
      a.name.localeCompare(b.name),
  );
}

export function visibleBosses(
  profile: Profile,
  bosses: readonly BossRecord[],
): BossRecord[] {
  const ordered = ladder(bosses);
  return profile.mode === "f2p" ? ordered.filter((b) => !b.members) : ordered;
}

/**
 * Where a boss sits for previous/next: the ladder the player sees, or the full ladder
 * when the boss isn't on it (a members boss opened in F2P mode).
 */
export function ladderPosition(
  profile: Profile,
  bosses: readonly BossRecord[],
  id: string,
): {
  list: BossRecord[];
  at: number;
  previous?: BossRecord;
  next?: BossRecord;
} {
  const visible = visibleBosses(profile, bosses);
  const list = visible.some((b) => b.id === id) ? visible : ladder(bosses);
  const at = list.findIndex((b) => b.id === id);
  return {
    list,
    at,
    previous: at > 0 ? list[at - 1] : undefined,
    next: at >= 0 ? list[at + 1] : undefined,
  };
}

/** Whether the tier's stats are met, reading every unrecorded level as `missing`. */
function meets(
  levels: Record<string, number>,
  tier: BossTier,
  missing: number,
): boolean {
  const lv = (skill: string) => levels[skill] ?? missing;
  const best = Math.max(
    Math.min(lv("Attack"), lv("Strength")),
    lv("Ranged"),
    lv("Magic"),
    lv("Necromancy"),
  );
  const need = TIER_STATS[tier];
  return best >= need && lv("Constitution") >= need && lv("Defence") >= need;
}

/** True only when recorded levels prove it. */
export const meetsTier = (
  levels: Record<string, number>,
  tier: BossTier,
): boolean => meets(levels, tier, 1);

const questName = (id: string) => QUESTS.find((q) => q.id === id)?.name ?? id;

const STYLES = [["Attack", "Strength"], ["Ranged"], ["Magic"], ["Necromancy"]];

/** "Needs 60 Defence (55) and …": the recorded stats below the tier, counting only the closest style. */
function shortStats(levels: Record<string, number>, tier: BossTier): string {
  const need = TIER_STATS[tier];
  const lacking = (skills: string[]) =>
    skills.filter((s) => (levels[s] ?? need) < need);
  const gap = (skills: string[]) =>
    lacking(skills).reduce((sum, s) => sum + need - levels[s], 0);
  // An unrecorded style counts as met, so nobody is told to train a level we can't see.
  const style = STYLES.reduce((best, s) => (gap(s) < gap(best) ? s : best));
  const parts = lacking([...style, "Defence", "Constitution"]).map(
    (s) => `${need} ${s} (${levels[s]})`,
  );
  return `Needs ${new Intl.ListFormat("en-GB").format(parts)}`;
}

export function bossStatus(profile: Profile, boss: BossRecord): BossStatus {
  if (boss.members && profile.mode === "f2p") {
    return { kind: "members", text: "Members only" };
  }
  for (const req of boss.requirements) {
    if (req.kind === "quest" && !profile.completedQuests.includes(req.quest)) {
      return {
        kind: "quest",
        text: `After ${questName(req.quest)}`,
        quest: req.quest,
      };
    }
  }
  const unknown: BossStatus = { kind: "unknown", text: "Levels not recorded" };
  if (!Object.keys(profile.levels).length) return unknown;
  let unproven = false;
  for (const req of boss.requirements) {
    if (req.kind !== "skill") continue;
    const have = profile.levels[req.skill];
    if (have === undefined) {
      // Every character starts with 10 Constitution and 1 in the rest.
      if (req.level > (req.skill === "Constitution" ? 10 : 1)) unproven = true;
    } else if (have < req.level) {
      return { kind: "skill", text: `Needs ${req.level} ${req.skill}` };
    }
  }
  // Short even with every unrecorded level maxed, so the recorded ones prove it.
  if (!meets(profile.levels, boss.tier, 120)) {
    return {
      kind: "levels",
      text: shortStats(profile.levels, boss.tier),
    };
  }
  return unproven || !meetsTier(profile.levels, boss.tier)
    ? unknown
    : { kind: "ready", text: "Ready now" };
}

export function defaultDropVersion(
  boss: BossRecord,
  mode: Profile["mode"],
): string | undefined {
  const keys = Object.keys(boss.drops);
  if (keys.length === 0) return undefined;
  const f2p = (k: string) => /\bf2p\b|free-to-play/i.test(k);
  return (
    (mode === "f2p" ? keys.find(f2p) : keys.find((k) => !f2p(k))) ?? keys[0]
  );
}
