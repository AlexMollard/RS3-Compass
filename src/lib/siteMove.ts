// Moving saved progress from the old Deno Deploy address to the Cloudflare one.
// Browser storage belongs to one address, so the old site packs it into the new
// address's #fragment, which browsers never send to a server.
// shortcut: remove with the old-site banner once Deno Deploy shuts down (April 2027).
import { SAVE_KEY, parseSaved } from "./profileStore.ts";
import {
  PROGRESS_KEY,
  collectProgress,
  replaceProgress,
} from "./progressKeys.ts";

export const NEW_SITE = "https://rs3-compass.alexmollard.workers.dev";
const PREFIX = "#move=";
const KEY = PROGRESS_KEY;
const MAX_BYTES = 5_000_000;
const MAX_KEYS = 500;

export const isOldSite = (hostname: string) => hostname.endsWith(".deno.net");

/** The Deno build stays the main site until February 2027, two months before it closes. */
const DENO_MOVE_FROM = Date.UTC(2027, 1, 1);
export const showsMove = (hostname: string, mode: string, now = Date.now()) =>
  isOldSite(hostname) && (mode !== "deno" || now >= DENO_MOVE_FROM);

/** Chrome's address limit; other browsers allow more. */
const MAX_URL = 2_000_000;

export { collectProgress };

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

/** The new site's address carrying this progress, or undefined when it is too big for one. */
export async function moveUrl(
  progress: Record<string, string>,
): Promise<string | undefined> {
  const bytes = new TextEncoder().encode(JSON.stringify(progress));
  // readMove would refuse these.
  if (bytes.length > MAX_BYTES || Object.keys(progress).length > MAX_KEYS)
    return undefined;
  const packed = (await pipe(bytes, new CompressionStream("deflate-raw")))!;
  // Chunked so large histories don't overflow String.fromCharCode's argument limit.
  let binary = "";
  for (let i = 0; i < packed.length; i += 0x8000)
    binary += String.fromCharCode(...packed.subarray(i, i + 0x8000));
  const base64 = btoa(binary)
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
  const url = `${NEW_SITE}/${PREFIX}${base64}`;
  return url.length > MAX_URL ? undefined : url;
}

/**
 * The progress carried in a #move= fragment, or undefined if there is none or
 * it is not valid Compass data. Anyone can craft such a link, so only Compass
 * keys with string values and a readable main save are accepted, and the caller
 * asks before writing.
 */
export async function readMove(
  hash: string,
): Promise<Record<string, string> | undefined> {
  if (!hash.startsWith(PREFIX)) return undefined;
  try {
    const base64 = hash
      .slice(PREFIX.length)
      .replaceAll("-", "+")
      .replaceAll("_", "/");
    const packed = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const bytes = await pipe(
      packed,
      new DecompressionStream("deflate-raw"),
      MAX_BYTES,
    );
    if (!bytes) return undefined;
    const data: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!data || typeof data !== "object" || Array.isArray(data))
      return undefined;
    const entries = Object.entries(data);
    if (
      entries.length === 0 ||
      entries.length > MAX_KEYS ||
      !entries.every(
        ([key, value]) => KEY.test(key) && typeof value === "string",
      )
    )
      return undefined;
    const progress = Object.fromEntries(entries) as Record<string, string>;
    return parseSaved(progress[SAVE_KEY] ?? "") ? progress : undefined;
  } catch {
    return undefined;
  }
}

/** Replaces this browser's Compass entries with the moved ones, backing them up; all or nothing. */
export function applyMove(storage: Storage, progress: Record<string, string>) {
  replaceProgress(storage, progress, Object.keys(collectProgress(storage)));
}
