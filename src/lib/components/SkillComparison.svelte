<script lang="ts">
  import { goto } from "$app/navigation";
  import { SKILLS, skillByName } from "../../data";
  import { SKILL_GAME_ORDER } from "../../skillNames";
  import { getCompass } from "../compassContext";
  import {
    publishedIn,
    shortLabels,
    skillStandings,
    sortSkills,
    widestGaps,
    type ComparedPlayer,
    type SkillSort,
  } from "../groupProgress";
  import { playerColour } from "../playerColours";
  import { skillPath } from "../navigation";
  import { wikiHref } from "../../wiki";
  import GameWindow from "./GameWindow.svelte";
  import GameArt from "./GameArt.svelte";
  import {
    ArrowDownWideNarrow,
    ArrowUpNarrowWide,
    LayoutGrid,
    Table2,
  } from "@lucide/svelte";

  let {
    players,
    id,
    highestLabel,
    sourceNote,
  }: {
    players: ComparedPlayer[];
    /** Unique per page, for the toolbar's control ids. */
    id: string;
    /** How gold reads here, e.g. "Highest published in the group". */
    highestLabel: string;
    sourceNote: string;
  } = $props();

  const controller = getCompass();
  const compactFormat = new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  });
  const fullFormat = new Intl.NumberFormat("en");
  const compact = (n: number) => compactFormat.format(n).toLowerCase();

  // The in-game Skills interface order; it is also every sort's tie-break.
  const ALL: readonly string[] = SKILL_GAME_ORDER;
  const CATEGORIES = [...new Set(SKILLS.map((s) => s.category))];

  let sort = $state<SkillSort>("game");
  let reversed = $state(false);
  let category = $state("");
  let gapsOnly = $state(false);
  // The last view picked on this device, shared by every comparison page.
  const VIEW_KEY = "compass.skillComparisonView";
  let view = $state<"table" | "cards">("table");
  $effect(() => {
    try {
      if (localStorage.getItem(VIEW_KEY) === "cards") view = "cards";
    } catch {
      // Storage can be unavailable; the table stays the default.
    }
  });
  function chooseView(next: "table" | "cards") {
    view = next;
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      // Storage can be unavailable; the choice lasts until reload.
    }
  }

  function openTraining(player: ComparedPlayer, skill: string) {
    controller.selectProfile(player.profile!.id);
    void goto(skillPath(skill));
  }

  /** Players with published levels, who can lead or trail. */
  let ranked = $derived(
    players.flatMap((p, index) =>
      p.profile?.hiscoresLevels ? [{ name: p.member.name, index }] : [],
    ),
  );
  // A sort for a player who has since left the comparison falls back to game order.
  let activeSort = $derived<SkillSort>(
    sort.includes(":") && !ranked.some((p) => sort.endsWith(`:${p.index}`))
      ? "game"
      : sort,
  );
  // A gap here means a level difference; same-level XP spreads don't count.
  let withGap = $derived(
    new Set(
      widestGaps(players, ALL)
        .filter((g) => g.levelGap > 0)
        .map((g) => g.skill),
    ),
  );
  let skills = $derived.by(() => {
    const ordered = sortSkills(players, ALL, activeSort);
    if (reversed) ordered.reverse();
    return ordered
      .map((name) => skillByName(name)!)
      .filter(
        (s) =>
          (!category || s.category === category) &&
          (!gapsOnly || withGap.has(s.name)),
      );
  });
  let directionLabel = $derived(
    activeSort === "game"
      ? reversed
        ? "Reversed"
        : "In order"
      : reversed
        ? "Smallest first"
        : "Largest first",
  );
  let labels = $derived(shortLabels(players.map((p) => p.member.name)));

  /** Per player XP and its share of the top XP; the XP spread when every listed player publishes XP. */
  function xpView(skill: string) {
    const published = publishedIn(players, skill);
    const xps = published.flatMap((p) => (p?.xp === undefined ? [] : [p.xp]));
    const top = Math.max(0, ...xps);
    const known = published.filter((p) => p);
    const gap =
      known.length >= 2 && known.every((p) => p!.xp !== undefined)
        ? top - Math.min(...xps)
        : undefined;
    return {
      gap,
      players: published.map((p) =>
        p?.xp === undefined
          ? undefined
          : { xp: p.xp, share: top ? (p.xp / top) * 100 : 0 },
      ),
    };
  }
</script>

<GameWindow title="Skill comparison" icon="Mining.png">
  <div class="comparisons">
    <div
      class="comparison-toolbar"
      role="group"
      aria-label="Sort and filter skills"
    >
      <div class="field">
        <label for={id + "-sort"}>Sort</label>
        <div class="joined">
          <select
            id={id + "-sort"}
            bind:value={() => activeSort, (v) => (sort = v)}
          >
            <option value="game">Game order</option>
            <option value="gap">Widest XP gap</option>
            <option value="level-gap">Widest level gap</option>
            {#if ranked.length}
              <optgroup label="Where a player trails">
                {#each ranked as p (p.index)}
                  <option value={`trails:${p.index}`}>{p.name} trails</option>
                {/each}
              </optgroup>
              <optgroup label="Where a player leads">
                {#each ranked as p (p.index)}
                  <option value={`leads:${p.index}`}>{p.name} leads</option>
                {/each}
              </optgroup>
            {/if}
          </select>
          <button
            type="button"
            class="direction"
            aria-pressed={reversed}
            aria-label={"Reverse order, now " + directionLabel.toLowerCase()}
            title={directionLabel}
            onclick={() => (reversed = !reversed)}
          >
            {#if reversed}<ArrowUpNarrowWide
                size={18}
                aria-hidden="true"
              />{:else}<ArrowDownWideNarrow size={18} aria-hidden="true" />{/if}
          </button>
        </div>
      </div>
      <div class="field">
        <label for={id + "-category"}>Show</label>
        <select id={id + "-category"} bind:value={category}>
          <option value="">All skills</option>
          {#each CATEGORIES as c (c)}<option value={c}>{c}</option>{/each}
        </select>
      </div>
      <label class="check"
        ><input type="checkbox" bind:checked={gapsOnly} />Level gaps only</label
      >
      <div class="field">
        <span class="field-label" id={id + "-view"}>View</span>
        <div class="joined view" role="group" aria-labelledby={id + "-view"}>
          <button
            type="button"
            aria-pressed={view === "table"}
            onclick={() => chooseView("table")}
            ><Table2 size={16} aria-hidden="true" />Table</button
          >
          <button
            type="button"
            aria-pressed={view === "cards"}
            onclick={() => chooseView("cards")}
            ><LayoutGrid size={16} aria-hidden="true" />Cards</button
          >
        </div>
      </div>
      <p class="count" aria-live="polite">
        <strong>{skills.length}</strong> of {ALL.length} skills
      </p>
    </div>
    <p class="caption hint">
      Each level opens that skill's guide as that player.
    </p>
    {#if !skills.length}<p class="caption empty">
        No skills match these filters.
      </p>{/if}
    {#if view === "table" && skills.length}
      <div class="table-wrap" style:--players={players.length}>
        <table class="skill-table" data-player-cols>
          <thead>
            <tr>
              <th scope="col" class="skill-col">Skill</th>
              {#each players as player, index (player.member.name)}
                <th
                  scope="col"
                  class="player-col"
                  style:--player={playerColour(index)}
                  ><i class="player-key" aria-hidden="true"></i><span
                    class="long-name">{player.member.name}</span
                  ><span class="short-name" aria-hidden="true"
                    >{labels[index]}</span
                  ></th
                >
              {/each}
              <th scope="col" class="gap-col">Gap</th>
            </tr>
          </thead>
          <tbody>
            {#each skills as skill (skill.name)}
              {@const standings = skillStandings(players, skill.name)}
              {@const xp = xpView(skill.name)}
              {@const behinds = standings.flatMap((s) =>
                s.behind === undefined ? [] : [s.behind],
              )}
              {@const levelGap = behinds.length ? Math.max(...behinds) : 0}
              <tr>
                <th scope="row" class="skill-col">
                  <a
                    class="skill-title"
                    href={wikiHref(skill.wiki)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <GameArt file={skill.icon} size={22} />
                    <span>{skill.name}</span><span
                      class="wiki-arrow"
                      aria-hidden="true">↗</span
                    >
                  </a>
                </th>
                {#each players as player, index (player.member.name)}
                  {@const { level, top, behind } = standings[index]}
                  {@const mine = xp.players[index]}
                  <td class="player-cell" data-player-col={index}>
                    {#if level !== undefined}
                      <button
                        class="cell"
                        class:top
                        style:--player={playerColour(index)}
                        title={mine
                          ? `${player.member.name}: ${fullFormat.format(mine.xp)} XP`
                          : undefined}
                        aria-label={`${player.member.name}: ${skill.name} ${level}${mine ? `, ${fullFormat.format(mine.xp)} XP` : ""}. ${top ? highestLabel + ". " : behind ? behind + " behind the leader. " : ""}Open training as this player`}
                        onclick={() => openTraining(player, skill.name)}
                      >
                        <span class="cell-line" aria-hidden="true"
                          ><strong>{level}</strong><span class="xp"
                            >{mine ? compact(mine.xp) : ""}</span
                          ></span
                        >
                        <span class="xp-bar" aria-hidden="true"
                          >{#if mine}<span style:width="{mine.share}%"
                            ></span>{/if}</span
                        >
                      </button>
                    {:else}
                      <span class="cell unk" title="Not recorded"
                        ><span class="cell-line"><strong>?</strong></span><span
                          class="sr-only"
                          >{player.member.name}: not recorded</span
                        ></span
                      >
                    {/if}
                  </td>
                {/each}
                <td
                  class="gap-cell"
                  title={xp.gap
                    ? fullFormat.format(xp.gap) +
                      " XP between highest and lowest"
                    : undefined}
                >
                  {#if levelGap}<strong
                      >{levelGap} {levelGap === 1 ? "level" : "levels"}</strong
                    >{#if xp.gap}<span class="xp-gap-line"
                        >{compact(xp.gap)} XP</span
                      >{/if}
                  {:else if xp.gap}<strong>{compact(xp.gap)} XP</strong>
                  {:else}<span class="even">Even</span>{/if}
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
    {#if view === "cards"}<div class="skill-comparisons">
        {#each skills as skill (skill.name)}
          {@const standings = skillStandings(players, skill.name)}
          {@const xp = xpView(skill.name)}
          {@const behinds = standings.flatMap((s) =>
            s.behind === undefined ? [] : [s.behind],
          )}
          {@const levelGap = behinds.length ? Math.max(...behinds) : 0}
          <section
            class="comparison-card"
            aria-label={skill.name + " comparison"}
          >
            <div class="skill-head">
              <a
                class="skill-title"
                href={wikiHref(skill.wiki)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <GameArt file={skill.icon} size={22} />
                <span>{skill.name}</span><span
                  class="wiki-arrow"
                  aria-hidden="true">↗</span
                >
              </a>
              <span
                class="xp-gap"
                title={xp.gap
                  ? fullFormat.format(xp.gap) + " XP between highest and lowest"
                  : undefined}
                >{#if levelGap}<strong
                    >{levelGap} {levelGap === 1 ? "level" : "levels"}</strong
                  >{:else if xp.gap}<strong>{compact(xp.gap)} XP</strong
                  >{:else}Even{/if}</span
              >
            </div>
            <div class="member-levels">
              {#each players as player, index (player.member.name)}
                {@const { level, top, behind } = standings[index]}
                {@const mine = xp.players[index]}
                {#if level !== undefined}
                  <button
                    class="lv"
                    class:top
                    style:--player={playerColour(index)}
                    title={mine
                      ? `${player.member.name}: ${fullFormat.format(mine.xp)} XP`
                      : undefined}
                    aria-label={`${player.member.name}: ${skill.name} ${level}${mine ? `, ${fullFormat.format(mine.xp)} XP` : ""}. ${top ? highestLabel + ". " : behind ? behind + " behind the leader. " : ""}Open training as this player`}
                    onclick={() => openTraining(player, skill.name)}
                  >
                    <span class="lv-line" aria-hidden="true"
                      ><i class="player-key"></i><small
                        >{player.member.name}</small
                      ><strong>{level}</strong><span class="xp"
                        >{mine ? compact(mine.xp) : ""}</span
                      ></span
                    >
                    <span class="xp-bar" aria-hidden="true"
                      >{#if mine}<span style:width="{mine.share}%"
                        ></span>{/if}</span
                    >
                  </button>
                {:else}
                  <div
                    class="lv unk"
                    style:--player={playerColour(index)}
                    role="img"
                    aria-label={player.member.name +
                      ": " +
                      skill.name +
                      " unrecorded"}
                  >
                    <span class="lv-line" aria-hidden="true"
                      ><i class="player-key"></i><small
                        >{player.member.name}</small
                      ><strong>?</strong></span
                    >
                  </div>
                {/if}
              {/each}
            </div>
          </section>
        {/each}
      </div>{/if}
    <details class="comparison-help">
      <summary>About these levels</summary>
      <p>
        Published Hiscores levels only; manual Compass edits are excluded. Gold
        marks the highest published level, then the most XP at that level,
        shared only on an exact tie; not item ownership or every required
        unlock. Gap is the widest level difference, with the XP difference under
        it, or the XP difference alone when levels match. The figure beside each
        level is that player's XP in the skill (hover for the exact number), and
        the bar under it fills to their share of the highest XP. Each character
        still needs their own use levels and quest requirements. {sourceNote}
      </p>
    </details>
  </div>
</GameWindow>

<style>
  .comparisons {
    padding: 12px 16px 16px;
  }
  /* One row: inline labels, the direction button joined to its sort, count at the end. */
  .comparison-toolbar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px 20px;
    padding: 0 0 12px;
    margin-bottom: 8px;
    border-bottom: 1px solid var(--line);
  }
  .field {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .field label {
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .field select {
    height: 36px;
    min-width: 0;
    font-size: var(--font-ui);
  }
  .joined {
    display: flex;
    min-width: 0;
  }
  .joined select {
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
  }
  .direction {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    flex: none;
    color: var(--text);
    background: var(--raised);
    border: 1px solid var(--line-strong);
    border-left: 0;
    border-radius: 0 3px 3px 0;
    cursor: pointer;
  }
  .direction:hover,
  .direction:focus-visible {
    color: var(--acct);
  }
  .direction[aria-pressed="true"] {
    color: var(--acct);
  }
  .check {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 36px;
    color: var(--text);
    font-size: var(--font-ui);
    cursor: pointer;
    white-space: nowrap;
  }
  .field-label {
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .view button {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 36px;
    padding: 0 12px;
    color: var(--muted);
    background: transparent;
    border: 1px solid var(--line-strong);
    font: inherit;
    font-size: var(--font-ui);
    cursor: pointer;
  }
  .view button:first-child {
    border-radius: 3px 0 0 3px;
  }
  .view button:last-child {
    border-left: 0;
    border-radius: 0 3px 3px 0;
  }
  .view button:hover {
    color: var(--text);
  }
  .view button[aria-pressed="true"] {
    color: var(--text);
    background: var(--raised);
  }
  .count {
    margin: 0 0 0 auto;
    color: var(--muted);
    font-size: var(--font-caption);
    white-space: nowrap;
  }
  .count strong {
    color: var(--text);
  }
  .hint {
    margin-bottom: 14px;
  }
  .empty {
    padding: 16px 0;
  }
  .caption {
    color: var(--muted);
    font-size: var(--font-caption);
    margin: 0;
  }
  .skill-comparisons {
    display: grid;
    /* At most six per row; fewer when a card would drop below the width that
       fits "Dungeoneering ↗ 16.5k gap" whole (min() keeps one card on phones). */
    grid-template-columns: repeat(
      auto-fill,
      minmax(max(min(100%, 220px), calc((100% - 5 * 8px) / 6)), 1fr)
    );
    gap: 8px;
  }
  .comparison-card {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 8px;
    min-width: 0;
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 4px;
  }
  /* One line, so every card in a row starts its boxes at the same height. */
  .skill-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-width: 0;
  }
  .skill-title > :global(*) {
    flex: none;
  }
  /* Some skill icons are taller than wide (Necromancy); a fixed box keeps headers level. */
  .skill-title > :global(img) {
    width: 22px;
    height: 22px;
    object-fit: contain;
  }
  .skill-title > span:first-of-type {
    flex: 0 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .xp-gap {
    flex: none;
    color: var(--muted);
    font: 0.75rem var(--font-mono);
    font-variant-numeric: tabular-nums;
  }
  .xp-gap strong {
    color: var(--text);
    font-weight: 500;
  }
  .skill-title {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    font-size: var(--font-ui);
    font-weight: 500;
    color: var(--text);
    text-decoration: none;
  }
  .skill-title:hover {
    color: var(--acct);
  }
  .wiki-arrow {
    font-weight: 400;
    color: var(--muted);
  }
  /* One row per player: key, label, level (gold for the leader), XP, then the share bar. */
  .member-levels {
    display: flex;
    flex-direction: column;
  }
  .lv {
    display: flex;
    flex-direction: column;
    gap: 4px;
    width: 100%;
    padding: 6px 4px;
    color: var(--text);
    background: none;
    border: 0;
    border-top: 1px solid var(--line);
    border-radius: 0;
    font: inherit;
    text-align: left;
  }
  button.lv {
    cursor: pointer;
  }
  button.lv:hover,
  button.lv:focus-visible {
    background: var(--raised);
  }
  .lv-line {
    display: flex;
    align-items: baseline;
    gap: 8px;
    min-width: 0;
  }
  .lv .player-key {
    margin: 0;
    align-self: center;
  }
  .lv small {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    color: var(--muted);
    font-size: var(--font-caption);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .lv strong {
    font: 500 0.9375rem var(--font-mono);
    font-variant-numeric: tabular-nums;
  }
  .lv .xp {
    min-width: 4.5ch;
    color: var(--muted);
    font: 0.75rem var(--font-mono);
    font-variant-numeric: tabular-nums;
    text-align: right;
  }
  .lv.top strong {
    color: var(--acct);
  }
  .lv.unk {
    color: var(--muted);
  }
  .xp-bar {
    display: block;
    height: 3px;
    border-radius: 2px;
    background: var(--raised);
  }
  .xp-bar span {
    display: block;
    height: 100%;
    border-radius: 2px;
    background: var(--faint);
  }
  .table-wrap {
    container-type: inline-size;
  }
  .skill-table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
  }
  .skill-table thead th {
    padding: 0 4px 6px;
    color: var(--muted);
    font-size: var(--font-caption);
    font-weight: 600;
    text-align: left;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .skill-table thead .skill-col {
    width: 180px;
  }
  .skill-table thead .gap-col {
    width: 96px;
    text-align: right;
  }
  .skill-table thead .player-col {
    color: var(--text);
  }
  .player-key {
    display: inline-block;
    width: 8px;
    height: 8px;
    margin: 0 8px 0 6px;
    border-radius: 1px;
    background: var(--player);
  }
  .short-name {
    display: none;
  }
  .skill-table tbody tr {
    border-top: 1px solid var(--line);
  }
  .skill-table tbody tr:hover {
    background: var(--card);
  }
  .skill-table tbody th,
  .skill-table td {
    padding: 4px;
    font-weight: 400;
    text-align: left;
    vertical-align: middle;
  }
  .skill-table .skill-title > span:first-of-type {
    white-space: nowrap;
  }
  /* Unboxed: only the leader's level is gold; the player's colour is the key in the header. */
  .cell {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 4px;
    width: 100%;
    min-height: 40px;
    padding: 4px 6px;
    color: var(--text);
    background: none;
    border: 1px solid transparent;
    border-radius: 3px;
    font: inherit;
    text-align: left;
  }
  button.cell {
    cursor: pointer;
  }
  button.cell:hover,
  button.cell:focus-visible {
    background: var(--raised);
    border-color: var(--line-strong);
  }
  .cell.top strong {
    color: var(--acct);
  }
  .cell.unk {
    color: var(--muted);
  }
  .cell .xp-bar {
    position: static;
    display: block;
    height: 4px;
    border-radius: 2px;
    background: var(--raised);
  }
  .cell .xp-bar span {
    border-radius: 2px;
  }
  .cell-line {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0 8px;
    width: 100%;
    min-width: 0;
  }
  .cell strong {
    font: 500 0.9375rem var(--font-mono);
    font-variant-numeric: tabular-nums;
  }
  .cell .xp {
    font: 0.75rem var(--font-mono);
    color: var(--muted);
    font-variant-numeric: tabular-nums;
  }
  .gap-cell {
    color: var(--muted);
    font: var(--font-caption) var(--font-mono);
    font-variant-numeric: tabular-nums;
    text-align: right !important;
  }
  .gap-cell strong {
    display: block;
    color: var(--text);
    font-weight: 500;
  }
  .xp-gap-line {
    display: block;
  }
  /* Narrow panels: the skill name spans a line above one box per player, the
     XP gap rides at the end of that line, and players go by their short label. */
  @container (max-width: 560px) {
    .skill-table,
    .skill-table tbody {
      display: block;
    }
    .skill-table thead tr,
    .skill-table tbody tr {
      display: grid;
      grid-template-columns: repeat(var(--players), minmax(0, 1fr));
      gap: 4px;
    }
    .skill-table tbody tr {
      padding: 6px 0;
    }
    .skill-table thead .skill-col,
    .skill-table thead .gap-col,
    .long-name {
      display: none;
    }
    .short-name {
      display: inline;
    }
    .gap-cell strong,
    .xp-gap-line {
      display: inline;
      margin-left: 8px;
    }
    .skill-table thead .player-col {
      width: auto;
    }
    .skill-table tbody th,
    .skill-table td {
      padding: 0;
    }
    .skill-table tbody .skill-col,
    .skill-table .gap-cell {
      grid-row: 1;
      grid-column: 1 / -1;
      align-self: center;
    }
    .skill-table .gap-cell {
      justify-self: end;
    }
    .cell {
      padding: 0 6px 3px;
    }
  }
  .comparison-help {
    margin-top: 16px;
    color: var(--muted);
    font-size: var(--font-ui);
  }
  .comparison-help summary {
    cursor: pointer;
    min-height: 32px;
  }
  .comparison-help p {
    max-width: 90ch;
    margin: 8px 0 0;
  }
  @media (max-width: 760px) {
    .comparisons {
      padding: 12px;
    }
  }
</style>
