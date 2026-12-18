// Moving saved progress from the old Deno Deploy address to the Cloudflare one.
// Browser storage belongs to one address, so the old site packs it into the new
// address's #fragment, which browsers never send to a server.
// shortcut: remove with the old-site banner once Deno Deploy shuts down (April 2027).

export const NEW_SITE = "https://rs3-compass.alexmollard.workers.dev";
const PREFIX = "#move=";
// Profiles, XP history, recaps, theme, view choices and per-player quest goals.
const KEY = /^(rs3-compass[\w.-]*|compass\.[\w.-]+)$/;
const MAX_BYTES = 5_000_000;
const MAX_KEYS = 500;

export const isOldSite = (hostname: string) => hostname.endsWith(".deno.net");

/** Every Compass entry in this browser's storage. */
export function collectProgress(storage: Storage): Record<string, string> {
  const result: Record<string, string> = {};
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    const value = key === null ? null : storage.getItem(key);
    if (key && value !== null && KEY.test(key)) result[key] = value;
  }
  return result;
}

/** The stream's output, or undefined once it passes `limit` bytes (a decompression bomb). */
async function pipe(
  bytes: Uint8Array<ArrayBuffer>,
  stream: CompressionStream | DecompressionStream,
  limit = Infinity,
): Promise<Uint8Array | undefined> {
  const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (let read = await reader.read(); !read.done; read = await reader.read()) {
    size += read.value.length;
    if (size > limit) {
      await reader.cancel();
      return undefined;
    }
    chunks.push(read.value);
  }
  const result = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.length;
  }
  return result;
}

/** The new site's address carrying this progress. */
export async function moveUrl(progress: Record<string, string>): Promise<string> {
  const packed = (await pipe(
    new TextEncoder().encode(JSON.stringify(progress)),
    new CompressionStream("deflate-raw"),
  ))!;
  // Chunked so large histories don't overflow String.fromCharCode's argument limit.
  let binary = "";
  for (let i = 0; i < packed.length; i += 0x8000)
    binary += String.fromCharCode(...packed.subarray(i, i + 0x8000));
  const base64 = btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
  return `${NEW_SITE}/${PREFIX}${base64}`;
}

/**
 * The progress carried in a #move= fragment, or undefined if there is none or
 * it is not valid Compass data. Anyone can craft such a link, so only Compass
 * keys with string values are accepted, and the caller asks before writing.
 */
export async function readMove(
  hash: string,
): Promise<Record<string, string> | undefined> {
  if (!hash.startsWith(PREFIX)) return undefined;
  try {
    const base64 = hash.slice(PREFIX.length).replaceAll("-", "+").replaceAll("_", "/");
    const packed = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const bytes = await pipe(packed, new DecompressionStream("deflate-raw"), MAX_BYTES);
    if (!bytes) return undefined;
    const data: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!data || typeof data !== "object" || Array.isArray(data)) return undefined;
    const entries = Object.entries(data);
    if (
      entries.length === 0 ||
      entries.length > MAX_KEYS ||
      !entries.every(([key, value]) => KEY.test(key) && typeof value === "string")
    )
      return undefined;
    return Object.fromEntries(entries) as Record<string, string>;
  } catch {
    return undefined;
  }
}

/** Replaces this browser's Compass entries with the moved ones. */
export function applyMove(storage: Storage, progress: Record<string, string>) {
  for (const key of Object.keys(collectProgress(storage))) storage.removeItem(key);
  for (const [key, value] of Object.entries(progress)) storage.setItem(key, value);
}
