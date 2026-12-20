// Which browser-storage entries are Compass progress, and how to back them up.

export const BACKUP_SUFFIX = "-backup";
// Profiles, XP history, recaps, theme, view choices and per-player quest goals; never the backups.
export const PROGRESS_KEY =
  /^(?!.*-backup$)(rs3-compass[\w.-]*|compass\.[\w.-]+)$/;

/** Every Compass entry in this browser's storage. */
export function collectProgress(storage: Storage): Record<string, string> {
  const result: Record<string, string> = {};
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    const value = key === null ? null : storage.getItem(key);
    if (key && value !== null && PROGRESS_KEY.test(key)) result[key] = value;
  }
  return result;
}

/** Copies each key's current value to `<key>-backup`, so a replace can be undone by hand. */
export function backUpProgress(
  storage: Pick<Storage, "getItem" | "setItem">,
  keys: Iterable<string>,
) {
  for (const key of keys) {
    const value = storage.getItem(key);
    if (value !== null) storage.setItem(key + BACKUP_SUFFIX, value);
  }
}
