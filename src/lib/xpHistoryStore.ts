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

function load(): Histories {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    const out: Histories = {};
    if (raw && typeof raw === "object")
      for (const [k, v] of Object.entries(raw)) if (isHistory(v)) out[k] = v;
    return out;
  } catch {
    return {};
  }
}

/** Per-player XP snapshots, by playerKey. Empty until the first browser read. */
export const xpHistory = writable<Histories>({});
let loaded = false;

/** Stores each profile's latest hiscores read as a point; a no-op when nothing is new. */
export function recordXp(profiles: (XpProfile & { name: string })[]): void {
  if (!loaded) {
    loaded = true;
    xpHistory.set(load());
  }
  xpHistory.update((all) => {
    let next = all;
    for (const p of profiles) {
      const point = takePoint(p);
      if (!point) continue;
      const key = keyOf(p.name);
      const before = next[key] ?? [];
      const after = addPoint(before, point);
      if (after !== before) next = { ...next, [key]: after };
    }
    if (next !== all)
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // Quota or private mode: history stays in memory for this visit.
      }
    return next;
  });
}
