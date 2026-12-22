import { writable } from "svelte/store";
import { keyOf } from "./playerName.ts";
import {
  addPoint,
  isHistory,
  takePoint,
  type XpPoint,
  type XpProfile,
} from "./xpProgress.ts";

const KEY = "rs3-compass-xp-history-v1";

type Histories = Record<string, XpPoint[]>;

/** Undefined when storage can't be read. */
function load(): Histories | undefined {
  try {
    const text = localStorage.getItem(KEY);
    const out: Histories = {};
    try {
      const raw = JSON.parse(text ?? "{}");
      if (raw && typeof raw === "object")
        for (const [k, v] of Object.entries(raw)) if (isHistory(v)) out[k] = v;
    } catch {
      // Damaged text: start over.
    }
    return out;
  } catch {
    return undefined;
  }
}

/** Per-player XP snapshots, by playerKey. Empty until the first browser read. */
export const xpHistory = writable<Histories>({});
/** The last write failed, so memory is ahead of storage. */
let unsaved = false;

/** Stores each profile's latest hiscores read as a point; a no-op when nothing is new. */
export function recordXp(profiles: (XpProfile & { name: string })[]): void {
  xpHistory.update((all) => {
    // Re-read every time: another tab or an import may have written since.
    const stored = load();
    const base = !stored ? all : unsaved ? { ...stored, ...all } : stored;
    let next = base;
    for (const p of profiles) {
      const point = takePoint(p);
      if (!point) continue;
      const key = keyOf(p.name);
      const before = next[key] ?? [];
      const after = addPoint(before, point);
      if (after !== before) next = { ...next, [key]: after };
    }
    if (next !== base || unsaved)
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
        unsaved = false;
      } catch {
        // Quota or private mode: history stays in memory for this visit.
        unsaved = true;
      }
    return next;
  });
}
