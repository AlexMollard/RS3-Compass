// Generates src/itemSourcesImported.ts: how an Ironman gets each item a quest asks you to bring, from the
// RuneScape Wiki's Bucket tables (recipe, infobox_ore, storeline) and the gathering infoboxes on item pages.
// Run locally: node --experimental-strip-types scripts/import-item-sources.mjs
// Starts from every item linked in a quest's supply list and follows recipe materials until nothing new turns up.
import { writeFileSync } from "node:fs";
import {
  REWARD_REFERENCES,
  SUPPLY_LINKS,
} from "../src/questDetailsImported.ts";
import { canonicalSkillName } from "../src/skillNames.ts";
import { mapPin, plain, templateParams } from "./questWikitext.mjs";
import { createWikiApi } from "./wikiApi.mjs";

const USER_AGENT =
  "RS3 Compass item source import (https://github.com/AlexMollard/RS3-Compass)";
const { api, bucketRows, pageContents } = createWikiApi(USER_AGENT);
const OUT = new URL("../src/itemSourcesImported.ts", import.meta.url);

const page = (name) =>
  String(name ?? "")
    .split("#")[0]
    .trim();
// Gathering infoboxes that carry the level on the item page itself (ores come from infobox_ore instead).
const GATHER_TEMPLATES = [
  [/\{\{\s*Infobox logs\b/i, "Woodcutting"],
  [
    /\{\{\s*(Fishing|Hunter|Farming|Divination|Archaeology|Woodcutting|Mining|Thieving) info\b/i,
    null,
  ],
];

const seeds = new Set();
for (const lines of Object.values(SUPPLY_LINKS))
  for (const links of Object.values(lines))
    for (const name of Object.values(links))
      if (REWARD_REFERENCES[name]?.kind === "item") seeds.add(page(name));

// Ores: every rock row, cheapest level per ore.
const oreLevel = new Map();
{
  const json = await api({
    action: "bucket",
    query: "bucket('infobox_ore').select('level','ore').limit(5000).run()",
  });
  if (json.error) throw new Error(`Bucket infobox_ore: ${json.error}`);
  for (const row of json.bucket)
    for (const ore of [row.ore ?? []].flat()) {
      const level = Number(row.level);
      if (!Number.isFinite(level)) continue;
      const key = page(ore);
      oreLevel.set(key, Math.min(level, oreLevel.get(key) ?? Infinity));
    }
}

const sources = new Map();
let frontier = [...seeds];
while (frontier.length) {
  const names = frontier.filter((n) => n && !sources.has(n));
  frontier = [];
  if (!names.length) break;
  for (const name of names) sources.set(name, {});

  for (const row of await bucketRows(
    "storeline",
    ["store_currency", "page_name"],
    "sold_item",
    names,
  )) {
    const currencies = [row.store_currency ?? []]
      .flat()
      .map((c) => String(c).toLowerCase());
    const sold = sources.get(page(row.sold_item));
    const shop = page(row.page_name);
    if (!sold || !shop || !currencies.includes("coins")) continue;
    sold.shops ??= [];
    if (!sold.shops.includes(shop)) sold.shops.push(shop);
  }

  for (const row of await bucketRows(
    "recipe",
    ["production_json"],
    "page_name",
    names,
  )) {
    let recipe;
    try {
      recipe = JSON.parse(row.production_json);
    } catch {
      continue;
    }
    const outputs = (recipe.outputs ?? []).map((o) => page(o.page || o.name));
    const target = page(row.page_name);
    if (!outputs.includes(target) || !sources.has(target)) continue;
    const materials = [
      ...new Set((recipe.materials ?? []).map((m) => page(m.page || m.name))),
    ].filter((m) => m && m !== target);
    const skills = [];
    for (const s of recipe.skills ?? []) {
      const skill = canonicalSkillName(String(s.name ?? ""));
      const level = Number(s.level);
      if (skill && Number.isFinite(level) && level > 1)
        skills.push([skill, level]);
    }
    const route = { skills, materials };
    if (String(recipe.members).toLowerCase() === "yes") route.members = true;
    const source = sources.get(target);
    const key = JSON.stringify(route);
    source.recipes ??= [];
    if (!source.recipes.some((r) => JSON.stringify(r) === key))
      source.recipes.push(route);
    frontier.push(...materials);
  }

  for (const name of names) {
    const level = oreLevel.get(name);
    if (level !== undefined) sources.get(name).gather = ["Mining", level];
  }

  // Item pages only for what still has no route: logs, fish and other gathered things.
  const bare = names.filter((n) => {
    const s = sources.get(n);
    return !s.shops && !s.recipes && !s.gather;
  });
  for (const [title, text] of await pageContents(bare)) {
    const source = sources.get(page(title));
    if (!source) continue;
    for (const [pattern, fixed] of GATHER_TEMPLATES) {
      const match = text.match(pattern);
      if (!match) continue;
      const body = text.slice(match.index, text.indexOf("}}", match.index));
      const level = Number(body.match(/\|\s*level\s*=\s*(\d+)/i)?.[1]);
      const skill = canonicalSkillName(fixed ?? match[1]);
      if (skill && Number.isFinite(level)) source.gather = [skill, level];
      break;
    }
  }
}

const entries = [...sources]
  .filter(([, s]) => s.shops || s.recipes || s.gather)
  .sort(([a], [b]) => a.localeCompare(b));

// Each shop's place from its page's Infobox Shop: map pin, town and whether it is members-only.
const shops = new Map();
const shopNames = [...new Set(entries.flatMap(([, s]) => s.shops ?? []))];
for (const [title, text] of await pageContents(shopNames)) {
  const params = templateParams(text, "Infobox Shop");
  if (!params) continue;
  const shop = {};
  const pin = mapPin(params.map ?? "");
  if (pin) shop.map = pin;
  const location = plain(params.location ?? "")
    .split(/[,;]/)[0]
    .trim();
  if (location) shop.location = location;
  if (/^yes/i.test(params.members ?? "")) shop.members = true;
  shops.set(page(title), shop);
}
const shopLines = [...shops]
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([name, s]) => `  ${JSON.stringify(name)}: ${JSON.stringify(s)},`);

const lines = entries.map(
  ([name, s]) => `  ${JSON.stringify(name)}: ${JSON.stringify(s)},`,
);
const source = `// Generated by scripts/import-item-sources.mjs from the RuneScape Wiki. Do not edit by hand.
import type { ItemSource, ShopPlace } from "./lib/itemNeeds";

export const ITEM_SOURCES: Readonly<Record<string, ItemSource>> = {
${lines.join("\n")}
};

export const SHOP_PLACES: Readonly<Record<string, ShopPlace>> = {
${shopLines.join("\n")}
};
`;
writeFileSync(OUT, source.replace(/\r?\n/g, "\r\n"));
const count = (f) => entries.filter(([, s]) => f(s)).length;
console.log(
  `${seeds.size} supply items, ${sources.size} items walked, ${entries.length} with a route: ` +
    `${count((s) => s.shops)} in shops, ${count((s) => s.recipes)} with recipes, ${count((s) => s.gather)} gathered; ` +
    `${shops.size} of ${shopNames.length} shops placed, ${[...shops.values()].filter((s) => s.map).length} with a map pin`,
);
