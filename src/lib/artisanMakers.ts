import type { SkillRecord } from "../data.ts";
import type { ComparedPlayer } from "./groupProgress.ts";

/**
 * Common artisan products, by skill, as ids of the training-plan methods in `src/skills/*`. Levels are
 * never typed here: each is read from the method's own "N <Skill>" requirement, so the plans stay the
 * single source. Methods that make no product (quests, supply runs, gem rocks, tar) are left out.
 */
export const PRODUCT_IDS: Record<string, readonly string[]> = {
  Herblore: [
    "attack-potion",
    "strength-potion",
    "energy-potion",
    "prayer-potion",
    "super-strength",
    "super-restore",
    "super-ranging",
    "saradomin-brew",
    "extreme-attack",
    "overload",
    "supreme-overload",
    "elder-overload",
    "poison-bomb",
    "sticky-bomb",
    "vulnerability-bomb",
    "sorcery-powerburst",
    "feats-powerburst",
  ],
  Fletching: [
    "shafts",
    "oak-shortbow",
    "oak-longbow",
    "willow-shortbow",
    "willow-longbow",
    "maple-shortbow",
    "maple-longbow",
    "acadia-shortbow",
    "acadia-longbow",
    "yew-shortbow",
    "yew-longbow",
    "magic-shortbow",
    "magic-longbow",
    "elder-shortbow",
    "elder-longbow",
    "eternal-shortbow",
    "eternal-longbow",
    "primal-crossbow",
    "broad-arrows",
    "rune-arrows",
    "rune-bolts",
    "ascension-bolts",
    "rune-darts",
  ],
  Smithing: [
    "iron-equipment",
    "steel",
    "mithril-equipment",
    "adamant-equipment",
    "rune-equipment",
    "orikalkum",
    "necronium",
    "bane",
    "elder-rune",
    "primal",
  ],
  Cooking: [
    "cook-crayfish",
    "trout",
    "salmon",
    "sweetcorn",
    "tuna",
    "lobster",
    "swordfish",
    "desert-sole",
    "cook-ghostly-sole",
    "beltfish",
    "shark",
    "giant-crayfish",
    "rocktail",
    "cook-blue-blubber",
  ],
  Crafting: [
    "leather-chaps",
    "sapphire",
    "emerald",
    "ruby",
    "diamond",
    "dragonstone",
    "green-dragonhide",
    "blue-dragonhide",
    "red-dragonhide",
    "black-dragonhide",
    "royal-dragonhide",
    "sapphire-necklace",
    "emerald-necklace",
    "ruby-necklace",
    "diamond-necklace",
  ],
  Summoning: [
    "spirit-wolf",
    "dreadfowl",
    "granite-crab",
    "compost-mound",
    "beaver",
    "honey-badger",
    "macaw",
    "pyrelord",
    "bloated-leech",
    "spirit-terrorbird",
    "spirit-jelly",
    "ibis",
    "granite-lobster",
    "rune-minotaur",
    "unicorn-stallion",
    "geyser-titan",
    "pack-yak",
  ],
};

export interface Product {
  skill: string;
  id: string;
  title: string;
  level: number;
  wiki: string;
  image: string;
}

/** The skill level a method asks for: its first plain "N <Skill>" requirement. */
export function requiredLevel(
  skill: string,
  requirements: readonly string[] = [],
) {
  for (const text of requirements) {
    const match = text.match(/^(\d+) (.+)$/);
    if (match && match[2] === skill) return Number(match[1]);
  }
}

/** Products per skill, lowest level first; a listed id with no level or no plan method is skipped. */
export function artisanProducts(skills: readonly SkillRecord[]): Product[] {
  const out: Product[] = [];
  for (const skill of skills) {
    const ids = PRODUCT_IDS[skill.name];
    if (!ids) continue;
    const found = new Map<string, Product>();
    for (const stage of skill.stages)
      for (const o of stage.options) {
        const level = requiredLevel(skill.name, o.requirements);
        if (ids.includes(o.id) && level !== undefined && !found.has(o.id))
          found.set(o.id, {
            skill: skill.name,
            id: o.id,
            title: o.title,
            level,
            wiki: o.wiki,
            image: o.image,
          });
      }
    out.push(
      ...[...found.values()].sort(
        (a, b) => a.level - b.level || a.title.localeCompare(b.title),
      ),
    );
  }
  return out;
}

export interface Maker {
  name: string;
  /** Published level; undefined when the player has none. */
  level?: number;
  /** Levels still needed; 0 when they can make it now. Undefined when unknown. */
  short?: number;
}

export interface ProductMakers {
  product: Product;
  makers: Maker[];
  /** Highest-level members who can make it now (all tied ones). */
  best: string[];
}

/** Who can make `product` now, and how far each other member is. Makers first, then nearest. */
export function productMakers(
  product: Product,
  players: readonly ComparedPlayer[],
): ProductMakers {
  const makers = players.map<Maker>((p) => {
    const level = p.profile?.hiscoresLevels?.[product.skill];
    return {
      name: p.member.name,
      level,
      short:
        level === undefined ? undefined : Math.max(0, product.level - level),
    };
  });
  const able = makers.filter((m) => m.short === 0);
  const top = Math.max(...able.map((m) => m.level!));
  makers.sort(
    (a, b) =>
      (a.short ?? Infinity) - (b.short ?? Infinity) ||
      (b.level ?? 0) - (a.level ?? 0),
  );
  return {
    product,
    makers,
    best: able.filter((m) => m.level === top).map((m) => m.name),
  };
}

/** Products whose title or skill contains every word of `query`. */
export function matchesQuery(product: Product, query: string) {
  const hay = `${product.title} ${product.skill}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => hay.includes(word));
}
