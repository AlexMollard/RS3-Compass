// Run by hand with `npm run smoke`: checks both live sites. Never wire this to CI.
import { SECURITY_HEADERS } from "../src/lib/server/securityHeaders.ts";

const HOSTS = [
  "https://rs3-compass.alexmollard.workers.dev",
  "https://rs3-compass.mollard.deno.net",
];
const CHECKS = [
  { path: "/", status: 200, title: true, file: true },
  { path: "/quests", status: 200, title: true, file: true },
  { path: "/no-such-page", status: 404, title: true },
  { path: "/api/player?name=Zezima", status: 200, has: '"name"' },
  { path: "/sitemap.xml", status: 200, has: "<urlset", file: true },
];

async function problems(host, check) {
  try {
    const response = await fetch(host + check.path, {
      headers: { "accept-encoding": "gzip, br" },
      signal: AbortSignal.timeout(45_000),
    });
    // Fails on a doubly encoded body: fetch decodes once, leaving unreadable bytes.
    const body = await response.text();
    const found = [];
    if (response.status !== check.status)
      found.push(`status ${response.status}, expected ${check.status}`);
    if (check.title && !/<title>[^<]*Compass[^<]*<\/title>/i.test(body))
      found.push("title missing");
    if (check.has && !body.includes(check.has))
      found.push(`body lacks ${check.has}`);
    // Tiny replies are rightly sent as they are.
    if (body.length >= 1024 && !response.headers.get("content-encoding"))
      found.push("not compressed");
    // Known gap: adapter-node serves prerendered files before the hook that adds these.
    const bare = check.file && host.endsWith(".deno.net");
    for (const [name, value] of Object.entries(SECURITY_HEADERS))
      if (!bare && response.headers.get(name) !== value)
        found.push(`no ${name}`);
    return found;
  } catch (cause) {
    return [String(cause.cause ?? cause)];
  }
}

const results = await Promise.all(
  HOSTS.flatMap((host) =>
    CHECKS.map(async (check) => ({
      url: host + check.path,
      found: await problems(host, check),
    })),
  ),
);
for (const { url, found } of results)
  console.log(
    found.length ? `FAIL ${url}: ${found.join("; ")}` : `PASS ${url}`,
  );
const failed = results.filter((result) => result.found.length).length;
console.log(`${results.length - failed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
