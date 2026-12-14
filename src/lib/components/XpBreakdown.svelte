<script lang="ts">
  import { goto } from "$app/navigation";
  import { skillByName } from "../../data";
  import { SKILL_GAME_ORDER } from "../../skillNames";
  import { getCompass } from "../compassContext";
  import { xpBySkill, type ComparedPlayer } from "../groupProgress";
  import { skillPath } from "../navigation";
  import GameWindow from "./GameWindow.svelte";

  let { players }: { players: ComparedPlayer[] } = $props();

  const controller = getCompass();
  const fullFormat = new Intl.NumberFormat("en");
  const compactFormat = new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  });
  const compact = (n: number) => compactFormat.format(n).toLowerCase();

  // Fixed hues, not theme tokens: every theme is dark, and some themes reuse
  // one token for another (rune's accent is its info colour).
  const CATEGORIES = [
    { name: "Combat", colour: "#e88a80" },
    { name: "Gathering", colour: "#7fbf98" },
    { name: "Artisan", colour: "#e0a35e" },
    { name: "Support", colour: "#8db4d6" },
    { name: "Elite", colour: "#b9a0e3" },
  ];
  const colourOf = (skill: string) =>
    CATEGORIES.find((c) => c.name === skillByName(skill)?.category)?.colour ?? "var(--faint)";
  // Grouped by category so colours run in blocks, game order within each.
  const ORDER = CATEGORIES.flatMap((c) =>
    SKILL_GAME_ORDER.filter((s) => skillByName(s)?.category === c.name),
  );

  let rows = $derived(players.map((p) => ({ player: p, xp: xpBySkill(p.profile, ORDER) })));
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

<GameWindow title="Total XP by skill" icon="Antique_lamp.png">
  <div class="breakdown">
    <ul class="legend" aria-label="Skill categories">
      {#each CATEGORIES as c (c.name)}
        <li><span class="swatch" style:background={c.colour}></span>{c.name}</li>
      {/each}
    </ul>
    {#each rows as { player, xp }, row (player.member.name)}
      <div class="row">
        <div class="head">
          <span class="name">{player.member.name}</span>
          {#if xp}
            <span class="total" title={fullFormat.format(xp.total) + " XP"}
              >{fullFormat.format(xp.total)} XP</span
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
      </div>
    {/each}
  </div>
</GameWindow>

<style>
  .breakdown {
    display: grid;
    gap: 14px;
    padding: 12px 16px 16px;
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
    margin: 0;
    padding: 0 0 12px;
    list-style: none;
    color: var(--muted);
    font-size: var(--font-caption);
    border-bottom: 1px solid var(--line);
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
  .head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
  }
  .name {
    color: var(--text);
    font-size: var(--font-ui);
    font-weight: 500;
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
