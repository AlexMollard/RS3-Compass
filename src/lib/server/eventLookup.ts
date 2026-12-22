import type { PlayerEvent, PlayerEventsImport } from "../playerTypes.ts";
import { isRecord } from "../guards.ts";
import { isPlayerEvent } from "../playerData.ts";
import { samePlayerName } from "../playerName.ts";
import {
  adventurerError,
  fetchAdventurer,
  logAdventurerResult,
} from "./adventurerLookup.ts";
import { logUpstreamFailure } from "./upstream.ts";

export function parseEventResponse(value: unknown): PlayerEventsImport {
  const unavailable = (): PlayerEventsImport => ({
    status: "unavailable",
    reason: adventurerError(value),
  });
  if (!isRecord(value)) return unavailable();
  const response = value;
  if (
    typeof response.name !== "string" ||
    !response.name.trim() ||
    !Array.isArray(response.events) ||
    response.events.length > 20
  )
    return unavailable();
  const events: PlayerEvent[] = [];
  for (const event of response.events) {
    if (!isPlayerEvent(event)) return unavailable();
    // Copy only the known fields.
    events.push({
      type: event.type,
      date: event.date,
      text: event.text,
      details: event.details,
    });
  }
  return { status: "available", name: response.name, events };
}

export async function lookupEvents(
  name: string,
  fetcher: typeof fetch,
): Promise<PlayerEventsImport> {
  try {
    const { value, ok, status } = await fetchAdventurer(
      name,
      "playerEvents",
      fetcher,
    );
    const parsed: PlayerEventsImport = ok
      ? parseEventResponse(value)
      : { status: "unavailable", reason: adventurerError(value) };
    const result: PlayerEventsImport =
      parsed.status === "available" && !samePlayerName(parsed.name, name)
        ? { status: "unavailable", reason: "service-unavailable" }
        : parsed;
    logAdventurerResult("playerEvents", result, status);
    return result;
  } catch (cause) {
    logUpstreamFailure("playerEvents", cause);
    return { status: "unavailable", reason: "service-unavailable" };
  }
}
