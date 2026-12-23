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

/** The backed-up entries, under the keys they belong to. */
export function collectBackups(storage: Storage): Record<string, string> {
  const result: Record<string, string> = {};
  for (let i = 0; i < storage.length; i++) {
    const name = storage.key(i);
    if (!name?.endsWith(BACKUP_SUFFIX)) continue;
    const key = name.slice(0, -BACKUP_SUFFIX.length);
    const value = storage.getItem(name);
    if (value !== null && PROGRESS_KEY.test(key)) result[key] = value;
  }
  return result;
}

/** Frees the space the backups take; true if there was anything to delete. */
export function dropBackups(storage: Storage): boolean {
  const keys = Object.keys(collectBackups(storage));
  for (const key of keys) storage.removeItem(key + BACKUP_SUFFIX);
  return keys.length > 0;
}

/**
 * Writes `next` and deletes `remove`, keeping what that replaces as the only
 * backups. All or nothing: on a failed write everything is put back and it throws.
 */
export function replaceProgress(
  storage: Storage,
  next: Record<string, string>,
  remove: string[] = [],
) {
  const changes = new Map<string, string | null>();
  for (const key of Object.keys(collectBackups(storage)))
    changes.set(key + BACKUP_SUFFIX, null);
  for (const key of [...remove, ...Object.keys(next)]) {
    const value = storage.getItem(key);
    if (value !== null) changes.set(key + BACKUP_SUFFIX, value);
  }
  for (const key of remove) changes.set(key, null);
  for (const [key, value] of Object.entries(next)) changes.set(key, value);
  const done: [string, string | null][] = [];
  try {
    for (const [key, value] of changes) {
      const before = storage.getItem(key);
      if (value === null) storage.removeItem(key);
      else storage.setItem(key, value);
      done.push([key, before]);
    }
  } catch (error) {
    // Clear what was written first, so the originals are sure to fit again.
    for (const [key] of done) storage.removeItem(key);
    for (const [key, value] of done)
      if (value !== null)
        try {
          storage.setItem(key, value);
        } catch {
          // Nothing more can be done for this entry; still restore the rest.
        }
    throw error;
  }
}
