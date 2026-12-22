import { BOSSES } from "../../bosses.ts";
import { QUESTS } from "../../data.ts";
import {
  bossPath,
  NAV_GROUPS,
  questPath,
  skillPath,
} from "../../lib/navigation.ts";
import { NEW_SITE } from "../../lib/siteMove.ts";
import { RS3_SKILL_NAMES } from "../../skillNames.ts";

export const prerender = true;

export function GET() {
  const paths = [
    ...NAV_GROUPS.flatMap((group) => group.items.map((item) => item.href)),
    "/levels",
    ...QUESTS.map(({ id }) => questPath(id)),
    ...RS3_SKILL_NAMES.map(skillPath),
    ...BOSSES.map(({ id }) => bossPath(id)),
  ];
  // Paths are percent-encoded; an apostrophe is the one XML-special character left, and it is legal in text.
  const urls = paths
    .map((path) => `<url><loc>${NEW_SITE}${path}</loc></url>`)
    .join("\n");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { "content-type": "application/xml" } },
  );
}
