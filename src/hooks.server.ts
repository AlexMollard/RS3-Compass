import type { Handle } from "@sveltejs/kit/hooks";

const COMPRESSIBLE = /^(text\/html|application\/json)\b/;
const FORWARDING = ["x-forwarded-for", "x-real-ip", "forwarded", "cf-connecting-ip"];
let addressReported = false;

/** Which kind of address this is, without the address itself. */
export function addressKind(address: string | undefined): string {
  if (!address) return "none";
  const ip = address.replace(/^::ffff:/, "");
  if (ip === "::1" || ip.startsWith("127.")) return "loopback";
  if (/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|f[cd]|fe80:)/i.test(ip))
    return "private";
  return "public";
}

// shortcut: one-off log of what the host forwards, to choose ADDRESS_HEADER/XFF_DEPTH; remove once read from the Deno Deploy logs.
function reportAddress(event: Parameters<Handle>[0]["event"]) {
  if (addressReported || !event.url.pathname.startsWith("/api/")) return;
  addressReported = true;
  let socket: string | undefined;
  try {
    socket = event.getClientAddress();
  } catch {}
  const headers = FORWARDING.filter((h) => event.request.headers.has(h)).map(
    (h) =>
      h === "x-forwarded-for"
        ? `${h} (${event.request.headers.get(h)!.split(",").length} entries, rightmost ${addressKind(event.request.headers.get(h)!.split(",").at(-1)!.trim())})`
        : h,
  );
  console.log(
    `client address check: getClientAddress is ${addressKind(socket)}; forwarding headers: ${headers.join(", ") || "none"}`,
  );
}

// The Node adapter only precompresses static assets, and the host doesn't compress page HTML.
export const handle: Handle = async ({ event, resolve }) => {
  reportAddress(event);
  const response = await resolve(event);
  if (
    !response.body ||
    response.headers.has("content-encoding") ||
    !COMPRESSIBLE.test(response.headers.get("content-type") ?? "") ||
    !/\bgzip\b/.test(event.request.headers.get("accept-encoding") ?? "")
  )
    return response;
  const headers = new Headers(response.headers);
  headers.set("content-encoding", "gzip");
  headers.delete("content-length");
  headers.append("vary", "Accept-Encoding");
  const etag = headers.get("etag");
  if (etag && !etag.startsWith("W/")) headers.set("etag", "W/" + etag);
  return new Response(response.body.pipeThrough(new CompressionStream("gzip")), {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
};
