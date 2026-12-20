import type { QuestRecord } from "../data.ts";

type Node = Pick<QuestRecord, "id" | "questRequirements">;

export interface TreeRow {
  id: string;
  /** 0 for the goal, 1 for what it needs directly, and so on. */
  depth: number;
  /** Already listed higher up: shown again without its own earlier quests. */
  repeat: boolean;
  /** Has earlier quests listed under it. */
  parent: boolean;
  /** No later row at the same depth before the tree steps back out (draws the └ elbow). */
  last: boolean;
  /** For each ancestor depth 1…depth-1: whether its guide line runs on past this row. */
  through: boolean[];
}

/**
 * The goal and every earlier quest as a Wiki-style nested list, depth first in requirement order.
 * A quest needed by several others is expanded once; later mentions are repeats. Unknown ids and
 * cycles are dropped.
 */
export function prerequisiteTree(
  goal: string,
  quests: readonly Node[],
): TreeRow[] {
  const byId = new Map(quests.map((q) => [q.id, q]));
  const rows: TreeRow[] = [];
  const seen = new Set<string>();
  const walk = (id: string, depth: number, path: ReadonlySet<string>) => {
    const repeat = seen.has(id);
    seen.add(id);
    const kids = repeat
      ? []
      : (byId.get(id)?.questRequirements ?? []).filter(
          (r) => byId.has(r) && !path.has(r),
        );
    rows.push({
      id,
      depth,
      repeat,
      parent: kids.length > 0,
      last: false,
      through: [],
    });
    const next = new Set(path).add(id);
    for (const kid of kids) walk(kid, depth + 1, next);
  };
  if (byId.has(goal)) walk(goal, 0, new Set());
  rows.forEach((row, i) => {
    const after = rows.slice(i + 1).find((r) => r.depth <= row.depth);
    row.last = !after || after.depth < row.depth;
  });
  // An ancestor's line runs past its descendants while that ancestor has a later sibling.
  const lastAt: boolean[] = [];
  for (const row of rows) {
    lastAt[row.depth] = row.last;
    row.through = lastAt.slice(1, row.depth).map((last) => !last);
  }
  return rows;
}

/**
 * The earlier quest to do first: the first one, deepest branch first, that is not done and has
 * every one of its own earlier quests done. `startable` can add a level check.
 */
export function firstToDo(
  goal: string,
  quests: readonly Node[],
  completed: ReadonlySet<string>,
  startable: (id: string) => boolean = () => true,
): string | undefined {
  const byId = new Map(quests.map((q) => [q.id, q]));
  const visited = new Set<string>();
  let fallback: string | undefined;
  const walk = (id: string): string | undefined => {
    if (visited.has(id)) return undefined;
    visited.add(id);
    const reqs = (byId.get(id)?.questRequirements ?? []).filter((r) =>
      byId.has(r),
    );
    for (const r of reqs) {
      const found = walk(r);
      if (found) return found;
    }
    if (id === goal || completed.has(id)) return undefined;
    if (!reqs.every((r) => completed.has(r))) return undefined;
    if (startable(id)) return id;
    fallback ??= id;
    return undefined;
  };
  return walk(goal) ?? fallback;
}

/** Rows of `rows` (from prerequisiteTree) that start folded: branches with nothing left unfinished. */
export function finishedBranches(
  rows: readonly TreeRow[],
  completed: ReadonlySet<string>,
): number[] {
  return rows.flatMap((row, i) => {
    if (!row.parent || i === 0) return [];
    for (let j = i; j < rows.length; j++) {
      if (j > i && rows[j].depth <= row.depth) break;
      if (!completed.has(rows[j].id)) return [];
    }
    return [i];
  });
}
