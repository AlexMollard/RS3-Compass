import { isGroupLookup, normalizeGroupQuery } from "../groupData.ts";
import type { GroupLookup, GroupQuery } from "../groupTypes.ts";
import { isRecord, isSafeInteger } from "../guards.ts";
import { LruMap } from "../lru.ts";
import { normalizePlayerName, playerKey } from "../playerName.ts";
import {
  createClientLimiter,
  createWindowLimiter,
  IN_FLIGHT_RETRY_SECONDS,
} from "./rateLimit.ts";
import { logUpstreamFailure, upstreamInit } from "./upstream.ts";

export const GROUP_CACHE_MS = 10 * 60 * 1000;
const MAX_CACHED = 128;
const MAX_IN_FLIGHT = 8;
const MAX_PER_MINUTE = 60;
const MAX_HTML = 2_000_000;

/** A tag and where the text before it sits in the scanned body. */
type Tag = {
  close: boolean;
  name: string;
  attrs?: Map<string, string>;
  textStart: number;
  textEnd: number;
};
type RecordValue = Record<string, unknown>;
const sameName = (a: string, b: string) =>
  a.trim().replace(/ +/g, " ").toLocaleLowerCase("en") ===
  b.trim().replace(/ +/g, " ").toLocaleLowerCase("en");

export class GroupLookupError extends Error {
  readonly status: number;
  /** Seconds a 429 asks the caller to wait, when known. */
  readonly retryAfter?: number;
  constructor(message: string, status: number, retryAfter?: number) {
    super(message);
    this.status = status;
    this.retryAfter = retryAfter;
  }
}
const busy = (retryAfter?: number) =>
  new GroupLookupError(
    "Group lookup is busy. Wait a moment before trying again.",
    429,
    retryAfter,
  );
const unavailable = (cause?: string) =>
  Object.assign(
    new GroupLookupError(
      "RuneScape's group service returned unavailable or invalid data. Existing progress has not changed.",
      502,
    ),
    cause ? { cause } : {},
  );
const notFound = () =>
  new GroupLookupError(
    "No group was found in that size and type. Check the group name and category.",
    404,
  );

// Scripts, styles, SVGs and member accordions are ~85% of a group page and hold nothing read here.
const SKIPPED =
  /<script\b[\s\S]*?<\/script\s*>|<style\b[\s\S]*?<\/style\s*>|<svg\b[\s\S]*?<\/svg\s*>|<details\b[\s\S]*?<\/details\s*>|<!--[\s\S]*?-->/gi;
const TAG = /<(\/?)([a-z][a-z0-9-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/gi;
const ATTR =
  /([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
const ENTITIES: Record<string, string> = {
  amp: "&",
  quot: '"',
  apos: "'",
  lt: "<",
  gt: ">",
  nbsp: "\u00a0",
};
const decode = (value: string) =>
  value.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, name: string) => {
    if (name[0] !== "#") return ENTITIES[name.toLowerCase()] ?? entity;
    const hex = name[1] === "x" || name[1] === "X";
    const code = parseInt(name.slice(hex ? 2 : 1), hex ? 16 : 10);
    return code <= 0x10ffff ? String.fromCodePoint(code) : entity;
  });

/**
 * The page's tags in order. A small scanner rather than a full HTML parser:
 * these pages are React output, which quotes every attribute, and each reader
 * below fails closed on anything unexpected.
 */
function scan(html: string): { body: string; tags: Tag[] } {
  if (html.length > MAX_HTML) throw unavailable();
  const body = html.replace(SKIPPED, "");
  const tags: Tag[] = [];
  let textStart = 0;
  for (const match of body.matchAll(TAG)) {
    if (tags.length >= 100_000) throw unavailable();
    const name = match[2].toLowerCase();
    let attrs: Map<string, string> | undefined;
    // Only links, images and role attributes are read, so other tags skip the attribute pass.
    if (name === "a" || name === "img" || /role/i.test(match[3])) {
      attrs = new Map();
      for (const [, key, double, single, bare] of match[3].matchAll(ATTR)) {
        const lower = key.toLowerCase();
        if (!attrs.has(lower))
          attrs.set(lower, decode(double ?? single ?? bare ?? ""));
      }
    }
    tags.push({
      close: match[1] === "/",
      name,
      attrs,
      textStart,
      textEnd: match.index,
    });
    textStart = match.index + match[0].length;
  }
  return { body, tags };
}

/** The text of each cell, for every element with role="row" whose direct children have role="cell". */
function rows({ body, tags }: { body: string; tags: Tag[] }): string[][] {
  const result: string[][] = [];
  const open: { cells?: string[]; cell?: number; tag: string }[] = [];
  // Open cells with their depth in `open`, outermost first: text belongs to all of them.
  const cells: { depth: number; cells: string[]; cell: number }[] = [];
  for (const tag of tags) {
    if (cells.length && tag.textEnd > tag.textStart) {
      const text = decode(body.slice(tag.textStart, tag.textEnd));
      for (const open of cells) open.cells[open.cell] += text;
    }
    if (tag.close) {
      const at = open.findLastIndex((element) => element.tag === tag.name);
      if (at >= 0) open.length = at;
      while (cells.length && cells.at(-1)!.depth >= open.length) cells.pop();
    } else if (!VOID.has(tag.name)) {
      const parent = open.at(-1);
      const role = tag.attrs?.get("role");
      if (role === "row") {
        const row: string[] = [];
        result.push(row);
        open.push({ cells: row, tag: tag.name });
      } else if (
        role === "cell" &&
        parent?.cells &&
        parent.cell === undefined
      ) {
        parent.cells.push("");
        const cell = { cells: parent.cells, cell: parent.cells.length - 1 };
        cells.push({ depth: open.length, ...cell });
        open.push({ ...cell, tag: tag.name });
      } else open.push({ tag: tag.name });
    }
  }
  return result;
}
const VOID = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "source",
  "track",
  "wbr",
]);
const integer = (value: string) =>
  /^\d{1,3}(,\d{3})*$|^\d+$/.test(value.trim())
    ? Number(value.trim().replace(/,/g, ""))
    : NaN;

/** The name search on a scores listing: the group's name as RuneScape writes it, which its own page needs. */
export function parseGroupSearch(
  html: string,
  name: string,
  isCompetitive: boolean,
): string {
  const prefix = `/hiscores/group-ironman/${isCompetitive ? "competitive" : "regular"}/group/`;
  const names = scan(html).tags.flatMap((tag) => {
    const href =
      tag.name === "a" && !tag.close ? tag.attrs?.get("href") : undefined;
    if (!href?.startsWith(prefix)) return [];
    try {
      return [decodeURIComponent(href.slice(prefix.length))];
    } catch {
      throw unavailable();
    }
  });
  if (names.length === 0) throw notFound();
  const matches = names.filter((found) => sameName(found, name));
  if (matches.length !== 1) throw unavailable();
  return matches[0];
}

/** The group's public page: its overall rank and totals, and the members in its header. */
export function parseGroupPage(html: string): {
  rank: number;
  totalLevel: number;
  totalXp: number;
  members: { name: string }[];
} {
  const page = scan(html);
  const overall = rows(page).filter(
    (cells) => cells.length === 4 && cells[1].trim() === "Overall",
  );
  // Member accordions repeat avatars; scan drops those details, leaving the roster in the header.
  const images = page.tags.flatMap((tag) => {
    const attrs = tag.name === "img" ? tag.attrs : undefined;
    return attrs?.get("src")?.includes("/m=avatar-rs/") ? [attrs] : [];
  });
  // A name not written exactly as RuneScape has it renders the page shell without scores.
  if (overall.length !== 1 || images.length < 1 || images.length > 5)
    throw unavailable();
  const [rank, , totalLevel, totalXp] = overall[0].map(integer);
  if (
    !isSafeInteger(rank, 1) ||
    !isSafeInteger(totalLevel, 1) ||
    !isSafeInteger(totalXp)
  )
    throw unavailable();
  const names = new Set<string>();
  const members = images.map((image) => {
    const alt = image.get("alt");
    if (!alt) throw unavailable();
    let parsedName: string;
    try {
      const url = new URL(image.get("src")!);
      if (
        url.origin !== "https://secure.runescape.com" ||
        !url.pathname.startsWith("/m=avatar-rs/") ||
        !url.pathname.endsWith("/chat.png")
      )
        throw unavailable();
      parsedName = normalizePlayerName(
        decodeURIComponent(
          url.pathname.slice("/m=avatar-rs/".length, -"/chat.png".length),
        ),
      );
      if (playerKey(alt) !== playerKey(parsedName)) throw unavailable();
    } catch {
      throw unavailable();
    }
    const key = playerKey(parsedName);
    if (names.has(key)) throw unavailable();
    names.add(key);
    return { name: normalizePlayerName(alt) };
  });
  return { rank, totalLevel, totalXp, members };
}

export const SCORES_PAGE = 20;

/** One page of RuneScape's Group Ironman scores JSON, searched for the named group. */
export function parseGroupScores(
  json: string,
  name: string,
  isCompetitive: boolean,
): {
  id: number;
  name: string;
  size: GroupQuery["size"];
  isCompetitive: boolean;
  founder: boolean;
  totalLevel: number;
  totalXp: number;
} {
  let page: unknown;
  try {
    page = JSON.parse(json);
  } catch {
    throw unavailable();
  }
  if (!isRecord(page) || !Array.isArray(page.content)) throw unavailable();
  const matches = page.content.filter(
    (v: unknown) =>
      isRecord(v) && typeof v.name === "string" && sameName(v.name, name),
  );
  if (matches.length !== 1) throw unavailable();
  const group = matches[0] as RecordValue;
  if (
    !isSafeInteger(group.id, 1) ||
    typeof group.name !== "string" ||
    ![2, 3, 4, 5].includes(group.size as number) ||
    group.isCompetitive !== isCompetitive ||
    typeof group.founder !== "boolean" ||
    !isSafeInteger(group.groupTotalLevel, 1) ||
    !isSafeInteger(group.groupTotalXp)
  )
    throw unavailable();
  return {
    id: group.id,
    name: group.name,
    size: group.size as GroupQuery["size"],
    isCompetitive,
    founder: group.founder,
    totalLevel: group.groupTotalLevel,
    totalXp: group.groupTotalXp,
  };
}

export function createGroupLookupService(
  fetcher: typeof fetch = fetch,
  now: () => number = Date.now,
) {
  const cache = new LruMap<string, GroupLookup>(MAX_CACHED);
  const pending = new Map<string, Promise<GroupLookup>>();
  const takeUpstream = createWindowLimiter(MAX_PER_MINUTE);
  const takeClient = createClientLimiter();
  async function request(url: URL, accept: string): Promise<string> {
    const wait = takeUpstream(now());
    if (wait !== undefined) throw busy(wait);
    const response = await fetcher(
      url,
      upstreamInit(accept, "RS3 Compass public Group Ironman lookup"),
    );
    if (response.status === 429) {
      await response.body?.cancel();
      throw busy();
    }
    if (
      !response.ok ||
      Number(response.headers.get("content-length")) > MAX_HTML ||
      !response.body
    ) {
      await response.body?.cancel();
      throw unavailable(`upstream HTTP ${response.status}`);
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8", { fatal: true });
    const parts: string[] = [];
    let bytes = 0;
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > MAX_HTML) {
          await reader.cancel();
          throw unavailable();
        }
        parts.push(decoder.decode(value, { stream: true }));
      }
      parts.push(decoder.decode());
      return parts.join("");
    } finally {
      reader.releaseLock();
    }
  }
  /** `client` identifies the caller for its per-client share; omit it to use only the shared budget. */
  async function lookup(input: unknown, client?: string): Promise<GroupLookup> {
    let query: GroupQuery;
    try {
      query = normalizeGroupQuery(input);
    } catch (cause) {
      throw new GroupLookupError(
        cause instanceof Error ? cause.message : "Enter a group name.",
        400,
      );
    }
    const key = `${query.size}:${query.isCompetitive}:${query.name.toLocaleLowerCase("en")}`;
    const cached = cache.get(key);
    if (cached && cached.fetchedAt + GROUP_CACHE_MS > now()) return cached;
    cache.delete(key);
    const existing = pending.get(key);
    if (existing) return existing;
    if (pending.size >= MAX_IN_FLIGHT) throw busy(IN_FLIGHT_RETRY_SECONDS);
    const clientWait =
      client === undefined ? undefined : takeClient(client, now());
    if (clientWait !== undefined)
      throw new GroupLookupError(
        "Too many group lookups from this connection. Wait a moment before trying again.",
        429,
        clientWait,
      );
    const task = (async () => {
      try {
        const mode = query.isCompetitive ? "competitive" : "regular";
        const base = `https://rs.runescape.com/hiscores/group-ironman/${mode}`;
        // The search ignores case and answers from the group's current size; its page needs the exact name.
        const searchUrl = new URL(`${base}/${query.size}`);
        searchUrl.searchParams.set("name", query.name);
        const name = parseGroupSearch(
          await request(searchUrl, "text/html"),
          query.name,
          query.isCompetitive,
        );
        const pageUrl = new URL(`${base}/group/${encodeURIComponent(name)}`);
        const page = parseGroupPage(await request(pageUrl, "text/html"));
        // The page carries no id; the scores page holding its rank does.
        const scoresUrl = new URL(
          "https://secure.runescape.com/m=runescape_gim_hiscores/v1/groupScores",
        );
        scoresUrl.searchParams.set("groupSize", String(page.members.length));
        scoresUrl.searchParams.set("size", String(SCORES_PAGE));
        scoresUrl.searchParams.set(
          "page",
          String(Math.floor((page.rank - 1) / SCORES_PAGE)),
        );
        scoresUrl.searchParams.set(
          "isCompetitive",
          String(query.isCompetitive),
        );
        const listing = parseGroupScores(
          await request(scoresUrl, "application/json"),
          name,
          query.isCompetitive,
        );
        if (page.members.length > listing.size) throw unavailable();
        const result = {
          ...listing,
          rank: page.rank,
          members: page.members,
          fetchedAt: now(),
        };
        if (!isGroupLookup(result)) throw unavailable();
        cache.set(key, result);
        const alias = `${query.size}:${query.isCompetitive}:${listing.name.toLocaleLowerCase("en")}`;
        cache.set(alias, result);
        return result;
      } catch (cause) {
        const error = cause instanceof GroupLookupError ? cause : unavailable();
        if (error.status === 502) logUpstreamFailure("Group lookup", cause);
        throw error;
      }
    })().finally(() => pending.delete(key));
    pending.set(key, task);
    return task;
  }
  return { lookup };
}

export const groupLookupService = createGroupLookupService();
