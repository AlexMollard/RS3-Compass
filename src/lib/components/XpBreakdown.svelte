<script lang="ts">
  import { goto } from "$app/navigation";
  import { skillByName } from "../../data";
  import { SKILL_GAME_ORDER } from "../../skillNames";
  import { getCompass } from "../compassContext";
  import { leadSplit, xpBySkill, type ComparedPlayer } from "../groupProgress";
  import { skillPath } from "../navigation";
  import { playerColour } from "../playerColours";
  import GameArt from "./GameArt.svelte";
  import GameWindow from "./GameWindow.svelte";

  let { players }: { players: ComparedPlayer[] } = $props();

  const controller = getCompass();
  const fullFormat = new Intl.NumberFormat("en");
  const compactFormat = new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  });
  const compact = (n: number) => compactFormat.format(n).toLowerCase();

  // The shared data palette (styles.css), never the theme accent.
  const CATEGORIES = [
    { name: "Combat", colour: "var(--hue-red)" },
    { name: "Gathering", colour: "var(--hue-green)" },
    { name: "Artisan", colour: "var(--hue-amber)" },
    { name: "Support", colour: "var(--hue-blue)" },
    { name: "Elite", colour: "var(--hue-violet)" },
  ];
  const colourOf = (skill: string) =>
    CATEGORIES.find((c) => c.name === skillByName(skill)?.category)?.colour ?? "var(--faint)";
  // Grouped by category so colours run in blocks, game order within each.
  const ORDER = CATEGORIES.flatMap((c) =>
    SKILL_GAME_ORDER.filter((s) => skillByName(s)?.category === c.name),
  );

  let rows = $derived(players.map((p) => ({ player: p, xp: xpBySkill(p.profile, ORDER) })));
  let profiles = $derived(players.flatMap((p) => (p.profile ? [p.profile] : [])));
  let leads = $derived(leadSplit(profiles, SKILL_GAME_ORDER));
  /** Skills this player alone has the highest level in; undefined without published levels. */
  const ledBy = (player: ComparedPlayer) =>
    player.profile ? leads.sole[profiles.indexOf(player.profile)]?.length : undefined;
  let ranked = $derived(profiles.filter((p) => p.hiscoresLevels).length);
  /** Which skill list is open: a player's row index, or the tied skills. */
  let open = $state<number | "tied">();
  const toggle = (which: number | "tied") => (open = open === which ? undefined : which);
  const ledSkills = (player: ComparedPlayer) =>
    player.profile ? (leads.sole[profiles.indexOf(player.profile)] ?? []) : [];
  /** With a list open, the bar segments to keep lit in each row; the rest dim. */
  let highlighted = $derived.by(() => {
    if (open === undefined) return undefined;
    const lit = new Set(open === "tied" ? leads.tied : ledSkills(players[open]));
    return (row: number) => (open === "tied" || open === row ? lit : new Set<string>());
  });
  let active = $state<{ row: number; skill: string; xp: number; share: number }>();

  /** Arrow keys move along one bar, so each bar is a single tab stop. */
  function move(event: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    const current = event.target as HTMLElement;
    const next = step === 1 ? current.nextElementSibling : step === -1 ? current.previousElementSibling : undefined;
    if (!(next instanceof HTMLElement)) return;
    event.preventDefault();
    next.focus();
  }

  function openTraining(player: ComparedPlayer, skill: string) {
    controller.selectProfile(player.profile!.id);
    void goto(skillPath(skill));
  }
</script>

{#snippet skillList(id: string, skills: string[], player: ComparedPlayer | undefined)}
  <ul {id} class="skill-list" aria-label={player ? `Skills ${player.member.name} leads` : "Tied skills"}>
    {#each skills as skill (skill)}
      <li>
        {#if player}<button type="button" class="skill-chip" onclick={() => openTraining(player, skill)}
            ><GameArt file={skillByName(skill)?.icon ?? `${skill}.png`} size={18} />{skill}</button
          >{:else}<a class="skill-chip" href={skillPath(skill)}
            ><GameArt file={skillByName(skill)?.icon ?? `${skill}.png`} size={18} />{skill}</a
          >{/if}
      </li>
    {/each}
  </ul>
{/snippet}

<GameWindow title="Skills at a glance" icon="Antique_lamp.png">
  <div class="breakdown">
    <div class="key">
      <ul class="legend" aria-label="Skill categories">
        {#each CATEGORIES as c (c.name)}
          <li><span class="swatch" style:background={c.colour}></span>{c.name}</li>
        {/each}
      </ul>
      {#if ranked >= 2}<span class="tied"
          ><button
            type="button"
            class="count-button"
            aria-expanded={open === "tied"}
            aria-controls="lead-list-tied"
            disabled={!leads.tied.length}
            onclick={() => toggle("tied")}><strong>{leads.tied.length}</strong> tied</button
          ></span
        >{/if}
    </div>
    {#if open === "tied"}{@render skillList("lead-list-tied", leads.tied, undefined)}{/if}
    {#each rows as { player, xp }, row (player.member.name)}
      {@const led = ledBy(player)}
      <div class="row">
        <div class="head">
          <span class="name" style:--player={playerColour(row)}>{player.member.name}</span>
          {#if ranked >= 2 && led !== undefined}<button
              type="button"
              class="count-button"
              aria-expanded={open === row}
              aria-controls={"lead-list-" + row}
              disabled={!led}
              onclick={() => toggle(row)}>Leads <strong>{led}</strong></button
            >{/if}
          {#if xp}
            <span class="total" title={fullFormat.format(xp.total) + " XP"}
              ><span class="long">{fullFormat.format(xp.total)}</span><span class="short"
                >{compact(xp.total)}</span
              > XP</span
            >
          {/if}
        </div>
        {#if xp}
          <div
            class="bar"
            role="group"
            aria-label={`${player.member.name}: ${fullFormat.format(xp.total)} XP across ${xp.skills.length} skills. Arrow keys move between skills; each opens that skill's guide as this player.`}
          >
            {#each xp.skills as s, i (s.skill)}
              {@const share = (s.xp / xp.total) * 100}
              <button
                type="button"
                class="segment"
                style:flex-grow={s.xp}
                style:background={colourOf(s.skill)}
                class:dim={highlighted !== undefined && !highlighted(row).has(s.skill)}
                tabindex={i === 0 ? 0 : -1}
                title={`${s.skill}: ${fullFormat.format(s.xp)} XP`}
                aria-label={`${s.skill}: ${fullFormat.format(s.xp)} XP, ${share.toFixed(1)}% of ${player.member.name}'s total`}
                onmouseenter={() => (active = { row, skill: s.skill, xp: s.xp, share })}
                onfocus={() => (active = { row, skill: s.skill, xp: s.xp, share })}
                onmouseleave={() => (active = undefined)}
                onblur={() => (active = undefined)}
                onkeydown={move}
                onclick={() => openTraining(player, s.skill)}
              ></button>
            {/each}
          </div>
          <p class="readout" aria-hidden="true">
            {#if active?.row === row}<strong>{active.skill}</strong>
              {fullFormat.format(active.xp)} XP · {active.share.toFixed(1)}%{:else}Top:
              {xp.skills
                .toSorted((a, b) => b.xp - a.xp)
                .slice(0, 3)
                .map((s) => `${s.skill} ${compact(s.xp)}`)
                .join(" · ")}{/if}
          </p>
        {:else}
          <p class="none">No XP data</p>
        {/if}
        {#if open === row}{@render skillList("lead-list-" + row, ledSkills(player), player)}{/if}
      </div>
    {/each}
  </div>
</GameWindow>

<style>
  .breakdown {
    container-type: inline-size;
    display: grid;
    gap: 14px;
    padding: 12px 16px 16px;
  }
  .short {
    display: none;
  }
  /* Narrow panels: the short total leaves the name room on one line. */
  @container (max-width: 520px) {
    .long {
      display: none;
    }
    .short {
      display: inline;
    }
  }
  .key {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 4px 16px;
    padding: 0 0 12px;
    border-bottom: 1px solid var(--line);
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .legend li {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .swatch {
    width: 10px;
    height: 10px;
    border-radius: 2px;
  }
  .row {
    display: grid;
    gap: 6px;
  }
  /* Lead count and total share a right-hand column, so they line up across players. */
  .head {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 6rem auto;
    align-items: baseline;
    gap: 16px;
  }
  .head .total {
    grid-column: 3;
  }
  .head .count-button {
    justify-self: end;
  }
  .name {
    color: var(--text);
    font-size: var(--font-ui);
    font-weight: 500;
  }
  .name::before {
    content: "";
    display: inline-block;
    width: 8px;
    height: 8px;
    margin-right: 8px;
    border-radius: 1px;
    background: var(--player);
  }
  .count-button {
    padding: 2px 6px;
    color: var(--muted);
    background: none;
    border: 1px solid var(--line-strong);
    border-radius: 3px;
    font: inherit;
    font-size: var(--font-caption);
    cursor: pointer;
  }
  .count-button strong {
    color: var(--text);
    font-weight: 600;
  }
  .count-button:hover:not(:disabled),
  .count-button[aria-expanded="true"] {
    background: var(--raised);
    border-color: var(--acc);
    color: var(--text);
  }
  .count-button:disabled {
    cursor: default;
    border-color: transparent;
  }
  .skill-list {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .skill-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 30px;
    padding: 0 8px 0 4px;
    color: var(--text);
    background: var(--raised);
    border: 1px solid var(--line);
    border-radius: 3px;
    font: inherit;
    font-size: var(--font-caption);
    text-decoration: none;
    cursor: pointer;
  }
  .skill-chip:hover,
  .skill-chip:focus-visible {
    border-color: var(--acc);
  }
  .segment {
    transition: opacity 120ms;
  }
  .segment.dim {
    opacity: 0.2;
  }
  .total {
    color: var(--text);
    font: 0.8125rem var(--font-mono);
    font-variant-numeric: tabular-nums;
  }
  .bar {
    display: flex;
    gap: 1px;
    height: 14px;
    overflow: hidden;
    background: var(--deep);
    border-radius: 2px;
  }
  .segment {
    flex: 1 1 0;
    min-width: 0;
    padding: 0;
    border: 0;
    cursor: pointer;
  }
  .segment:hover,
  .segment:focus-visible {
    outline: 2px solid var(--text);
    outline-offset: -2px;
  }
  .readout,
  .none {
    margin: 0;
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .readout {
    min-height: 1.4em;
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
  }
  .readout strong {
    color: var(--text);
    font-family: var(--font-sans, inherit);
    font-weight: 500;
  }
  .none {
    padding: 2px 0;
  }
  @media (max-width: 760px) {
    .breakdown {
      padding: 12px;
    }
  }
</style>
