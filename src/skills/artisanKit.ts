import type { SkillRecord, TrainingOption, TrainingSite } from "../data.ts";

// Builders shared by the Cooking, Woodcutting, Fletching and Firemaking plans.
export const CHECKED = "2026-12-23";

const url = (page: string) =>
  `https://runescape.wiki/w/${page.replaceAll(" ", "_")}`;

/** A map pin; coordinates come from the Wiki LocLine / map template of the method's own page. */
export const pin = (
  label: string,
  wiki: string,
  x: number,
  y: number,
  access?: string,
  image?: string,
  mapId?: number,
  plane: 0 | 1 | 2 | 3 = 0,
): TrainingSite => ({
  label,
  wiki,
  map: mapId === undefined ? { x, y, plane } : { x, y, plane, mapId },
  access,
  image,
});

interface MethodInput {
  id: string;
  title: string;
  wiki: string;
  image: string;
  location: string;
  method: string;
  benefit: string;
  /** Wiki pages the method was checked against. */
  pages: string[];
  members?: boolean;
  account?: "ironman" | "regular";
  requirements?: string[];
  supplies?: string[];
  risks?: string;
  sites?: TrainingSite[];
  locationNote?: string;
}

export const method = (m: MethodInput): TrainingOption => ({
  id: m.id,
  title: m.title,
  wiki: m.wiki,
  image: m.image,
  members: m.members ?? false,
  ...(m.account ? { account: m.account } : {}),
  locations: [m.location],
  sites: m.sites ?? [],
  locationNote:
    m.locationNote ??
    (m.sites?.length
      ? undefined
      : "No single map pin: the method's Wiki page lists where to do it."),
  method: m.method,
  benefit: m.benefit,
  requirements: m.requirements ?? [],
  supplies: m.supplies ?? [],
  risks: m.risks,
  checked: CHECKED,
  sources: m.pages.map(url),
});

/** A stage is members-only when every method in it is. */
export const stage = (
  from: number,
  to: number,
  title: string,
  options: TrainingOption[],
): SkillRecord["stages"][number] => ({
  from,
  to,
  title,
  members: options.every((option) => option.members),
  supplies: [],
  options,
});
