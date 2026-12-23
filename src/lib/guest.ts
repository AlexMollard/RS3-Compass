import { get } from "svelte/store";
import type { Profile } from "../data.ts";
import { activeProfile, type CompassController } from "./compassContext.ts";
import { createCompassController } from "./profileStore.ts";

export const GUEST_ID = "guest";

const GUEST: Profile = {
  id: GUEST_ID,
  name: "Guest",
  kind: "Regular account",
  mode: "members",
  levels: {},
  completedQuests: [],
  packed: [],
  completedTasks: [],
  notes: {},
  trainingRanges: {},
  activeTask: "",
};

/** What a player would lose on reload; everything else is only how they're viewing the guide. */
const progress = (p: Profile) =>
  JSON.stringify([
    p.levels,
    p.completedQuests,
    p.packed,
    p.completedTasks,
    p.notes,
    p.collected ?? [],
    p.necromancy,
    p.runecrafting,
  ]);

/** A change the guest tried to save, to be applied to the player they add. */
export type Keep = (player: Profile) => Profile;

const union = (a: readonly string[] = [], b: readonly string[] = []) => [
  ...new Set([...a, ...b]),
];

// The guest starts empty, so `tried` holds only the change. Adding rather than
// replaying the toggle means a quest the import already ticked stays ticked.
const carry =
  (tried: Profile): Keep =>
  (p) => ({
    ...p,
    completedQuests: union(p.completedQuests, tried.completedQuests),
    packed: union(p.packed, tried.packed),
    completedTasks: union(p.completedTasks, tried.completedTasks),
    collected: union(p.collected, tried.collected),
    levels: { ...p.levels, ...tried.levels },
    notes: { ...tried.notes, ...p.notes },
    ...(tried.necromancy && {
      necromancy: { ...p.necromancy, ...tried.necromancy },
    }),
    ...(tried.runecrafting && {
      runecrafting: { ...p.runecrafting, ...tried.runecrafting },
    }),
  });

/**
 * What a shared guide reads from before there is a saved player. It is never
 * initialized, so nothing it holds is saved, exported or remembered; view
 * choices stay in memory and progress writes ask for a character instead.
 */
export function createGuestController(
  real: CompassController,
  prompt: (keep?: Keep) => void,
): CompassController {
  const guest = createCompassController();
  guest.state.set({
    version: 1,
    activeId: GUEST_ID,
    profiles: [structuredClone(GUEST)],
  });
  const apply = guest.updateProfile;
  // setSlayerTask and setNecromancy go through this too.
  guest.updateProfile = (update) => {
    const before = activeProfile(get(guest.state));
    const after = update(before);
    if (progress(after) === progress(before)) apply(update);
    else prompt(carry(after));
  };
  guest.selectProfile = () => prompt();
  guest.addPlayer = real.addPlayer;
  guest.notify = real.notify;
  return guest;
}
