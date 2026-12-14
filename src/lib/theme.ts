import { writable } from "svelte/store";

/** Colour themes; the palettes live in styles.css under :root[data-theme]. */
export const THEMES = [
  { id: "slate", name: "Slate", swatch: "#14171b", dot: "#c9a96e" },
  { id: "ember", name: "Ember", swatch: "#1d1a16", dot: "#c9a96e" },
  { id: "moss", name: "Moss", swatch: "#1a1e18", dot: "#a9c48a" },
  { id: "rune", name: "Rune", swatch: "#14161c", dot: "#8fb3e0" },
  { id: "dragon", name: "Dragon", swatch: "#1e1816", dot: "#d9825b" },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

/** app.html reads the same key before first paint, so keep them in step. */
export const THEME_KEY = "rs3-compass-theme";

export const isTheme = (value: unknown): value is ThemeId =>
  THEMES.some((t) => t.id === value);

export const theme = writable<ThemeId>("slate");

/** Picks up the theme app.html already applied. */
export function initTheme() {
  const applied = document.documentElement.dataset.theme;
  if (isTheme(applied)) theme.set(applied);
}

export function setTheme(id: ThemeId) {
  theme.set(id);
  document.documentElement.dataset.theme = id;
  try {
    localStorage.setItem(THEME_KEY, id);
  } catch {
    // Storage blocked: the choice lasts for this visit only.
  }
}
