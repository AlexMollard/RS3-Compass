import { json } from "@sveltejs/kit";
import type { RequestHandler } from "@sveltejs/kit";
import {
  playerCacheMs,
  PlayerLookupError,
  playerLookupService,
} from "../../../lib/server/playerLookup";
import { SECURITY_HEADERS } from "../../../lib/server/securityHeaders";

export const GET: RequestHandler = async ({ url, getClientAddress }) => {
  let client: string | undefined;
  try {
    // On Cloudflare this is the visitor's IP from cf-connecting-ip. On Deno (adapter-node) it is
    // the socket peer, or ADDRESS_HEADER when set (it throws if a request lacks that header).
    client = getClientAddress();
  } catch {
    // Without an address, only the shared upstream budget applies.
  }
  try {
    const player = await playerLookupService.lookup(
      url.searchParams.get("name"),
      client,
    );
    const remaining = Math.max(
      0,
      Math.floor(
        (player.fetchedAt + playerCacheMs(player) - Date.now()) / 1000,
      ),
    );
    return json(player, {
      headers: {
        ...SECURITY_HEADERS,
        "cache-control": `public, max-age=${remaining}, s-maxage=${remaining}`,
      },
    });
  } catch (cause) {
    // The service logs its own failures; anything else is unexpected.
    if (!(cause instanceof PlayerLookupError))
      console.error("Player lookup failed:", cause);
    const error =
      cause instanceof PlayerLookupError
        ? cause
        : new PlayerLookupError(
            "Player lookup is unavailable. Existing progress has not changed.",
            502,
          );
    return json(
      { error: error.message },
      {
        status: error.status,
        headers: {
          ...SECURITY_HEADERS,
          "cache-control": "no-store",
          ...(error.status === 429
            ? { "retry-after": String(error.retryAfter ?? 60) }
            : {}),
        },
      },
    );
  }
};
