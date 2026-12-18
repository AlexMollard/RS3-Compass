import assert from "node:assert/strict";
import test from "node:test";
import { gunzipSync } from "node:zlib";
import { addressKind, handle } from "../src/hooks.server.ts";

const event = (path, encoding = "gzip, br") => ({
  url: new URL("http://localhost" + path),
  request: new Request("http://localhost" + path, {
    headers: { "accept-encoding": encoding },
  }),
  getClientAddress: () => "127.0.0.1",
});
const page = (type = "text/html") => () =>
  new Response("<p>hello</p>".repeat(50), {
    headers: { "content-type": type, "content-length": "600", etag: '"abc"' },
  });

test("addressKind classifies without exposing the address", () => {
  assert.equal(addressKind(undefined), "none");
  assert.equal(addressKind("::ffff:127.0.0.1"), "loopback");
  assert.equal(addressKind("10.2.3.4"), "private");
  assert.equal(addressKind("172.20.0.1"), "private");
  assert.equal(addressKind("172.32.0.1"), "public");
  assert.equal(addressKind("203.0.113.9"), "public");
});

test("handle gzips HTML for clients that accept it", async () => {
  const response = await handle({ event: event("/"), resolve: page() });
  assert.equal(response.headers.get("content-encoding"), "gzip");
  assert.equal(response.headers.get("content-length"), null);
  assert.equal(response.headers.get("etag"), 'W/"abc"');
  assert.match(response.headers.get("vary"), /Accept-Encoding/);
  const body = gunzipSync(Buffer.from(await response.arrayBuffer())).toString();
  assert.equal(body, "<p>hello</p>".repeat(50));
});

test("handle leaves other types and non-gzip clients alone", async () => {
  const image = await handle({ event: event("/"), resolve: page("image/png") });
  assert.equal(image.headers.get("content-encoding"), null);
  const plain = await handle({ event: event("/", "identity"), resolve: page() });
  assert.equal(plain.headers.get("content-encoding"), null);
  assert.equal(await plain.text(), "<p>hello</p>".repeat(50));
});
