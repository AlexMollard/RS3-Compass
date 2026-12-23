import { NEW_SITE as SITE_URL } from "./siteMove.ts";

const SITE_NAME = "RS3 Compass";
const HOME =
  "Plan RuneScape 3 quest preparation, skill training and supplies for free-to-play and members.";

/** Title and description by route id; `name` is the quest, boss or skill on a detail page. */
const PAGES: Record<string, (name?: string) => [string, string]> = {
  "/": () => ["", HOME],
  "/quests/[[id]]": (name) =>
    name
      ? [
          name,
          `Requirements, items and preparation for ${name} in RuneScape 3.`,
        ]
      : [
          "Quests",
          "RuneScape 3 quests: which you can start, what they need and what to do next.",
        ],
  "/skills/[[name]]": (name) =>
    name
      ? [
          `${name} training`,
          `RuneScape 3 ${name} training: methods, equipment and locations by level.`,
        ]
      : ["Skills", "RuneScape 3 training plans for every skill, by level."],
  "/money": () => [
    "Ironman money making",
    "Ways to earn coins in RuneScape 3 without the Grand Exchange, with levels and hourly estimates.",
  ],
  "/bossing/[[id]]": (name) =>
    name
      ? [name, `Requirements, gear and drops for ${name} in RuneScape 3.`]
      : [
          "Bossing",
          "RuneScape 3 bosses by tier and level, with gear and drops.",
        ],
  "/players": () => ["Players", "Manage the RuneScape 3 players you follow."],
  "/groups": () => [
    "Group Ironman",
    "Load a RuneScape 3 Group Ironman roster and see the group's progress.",
  ],
  "/group-quests": () => [
    "Group quests",
    "A shared RuneScape 3 quest plan: what waits on everyone and what to do solo.",
  ],
  "/compare": () => [
    "Compare players",
    "Compare RuneScape 3 players' skills and quests side by side.",
  ],
  "/activity": () => [
    "Activity",
    "Recent RuneScape 3 progress for the players you follow.",
  ],
  "/levels": () => [
    "Update recorded levels",
    "Record your RuneScape 3 skill levels so Compass can plan around them.",
  ],
};

export function pageMeta({
  routeId,
  pathname,
  status,
  name,
}: {
  routeId: string | null;
  pathname: string;
  status: number;
  name?: string;
}): { title: string; description: string; url?: string } {
  if (status >= 400)
    return {
      title: `${status === 404 ? "Page not found" : "Something went wrong"} · ${SITE_NAME}`,
      description: HOME,
    };
  const [title, description] = (PAGES[routeId ?? ""] ?? PAGES["/"])(name);
  return {
    title: title ? `${title} · ${SITE_NAME}` : SITE_NAME,
    description,
    url: SITE_URL + pathname,
  };
}
