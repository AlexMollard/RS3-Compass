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
  ]);

/**
 * What a shared guide reads from before there is a saved player. It is never
 * initialized, so nothing it holds is saved, exported or remembered; view
 * choices stay in memory and progress writes ask for a character instead.
 */
export function createGuestController(
  real: CompassController,
  prompt: () => void,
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
    if (progress(update(before)) === progress(before)) apply(update);
    else prompt();
  };
  guest.selectProfile = prompt;
  guest.addPlayer = real.addPlayer;
  guest.notify = real.notify;
  return guest;
}
