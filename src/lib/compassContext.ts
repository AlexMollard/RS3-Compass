import { createContext } from "svelte";
import type { Writable } from "svelte/store";
import type { Profile } from "../data";
import type { PlayerLookup } from "./playerTypes";
import type { GroupLookup } from "./groupTypes";

export interface PlayerSyncStatus {
  state: "queued" | "refreshing" | "idle" | "error";
  attemptedAt?: number;
  nextRefreshAt?: number;
  /** True when Jagex asked us to slow down (HTTP 429). */
  rateLimited?: boolean;
  message?: string;
}

export interface SavedState {
  version: 1;
  activeId: string;
  profiles: Profile[];
  groups?: GroupLookup[];
  /** False only on a brand-new device until a player is chosen; missing means true. */
  welcomed?: boolean;
}

/** The selected profile, falling back to the first one. */
export const activeProfile = (state: SavedState): Profile =>
  state.profiles.find((p) => p.id === state.activeId) ?? state.profiles[0];

export interface Notice {
  message: string;
  action?: { label: string; run: () => void };
}

export interface CompassController {
  state: Writable<SavedState>;
  storageError: Writable<boolean>;
  /** The raw saved text when it could not be read; saving stays off until `startFresh`. */
  unreadableSave: Writable<string | undefined>;
  ready: Writable<boolean>;
  compact: Writable<boolean>;
  notice: Writable<Notice | undefined>;
  notify(message: string, action?: Notice["action"]): void;
  syncState: Writable<Record<string, PlayerSyncStatus>>;
  refreshPlayers(
    ids?: readonly string[],
    options?: { staleOnly?: boolean; scope?: string },
  ): Promise<void>;
  cancelRefreshScope(scope: string): void;
  importGroupMembers(id: number): Promise<void>;
  /** `replaces` names a saved group this snapshot supersedes under a new id. */
  saveGroup(group: GroupLookup, replaces?: number): void;
  removeGroup(id: number): void;
  updatePlayer(id: string, settings: Pick<Profile, "kind" | "mode">): void;
  initialize(): void;
  destroy(): void;
  updateProfile(update: (profile: Profile) => Profile): void;
  setSlayerTask(pick: { master: string; task: string }): void;
  setNecromancy(
    patch: Partial<NonNullable<Profile["necromancy"]>> | undefined,
  ): void;
  welcome(): void;
  selectProfile(id: string): void;
  addPlayer(
    player: PlayerLookup,
    kind: Profile["kind"],
    mode: Profile["mode"],
    options?: { select?: boolean },
  ): void;
  removePlayer(id: string): void;
  exportProgress(): void;
  /**
   * Replaces this browser's saved progress with an export file's text after
   * backing up what it replaces. False (and nothing changed) if the text is not
   * a Compass export. The caller reloads on success.
   */
  importProgress(text: string): boolean;
  downloadUnreadableSave(): void;
  /** Backs up the unreadable save, then turns saving on with the current (sample) state. */
  startFresh(): void;
}

export const [getCompass, setCompass] = createContext<CompassController>();

export const [getPlayerActions, setPlayerActions] = createContext<{
  lookup(name?: string): void;
}>();
