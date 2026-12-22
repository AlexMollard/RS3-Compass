import { json } from "@sveltejs/kit";
import type { RequestHandler } from "@sveltejs/kit";
import {
  GROUP_CACHE_MS,
  GroupLookupError,
  groupLookupService,
} from "../../../lib/server/groupLookup";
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
    const competitive = url.searchParams.get("competitive");
    const size = url.searchParams.get("size");
    const group = await groupLookupService.lookup(
      {
        name: url.searchParams.get("name"),
        size: size && /^[2-5]$/.test(size) ? Number(size) : undefined,
        isCompetitive:
          competitive === "true"
            ? true
            : competitive === "false"
              ? false
              : undefined,
      },
      client,
    );
    const remaining = Math.max(
      0,
      Math.floor((group.fetchedAt + GROUP_CACHE_MS - Date.now()) / 1000),
    );
    return json(group, {
      headers: {
        ...SECURITY_HEADERS,
        "cache-control": `public, max-age=${remaining}, s-maxage=${remaining}`,
      },
    });
  } catch (cause) {
    // The service logs its own failures; anything else is unexpected.
    if (!(cause instanceof GroupLookupError))
      console.error("Group lookup failed:", cause);
    const error =
      cause instanceof GroupLookupError
        ? cause
        : new GroupLookupError(
            "Group lookup is unavailable. Existing progress has not changed.",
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
