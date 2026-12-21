/** One way to make an item: the skill levels it takes and the items it uses up. */
export interface ItemRoute {
  skills: readonly (readonly [string, number])[];
  materials: readonly string[];
  members?: boolean;
}
/** How an Ironman can get an item (src/itemSourcesImported.ts): buy it, gather it, or make it. */
export interface ItemSource {
  /** Shops that sell it for coins, by Wiki page. */
  shops?: readonly string[];
  gather?: readonly [string, number];
  recipes?: readonly ItemRoute[];
}
/** Where a shop is, from its Infobox Shop. mapId is absent on the surface map (28), as in quest map points. */
export interface ShopPlace {
  map?: { x: number; y: number; plane: number; mapId?: number };
  location?: string;
  members?: boolean;
}

/**
 * The shop selling `item` nearest `from` (straight line on the same map), skipping members-only shops for
 * free-to-play players. Shops on another map or with no pin come after every pinned one on the same map.
 */
export function nearestShop(
  item: string,
  from: ShopPlace["map"],
  sources: Readonly<Record<string, ItemSource>>,
  places: Readonly<Record<string, ShopPlace>>,
  members: boolean,
): string | undefined {
  const distance = (name: string) => {
    const at = places[name]?.map;
    if (!at || !from || (at.mapId ?? 28) !== (from.mapId ?? 28)) return Infinity;
    return Math.hypot(at.x - from.x, at.y - from.y);
  };
  return (sources[item]?.shops ?? [])
    .filter((name) => members || !places[name]?.members)
    .map((name) => [name, distance(name)] as const)
    .sort((a, b) => a[1] - b[1])[0]?.[0];
}
/** A skill level some supply needs, and the item in its chain that asks for it. */
export interface SupplyNeed {
  skill: string;
  level: number;
  /** The item that takes this level to make or gather, such as Fire rune. */
  via: string;
  /** The quest supply it is for, such as Lava rune. */
  item: string;
}

type Needs = Map<string, { level: number; via: string }>;

const hardest = (needs: Needs) => Math.max(0, ...[...needs.values()].map((n) => n.level));
const total = (needs: Needs) => [...needs.values()].reduce((sum, n) => sum + n.level, 0);
function merge(into: Needs, from: Needs) {
  for (const [skill, need] of from)
    if (need.level > (into.get(skill)?.level ?? 0)) into.set(skill, need);
}

/**
 * The easiest way to get each item with nobody else's help: buying from a shop needs nothing, otherwise the
 * route (gather or a recipe, ingredients included) whose highest level is lowest. An item with no known
 * source counts as needing nothing (drops, quest items): only levels the data proves are listed.
 */
export function supplyNeeds(
  items: readonly string[],
  sources: Readonly<Record<string, ItemSource>>,
  members: boolean,
): SupplyNeed[] {
  const memo = new Map<string, Needs | null>();
  const visiting = new Set<string>();

  function needsFor(item: string): Needs | null {
    if (memo.has(item)) return memo.get(item)!;
    const source = sources[item];
    if (!source || source.shops?.length) return new Map();
    if (visiting.has(item)) return null; // a loop back to an item already on the path is no route
    visiting.add(item);
    const options: Needs[] = [];
    if (source.gather) options.push(new Map([[source.gather[0], { level: source.gather[1], via: item }]]));
    for (const recipe of source.recipes ?? []) {
      if (recipe.members && !members) continue;
      const needs: Needs = new Map(recipe.skills.map(([skill, level]) => [skill, { level, via: item }]));
      let ok = true;
      for (const material of recipe.materials) {
        const sub = needsFor(material);
        if (!sub) {
          ok = false;
          break;
        }
        merge(needs, sub);
      }
      if (ok) options.push(needs);
    }
    visiting.delete(item);
    const best = options.sort((a, b) => hardest(a) - hardest(b) || total(a) - total(b))[0] ?? null;
    memo.set(item, best);
    return best;
  }

  const bySkill = new Map<string, SupplyNeed>();
  for (const item of new Set(items))
    for (const [skill, need] of needsFor(item) ?? [])
      if (need.level > 1 && need.level > (bySkill.get(skill)?.level ?? 0))
        bySkill.set(skill, { skill, level: need.level, via: need.via, item });
  return [...bySkill.values()].sort((a, b) => a.skill.localeCompare(b.skill));
}
