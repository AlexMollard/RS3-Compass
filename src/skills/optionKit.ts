import type { TrainingOption, TrainingSite } from "../data.ts";

export const CHECKED = "2026-12-15";
export const wikiUrl = (page: string) =>
  "https://runescape.wiki/w/" + page.replaceAll(" ", "_");

export interface OptionSpec {
  id: string;
  title: string;
  wiki: string;
  image: string;
  /** Location card ids; empty when the method has no fixed place. */
  where?: string[];
  how: string;
  why: string;
  needs?: string[];
  /** Free-to-play methods set this; every other method is members-only. */
  free?: boolean;
  account?: "ironman" | "regular";
  supplies?: string[];
  risks?: string;
  sites?: TrainingSite[];
  note?: string;
  /** RuneScape Wiki page names the method was checked against. */
  src: string[];
}

export const option = (s: OptionSpec): TrainingOption => ({
  id: s.id,
  title: s.title,
  wiki: s.wiki,
  image: s.image,
  members: !s.free,
  ...(s.account ? { account: s.account } : {}),
  locations: s.where ?? [],
  sites: s.sites ?? [],
  locationNote:
    s.note ??
    (s.sites?.length
      ? undefined
      : s.where?.length
        ? "See the location card for where to go."
        : "Needs no fixed location."),
  method: s.how,
  benefit: s.why,
  requirements: s.needs ?? [],
  supplies: s.supplies ?? [],
  risks: s.risks,
  checked: CHECKED,
  sources: [...new Set(s.src)].map(wikiUrl),
});

/** A stage is members-only when none of its methods is free. */
export const stage = (
  from: number,
  to: number,
  title: string,
  options: TrainingOption[],
) => ({
  from,
  to,
  title,
  members: options.every((o) => o.members),
  supplies: [] as string[],
  options,
});

/** A map pin at a Wiki LocLine coordinate on the surface. */
export const pin = (
  label: string,
  wiki: string,
  x: number,
  y: number,
  access?: string,
  image?: string,
): TrainingSite => ({ label, wiki, map: { x, y, plane: 0 }, access, image });
