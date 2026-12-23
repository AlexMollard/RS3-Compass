// For the Deno build only: adapter-node precompresses static files but sends server replies
// uncompressed. Cloudflare compresses by itself, and encoding twice broke the API there.
const COMPRESSIBLE = /^(text\/(html|plain|xml)|application\/(json|xml))\b/;
const MIN_BYTES = 1024;

const acceptsGzip = (header: string) =>
  header.split(",").some((part) => {
    const [coding, ...params] = part.split(";").map((piece) => piece.trim());
    return coding === "gzip" && !params.some((p) => /^q=0(\.0*)?$/.test(p));
  });

export function compress(request: Request, response: Response): Response {
  // Kit sets content-length on every whole body, so a streamed reply has none.
  const length = Number(response.headers.get("content-length"));
  if (
    !response.body ||
    response.status === 206 ||
    !(length >= MIN_BYTES) ||
    response.headers.has("content-encoding") ||
    !COMPRESSIBLE.test(response.headers.get("content-type") ?? "")
  )
    return response;
  const headers = new Headers(response.headers);
  headers.append("vary", "Accept-Encoding");
  let body: ReadableStream = response.body;
  if (acceptsGzip(request.headers.get("accept-encoding") ?? "")) {
    headers.set("content-encoding", "gzip");
    headers.delete("content-length");
    // A distinct strong tag, which Kit can still match for a 304.
    const etag = headers.get("etag");
    if (etag) headers.set("etag", etag.replace(/"$/, '.gz"'));
    body = body.pipeThrough(new CompressionStream("gzip"));
  }
  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
