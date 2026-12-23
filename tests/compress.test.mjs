import assert from "node:assert/strict";
import test from "node:test";
import { gunzipSync } from "node:zlib";
import { compress } from "../src/lib/server/compress.ts";

const text = "<p>hello</p>".repeat(200);
const request = (encoding) =>
  new Request("http://localhost/", {
    headers: encoding ? { "accept-encoding": encoding } : {},
  });
const reply = (headers = {}) =>
  new Response(text, {
    headers: {
      "content-type": "text/html",
      "content-length": String(text.length),
      etag: '"abc"',
      ...headers,
    },
  });

test("gzips a large page for a client that accepts it", async () => {
  const response = compress(request("br, gzip"), reply());
  assert.equal(response.headers.get("content-encoding"), "gzip");
  assert.equal(response.headers.get("content-length"), null);
  assert.equal(response.headers.get("etag"), '"abc.gz"');
  assert.equal(response.headers.get("vary"), "Accept-Encoding");
  const body = gunzipSync(Buffer.from(await response.arrayBuffer()));
  assert.equal(body.toString(), text);
});

test("only varies for a client that refuses gzip", async () => {
  for (const encoding of [undefined, "br", "gzip;q=0"]) {
    const response = compress(request(encoding), reply());
    assert.equal(response.headers.get("content-encoding"), null);
    assert.equal(response.headers.get("vary"), "Accept-Encoding");
    assert.equal(await response.text(), text);
  }
});

test("leaves encoded, tiny, streamed, binary and bodyless replies alone", () => {
  for (const response of [
    reply({ "content-encoding": "br" }),
    reply({ "content-length": "100" }),
    reply({ "content-type": "image/png" }),
    new Response(text, { headers: { "content-type": "text/html" } }),
    new Response(null, { status: 304 }),
  ])
    assert.equal(compress(request("gzip"), response), response);
});
