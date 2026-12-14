<script lang="ts">
  import type { Snippet } from "svelte";
  import { SKILL_GAME_ORDER } from "../../skillNames";
  import { QUESTS, type Profile } from "../../data";
  import {
    leadSplit,
    playerTitles,
    readyQuestCount,
    skillSpread,
    SPREAD_THRESHOLDS,
    statStandings,
    topSkillShare,
  } from "../groupProgress";
  import { playerColour } from "../playerColours";
  import GameWindow from "./GameWindow.svelte";
  import PlayerPortrait from "./PlayerPortrait.svelte";

  let {
    profiles,
    status,
    part,
  }: {
    profiles: Profile[];
    /** Each player's freshness chip, drawn under their name. */
    status: Snippet<[Profile]>;
    /** The always-visible banner, or the detail rows shown on the Overview tab. */
    part: "banner" | "detail";
  } = $props();

  const fullFormat = new Intl.NumberFormat("en");
  const compactFormat = new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  });
  const full = (n: number) => fullFormat.format(n);
  const compact = (n: number) => compactFormat.format(n).toLowerCase();
  const completed = (p: Profile) =>
    p.questProgress?.records.filter((r) => r.status === "COMPLETED").length;
  const spread = (p: Profile) => skillSpread(p.hiscoresLevels);
  const QUESTS_BY_ID = new Map(QUESTS.map((q) => [q.id, q]));
  const [, HIGH, TOP] = SPREAD_THRESHOLDS;

  type Stat = {
    label: string;
    value: (p: Profile) => number | undefined;
    /** The most this player could have; the value is shown as "n / of" and fills its bar against it. */
    of?: (p: Profile) => number | undefined;
    /** A shorter form for narrow screens; the full value stays in the title and for screen readers. */
    brief?: (n: number) => string;
    /** Words the distance behind the best value. */
    gap?: (n: number) => string;
    /** Context drawn under the value. */
    detail?: (p: Profile) => string | undefined;
    lowerIsBetter?: boolean;
  };

  /** The big numbers in each player's banner; gold marks the leader, the gap is in the tooltip. */
  const HEADLINES: Stat[] = [
    {
      label: "Overall rank",
      value: (p) => p.statistics?.overall.rank,
      gap: (n) => full(n) + " places lower",
      lowerIsBetter: true,
    },
    { label: "Total level", value: (p) => p.statistics?.overall.level },
    {
      label: "Quest points",
      value: (p) => p.questProgress?.questPoints,
      of: (p) => p.questProgress?.maxQuestPoints || undefined,
    },
  ];

  /** Detail rows under the banner, grouped by what they say about an account. */
  const GROUPS: { label: string; stats: Stat[] }[] = [
    {
      label: "Balance",
      stats: [
        {
          label: `Skills at ${SPREAD_THRESHOLDS[0]}+`,
          value: (p) => spread(p)?.atLeast[SPREAD_THRESHOLDS[0]],
          of: (p) => Object.keys(p.hiscoresLevels ?? {}).length || undefined,
          detail: (p) => {
            const s = spread(p);
            return s && `${s.atLeast[HIGH]} at ${HIGH}+ · ${s.atLeast[TOP]} at ${TOP}+`;
          },
        },
        { label: "Median skill level", value: (p) => spread(p)?.median },
        {
          label: "Lowest skill",
          value: (p) => spread(p)?.lowest.level,
          detail: (p) => {
            const skills = spread(p)?.lowest.skills;
            return (
              skills &&
              (skills.length > 2 ? `${skills[0]} +${skills.length - 1} more` : skills.join(", "))
            );
          },
        },
      ],
    },
    {
      label: "XP",
      stats: [
        {
          label: "Total XP",
          value: (p) => p.statistics?.overall.xp,
          brief: compact,
          gap: (n) => "−" + compact(n),
          detail: (p) => {
            const top = topSkillShare(p.statistics);
            return top && `${Math.round(top.share * 100)}% from ${top.skill}`;
          },
        },
      ],
    },
    {
      label: "Quests",
      stats: [
        {
          label: "Quests completed",
          value: completed,
          of: (p) => p.questProgress?.records.length || undefined,
          detail: (p) => {
            const ready = readyQuestCount(p, QUESTS, QUESTS_BY_ID);
            return ready === undefined ? undefined : `${ready} ready to start`;
          },
        },
      ],
    },
    {
      label: "Achievements",
      stats: [
        {
          label: "Achievement score",
          value: (p) => runeScore(p)?.score,
          detail: (p) => {
            const rank = runeScore(p)?.rank;
            return rank ? `RuneScore rank ${full(rank)}` : undefined;
          },
        },
      ],
    },
  ];
  /** Jagex publishes achievements only as this total, not per achievement or area. */
  const runeScore = (p: Profile) =>
    p.statistics?.activities.find((a) => a.name === "RuneScore");

  function statRow(stat: Stat) {
    const values = profiles.map(stat.value);
    const standings = statStandings(values, stat.lowerIsBetter);
    const known = values.filter((v): v is number => v !== undefined);
    const best = stat.lowerIsBetter ? Math.min(...known) : Math.max(...known);
    return {
      label: stat.label,
      cells: values.map((value, i) => {
        const s = standings[i];
        const of = value === undefined ? undefined : stat.of?.(profiles[i]);
        // Against the player's own maximum when there is one, else against the leader.
        const fill =
          value === undefined
            ? 0
            : of
              ? value / of
              : stat.lowerIsBetter
                ? best / value
                : best
                  ? value / best
                  : 0;
        return {
          value,
          detail: value === undefined ? undefined : stat.detail?.(profiles[i]),
          text: value === undefined ? "Not recorded" : full(value),
          of: of === undefined ? undefined : full(of),
          brief: value === undefined || !stat.brief ? undefined : stat.brief(value),
          fill: Math.min(1, Math.max(0, fill)),
          best: s.best,
          note: s.best
            ? s.tied
              ? "Tied"
              : "Leads"
            : s.behind === undefined
              ? ""
              : (stat.gap ?? ((n: number) => "−" + full(n)))(s.behind),
        };
      }),
    };
  }

  let headlines = $derived(HEADLINES.map(statRow));
  let groups = $derived(
    GROUPS.map((group) => ({ label: group.label, rows: group.stats.map(statRow) })),
  );

  /** Level bands for the skill strip, lowest first; a skill takes the last band it reaches. */
  const BANDS = [
    { from: 1, label: "Under 50", colour: "#2f3e48" },
    { from: 50, label: "50+", colour: "#3f6f8c" },
    { from: 70, label: "70+", colour: "#5aa0c8" },
    { from: 90, label: "90+", colour: "#b98f3e" },
    { from: 99, label: "99", colour: "var(--gold-bright)" },
  ];
  let titles = $derived(playerTitles(profiles));
  /** Per player id, the strip cell being hovered or tapped, as "Skill level". */
  let readout = $state<Record<string, string>>({});
  const band = (level: number | undefined) =>
    level === undefined ? undefined : [...BANDS].reverse().find((b) => level >= b.from);

  let ranked = $derived(profiles.filter((p) => p.hiscoresLevels).length);
  let leads = $derived(leadSplit(profiles, SKILL_GAME_ORDER));
  let segments = $derived([
    ...profiles.flatMap((p, i) =>
      leads.sole[i] === undefined
        ? []
        : [
            {
              label: `${p.name} alone`,
              summary: `${p.name} leads alone in`,
              skills: leads.sole[i]!,
              colour: playerColour(i),
            },
          ],
    ),
    {
      label: "Tied at the top",
      summary: "Tied at the top in",
      skills: leads.tied,
      colour: "#4b5f6d",
    },
  ]);
  let counted = $derived(segments.reduce((sum, s) => sum + s.skills.length, 0));
  /** The segment being hovered, focused or tapped; its skills are listed under the bar. */
  let active = $state<string | undefined>();
  let shown = $derived(segments.find((s) => s.label === active));
  const pick = (label: string) => (active = active === label ? undefined : label);
</script>

{#if part === "banner"}
<GameWindow title="Head to head" trailing="Gold marks the leader">
  <div class="banner" style:--players={profiles.length}>
    {#each profiles as profile, i (profile.id)}
      <section class="champ" style:--player={playerColour(i)} aria-label={profile.name}>
        <div class="identity">
          <PlayerPortrait name={profile.name} size={44} />
          <div class="who">
            <span class="kicker" title={titles[i].reason}
              >{titles[i].title}<span class="sr-only">: {titles[i].reason}</span></span
            >
            <a class="name" href={"/activity?player=" + encodeURIComponent(profile.id)}
              >{profile.name}</a
            >
          </div>
        </div>
        <dl class="headline">
          {#each headlines as row (row.label)}
            {@const cell = row.cells[i]}
            <div class:best={cell.best} title={cell.note || undefined}>
              <dt>{row.label}</dt>
              <dd class:unknown={cell.value === undefined}>
                {cell.text}{#if cell.of}<span class="of">&nbsp;/ {cell.of}</span>{/if}{#if cell.note}<span
                    class="sr-only">, {cell.note}</span
                  >{/if}
              </dd>
            </div>
          {/each}
        </dl>
        {#if profile.hiscoresLevels}
              {@const s = spread(profile)}
              <div class="strip-head" aria-hidden="true">
                <span>Skill levels</span>
                <span class="readout">{readout[profile.id] ?? "Hover a cell"}</span>
              </div>
              <!-- Pointer-only readout; the strip's label carries the summary for screen readers. -->
              <!-- svelte-ignore a11y_no_static_element_interactions -->
              <div
                onpointerleave={() => delete readout[profile.id]}
                class="strip"
                style:--skills={SKILL_GAME_ORDER.length}
                role="img"
                aria-label={s
                  ? `Skill levels: ${s.atLeast[SPREAD_THRESHOLDS[0]]} at ${SPREAD_THRESHOLDS[0]}+, ${s.atLeast[HIGH]} at ${HIGH}+, ${s.atLeast[TOP]} at ${TOP}+`
                  : "No published skill levels"}
              >
                {#each SKILL_GAME_ORDER as skill (skill)}
                  {@const level = profile.hiscoresLevels[skill]}
                  {@const text = level === undefined ? `${skill}: not published` : `${skill} ${level}`}
                  <!-- svelte-ignore a11y_click_events_have_key_events -->
                  <span
                    title={text}
                    class:on={readout[profile.id] === text}
                    style:background={band(level)?.colour}
                    onpointerenter={() => (readout[profile.id] = text)}
                    onclick={() => (readout[profile.id] = text)}
                  ></span>
                {/each}
              </div>
            {/if}
        <div class="status">{@render status(profile)}</div>
      </section>
    {/each}
  </div>
  <p class="strip-key">
    <span>Skill strip, in game order:</span>
    {#each BANDS as b (b.label)}<span class="key"
        ><span class="swatch" style:background={b.colour} aria-hidden="true"></span>{b.label}</span
      >{/each}
  </p>
</GameWindow>
{:else}
<GameWindow title="Account breakdown" trailing="Gold marks the leader">
  <div class="h2h" style:--players={profiles.length}>
    <div class="grid" role="table" aria-label="Totals compared">
      <div class="row head" role="row">
        <span role="columnheader"><span class="sr-only">Stat</span></span>
        {#each profiles as profile, i (profile.id)}
          <span class="col-name" role="columnheader" style:--player={playerColour(i)}
            >{profile.name}</span
          >
        {/each}
      </div>
      {#each groups as group (group.label)}
        <div class="group" role="rowgroup" aria-label={group.label}>
          <div class="group-head" aria-hidden="true">{group.label}</div>
          {#each group.rows as row (row.label)}
            <div class="row" role="row">
              <span class="label" role="rowheader">{row.label}</span>
              {#each row.cells as cell, i (i)}
                <span
                  class="cell"
                  role="cell"
                  class:best={cell.best}
                  style:--player={playerColour(i)}
                >
                  <span class="figure">
                    <strong
                      class:unknown={cell.value === undefined}
                      title={cell.brief ? cell.text : undefined}
                      >{#if cell.brief}<span class="long">{cell.text}</span><span
                          class="brief"
                          aria-hidden="true">{cell.brief}</span
                        >{:else}{cell.text}{/if}{#if cell.of}<span class="of">&nbsp;/ {cell.of}</span
                        >{/if}</strong
                    >
                    {#if cell.note}<span class="note">{cell.note}</span>{/if}
                  </span>
                  {#if cell.value !== undefined}<span class="meter" aria-hidden="true"
                      ><span style:width={cell.fill * 100 + "%"}></span></span
                    >{/if}
                  {#if cell.detail}<span class="detail-line">{cell.detail}</span>{/if}
                </span>
              {/each}
            </div>
          {/each}
        </div>
      {/each}
    </div>
    {#if ranked >= 2 && counted}
      <div class="leads">
        <div class="leads-head">
          <h3>Who leads each skill</h3>
          <span class="caption">By level, over the {counted} skills every player publishes</span>
        </div>
        <!-- Pointer-only shortcut; the legend buttons below give keyboard and screen-reader access. -->
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <div
          class="bar"
          class:focused={shown}
          role="img"
          aria-label={segments.map((s) => `${s.label} ${s.skills.length}`).join(", ")}
          onpointerleave={(e) => e.pointerType === "mouse" && (active = undefined)}
        >
          {#each segments as s (s.label)}{#if s.skills.length}<!-- svelte-ignore a11y_no_static_element_interactions --><span
                class:on={active === s.label}
                style:flex-grow={s.skills.length}
                style:background={s.colour}
                onpointerenter={(e) => e.pointerType === "mouse" && (active = s.label)}
                onclick={() => pick(s.label)}
              ></span>{/if}{/each}
        </div>
        <ul class="legend">
          {#each segments as s (s.label)}
            <li>
              <button
                type="button"
                class:on={active === s.label}
                class:dim={shown && active !== s.label}
                aria-pressed={active === s.label}
                disabled={!s.skills.length}
                onpointerenter={(e) => e.pointerType === "mouse" && (active = s.label)}
                onpointerleave={(e) => e.pointerType === "mouse" && (active = undefined)}
                onclick={() => pick(s.label)}
              >
                <span class="dot" style:background={s.colour} aria-hidden="true"></span>{s.label}
                <strong>{s.skills.length}</strong>
              </button>
            </li>
          {/each}
        </ul>
        <p class="detail" aria-live="polite">
          {#if shown}
            <span class="dot" style:background={shown.colour} aria-hidden="true"></span>
            <span><strong>{shown.summary} {shown.skills.length}:</strong> {shown.skills.join(", ")}</span>
          {:else}
            <span class="hint">Hover or tap a segment to see its skills</span>
          {/if}
        </p>
      </div>
    {/if}
  </div>
</GameWindow>
{/if}

<style>
  .h2h {
    container-type: inline-size;
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding: 14px 20px 20px;
  }
  .brief {
    display: none;
  }
  .grid {
    display: flex;
    flex-direction: column;
  }
  .row {
    display: grid;
    grid-template-columns: minmax(96px, 170px) repeat(var(--players), minmax(0, 1fr));
    column-gap: 12px;
    align-items: center;
    padding: 8px 0;
    border-top: 1px solid var(--line);
  }
  .row.head {
    padding-top: 0;
    border-top: 0;
  }
  .col-name {
    min-width: 0;
    padding-left: 8px;
    overflow-wrap: break-word;
    color: var(--heading);
    font-size: var(--font-caption);
    font-weight: 700;
    border-left: 3px solid var(--player);
  }
  /* One dark band of players, divided by rules rather than boxed. */
  .banner {
    display: grid;
    grid-template-columns: repeat(var(--players), minmax(0, 1fr));
    background: var(--well);
    border-bottom: 1px solid var(--line);
  }
  .champ {
    container-type: inline-size;
    display: flex;
    flex-direction: column;
    gap: 14px;
    min-width: 0;
    padding: 16px 20px;
    border-top: 3px solid var(--player);
  }
  .champ + .champ {
    border-left: 1px solid var(--line);
  }
  .kicker {
    color: var(--gold-bright);
    font-size: 0.6875rem;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    cursor: help;
  }
  .headline {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 24px;
    margin: 0;
  }
  .headline dt {
    color: var(--muted);
    font-size: 0.6875rem;
  }
  .headline dd {
    margin: 0;
    color: var(--text);
    font-size: 1.25rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .headline .best dd {
    color: var(--gold-bright);
  }
  .headline dd.unknown {
    font-size: var(--font-ui);
    font-weight: 400;
    color: var(--muted);
  }
  .identity {
    display: flex;
    gap: 12px;
    align-items: center;
    min-width: 0;
  }
  .identity > :global(:first-child) {
    flex: none;
  }
  /* A narrow column puts the portrait above the name so the name keeps its width. */
  @container (max-width: 210px) {
    .identity {
      flex-direction: column;
      align-items: start;
      gap: 6px;
    }
  }
  /* Phone-width banner columns: no portrait, smaller name and numbers. */
  @container (max-width: 160px) {
    .identity > :global(:first-child) {
      display: none;
    }
    .name {
      font-size: 0.875rem;
    }
    .headline dd {
      font-size: 1rem;
    }
  }
  @media (max-width: 760px) {
    .champ {
      padding: 12px;
    }
  }
  .status {
    display: flex;
    min-width: 0;
    max-width: 100%;
  }
  /* A narrow column wraps the chip's words rather than spilling out of the box. */
  .status :global(.status-chip) {
    white-space: normal;
  }
  .who {
    display: flex;
    flex-direction: column;
    align-items: start;
    gap: 2px;
    min-width: 0;
  }
  /* Names are at most 12 characters: they wrap at spaces rather than lose letters. */
  .name {
    max-width: 100%;
    overflow-wrap: break-word;
    font-family: "Cinzel", serif;
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--heading);
    text-underline-offset: 4px;
  }
  .caption {
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .label {
    color: var(--muted);
  }
  .cell {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
    padding-left: 12px;
  }
  .figure {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: 10px;
  }
  .of {
    font-size: var(--font-caption);
    font-weight: 400;
    color: var(--muted);
  }
  .meter {
    height: 4px;
    max-width: 220px;
    background: var(--well);
    border-radius: 2px;
    overflow: hidden;
  }
  .meter span {
    display: block;
    height: 100%;
    background: var(--player);
    border-radius: 2px;
  }
  .cell.best .meter span {
    background: var(--gold-bright);
  }
  .group-head {
    padding: 14px 0 4px;
    color: var(--heading);
    font-size: var(--font-caption);
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  .row.head + .group .group-head {
    padding-top: 6px;
  }
  .strip {
    display: grid;
    grid-template-columns: repeat(var(--skills), minmax(0, 1fr));
    gap: 1px;
    height: 12px;
  }
  .strip span {
    border-radius: 1px;
    background: var(--well);
    cursor: default;
  }
  .strip span.on {
    outline: 1px solid var(--text);
    outline-offset: 1px;
  }
  .strip-head {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: -4px;
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .readout {
    color: var(--text);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .strip-key {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 14px;
    margin: 0;
    padding: 10px 20px 12px;
    border-top: 1px solid var(--line);
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .key {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .swatch {
    width: 10px;
    height: 10px;
    border-radius: 2px;
  }
  .cell strong {
    font-size: 1rem;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--text);
  }
  .cell strong.unknown {
    font-size: var(--font-ui);
    font-weight: 400;
    color: var(--muted);
  }
  .note {
    color: var(--muted);
    font-size: var(--font-caption);
    font-variant-numeric: tabular-nums;
  }
  .detail-line {
    flex-basis: 100%;
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .cell.best strong,
  .cell.best .note {
    color: var(--gold-bright);
  }
  .leads {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .leads-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: 4px 12px;
  }
  .leads h3 {
    margin: 0;
    font-size: var(--font-ui);
    font-weight: 600;
    color: var(--heading);
  }
  .bar {
    display: flex;
    gap: 2px;
    height: 14px;
  }
  .bar span {
    flex-basis: 0;
    border-radius: 2px;
    cursor: pointer;
    transition: opacity 120ms;
  }
  .bar.focused span:not(.on) {
    opacity: 0.35;
  }
  .bar span.on {
    box-shadow: 0 0 0 1px var(--gold-bright);
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 8px;
    margin: 0 -8px;
    padding: 0;
    list-style: none;
  }
  .legend button {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 32px;
    padding: 0 8px;
    color: var(--text);
    background: none;
    border: 1px solid transparent;
    border-radius: 3px;
    font: inherit;
    cursor: pointer;
    transition: opacity 120ms;
  }
  .legend button:hover:not(:disabled),
  .legend button.on {
    background: var(--panel-raised);
    border-color: #34444f;
  }
  .legend button.dim {
    opacity: 0.55;
  }
  .legend button:disabled {
    cursor: default;
    color: var(--muted);
  }
  .dot {
    flex: none;
    width: 10px;
    height: 10px;
    border-radius: 2px;
  }
  /* Room for two lines so the panel doesn't jump as segments change. */
  .detail {
    display: flex;
    gap: 8px;
    align-items: baseline;
    min-height: 2lh;
    margin: 0;
    font-size: var(--font-caption);
  }
  .detail strong {
    font-weight: 600;
    color: var(--heading);
  }
  .hint {
    color: var(--muted);
  }
  @media (max-width: 760px) {
    .h2h {
      padding: 12px;
    }
  }
  /* Narrow panels: each label above its values, slim player headers, short XP. */
  @container (max-width: 560px) {
    .row {
      grid-template-columns: repeat(var(--players), minmax(0, 1fr));
      column-gap: 6px;
      row-gap: 2px;
    }
    .label {
      grid-column: 1 / -1;
      font-size: var(--font-caption);
    }
    .row.head > :first-child {
      display: none;
    }
    .cell {
      padding-left: 0;
    }
    .cell strong {
      font-size: var(--font-ui);
    }
    .long {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }
    .brief {
      display: inline;
    }
  }
</style>
