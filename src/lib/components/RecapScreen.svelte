<script lang="ts">
  import { Package, ScrollText, Swords } from "@lucide/svelte";
  import FallbackArt from "./FallbackArt.svelte";
  import GameArt from "./GameArt.svelte";
  import { shortXp } from "../activityDigest";
  import { playerColour } from "../playerColours";
  import { relativeTime } from "../relativeTime";
  import type { PlayerRecap } from "../recap";
  import { BOSS_ITEM_IMAGES } from "../../bossesImported";
  import { QUESTS, skillByName } from "../../data";
  import { wikiImage } from "../../wiki";

  type Row = PlayerRecap & { questNames: string[]; colour: number };
  let {
    rows,
    quiet,
    firsts,
    since,
    activeName,
    onclose,
  }: {
    rows: Row[];
    quiet: string[];
    firsts: string[];
    /** When the previous visit last saw data. */
    since?: number;
    activeName?: string;
    onclose: () => void;
  } = $props();

  const SKILL_CAP = 6;
  const quest = new Map(
    QUESTS.map((q) => [q.name.replaceAll("’", "'").toLocaleLowerCase("en"), q]),
  );
  const questOf = (name: string) =>
    quest.get(name.replaceAll("’", "'").toLocaleLowerCase("en"));
  const cap = (s: string) => s.charAt(0).toLocaleUpperCase("en") + s.slice(1);
  const plural = (n: number, word: string) =>
    `${n} ${word}${n === 1 ? "" : "s"}`;
  const levelsOf = (r: PlayerRecap) =>
    r.skills.reduce((sum, s) => sum + (s.to - s.from), 0);

  let totals = $derived({
    xp: rows.reduce((sum, r) => sum + r.xp, 0),
    levels: rows.reduce((sum, r) => sum + levelsOf(r), 0),
    quests: rows.reduce((sum, r) => sum + r.quests.length, 0),
    kills: rows.reduce(
      (sum, r) => sum + r.kills.reduce((n, k) => n + k.count, 0),
      0,
    ),
    drops: rows.reduce((sum, r) => sum + r.drops.length, 0),
  });
  let stats = $derived(
    [
      ["XP", totals.xp ? shortXp(totals.xp) : 0],
      ["Levels", totals.levels],
      ["Quests", totals.quests],
      ["Boss kills", totals.kills],
      ["Drops", totals.drops],
    ].filter(([, v]) => v) as [string, string | number][],
  );
  let top = $derived(
    Math.max(1, ...rows.flatMap((r) => r.skills.map((s) => s.xp))),
  );
  let more = $state<Record<string, boolean>>({});
  const EXTRAS = 3;
  const lim = <T,>(r: Row, key: string, list: T[]) =>
    more[r.name + key] ? list : list.slice(0, EXTRAS);
</script>

{#snippet toggle(r: Row, key: string, count: number)}
  {#if count > EXTRAS}
    <button
      class="more"
      aria-expanded={!!more[r.name + key]}
      onclick={() => (more[r.name + key] = !more[r.name + key])}
    >
      {more[r.name + key] ? "Show fewer" : `+${count - EXTRAS} more`}
    </button>
  {/if}
{/snippet}

<div class="recap-screen-body">
  <header>
    <h2>Since you last looked</h2>
    {#if since}<span class="meta">Last looked {relativeTime(since)}</span>{/if}
  </header>

  {#if stats.length}
    <dl class="stats">
      {#each stats as [label, value] (label)}
        <div>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      {/each}
    </dl>
  {/if}

  {#each rows as r (r.name)}
    {@const levels = levelsOf(r)}
    {@const shown = more[r.name] ? r.skills : r.skills.slice(0, SKILL_CAP)}
    <section class="player" aria-label={r.name}>
      <div class="who">
        <span
          class="sq"
          style:background={playerColour(r.colour)}
          aria-hidden="true"
        ></span>
        <h3 class:you={r.name === activeName}>{r.name}</h3>
        <span class="meta">
          {[
            r.xp ? `+${shortXp(r.xp)} XP` : "",
            levels ? plural(levels, "level") : "",
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </div>

      {#if shown.length}
        <ul class="skills">
          {#each shown as s (s.skill)}
            {@const icon = skillByName(s.skill)?.icon}
            <li>
              <span class="tile"
                >{#if icon}<GameArt file={icon} size={24} />{/if}</span
              >
              <div class="grow">
                <div class="line">
                  <span>{s.skill}</span>
                  <span class="num">
                    {#if s.to > s.from}<span class="lvl"
                        >{s.from}<span class="arrow">→</span>{s.to}</span
                      >{:else}{s.to}{/if}
                  </span>
                </div>
                {#if s.xp}
                  <div class="line">
                    <span class="bar"
                      ><i style:width="{(s.xp / top) * 100}%"></i></span
                    >
                    <span class="meta num">+{shortXp(s.xp)}</span>
                  </div>
                {/if}
              </div>
            </li>
          {/each}
        </ul>
        {#if r.skills.length > SKILL_CAP}
          <button
            class="more"
            aria-expanded={!!more[r.name]}
            onclick={() => (more[r.name] = !more[r.name])}
          >
            {more[r.name]
              ? "Show fewer"
              : `+${r.skills.length - SKILL_CAP} more skills`}
          </button>
        {/if}
      {/if}

      {#if r.kills.length}
        <h4>Bosses</h4>
        <ul class="extras">
          {#each lim(r, "kills", r.kills) as k (k.name)}
            <li>
              <span class="tile"
                >{#if k.image}<FallbackArt
                    file={k.image}
                    size={28}
                    icon={Swords}
                    thumbnail={64}
                  />{:else}<Swords size={18} />{/if}</span
              >
              <span class="grow"
                >{#if k.bossId}<a href={`/bossing/${k.bossId}`}>{k.name}</a
                  >{:else}{k.name}{/if}</span
              >
              <span class="num">×{k.count}</span>
            </li>
          {/each}
        </ul>
        {@render toggle(r, "kills", r.kills.length)}
      {/if}
      {#if r.questNames.length}
        <h4>Quests</h4>
        <ul class="extras">
          {#each lim(r, "quests", r.questNames) as name (name)}
            {@const q = questOf(name)}
            <li>
              <span class="tile"
                >{#if q?.icon}<GameArt
                    file={q.icon}
                    size={28}
                  />{:else}<ScrollText size={18} />{/if}</span
              >
              <span class="grow"
                >{#if q}<a href={`/quests/${q.id}`}>{name}</a
                  >{:else}{name}{/if}</span
              >
            </li>
          {/each}
        </ul>
        {@render toggle(r, "quests", r.questNames.length)}
      {/if}
      {#if r.drops.length}
        <h4>Drops</h4>
        <ul class="extras">
          {#each lim(r, "drops", r.drops) as drop, i (drop + i)}
            {@const file = BOSS_ITEM_IMAGES[cap(drop)]}
            <li>
              <span class="tile"
                >{#if file}<img
                    src={wikiImage(file)}
                    alt=""
                    width="28"
                    height="28"
                    loading="lazy"
                  />{:else}<Package size={18} />{/if}</span
              >
              <span class="grow">{cap(drop)}</span>
            </li>
          {/each}
        </ul>
        {@render toggle(r, "drops", r.drops.length)}
      {/if}
    </section>
  {/each}

  {#if quiet.length}<p class="meta">No change: {quiet.join(", ")}</p>{/if}
  {#if firsts.length}<p>
      First look for {firsts.length} player{firsts.length === 1 ? "" : "s"}
    </p>{/if}

  <footer>
    <button class="btn btn-primary" onclick={onclose}>Continue</button>
  </footer>
</div>

<style>
  .recap-screen-body {
    display: grid;
    gap: 18px;
  }
  header {
    display: flex;
    align-items: baseline;
    gap: 12px;
    flex-wrap: wrap;
  }
  h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
  }
  header .meta {
    margin-left: auto;
  }
  .stats {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 32px;
    margin: 0;
    padding: 12px 0;
    border-block: 1px solid var(--line);
  }
  dt {
    font-size: var(--font-caption);
    color: var(--muted);
  }
  dd {
    margin: 0;
    font: 500 24px / 1.2 var(--font-mono);
    font-variant-numeric: tabular-nums;
  }
  .player {
    display: grid;
    gap: 6px;
  }
  .who {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .who .meta {
    margin-left: auto;
  }
  .sq {
    flex: none;
    width: 8px;
    height: 8px;
    border-radius: 1px;
  }
  h3 {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
  }
  h3.you {
    color: var(--acct);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .skills {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
    gap: 0 28px;
  }
  li {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 0;
    border-bottom: 1px solid var(--line);
    min-width: 0;
  }
  .tile {
    display: grid;
    place-items: center;
    flex: none;
    width: 32px;
    height: 32px;
    border-radius: 3px;
    background: var(--raised);
    color: var(--muted);
  }
  .tile img {
    object-fit: contain;
  }
  .grow {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  a {
    color: var(--text);
  }
  .line {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .line + .line {
    margin-top: 3px;
  }
  .num {
    margin-left: auto;
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .lvl {
    color: var(--text);
  }
  .arrow {
    margin: 0 3px;
    color: var(--muted);
  }
  .bar {
    flex: 1;
    height: 4px;
    border-radius: 1px;
    background: var(--raised);
    overflow: hidden;
  }
  .bar i {
    display: block;
    height: 100%;
    background: var(--hue-green);
  }
  h4 {
    margin: 8px 0 0;
    font-size: var(--font-caption);
    font-weight: 500;
    color: var(--muted);
  }
  .more {
    justify-self: start;
    color: var(--muted);
    font-size: var(--font-caption);
    padding: 2px 0;
  }
  .more:hover {
    color: var(--text);
  }
  footer {
    position: sticky;
    bottom: -20px; /* the dialog's padding */
    display: flex;
    justify-content: flex-end;
    padding: 10px 0 20px;
    margin-bottom: -20px;
    background: var(--card);
    border-top: 1px solid var(--line);
  }
  p {
    margin: 0;
  }
</style>
