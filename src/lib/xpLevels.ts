// RuneScape's experience curve: XP to reach level L is floor(sum_{n<L} floor(n + 300 * 2^(n/7)) / 4).
const XP_AT: number[] = [0, 0];
for (let level = 2, points = 0; level <= 120; level++) {
  points += Math.floor(level - 1 + 300 * 2 ** ((level - 1) / 7));
  XP_AT[level] = Math.floor(points / 4);
}

/** The XP needed to reach `level` (1–120). */
export const xpForLevel = (level: number): number =>
  XP_AT[Math.max(1, Math.min(120, level))];

/** The level a total of `xp` reaches, from 1 up to `cap` (99, or 120 for elite and capped-at-120 skills). */
export function levelForXp(xp: number, cap = 99): number {
  let level = 1;
  while (level < cap && XP_AT[level + 1] <= xp) level++;
  return level;
}
