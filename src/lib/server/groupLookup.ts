import { parse } from "parse5";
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
import { upstreamInit } from "./upstream.ts";

export const GROUP_CACHE_MS = 10 * 60 * 1000;
const MAX_CACHED = 128;
const MAX_IN_FLIGHT = 8;
const MAX_PER_MINUTE = 60;
const MAX_HTML = 2_000_000;

type Node = {
  nodeName: string;
  value?: string;
  attrs?: { name: string; value: string }[];
  childNodes?: Node[];
  parentNode?: Node;
};
type RecordValue = Record<string, unknown>;
const attr = (node: Node, name: string) =>
  node.attrs?.find((item) => item.name === name)?.value;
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
const unavailable = () =>
  new GroupLookupError(
    "RuneScape's group service returned unavailable or invalid data. Existing progress has not changed.",
    502,
  );
const notFound = () =>
  new GroupLookupError(
    "No group was found in that size and type. Check the group name and category.",
    404,
  );

function nodes(root: Node): Node[] {
  const result: Node[] = [];
  const stack = [root];
  while (stack.length) {
    const node = stack.pop()!;
    result.push(node);
    if (result.length > 100_000) throw unavailable();
    if (node.childNodes)
      for (let i = node.childNodes.length - 1; i >= 0; i--)
        stack.push(node.childNodes[i]);
  }
  return result;
}

function document(html: string): Node {
  if (html.length > MAX_HTML) throw unavailable();
  // Scripts, SVGs and member accordions are ~85% of a group page and hold nothing read here; skipping them cuts parse CPU ~3x.
  return parse(
    html.replace(
      /<script\b[\s\S]*?<\/script\s*>|<svg\b[\s\S]*?<\/svg\s*>|<details\b[\s\S]*?<\/details\s*>/gi,
      "",
    ),
  ) as unknown as Node;
}

const text = (node: Node): string =>
  node.nodeName === "#text"
    ? (node.value ?? "")
    : node.nodeName === "script" || node.nodeName === "style"
      ? ""
      : (node.childNodes ?? []).map(text).join("");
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
  const names = nodes(document(html)).flatMap((node) => {
    const href = node.nodeName === "a" ? attr(node, "href") : undefined;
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
  const all = nodes(document(html));
  const overall = all.filter((node) => {
    if (attr(node, "role") !== "row") return false;
    const cells = (node.childNodes ?? []).filter(
      (cell) => attr(cell, "role") === "cell",
    );
    return cells.length === 4 && text(cells[1]).trim() === "Overall";
  });
  const images = all.filter((node) => {
    if (node.nodeName !== "img" || !attr(node, "src")?.includes("/m=avatar-rs/"))
      return false;
    // Member accordions repeat avatars; the roster is the header outside those details.
    for (let parent = node.parentNode; parent; parent = parent.parentNode)
      if (parent.nodeName === "details") return false;
    return true;
  });
  // A name not written exactly as RuneScape has it renders the page shell without scores.
  if (overall.length !== 1 || images.length < 1 || images.length > 5)
    throw unavailable();
  const [rank, , totalLevel, totalXp] = (overall[0].childNodes ?? [])
    .filter((cell) => attr(cell, "role") === "cell")
    .map((cell) => integer(text(cell)));
  if (
    !isSafeInteger(rank, 1) ||
    !isSafeInteger(totalLevel, 1) ||
    !isSafeInteger(totalXp)
  )
    throw unavailable();
  const names = new Set<string>();
  const members = images.map((image) => {
    const alt = attr(image, "alt");
    if (!alt) throw unavailable();
    let parsedName: string;
    try {
      const url = new URL(attr(image, "src")!);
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
      throw unavailable();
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
        scoresUrl.searchParams.set("isCompetitive", String(query.isCompetitive));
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
        throw cause instanceof GroupLookupError ? cause : unavailable();
      }
    })().finally(() => pending.delete(key));
    pending.set(key, task);
    return task;
  }
  return { lookup };
}

export const groupLookupService = createGroupLookupService();
