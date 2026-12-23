import type { Handle } from "@sveltejs/kit/hooks";
import { compress } from "./lib/server/compress";
import { SECURITY_HEADERS } from "./lib/server/securityHeaders";

export const handle: Handle = async ({ event, resolve }) => {
  const response = await resolve(event);
  for (const [name, value] of Object.entries(SECURITY_HEADERS))
    response.headers.set(name, value);
  // MODE is replaced at build time, so the Cloudflare build drops compression altogether.
  return import.meta.env.MODE === "deno"
    ? compress(event.request, response)
    : response;
};
