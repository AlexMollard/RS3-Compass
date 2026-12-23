import type { Profile } from "../data.ts";
import {
  normalizePlayerName,
  playerKey,
  publicProfileId,
} from "./playerName.ts";

export const ROSTER_LIMIT = 5;

/** The valid, distinct names among `values`, at most five. Everything else is dropped. */
function rosterNames(values: readonly string[]): string[] {
  const names = new Map<string, string>();
  for (const value of values) {
    if (names.size === ROSTER_LIMIT) break;
    try {
      const key = playerKey(value);
      if (!names.has(key)) names.set(key, normalizePlayerName(value));
    } catch {
      // Anyone can write a link: an invalid name is ignored.
    }
  }
  return [...names.values()];
}

/** The names in a link's `?players=`, from its query string. */
export function parseRoster(search: string | URLSearchParams): string[] {
  const value = new URLSearchParams(search).get("players") ?? "";
  // Bounded before splitting: five names never need more.
  return rosterNames(value.slice(0, 500).split(","));
}

/** The linked names as members, with saved public data where there is any. */
export function linkedMembers(
  names: readonly string[],
  profiles: readonly Profile[],
) {
  return names.map((name) => {
    const id = publicProfileId(name);
    const profile = profiles.find(
      (p) => p.id === id && p.source === "hiscores",
    );
    return { member: { name: profile?.name ?? name }, profile };
  });
}

/**
 * `href` with `next` applied; an empty value removes its key. Naming a group, even to
 * clear it, is picking one, so the link's players no longer apply.
 */
export function pageUrl(
  href: string,
  next: Readonly<Record<string, string | undefined>>,
): URL {
  const url = new URL(href);
  if ("group" in next) url.searchParams.delete("players");
  for (const [key, value] of Object.entries(next))
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  return url;
}

/** `href` with its players replaced; it carries names only, never progress. */
export function rosterLink(href: string, names: readonly string[]): string {
  const url = new URL(href);
  url.searchParams.delete("players");
  const players = rosterNames(names).map(encodeURIComponent).join(",");
  url.search = [url.searchParams.toString(), players && `players=${players}`]
    .filter(Boolean)
    .join("&");
  return url.href;
}
