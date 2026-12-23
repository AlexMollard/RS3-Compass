export const questPath = (id: string) => `/quests/${encodeURIComponent(id)}`;
export const skillPath = (name: string) =>
  `/skills/${encodeURIComponent(name)}`;
export const bossPath = (id: string) => `/bossing/${encodeURIComponent(id)}`;

export type RouteId =
  | "home"
  | "quests"
  | "skills"
  | "money"
  | "bossing"
  | "players"
  | "groups"
  | "group-quests"
  | "compare"
  | "activity"
  | "levels";

const SECTIONS: RouteId[] = [
  "quests",
  "skills",
  "money",
  "bossing",
  "players",
  "groups",
  "group-quests",
  "compare",
  "activity",
  "levels",
];

/** Maps a pathname to its shell route by first segment; unknown paths are home. */
export function routeFor(pathname: string): RouteId {
  const segment = pathname.split("/")[1] ?? "";
  return SECTIONS.find((id) => id === segment) ?? "home";
}

export const NAV_GROUPS: {
  label: "Plan" | "People";
  items: { id: RouteId; label: string; href: string; image: string }[];
}[] = [
  {
    label: "Plan",
    items: [
      {
        id: "home",
        label: "Home",
        href: "/",
        image: "Quest_start_map_icon.png",
      },
      { id: "quests", label: "Quests", href: "/quests", image: "Quest.png" },
      {
        id: "skills",
        label: "Skills",
        href: "/skills",
        image: "Skills_icon.png",
      },
      {
        id: "bossing",
        label: "Bossing",
        href: "/bossing",
        image: "Attack.png",
      },
      {
        id: "money",
        label: "Money",
        href: "/money",
        image: "Coins_1000_detail.png",
      },
    ],
  },
  {
    label: "People",
    items: [
      {
        id: "players",
        label: "Players",
        href: "/players",
        image: "Friends_List_icon.png",
      },
      {
        id: "groups",
        label: "Group Ironman",
        href: "/groups",
        image: "Group_Ironman_badge.png",
      },
      {
        id: "group-quests",
        label: "Group quests",
        href: "/group-quests",
        image: "Group_Ironman_helm.png",
      },
      {
        id: "compare",
        label: "Compare",
        href: "/compare",
        image: "Scales.png",
      },
      {
        id: "activity",
        label: "Activity",
        href: "/activity",
        image: "Quest_start_map_icon.png",
      },
    ],
  },
];

const navItem = (id: RouteId) =>
  NAV_GROUPS.flatMap((g) => g.items).find((item) => item.id === id)!;

/** Second-row links for sections with several pages. Players lives in the player menu. */
export const SECTION_LINKS: Partial<
  Record<RouteId, { id: RouteId; label: string; href: string; image: string }[]>
> = {
  quests: [
    { ...navItem("quests"), label: "Quest log" },
    navItem("group-quests"),
  ],
  players: (["compare", "activity", "groups"] as const).map(navItem),
};

/** The main sections: the top bar on desktop, the bottom tabs on phones. */
export const PHONE_TABS: {
  id: RouteId;
  label: "Home" | "Quests" | "Skills" | "Bossing" | "Money" | "People";
  href: string;
  image: string;
  matches: RouteId[];
}[] = [
  {
    id: "home",
    label: "Home",
    href: "/",
    image: "Quest_start_map_icon.png",
    matches: ["home"],
  },
  {
    id: "quests",
    label: "Quests",
    href: "/quests",
    image: "Quest.png",
    matches: ["quests", "group-quests"],
  },
  {
    id: "skills",
    label: "Skills",
    href: "/skills",
    image: "Skills_icon.png",
    matches: ["skills"],
  },
  {
    id: "bossing",
    label: "Bossing",
    href: "/bossing",
    image: "Attack.png",
    matches: ["bossing"],
  },
  {
    id: "money",
    label: "Money",
    href: "/money",
    image: "Coins_1000_detail.png",
    matches: ["money"],
  },
  {
    id: "players",
    label: "People",
    href: "/compare",
    image: "Friends_List_icon.png",
    matches: ["players", "groups", "compare", "activity"],
  },
];
