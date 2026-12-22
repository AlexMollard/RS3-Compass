import { isRecord } from "../guards.ts";
import type { PlayerImportStatus } from "../playerTypes.ts";
import { upstreamInit } from "./upstream.ts";

export function adventurerError(
  value: unknown,
): Exclude<PlayerImportStatus, "available"> {
  if (isRecord(value)) {
    const error = value.error;
    if (error === "PLAYER_NOT_FOUND") return "private-or-unavailable";
    if (error === "PLAYER_NOT_MEMBER") return "not-member";
  }
  return "service-unavailable";
}

export async function fetchAdventurer(
  name: string,
  endpoint: string,
  fetcher: typeof fetch,
): Promise<{ value: unknown; ok: boolean; status: number }> {
  const response = await fetcher(
    new URL(
      `https://secure.runescape.com/m=adventurers-log/api/v1/${endpoint}/${encodeURIComponent(name)}`,
    ),
    upstreamInit("application/json", "RS3 Compass public player lookup"),
  );
  const { ok, status } = response;
  // An error status need not come with JSON; the status says more than a parse error.
  const value = await response.json().catch((cause: unknown) => {
    if (!ok) return undefined;
    throw cause;
  });
  return { value, ok, status };
}

/** Logs an "unavailable" result that is not an expected answer. No player data is logged. */
export function logAdventurerResult(
  endpoint: string,
  result: { status: string; reason?: string },
  status: number,
): void {
  if (result.reason !== "service-unavailable") return;
  if (status === 404 || status === 429) return;
  console.error(`${endpoint} returned unusable data (HTTP ${status})`);
}
