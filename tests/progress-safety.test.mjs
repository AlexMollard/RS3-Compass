import test from "node:test";
import assert from "node:assert/strict";
import { get } from "svelte/store";
import {
  createCompassController,
  parseExport,
  restorePrevious,
} from "../src/lib/profileStore.ts";
import { platformPlayer } from "./fixtures/platform-player.mjs";

const KEY = "rs3-compass-design-v1";
const XP = "rs3-compass-xp-history-v1";

/** A Map-backed localStorage installed on globalThis until the test ends. */
function fakeStorage(t, entries = {}) {
  const map = new Map(Object.entries(entries));
  const descriptor = Object.getOwnPropertyDescriptor(
    globalThis,
    "localStorage",
  );
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      get length() {
        return map.size;
      },
      key: (i) => [...map.keys()][i] ?? null,
      getItem: (key) => map.get(key) ?? null,
      setItem: (key, value) => map.set(key, String(value)),
      removeItem: (key) => map.delete(key),
    },
  });
  t.after(() => {
    if (descriptor)
      Object.defineProperty(globalThis, "localStorage", descriptor);
    else delete globalThis.localStorage;
  });
  return map;
}

const exportOf = (controller, extra = {}) => {
  const { profiles, activeId } = get(controller.state);
  return JSON.stringify({
    format: "rs3-compass-design-preview",
    version: 1,
    activeId,
    profiles,
    ...extra,
  });
};

test("Import accepts old exports and storage keys, and rejects anything else", () => {
  const controller = createCompassController();
  const { profiles } = get(controller.state);
  const old = JSON.stringify({
    format: "rs3-compass-design-preview",
    version: 1,
    profiles,
  });
  const parsed = parseExport(old);
  assert.equal(parsed.saved.activeId, profiles[0].id);
  assert.deepEqual(parsed.extras, {});

  const withKeys = parseExport(
    exportOf(controller, {
      storage: { [XP]: "{}", "compass.questGoal.a": "x" },
    }),
  );
  assert.deepEqual(Object.keys(withKeys.extras), [XP, "compass.questGoal.a"]);

  for (const bad of [
    "not json",
    "[]",
    JSON.stringify({ format: "other", version: 1, profiles }),
    exportOf(controller, { storage: { [KEY]: "{}" } }),
    exportOf(controller, { storage: { "other-app": "{}" } }),
    exportOf(controller, { storage: { [XP + "-backup"]: "{}" } }),
    exportOf(controller, { storage: { [XP]: 5 } }),
    JSON.stringify({
      format: "rs3-compass-design-preview",
      version: 1,
      profiles: [{ id: "a" }],
    }),
  ])
    assert.equal(parseExport(bad), undefined, bad.slice(0, 60));
});

test("Importing backs up what it replaces, restores extra keys and writes nothing for a bad file", (t) => {
  const map = fakeStorage(t, { [KEY]: "old main", [XP]: "old xp" });
  const controller = createCompassController();
  const file = exportOf(controller, {
    storage: { [XP]: '{"a":[]}', "compass.questGoal.a": "goal" },
  });
  assert.equal(controller.importProgress("{}"), false);
  assert.equal(map.get(KEY), "old main");
  assert.equal(controller.importProgress(file), true);
  assert.equal(map.get(KEY + "-backup"), "old main");
  assert.equal(map.get(XP + "-backup"), "old xp");
  assert.equal(map.get(XP), '{"a":[]}');
  assert.equal(map.get("compass.questGoal.a"), "goal");
  assert.equal(JSON.parse(map.get(KEY)).version, 1);
  controller.destroy();
});

test("Restoring swaps with the backup, can be undone, and refuses an unreadable one", (t) => {
  const controller = createCompassController();
  const main = JSON.stringify(parseExport(exportOf(controller)).saved);
  const map = fakeStorage(t, { [KEY]: main, [XP]: "old xp" });
  map.set("rs3-compass-theme-backup", "stale");
  controller.importProgress(
    exportOf(controller, { storage: { [XP]: "new xp" } }),
  );
  // Only the last replace is backed up.
  assert.equal(map.has("rs3-compass-theme-backup"), false);

  assert.equal(restorePrevious(globalThis.localStorage).version, 1);
  assert.equal(map.get(XP), "old xp");
  assert.equal(map.get(XP + "-backup"), "new xp");
  restorePrevious(globalThis.localStorage);
  assert.equal(map.get(XP), "new xp");

  map.set(KEY + "-backup", "{broken");
  const snapshot = new Map(map);
  assert.throws(() => restorePrevious(globalThis.localStorage));
  assert.deepEqual(map, snapshot);
});

test("Loading a group marks its saved regular members as Group Ironman", async (t) => {
  const controller = createCompassController();
  t.after(() => controller.destroy());
  const player = platformPlayer();
  controller.addPlayer(player, "Regular account", "f2p");
  controller.state.update((s) => ({
    ...s,
    groups: [{ id: 1, members: [{ name: player.name }] }],
  }));
  t.mock.method(globalThis, "fetch", async () => {
    throw new Error("offline");
  });
  await controller.importGroupMembers(1);
  const { profiles, activeId } = get(controller.state);
  assert.equal(profiles.find((p) => p.id === activeId).kind, "Group Ironman");
});

test("An unreadable save is kept as is until Start fresh, which backs it up first", (t) => {
  const map = fakeStorage(t, { [KEY]: "{broken" });
  const controller = createCompassController();
  t.after(() => controller.destroy());
  controller.initialize();
  assert.equal(get(controller.unreadableSave), "{broken");
  controller.updateProfile((p) => ({ ...p, mode: "members" }));
  assert.equal(map.get(KEY), "{broken");
  controller.startFresh();
  assert.equal(map.get(KEY + "-backup"), "{broken");
  assert.equal(get(controller.unreadableSave), undefined);
  assert.equal(JSON.parse(map.get(KEY)).version, 1);
  controller.updateProfile((p) => ({ ...p, mode: "f2p" }));
  assert.equal(JSON.parse(map.get(KEY)).profiles[0].mode, "f2p");
});

test("Removing a player can be undone at the same position, re-selecting it if it was active", (t) => {
  const controller = createCompassController();
  t.after(() => controller.destroy());
  const before = get(controller.state);
  const ids = before.profiles.map((p) => p.id);
  const middle = ids[1];
  controller.selectProfile(middle);
  controller.removePlayer(middle);
  assert.deepEqual(
    get(controller.state).profiles.map((p) => p.id),
    ids.filter((id) => id !== middle),
  );
  const { action } = get(controller.notice);
  assert.equal(action.label, "Undo");
  action.run();
  const after = get(controller.state);
  assert.deepEqual(
    after.profiles.map((p) => p.id),
    ids,
  );
  assert.equal(after.activeId, middle);
  assert.equal(get(controller.notice), undefined);

  controller.selectProfile(ids[0]);
  controller.removePlayer(middle);
  get(controller.notice).action.run();
  assert.equal(get(controller.state).activeId, ids[0]);
  assert.deepEqual(
    get(controller.state).profiles.map((p) => p.id),
    ids,
  );
});

test("A lookup records what Jagex's event list says about membership, and never changes a saved planning mode", () => {
  const controller = createCompassController();
  const player = platformPlayer();
  const lookup = (events) => {
    controller.addPlayer({ ...player, events }, "Regular account", "f2p");
    const saved = get(controller.state);
    return saved.profiles.find((p) => p.id === saved.activeId);
  };
  let profile = lookup({ status: "available", events: [] });
  assert.equal(profile.jagexMembership, "members");
  // A new player takes Jagex's word over the fallback; later lookups leave the mode alone.
  assert.equal(profile.mode, "members");
  profile = lookup({ status: "unavailable", reason: "service-unavailable" });
  assert.equal(profile.jagexMembership, "members");
  profile = lookup({ status: "unavailable", reason: "not-member" });
  assert.equal(profile.jagexMembership, "f2p");
  assert.equal(profile.mode, "members");
});

test("A full browser drops the backups and saves again", (t) => {
  const map = fakeStorage(t, { "rs3-compass-theme-backup": "old" });
  const write = localStorage.setItem;
  localStorage.setItem = (key, value) => {
    if (map.has("rs3-compass-theme-backup"))
      throw new DOMException("full", "QuotaExceededError");
    write(key, value);
  };
  const controller = createCompassController();
  controller.initialize();
  t.after(() => controller.destroy());
  assert.equal(get(controller.storageError), false);
  assert.equal(map.has("rs3-compass-theme-backup"), false);
  assert.ok(map.has(KEY));
});
