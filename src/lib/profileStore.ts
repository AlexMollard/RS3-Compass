import { get, writable } from "svelte/store";
import {
  QUESTS,
  SAMPLE_PROFILES,
  detectedAccountKind,
  isAccountKind,
  nextQuest,
  type Profile,
} from "../data.ts";
import type { CompassController, Notice, SavedState } from "./compassContext";
import {
  BACKUP_SUFFIX,
  PROGRESS_KEY,
  collectBackups,
  collectProgress,
  dropBackups,
  replaceProgress,
} from "./progressKeys.ts";
import { playerKey, publicProfileId } from "./playerName.ts";
import { clearRememberedPlayer, rememberPlayer } from "./rememberedPlayer.ts";
import {
  isFetchedAt,
  isHiscoresImportStatus,
  isPlayerImportStatus,
  isPlayerStatistics,
  isQuestProgress,
} from "./playerData.ts";
import { questTitleKey } from "./playerProgress.ts";
import { createPlayerSynchronizer, type SyncTarget } from "./playerSync.ts";
import { snapshotFetchedAt } from "./sourceStatus.ts";
import { isGroupLookup } from "./groupData.ts";
import { isRecord, isSkillLevel, isSkillLevelMap } from "./guards.ts";
import { activitySubject } from "./activityPresentation.ts";
import { mergeAutoTicks } from "./collectionLog.ts";
import { isEventLog, mergeEventLog } from "./eventLog.ts";

const KEY = "rs3-compass-design-v1";
export const MAX_SOULS = 1_000_000;

function validNecromancy(n: unknown): boolean {
  if (!isRecord(n)) return false;
  const tier = (v: unknown) =>
    v === undefined ||
    (typeof v === "number" &&
      Number.isInteger(v) &&
      v >= 10 &&
      v <= 90 &&
      v % 10 === 0);
  return (
    tier(n.weaponTier) &&
    tier(n.robeTier) &&
    (n.robeLine === undefined ||
      n.robeLine === "deathwarden" ||
      n.robeLine === "deathdealer") &&
    (n.souls === undefined ||
      (typeof n.souls === "number" &&
        Number.isInteger(n.souls) &&
        n.souls >= 0 &&
        n.souls <= MAX_SOULS))
  );
}

// Literal lists keep the guide data out of the main chunk; tests/runecrafting-guide.test.mjs pins them to the guide.
export const RUNECRAFTING_RUNES = [
  "Air",
  "Mind",
  "Water",
  "Earth",
  "Fire",
  "Body",
  "Cosmic",
  "Chaos",
  "Astral",
  "Nature",
  "Law",
  "Death",
  "Blood",
  "Soul",
  "Time",
  "Spirit",
  "Bone",
  "Flesh",
  "Miasma",
] as const;
export const RUNECRAFTING_POUCHES = [
  "small",
  "medium",
  "large",
  "giant",
  "massive",
  "expansive",
] as const;
export const RUNECRAFTING_FAMILIARS = ["parasite", "lurker", "titan"] as const;
const MAX_STOCK_ROWS = 30;
const MAX_RUNES = 100_000_000;
const isCount = (n: unknown) =>
  typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= MAX_RUNES;
const isOneOf = (list: readonly string[], v: unknown) =>
  typeof v === "string" && list.includes(v);

export function isRunecraftingKit(value: unknown): boolean {
  if (!isRecord(value)) return false;
  const { xpRule, pouches, familiar, infinityOutfit, attuner, stock } = value;
  return (
    (xpRule === undefined ||
      xpRule === "save-essence" ||
      xpRule === "fastest") &&
    (pouches === undefined ||
      (Array.isArray(pouches) &&
        pouches.every((id) => isOneOf(RUNECRAFTING_POUCHES, id)) &&
        new Set(pouches).size === pouches.length)) &&
    (familiar === undefined || isOneOf(RUNECRAFTING_FAMILIARS, familiar)) &&
    (infinityOutfit === undefined || typeof infinityOutfit === "boolean") &&
    (attuner === undefined || typeof attuner === "boolean") &&
    (stock === undefined ||
      (Array.isArray(stock) &&
        stock.length <= MAX_STOCK_ROWS &&
        stock.every(
          (row) =>
            isRecord(row) &&
            isOneOf(RUNECRAFTING_RUNES, row.rune) &&
            isCount(row.have) &&
            isCount(row.want),
        )))
  );
}

function validProfile(value: unknown): value is Profile {
  if (!value || typeof value !== "object") return false;
  const p = value as Partial<Profile>;
  return (
    typeof p.id === "string" &&
    typeof p.name === "string" &&
    isAccountKind(p.kind) &&
    (p.mode === "f2p" || p.mode === "members") &&
    typeof p.activeTask === "string" &&
    (p.source === undefined ||
      p.source === "sample" ||
      p.source === "hiscores") &&
    (p.hiscoresFetchedAt === undefined ||
      (typeof p.hiscoresFetchedAt === "number" &&
        Number.isFinite(p.hiscoresFetchedAt) &&
        p.hiscoresFetchedAt >= 0)) &&
    [p.jagexMembership, p.jagexMembershipDismissed].every(
      (m) => m === undefined || m === "members" || m === "f2p",
    ) &&
    (p.publicFetchedAt === undefined || isFetchedAt(p.publicFetchedAt)) &&
    (p.hiscoresImportStatus === undefined ||
      isHiscoresImportStatus(p.hiscoresImportStatus)) &&
    (p.hiscoresLevels === undefined ||
      (isSkillLevelMap(p.hiscoresLevels) &&
        Object.keys(p.hiscoresLevels).length > 0)) &&
    (p.questImportStatus === undefined ||
      isPlayerImportStatus(p.questImportStatus)) &&
    (p.eventImportStatus === undefined ||
      isPlayerImportStatus(p.eventImportStatus)) &&
    (p.statistics === undefined ||
      (isPlayerStatistics(p.statistics) &&
        isFetchedAt(p.statistics.fetchedAt))) &&
    (p.questProgress === undefined ||
      (isQuestProgress(p.questProgress) &&
        isFetchedAt(p.questProgress.fetchedAt))) &&
    (p.eventLog === undefined ||
      (isEventLog(p.eventLog) && isFetchedAt(p.eventLog.fetchedAt))) &&
    (p.trainingRanges === undefined ||
      (isRecord(p.trainingRanges) &&
        Object.values(p.trainingRanges).every((n) => isSkillLevel(n)))) &&
    (p.trainingMethods === undefined ||
      (isRecord(p.trainingMethods) &&
        Object.values(p.trainingMethods).every(
          (id) => typeof id === "string" && id.length > 0 && id.length <= 128,
        ))) &&
    (p.slayerTask === undefined ||
      (isRecord(p.slayerTask) &&
        [p.slayerTask.master, p.slayerTask.task].every(
          (id) => typeof id === "string" && id.length > 0 && id.length <= 128,
        ))) &&
    (p.necromancy === undefined || validNecromancy(p.necromancy)) &&
    (p.runecrafting === undefined || isRunecraftingKit(p.runecrafting)) &&
    [p.collected, p.collectedAuto].every(
      (a) =>
        a === undefined ||
        (Array.isArray(a) && a.every((x) => typeof x === "string")),
    ) &&
    isRecord(p.levels) &&
    Object.values(p.levels).every((n) => isSkillLevel(n)) &&
    [p.completedQuests, p.packed, p.completedTasks].every(
      (a) => Array.isArray(a) && a.every((x) => typeof x === "string"),
    ) &&
    isRecord(p.notes) &&
    Object.values(p.notes).every((n) => typeof n === "string")
  );
}

/** The saved state in `raw`, or undefined when it is not a supported, valid save. */
function parseSaved(raw: string): SavedState | undefined {
  try {
    return validSaved(JSON.parse(raw));
  } catch {
    return undefined;
  }
}

function validSaved(saved: unknown): SavedState | undefined {
  if (!saved || typeof saved !== "object") return undefined;
  const s = saved as SavedState;
  if (
    s.version === 1 &&
    Array.isArray(s.profiles) &&
    (s.groups === undefined ||
      (Array.isArray(s.groups) && s.groups.every(isGroupLookup))) &&
    s.profiles.every(validProfile) &&
    (s.profiles.length === 0
      ? s.activeId === ""
      : s.profiles.some((p) => p.id === s.activeId))
  )
    return {
      ...s,
      welcomed: typeof s.welcomed === "boolean" ? s.welcomed : true,
    };
  return undefined;
}

const EXPORT_FORMAT = "rs3-compass-design-preview";
const MAX_IMPORT_KEYS = 500;
const MAX_IMPORT_BYTES = 5_000_000;

/**
 * The progress in an export file's text, or undefined when it is not one.
 * The file is untrusted: everything is checked here, before anything is written.
 * Files from before `storage` and `activeId` existed still import.
 */
export function parseExport(
  text: string,
): { saved: SavedState; extras: Record<string, string> } | undefined {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return undefined;
  }
  if (!isRecord(data) || data.format !== EXPORT_FORMAT || data.version !== 1)
    return undefined;
  const first = Array.isArray(data.profiles) ? data.profiles[0] : undefined;
  const saved = validSaved({
    version: 1,
    activeId: data.activeId ?? (isRecord(first) ? first.id : ""),
    profiles: data.profiles,
    groups: data.groups,
  });
  if (!saved) return undefined;
  const extras: Record<string, string> = {};
  if (data.storage !== undefined) {
    if (!isRecord(data.storage)) return undefined;
    const entries = Object.entries(data.storage);
    if (
      entries.length > MAX_IMPORT_KEYS ||
      !entries.every(
        ([key, value]) =>
          key !== KEY && PROGRESS_KEY.test(key) && typeof value === "string",
      ) ||
      entries.reduce((sum, [, value]) => sum + (value as string).length, 0) >
        MAX_IMPORT_BYTES
    )
      return undefined;
    Object.assign(extras, data.storage);
  }
  return { saved, extras };
}

function download(filename: string, text: string) {
  const url = URL.createObjectURL(
    new Blob([text], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function rememberSelection(profile: Profile) {
  if (typeof document === "undefined") return;
  if (profile.source === "hiscores") rememberPlayer(profile.name);
  else clearRememberedPlayer();
}

/** Points the remembered-player cookie at a replaced save, so a reload keeps its selection. */
export function rememberActive(saved: SavedState) {
  if (typeof document === "undefined") return;
  const active = saved.profiles.find((p) => p.id === saved.activeId);
  try {
    if (active) rememberSelection(active);
    else clearRememberedPlayer();
  } catch {
    // An imported name Jagex would reject can't be remembered.
    clearRememberedPlayer();
  }
}

export { KEY as SAVE_KEY, parseSaved };

/**
 * Swaps the progress with its backup, so restoring again undoes it. Returns the
 * restored main save if there was one; throws, changing nothing, when it can't.
 */
export function restorePrevious(storage: Storage): SavedState | undefined {
  const backups = collectBackups(storage);
  const saved = KEY in backups ? parseSaved(backups[KEY]) : undefined;
  if (KEY in backups && !saved) throw new Error("Unreadable backup");
  replaceProgress(storage, backups);
  return saved;
}

export function createCompassController(): CompassController {
  const state = writable<SavedState>({
    version: 1,
    activeId: SAMPLE_PROFILES[0].id,
    profiles: structuredClone(SAMPLE_PROFILES),
    welcomed: false,
  });
  const storageError = writable(false),
    ready = writable(false),
    compact = writable(false),
    unreadableSave = writable<string | undefined>(undefined),
    notice = writable<Notice | undefined>(undefined);
  let unsubscribe: (() => void) | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let initialized = false;
  let storageTarget: Window | undefined;
  // Another tab saved: adopt its whole state, selection included, so this
  // tab's next write cannot discard changes it never saw. Writing the same
  // string back fires no further storage event, so the tabs do not ping-pong.
  function onStorage(event: StorageEvent) {
    if (event.key !== KEY || event.newValue === null) return;
    const saved = parseSaved(event.newValue);
    if (saved) state.set(saved);
  }
  const synchronizer = createPlayerSynchronizer({
    profile: (id) => get(state).profiles.find((p) => p.id === id),
    allowed(target) {
      const current = get(state);
      if (
        current.profiles.some(
          (p) => p.id === target.id && p.source === "hiscores",
        )
      )
        return true;
      if (target.groupId !== undefined)
        return (
          current.groups?.some(
            (group) =>
              group.id === target.groupId &&
              group.members.some(
                (member) => playerKey(member.name) === playerKey(target.name),
              ),
          ) ?? false
        );
      return false;
    },
    apply(player, target) {
      controller.addPlayer(player, target.kind, target.mode, { select: false });
    },
  });
  function notify(message: string, action?: Notice["action"]) {
    notice.set({ message, action });
    clearTimeout(timer);
    // A toast with a button stays long enough to reach it.
    timer = setTimeout(() => notice.set(undefined), action ? 8000 : 4500);
  }
  // The boss list loads only when a log holds a drop. It merges into whatever the
  // state is by then, and collectedAuto keeps each drop to one tick.
  function autoTick(id: string) {
    void import("../bosses.ts").then(
      ({ BOSSES, bossUniques }) => {
        const profile = get(state).profiles.find((p) => p.id === id);
        if (!profile) return;
        const ticked = mergeAutoTicks(profile, BOSSES, bossUniques);
        if (ticked === profile) return;
        state.update((current) => ({
          ...current,
          profiles: current.profiles.map((p) => (p.id === id ? ticked : p)),
        }));
      },
      // Offline or redeployed: the next refresh reads the same log and tries again.
      () => {},
    );
  }
  function save(text: string) {
    try {
      localStorage.setItem(KEY, text);
    } catch (error) {
      if ((error as Error)?.name !== "QuotaExceededError") throw error;
      // An unreadable main save may exist only in its backup, so that is never traded for space.
      const stored = localStorage.getItem(KEY);
      if ((stored && !parseSaved(stored)) || !dropBackups(localStorage))
        throw error;
      localStorage.setItem(KEY, text);
    }
  }
  function startSaving() {
    unsubscribe = state.subscribe((saved) => {
      try {
        save(JSON.stringify(saved));
        storageError.set(false);
      } catch {
        storageError.set(true);
      }
    });
    if (typeof window !== "undefined") {
      storageTarget = window;
      storageTarget.addEventListener("storage", onStorage);
    }
    if (typeof document !== "undefined")
      document.addEventListener?.("visibilitychange", synchronizer.wake);
  }
  const controller: CompassController = {
    state,
    storageError,
    unreadableSave,
    ready,
    compact,
    notice,
    notify,
    syncState: synchronizer.state,
    async refreshPlayers(ids, options) {
      const profiles = get(state).profiles.filter(
        (p) => p.source === "hiscores" && (!ids || ids.includes(p.id)),
      );
      await Promise.all(
        profiles.map((p) =>
          synchronizer.refresh(
            {
              id: p.id,
              name: p.name,
              kind: p.kind,
              mode: p.mode,
            },
            options?.staleOnly,
            options?.scope,
          ),
        ),
      );
    },
    cancelRefreshScope(scope) {
      synchronizer.cancelScope(scope);
    },
    async importGroupMembers(id) {
      const current = get(state);
      const group = current.groups?.find((g) => g.id === id);
      if (!group) return;
      const mode =
        current.profiles.find((p) => p.id === current.activeId)?.mode ?? "f2p";
      // The official roster proves what the Ironman Hiscores can't; cached members aren't re-fetched.
      const members = new Set(
        group.members.map((member) => publicProfileId(member.name)),
      );
      state.update((s) => ({
        ...s,
        profiles: s.profiles.map((p) =>
          members.has(p.id) && p.kind === "Regular account"
            ? { ...p, kind: "Group Ironman" }
            : p,
        ),
      }));
      await Promise.all(
        group.members.map((member) => {
          const target: SyncTarget = {
            id: publicProfileId(member.name),
            name: member.name,
            groupId: group.id,
            kind: "Group Ironman",
            mode,
          };
          return synchronizer.refresh(target, false, "group-import:" + id);
        }),
      );
    },
    saveGroup(group, replaces = group.id) {
      if (!isGroupLookup(group)) return;
      state.update((current) => {
        const old = current.groups?.find((g) => g.id === group.id);
        if (old && old.fetchedAt > group.fetchedAt) return current;
        const groups = (current.groups ?? []).filter(
          (g) => g.id !== group.id || g.id === replaces,
        );
        return {
          ...current,
          groups: groups.some((g) => g.id === replaces)
            ? groups.map((g) => (g.id === replaces ? group : g))
            : [...groups, group],
        };
      });
    },
    removeGroup(id) {
      synchronizer.cancelGroup(id);
      state.update((current) => ({
        ...current,
        groups: (current.groups ?? []).filter((g) => g.id !== id),
      }));
    },
    updatePlayer(id, settings) {
      state.update((current) => ({
        ...current,
        profiles: current.profiles.map((p) =>
          p.id === id ? { ...p, ...settings } : p,
        ),
      }));
    },
    initialize() {
      if (initialized) return;
      initialized = true;
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) {
          const saved = parseSaved(raw);
          if (!saved) {
            // Keep the text untouched; saving stays off until startFresh().
            unreadableSave.set(raw);
            storageError.set(true);
            ready.set(true);
            return;
          }
          state.set(saved);
          if (!saved.profiles.length && typeof document !== "undefined")
            clearRememberedPlayer();
        }
      } catch {
        storageError.set(true);
        ready.set(true);
        return;
      }
      startSaving();
      ready.set(true);
    },
    downloadUnreadableSave() {
      const raw = get(unreadableSave);
      if (raw !== undefined) download("rs3-compass-unreadable-save.txt", raw);
    },
    startFresh() {
      const raw = get(unreadableSave);
      if (raw === undefined) return;
      try {
        localStorage.setItem(KEY + BACKUP_SUFFIX, raw);
      } catch {
        notify("Could not back up the saved progress, so it was kept as is.");
        return;
      }
      unreadableSave.set(undefined);
      storageError.set(false);
      startSaving();
    },
    importProgress(text) {
      const parsed = parseExport(text);
      if (!parsed) return false;
      const { saved, extras } = parsed;
      try {
        replaceProgress(localStorage, {
          ...extras,
          [KEY]: JSON.stringify(saved),
        });
      } catch {
        notify("Could not save that file in this browser.");
        return false;
      }
      // So a save from this tab before the reload cannot write the old state back.
      state.set(saved);
      rememberActive(saved);
      return true;
    },
    destroy() {
      unsubscribe?.();
      storageTarget?.removeEventListener("storage", onStorage);
      storageTarget = undefined;
      clearTimeout(timer);
      synchronizer.destroy();
      if (typeof document !== "undefined")
        document.removeEventListener?.("visibilitychange", synchronizer.wake);
    },
    updateProfile(update) {
      state.update((current) => ({
        ...current,
        profiles: current.profiles.map((p) =>
          p.id === current.activeId ? update(p) : p,
        ),
      }));
    },
    setSlayerTask(pick) {
      controller.updateProfile((p) => ({ ...p, slayerTask: pick }));
    },
    setNecromancy(patch) {
      controller.updateProfile((p) => {
        const { necromancy: _old, ...rest } = p;
        const merged = Object.fromEntries(
          Object.entries({ ...p.necromancy, ...patch }).filter(
            ([, v]) => v !== undefined,
          ),
        );
        return Object.keys(merged).length
          ? { ...rest, necromancy: merged }
          : rest;
      });
    },
    welcome() {
      state.update((current) =>
        current.welcomed === false ? { ...current, welcomed: true } : current,
      );
    },
    selectProfile(id) {
      const profile = get(state).profiles.find((p) => p.id === id);
      if (!profile) return;
      state.update((current) =>
        current.activeId === id && current.welcomed !== false
          ? current
          : { ...current, activeId: id, welcomed: true },
      );
      rememberSelection(profile);
    },
    addPlayer(player, kind, mode, options) {
      const id = publicProfileId(player.name);
      const previousActiveId = get(state).activeId;
      const completed = new Set<string>();
      if (player.quests.status === "available") {
        for (const quest of player.quests.records) {
          if (quest.status === "COMPLETED")
            completed.add(questTitleKey(quest.title));
        }
      }
      const imported = QUESTS.filter((quest) =>
        completed.has(questTitleKey(quest.name)),
      ).map((quest) => quest.id);
      const sourceData: Pick<
        Profile,
        | "statistics"
        | "hiscoresImportStatus"
        | "hiscoresLevels"
        | "hiscoresFetchedAt"
        | "publicFetchedAt"
        | "questProgress"
        | "questImportStatus"
        | "eventImportStatus"
        | "jagexMembership"
      > = {
        // Only members get the event list, so a readable one proves membership.
        ...(player.events.status === "available"
          ? { jagexMembership: "members" as const }
          : player.events.reason === "not-member"
            ? { jagexMembership: "f2p" as const }
            : {}),
        publicFetchedAt: player.fetchedAt,
        hiscoresImportStatus: player.hiscoresImportStatus,
        ...(player.hiscoresImportStatus === "available"
          ? {
              statistics: { ...player.statistics, fetchedAt: player.fetchedAt },
              hiscoresLevels: { ...player.levels },
              hiscoresFetchedAt: player.fetchedAt,
            }
          : {}),
        questImportStatus:
          player.quests.status === "available"
            ? "available"
            : player.quests.reason,
        eventImportStatus:
          player.events.status === "available"
            ? "available"
            : player.events.reason,
        ...(player.quests.status === "available"
          ? {
              questProgress: {
                records: player.quests.records,
                questPoints: player.quests.questPoints,
                maxQuestPoints: player.quests.maxQuestPoints,
                fetchedAt: player.fetchedAt,
              },
            }
          : {}),
      };
      state.update((current) => {
        const existing = current.profiles.find((p) => p.id === id);
        const fetchedAt = snapshotFetchedAt(existing);
        if (fetchedAt !== undefined && fetchedAt > player.fetchedAt)
          return options?.select === false
            ? current
            : { ...current, activeId: id, welcomed: true };
        let profile: Profile;
        if (existing)
          profile = {
            ...existing,
            name: player.name,
            kind: detectedAccountKind(existing.kind, player.ironman),
            // Only newly published levels replace a level typed for planning.
            levels: {
              ...existing.levels,
              ...Object.fromEntries(
                Object.entries(player.levels).filter(
                  ([skill, level]) =>
                    existing.hiscoresLevels?.[skill] !== level,
                ),
              ),
            },
            completedQuests: [
              ...new Set([...existing.completedQuests, ...imported]),
            ],
            source: "hiscores",
            ...sourceData,
          };
        else {
          profile = {
            id,
            name: player.name,
            kind: detectedAccountKind(kind, player.ironman),
            // `mode` is only the fallback for when Jagex doesn't say.
            mode: sourceData.jagexMembership ?? mode,
            levels: { ...player.levels },
            completedQuests: imported,
            packed: [],
            completedTasks: [],
            notes: {},
            trainingRanges: {},
            activeTask: "",
            source: "hiscores",
            ...sourceData,
          };
          profile.activeTask = nextQuest(profile)?.id ?? "train-Mining";
        }
        const eventLog = mergeEventLog(
          existing?.eventLog,
          player.events.status === "available"
            ? player.events.events
            : undefined,
          player.fetchedAt,
          // Only alongside a readable log: never invent activity for a private one.
          player.hiscoresImportStatus === "available" &&
            player.events.status === "available"
            ? { before: existing?.hiscoresLevels, after: player.levels }
            : undefined,
        );
        if (eventLog !== existing?.eventLog) profile = { ...profile, eventLog };
        return {
          ...current,
          welcomed: options?.select !== false ? true : current.welcomed,
          activeId: options?.select === false ? current.activeId || id : id,
          profiles: existing
            ? current.profiles.map((p) => (p.id === id ? profile : p))
            : [...current.profiles, profile],
        };
      });
      synchronizer.received(id, player);
      const log = get(state).profiles.find((p) => p.id === id)?.eventLog;
      if (log?.events.some((e) => activitySubject(e)?.kind === "item"))
        autoTick(id);
      if (options?.select !== false || get(state).activeId !== previousActiveId)
        rememberSelection(
          get(state).profiles.find((profile) => profile.id === id)!,
        );
    },
    removePlayer(id) {
      synchronizer.cancel(id);
      let selectionChanged = false;
      let selected: Profile | undefined;
      let removed: { profile: Profile; index: number } | undefined;
      state.update((current) => {
        const index = current.profiles.findIndex((p) => p.id === id);
        if (index < 0) return current;
        removed = { profile: current.profiles[index], index };
        const profiles = current.profiles.filter(
          (profile) => profile.id !== id,
        );
        const activeId =
          current.activeId === id ? (profiles[0]?.id ?? "") : current.activeId;
        if (current.activeId === id) {
          selectionChanged = true;
          selected = profiles.find((profile) => profile.id === activeId);
        }
        return { ...current, activeId, profiles };
      });
      if (selectionChanged) {
        if (selected) rememberSelection(selected);
        else if (typeof document !== "undefined") clearRememberedPlayer();
      }
      if (!removed) return;
      const { profile, index } = removed;
      notify(`Removed ${profile.name}.`, {
        label: "Undo",
        run() {
          if (get(state).profiles.some((p) => p.id === id)) return;
          state.update((current) => {
            const profiles = [...current.profiles];
            profiles.splice(Math.min(index, profiles.length), 0, profile);
            return {
              ...current,
              profiles,
              activeId:
                selectionChanged || !current.activeId ? id : current.activeId,
            };
          });
          if (selectionChanged) rememberSelection(profile);
          notice.set(undefined);
        },
      });
    },
    exportProgress() {
      // The main save comes from live state; the rest (XP history, quest goals, theme...) from storage.
      let stored: Record<string, string> = {};
      try {
        stored = collectProgress(localStorage);
      } catch {
        // Storage blocked: export what is in memory.
      }
      const { [KEY]: _own, ...storage } = stored;
      const { activeId, profiles, groups } = get(state);
      download(
        "rs3-compass-design-preview.json",
        JSON.stringify(
          {
            format: EXPORT_FORMAT,
            version: 1,
            activeId,
            profiles,
            ...(groups?.length ? { groups } : {}),
            ...(Object.keys(storage).length ? { storage } : {}),
          },
          null,
          2,
        ),
      );
    },
  };
  return controller;
}
