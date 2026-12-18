import test from "node:test";
import assert from "node:assert/strict";
import {
  createGroupLookupService,
  GroupLookupError,
  parseGroupPage,
  parseGroupScores,
  parseGroupSearch,
  GROUP_CACHE_MS,
} from "../src/lib/server/groupLookup.ts";

const query = { name: "ironmanies", size: 3, isCompetitive: true };
const entry = {
  id: 422362,
  name: "ironmanies",
  size: 3,
  isCompetitive: true,
  founder: true,
  groupTotalLevel: 3517,
  groupTotalXp: 25446861,
  toHighlight: false,
};
const link = (name, mode = "competitive") =>
  `<a href="/hiscores/group-ironman/${mode}/group/${encodeURIComponent(name)}"><span>${name}</span></a>`;
function search(names = ["ironmanies"]) {
  return names.length
    ? `<div role="table">${names.map((name) => `<div role="row"><div role="cell">${link(name)}</div></div>`).join("")}</div>`
    : `<div role="table"><p>No results found.</p></div>`;
}
const avatar = (name) =>
  `<img alt="${name}" src="https://secure.runescape.com/m=avatar-rs/${name}/chat.png?w=48&amp;h=48">`;
function page(names = ["Warmiar", "Ariatsa", "sunakyu"], rank = "1") {
  const overall = `<div role="table"><div role="row"><div role="cell">Rank</div><div role="cell">Skill</div><div role="cell">Level</div><div role="cell">XP</div></div><div role="row"><div role="cell"><div>${rank}</div></div><div role="cell">Overall</div><div role="cell"><div>3,517</div></div><div role="cell"><div>25,446,861</div></div></div></div>`;
  return `<div>${names.map(avatar).join("")}</div>${overall}${names.map((name) => `<details><summary>${avatar(name)}${name}</summary></details>`).join("")}`;
}
const scores = (content = [entry]) => JSON.stringify({ content, size: 20 });
const response = (body, status = 200) => new Response(body, { status });
/** Answers each of the three lookup requests from the given bodies. */
const routes =
  ({ found = search(), detail = page(), json = scores() } = {}) =>
  async (url) =>
    response(
      url.hostname === "secure.runescape.com"
        ? json
        : url.pathname.includes("/group/")
          ? detail
          : found,
    );

test("the search, the group page and the scores page produce group data", () => {
  assert.equal(
    parseGroupSearch(search(["iron", "IronManies"]), "ironmanies", true),
    "IronManies",
  );
  assert.deepEqual(parseGroupPage(page()), {
    rank: 1,
    totalLevel: 3517,
    totalXp: 25446861,
    members: [{ name: "Warmiar" }, { name: "Ariatsa" }, { name: "sunakyu" }],
  });
  assert.deepEqual(parseGroupScores(scores(), "ironmanies", true), {
    id: 422362,
    name: "ironmanies",
    size: 3,
    isCompetitive: true,
    founder: true,
    totalLevel: 3517,
    totalXp: 25446861,
  });
});

test("script and SVG bodies around the content do not change the parsed group", () => {
  const noise = (html) =>
    `<script>self.__next_f.push(["</div><a href=\\"x\\">"])</script><SCRIPT type="x">a</SCRIPT >${html}<svg><path d="M0"/></svg><script>b</script>`;
  assert.equal(
    parseGroupSearch(noise(search(["iron", "IronManies"])), "ironmanies", true),
    "IronManies",
  );
  assert.deepEqual(parseGroupPage(noise(page())), parseGroupPage(page()));
});

test("the scanner reads quoted attributes, entities and row boundaries like a browser", () => {
  const href = (value) =>
    `<a data-note="a>b" href="/hiscores/group-ironman/competitive/group/${value}">x</a>`;
  assert.equal(
    parseGroupSearch(
      `<div>${href("R&amp;D")}<!-- ${href("r&amp;d")} --></div>`,
      "r&d",
      true,
    ),
    "R&D",
  );
  const later = `<div role="table"><div role="row"><div role="cell">9</div><div role="cell">Attack</div><div role="cell">99</div><div role="cell">1</div></div></div>`;
  assert.deepEqual(parseGroupPage(page() + later), parseGroupPage(page()));
  // A second Overall row is ambiguous, so the page fails closed.
  assert.throws(
    () => parseGroupPage(page() + later.replace("Attack", "Overall")),
    (error) => error instanceof GroupLookupError && error.status === 502,
  );
});

test("an empty search is not found; malformed or mismatched sources fail closed", () => {
  assert.throws(
    () => parseGroupSearch(search([]), "ironmanies", true),
    (error) => error instanceof GroupLookupError && error.status === 404,
  );
  for (const html of [
    search(["other"]),
    search(["ironmanies"]).replaceAll("competitive", "regular"),
  ])
    assert.throws(
      () => parseGroupSearch(html, "ironmanies", true),
      (error) =>
        error instanceof GroupLookupError &&
        error.status === (html.includes("regular") ? 404 : 502),
    );
  for (const json of [
    "not json",
    scores([]),
    scores([{ ...entry, founder: undefined }]),
    scores([{ ...entry, isCompetitive: false }]),
    scores([{ ...entry, size: 6 }]),
    scores([{ ...entry, name: "other" }]),
  ])
    assert.throws(
      () => parseGroupScores(json, "ironmanies", true),
      (error) => error instanceof GroupLookupError && error.status === 502,
    );
  for (const html of [
    page([]),
    page(["Warmiar", "warmiar"]),
    page(["A", "B", "C", "D", "E", "F"]),
    page(undefined, "-"),
    page().replace(
      /<div role="row"><div role="cell"><div>1.*?<\/div><\/div><\/div>/,
      "",
    ),
    page().replace("secure.runescape.com", "example.org"),
    page().replace('alt="Ariatsa"', 'alt="Someone"'),
  ])
    assert.throws(
      () => parseGroupPage(html),
      (error) => error instanceof GroupLookupError && error.status === 502,
    );
});

test("the group page needs the scores page that holds its rank and no more members than its size", async () => {
  const urls = [];
  const service = createGroupLookupService(async (url) => {
    urls.push(url);
    return routes({ detail: page(undefined, "1,213") })(url);
  });
  const found = await service.lookup({ ...query, name: "IRONMANIES" });
  assert.equal(found.rank, 1213);
  assert.equal(found.name, "ironmanies");
  assert.equal(
    urls[1].pathname,
    "/hiscores/group-ironman/competitive/group/ironmanies",
  );
  assert.deepEqual(Object.fromEntries(urls[2].searchParams), {
    groupSize: "3",
    size: "20",
    page: "60",
    isCompetitive: "true",
  });
  const crowded = createGroupLookupService(
    routes({ json: scores([{ ...entry, size: 2 }]) }),
  );
  await assert.rejects(crowded.lookup(query), { status: 502 });
});

test("coalesces aliases, caches successes and does not cache failed source data", async () => {
  let calls = 0;
  let time = 1000;
  let broken = false;
  const answer = routes();
  const service = createGroupLookupService(
    async (url) => {
      calls++;
      return broken &&
        !url.pathname.includes("/group/") &&
        url.hostname !== "secure.runescape.com"
        ? response("bad")
        : answer(url);
    },
    () => time,
  );
  const [a, b] = await Promise.all([
    service.lookup(query),
    service.lookup({ ...query, name: "  IRONMANIES  " }),
  ]);
  assert.deepEqual(a, b);
  assert.equal(calls, 3);
  await service.lookup(query);
  assert.equal(calls, 3);
  time += GROUP_CACHE_MS;
  broken = true;
  await assert.rejects(service.lookup(query));
  broken = false;
  await service.lookup(query);
  assert.equal(calls, 7);
});

test("a group that changed size is found under its current size", async () => {
  // RuneScape's name search at the old size answers with the page from the group's current size.
  const urls = [];
  const answer = routes();
  const service = createGroupLookupService(async (url) => {
    urls.push(
      url.pathname +
        (url.searchParams.has("groupSize")
          ? `?${url.searchParams.get("groupSize")}`
          : ""),
    );
    return answer(url);
  });
  const found = await service.lookup({ ...query, size: 2 });
  assert.equal(found.size, 3);
  assert.equal(found.members.length, 3);
  assert.deepEqual(urls, [
    "/hiscores/group-ironman/competitive/2",
    "/hiscores/group-ironman/competitive/group/ironmanies",
    "/m=runescape_gim_hiscores/v1/groupScores?3",
  ]);
});

test("every group request names its source and carries its own timeout", async () => {
  const inits = [];
  const answer = routes();
  const service = createGroupLookupService(async (url, init) => {
    inits.push(init);
    return answer(url);
  });
  await service.lookup(query);
  assert.deepEqual(
    inits.map((init) => init.headers),
    ["text/html", "text/html", "application/json"].map((accept) => ({
      accept,
      "user-agent": "RS3 Compass public Group Ironman lookup",
    })),
  );
  assert.ok(
    inits.every((i) => i.signal instanceof AbortSignal && !i.signal.aborted),
  );
  assert.equal(new Set(inits.map((i) => i.signal)).size, 3);
});

test("an upstream 429 is reported as busy, not as invalid data", async () => {
  const service = createGroupLookupService(async () =>
    response("Too many requests", 429),
  );
  await assert.rejects(
    service.lookup(query),
    (error) => error instanceof GroupLookupError && error.status === 429,
  );
});

test("one client's share leaves the group budget for others", async () => {
  let time = 0;
  let calls = 0;
  const service = createGroupLookupService(
    async () => {
      calls++;
      return response(search([]));
    },
    () => time,
  );
  for (let i = 0; i < 6; i++)
    await assert.rejects(service.lookup({ ...query, name: "g" + i }, "a"), {
      status: 404,
    });
  time = 15_000;
  await assert.rejects(service.lookup({ ...query, name: "g6" }, "a"), {
    status: 429,
    retryAfter: 45,
  });
  assert.equal(calls, 6);
  await assert.rejects(service.lookup({ ...query, name: "g6" }, "b"), {
    status: 404,
  });
});

test("the shared group budget allows 60 requests a minute and expires each at exactly one minute", async () => {
  let time = 0;
  let calls = 0;
  const service = createGroupLookupService(
    async () => {
      calls++;
      return response(search([]));
    },
    () => time,
  );
  const lookup = (name) => service.lookup({ ...query, name });
  for (let i = 0; i < 30; i++)
    await assert.rejects(lookup("a" + i), { status: 404 });
  time = 30_000;
  for (let i = 0; i < 30; i++)
    await assert.rejects(lookup("b" + i), { status: 404 });
  time = 59_999;
  await assert.rejects(lookup("c"), { status: 429, retryAfter: 1 });
  time = 60_000;
  for (let i = 0; i < 30; i++)
    await assert.rejects(lookup("c" + i), { status: 404 });
  await assert.rejects(lookup("d"), { status: 429, retryAfter: 30 });
  assert.equal(calls, 90);
});

test("the group cache keeps the 128 most recently used searches", async () => {
  let time = 0;
  let calls = 0;
  const service = createGroupLookupService(
    async (url) => {
      calls++;
      const name = url.searchParams.get("name");
      if (name) return response(search([name]));
      if (url.hostname === "secure.runescape.com")
        return response(scores([{ ...entry, name: last }]));
      last = decodeURIComponent(url.pathname.split("/").pop());
      return response(page(["Alice"]));
    },
    () => time,
  );
  let last = "";
  const lookup = (name) => service.lookup({ ...query, name });
  // Each lookup makes three requests, so twenty fill a minute's budget.
  for (let i = 0; i < 128; i++) {
    if (i % 20 === 0) time += 60_000;
    await lookup("g" + i);
  }
  await lookup("g0");
  time += 60_000;
  await lookup("g128");
  const before = calls;
  await lookup("g0");
  assert.equal(calls, before);
  await lookup("g1");
  assert.equal(calls, before + 3);
});

test("rejects oversized streaming responses before reading further", async () => {
  let cancelled = false;
  let reads = 0;
  const stream = new ReadableStream({
    pull(controller) {
      reads++;
      controller.enqueue(new Uint8Array(1_100_000));
    },
    cancel() {
      cancelled = true;
    },
  });
  const service = createGroupLookupService(async () => new Response(stream));
  await assert.rejects(
    service.lookup(query),
    (error) => error instanceof GroupLookupError && error.status === 502,
  );
  assert.equal(cancelled, true);
  assert.ok(reads <= 3);
});

test("member names written with non-breaking spaces read as ordinary names", () => {
  assert.deepEqual(
    parseGroupPage(page(["GIM Invoker", "Ariatsa", "Iron Name"])).members,
    [{ name: "GIM Invoker" }, { name: "Ariatsa" }, { name: "Iron Name" }],
  );
});
