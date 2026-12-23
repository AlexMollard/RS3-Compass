import { SKILLS, skillByName, type Profile } from "../data.ts";
import { PERIODS, digest, periodStart, shortXp } from "./activityDigest.ts";
import type { ActivityRow } from "./activityFeed.ts";
import { leadSplit, statStandings, widestGaps } from "./groupProgress.ts";
import { playerColour } from "./playerColours.ts";
import type { CardModel, CardRow } from "./shareImage.ts";

const full = (n: number | undefined) =>
  n === undefined ? "–" : n.toLocaleString("en");
const SKILL_NAMES = SKILLS.map((s) => s.name);
const skillIcon = (skill: string) => skillByName(skill)?.icon ?? `${skill}.png`;
/** Wiki art for the headline rows. */
const ART = {
  rank: "Completionist_cape.png",
  level: "Skills.png",
  quests: "Quest_points.png",
  xp: "Large_XP_lamp.png",
  boss: "Slayer.png",
  drops: "Coins_10000.png",
} as const;
const withIcon = (row: CardRow, icon: string): CardRow => ({ ...row, icon });
const today = () =>
  new Date().toLocaleDateString("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

/** A row whose best value (highest, or lowest when `lower`) is drawn in the accent colour. */
function stat(
  label: string,
  values: (number | undefined)[],
  show: (n: number) => string,
  lower = false,
  floor = 0,
): CardRow {
  return {
    label,
    cells: values.map((v) => (v === undefined ? "–" : show(v))),
    best: statStandings(values, lower).map((s) => s.best && !s.tied),
    bars: fractions(values, lower, floor),
  };
}

/** Each value against the best one, 0..1; `floor` is a minimum denominator (99 for levels). */
function fractions(
  values: (number | undefined)[],
  lower = false,
  floor = 0,
): number[] {
  const known = values.filter((v): v is number => !!v);
  const best = lower ? Math.min(...known) : Math.max(floor, ...known);
  return values.map((v) =>
    !v || !known.length ? 0 : lower ? best / v : v / best,
  );
}

/** Compared players' headline stats, skill leads and widest gaps. */
export function compareCard(profiles: readonly Profile[]): CardModel {
  const players = profiles.map((p, i) => ({
    name: p.name,
    colour: playerColour(i),
  }));
  const lead = leadSplit(profiles, SKILL_NAMES);
  const gaps = widestGaps(
    profiles.map((profile) => ({ member: { name: profile.name }, profile })),
    SKILL_NAMES,
    6,
  );
  const sections: CardModel["sections"] = [
    {
      title: "Headline",
      big: true,
      rows: [
        withIcon(
          stat(
            "Overall rank",
            profiles.map((p) => p.statistics?.overall.rank),
            (n) => "#" + full(n),
            true,
          ),
          ART.rank,
        ),
        withIcon(
          stat(
            "Total level",
            profiles.map((p) => p.statistics?.overall.level),
            full,
          ),
          ART.level,
        ),
        withIcon(
          stat(
            "Quest points",
            profiles.map((p) => p.questProgress?.questPoints),
            full,
          ),
          ART.quests,
        ),
        withIcon(
          stat(
            "Total XP",
            profiles.map((p) => p.statistics?.overall.xp),
            full,
          ),
          ART.xp,
        ),
      ],
    },
  ];
  if (lead.sole.some((s) => s?.length))
    sections.push({
      title: "Skill leads",
      wrap: true,
      rows: [
        {
          label: "Leads alone",
          heads: lead.sole.map((s) => (s ? String(s.length) : "–")),
          cells: lead.sole.map((s) => s?.join(", ") ?? ""),
          icons: lead.sole.map((s) => (s ?? []).map(skillIcon)),
          best: lead.sole.map(
            (s) =>
              !!s?.length &&
              s.length === Math.max(...lead.sole.map((x) => x?.length ?? 0)),
          ),
        },
      ],
    });
  if (gaps.length)
    sections.push({
      title: "Widest gaps",
      rows: gaps.map((gap) => {
        const levels = profiles.map(
          (p) => gap.players.find((g) => g.name === p.name)?.level,
        );
        return {
          label: gap.skill,
          icon: skillIcon(gap.skill),
          cells: levels.map((l) => (l === undefined ? "–" : String(l))),
          best: statStandings(levels).map((s) => s.best && !s.tied),
          bars: fractions(levels, false, 99),
          note: gap.xpGap ? shortXp(gap.xpGap) + " XP" : `${gap.levelGap} lvl`,
        };
      }),
    });
  return {
    title: "Compare players",
    subtitle: today(),
    players,
    sections,
  };
}

/** Per-player summary of one activity period. */
export function activityCard(
  rows: readonly ActivityRow[],
  people: readonly { id: string; name: string }[],
  days: number,
  now: number,
): CardModel {
  const since = periodStart(days, now);
  const sums = people.map((p) =>
    digest(
      rows.filter((r) => r.playerId === p.id),
      since,
    ),
  );
  // Equal values (all zero included) tie, so nobody is highlighted.
  const count = (
    label: string,
    pick: (d: (typeof sums)[number]) => number,
    show: (n: number) => string = full,
  ): CardRow => stat(label, sums.map(pick), (n) => (n ? show(n) : "0"));
  const period = PERIODS.find((p) => p.days === days)?.label ?? `${days} days`;
  return {
    title: "Activity",
    subtitle: `${days > 1 ? "Last " + period : period} · ${today()}`,
    players: people.map((p, i) => ({ name: p.name, colour: playerColour(i) })),
    sections: [
      {
        title: "Summary",
        big: true,
        rows: [
          withIcon(
            count("Levels gained", (d) => d.levels),
            ART.level,
          ),
          // XP comes from milestones, so 0 means unmeasured, not none earned.
          withIcon(
            stat(
              "XP gained",
              sums.map((d) => d.xp || undefined),
              shortXp,
            ),
            ART.xp,
          ),
          withIcon(
            count("Boss kills", (d) => d.kills),
            ART.boss,
          ),
          withIcon(
            count("Drops", (d) => d.drops.length),
            ART.drops,
          ),
          withIcon(
            count("Quests", (d) => d.quests),
            ART.quests,
          ),
        ],
      },
    ],
  };
}
