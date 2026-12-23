// The search results that need heavy data. Only ever imported when search opens.
import { BOSSES } from "../bosses.ts";
import { SKILLS } from "../data.ts";
import { artisanProducts, type Product } from "./artisanMakers.ts";

// Product titles name a whole metal tier or hide, so these are the pieces people type.
const SMITHED =
  "platebody chainbody platelegs plateskirt full helm kiteshield sword scimitar longsword dagger mace warhammer battleaxe armour";
const pieces = (p: Product) =>
  p.skill === "Smithing"
    ? SMITHED
    : p.title.endsWith("dragonhide")
      ? "body chaps vambraces armour"
      : "";

const products = artisanProducts(SKILLS).map((product) => ({
  product,
  text: `${product.title} ${product.skill} ${pieces(product)}`.toLowerCase(),
}));

export function searchExtras(query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return { bosses: [], products: [] };
  const matches = (text: string) => words.every((w) => text.includes(w));
  return {
    bosses: BOSSES.filter((b) => matches(b.name.toLowerCase())),
    products: products.filter((p) => matches(p.text)).map((p) => p.product),
  };
}

export const makersPath = (product: Product) =>
  "/groups?view=makers&product=" + encodeURIComponent(product.title);
