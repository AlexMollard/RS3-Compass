<script lang="ts">
  import {
    calendarDays,
    dayCells,
    groupSummary,
    type ActivityKind,
    type DayCell,
  } from "../activityDigest";
  import type { ActivityRow } from "../activityFeed";
  import { skillByName } from "../../data";
  import GameArt from "./GameArt.svelte";
  import Button from "./Button.svelte";

  let {
    rows,
    players,
    now,
    span,
    onPlayer,
  }: {
    rows: ActivityRow[];
    players: { id: string; name: string }[];
    now: number;
    /** Days to show, ending today. */
    span: number;
    /** Narrows the page to one player; omitted when only one is shown. */
    onPlayer?: (id: string) => void;
  } = $props();
  const instance = $props.id();
  const KINDS: [ActivityKind, string][] = [
    ["level", "Levels"],
    ["xp", "XP"],
    ["boss", "Bosses"],
    ["quest", "Quests"],
    ["drop", "Drops"],
    ["other", "Other"],
  ];
  const kindName = new Map(KINDS);

  let days = $derived(calendarDays(now, span));
  let cells = $derived(dayCells(rows));
  let compact = $derived(span > 7);
  const cellOf = (player: string, day: string): DayCell | undefined =>
    cells.get(`${player}\n${day}`);
  let busiest = $derived(
    Math.max(
      1,
      ...players.flatMap((p) =>
        days.map((d) => cellOf(p.id, d.key)?.events ?? 0),
      ),
    ),
  );
  // The latest day anyone played, so the detail panel never opens empty.
  let latest = $derived.by(() => {
    for (const day of [...days].reverse())
      for (const player of players)
        if (cellOf(player.id, day.key))
          return { player: player.id, day: day.key };
    return undefined;
  });
  let picked = $state<{ player: string; day: string }>();
  let selected = $derived(
    picked && cellOf(picked.player, picked.day) ? picked : latest,
  );
  let selectedCell = $derived(
    selected && cellOf(selected.player, selected.day),
  );
  let selectedDate = $derived(days.find((d) => d.key === selected?.day)?.date);
  let selectedName = $derived(
    players.find((p) => p.id === selected?.player)?.name,
  );
  let played = $derived(
    days.filter((d) => players.some((p) => cellOf(p.id, d.key))).length,
  );

  let scroller = $state<HTMLElement>();
  // Narrow screens scroll the calendar sideways: start at today, not a week or month ago.
  $effect(() => {
    void span;
    if (scroller) scroller.scrollLeft = scroller.scrollWidth;
  });
  const todayKey = $derived(days.at(-1)?.key);
  const weekday = (date: Date) =>
    date.toLocaleDateString(undefined, { weekday: "short" });
  const month = (date: Date) =>
    date.toLocaleDateString(undefined, { month: "short" });
  const longDate = (date: Date) =>
    date.toLocaleDateString(undefined, {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  const cellLabel = (name: string, date: Date, cell?: DayCell) =>
    `${name}, ${longDate(date)}: ` +
    (cell ? cell.groups.map(groupSummary).join(", ") : "nothing logged");
</script>

{#if rows.length}<section
    class="flat-section calendar"
    aria-labelledby={instance + "-title"}
  >
    <header>
      <!-- The page's tab already says Calendar. -->
      <h2 id={instance + "-title"} class="sr-only">Calendar</h2>
      <span class="meta">{played} of {span} days played</span>
      <ul class="key" aria-label="Key">
        {#each KINDS as [kind, label] (kind)}<li>
            <i class="k-{kind}"></i>{label}
          </li>{/each}
      </ul>
    </header>
    <div class="scroll" bind:this={scroller}>
      <div
        class="grid"
        class:compact
        style:--span={span}
        role="grid"
        aria-labelledby={instance + "-title"}
      >
        <div class="row head" role="row">
          <span class="who" role="columnheader"
            ><span class="sr-only">Player</span></span
          >
          {#each days as day, i (day.key)}
            <span
              class="day"
              class:today={day.key === todayKey}
              role="columnheader"
              aria-label={longDate(day.date)}
            >
              {#if compact}
                <b>{day.date.getDate()}</b
                >{#if i === 0 || day.date.getDate() === 1}<small
                    >{month(day.date)}</small
                  >{/if}
              {:else}
                <small
                  >{day.key === todayKey ? "Today" : weekday(day.date)}</small
                >
                <b
                  >{day.date.getDate()}{#if i === 0 || day.date.getDate() === 1}&nbsp;{month(
                      day.date,
                    )}{/if}</b
                >
              {/if}
            </span>
          {/each}
        </div>
        {#each players as player (player.id)}
          <div class="row" role="row">
            <span class="who" role="rowheader">
              {#if onPlayer}<button
                  type="button"
                  class="name"
                  title="Show only {player.name}"
                  onclick={() => onPlayer(player.id)}>{player.name}</button
                >{:else}<span class="name">{player.name}</span>{/if}
            </span>
            {#each days as day (day.key)}
              {@const cell = cellOf(player.id, day.key)}
              {@const on =
                selected?.player === player.id && selected?.day === day.key}
              <span
                role="gridcell"
                class="slot"
                class:today={day.key === todayKey}
              >
                {#if cell}<button
                    type="button"
                    class="cell"
                    class:on
                    aria-pressed={on}
                    aria-label={cellLabel(player.name, day.date, cell)}
                    style:--heat={cell.events / busiest}
                    onclick={() =>
                      (picked = { player: player.id, day: day.key })}
                  >
                    {#if compact}
                      <span class="dots"
                        >{#each cell.groups as group (group.kind)}<i
                            class="k-{group.kind}"
                          ></i>{/each}</span
                      >
                      <span class="n">{cell.events}</span>
                    {:else}
                      {#each cell.groups as group (group.kind)}
                        <span class="line"
                          ><i class="k-{group.kind}"></i><span class="txt"
                            >{groupSummary(group)}</span
                          ></span
                        >
                      {/each}
                    {/if}
                  </button>{/if}
              </span>
            {/each}
          </div>
        {/each}
      </div>
    </div>

    {#if selected && selectedCell && selectedDate}
      <div class="detail" aria-live="polite">
        <div class="detail-head">
          <h3>{selectedName} <span>{longDate(selectedDate)}</span></h3>
          <span class="meta"
            >{selectedCell.events}
            {selectedCell.events === 1 ? "event" : "events"}</span
          >
          {#if onPlayer}<Button
              variant="quiet"
              onclick={() => onPlayer(selected!.player)}
              >Show only {selectedName}</Button
            >{/if}
        </div>
        <div class="groups">
          {#each selectedCell.groups as group (group.kind)}
            <section>
              <h4>
                <i class="k-{group.kind}"></i>{kindName.get(group.kind)}<span
                  class="meta">{group.events}</span
                >
              </h4>
              <ul>
                {#each group.entries as entry (entry.label)}
                  {@const icon = entry.skill
                    ? skillByName(entry.skill)?.icon
                    : entry.boss?.image}
                  <li>
                    {#if icon}<GameArt file={icon} size={18} />{/if}
                    {#if entry.boss}<a href={`/bossing/${entry.boss.id}`}
                        >{entry.label}</a
                      >{:else}<span>{entry.label}</span>{/if}
                  </li>
                {/each}
              </ul>
            </section>
          {/each}
        </div>
      </div>
    {/if}
  </section>{/if}

<style>
  .calendar {
    margin-bottom: 28px;
    padding-top: 0;
    border-top: 0;
  }
  .calendar > header {
    flex-wrap: wrap;
    justify-content: flex-start;
  }
  .key {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 14px;
    list-style: none;
    margin: 0 0 0 auto;
    padding: 0;
    font-size: var(--font-caption);
    color: var(--muted);
  }
  .key li {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .scroll {
    overflow-x: auto;
  }
  .grid {
    --who: 150px;
    --col: minmax(132px, 1fr);
    display: grid;
    min-width: calc(var(--who) + var(--span) * 132px);
  }
  .grid.compact {
    --col: minmax(30px, 1fr);
    min-width: calc(var(--who) + var(--span) * 30px);
  }
  .row {
    display: grid;
    grid-template-columns: var(--who) repeat(var(--span), var(--col));
    border-top: 1px solid var(--line);
  }
  .row.head {
    border-top: 0;
  }
  .day {
    display: flex;
    flex-direction: column;
    gap: 1px;
    padding: 0 6px 8px;
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .compact .day {
    align-items: center;
    padding: 0 0 8px;
  }
  .day b {
    font: 500 var(--font-caption) var(--font-mono);
    color: var(--text);
  }
  .day small {
    font-size: 11px;
    color: var(--faint);
  }
  .day.today b,
  .day.today small {
    color: var(--acct);
  }
  .who {
    display: flex;
    align-items: flex-start;
    padding: 10px 12px 10px 0;
    min-width: 0;
    /* Names stay put while the days scroll under them */
    position: sticky;
    left: 0;
    z-index: 1;
    background: var(--bg);
  }
  .name {
    font: inherit;
    font-weight: 500;
    color: var(--text);
    background: none;
    border: 0;
    padding: 0;
    text-align: left;
    overflow-wrap: anywhere;
  }
  button.name {
    cursor: pointer;
    text-decoration: underline dotted var(--faint);
    text-underline-offset: 4px;
  }
  button.name:hover {
    color: var(--acct);
  }
  .slot {
    border-left: 1px solid var(--line);
    padding: 4px;
    min-height: 44px;
    min-width: 0;
  }
  .slot.today {
    background: color-mix(in srgb, var(--acc) 5%, transparent);
  }
  .cell {
    display: flex;
    flex-direction: column;
    gap: 3px;
    width: 100%;
    height: 100%;
    padding: 6px;
    border: 1px solid transparent;
    border-radius: 3px;
    background: color-mix(
      in srgb,
      var(--raised) calc(40% + var(--heat) * 60%),
      transparent
    );
    color: var(--muted);
    font: inherit;
    font-size: 12px;
    line-height: 1.35;
    text-align: left;
    cursor: pointer;
    min-width: 0;
  }
  .cell:hover {
    border-color: var(--line-strong);
    color: var(--text);
  }
  .cell.on {
    border-color: var(--acc);
    color: var(--text);
  }
  .compact .cell {
    align-items: center;
    justify-content: center;
    padding: 4px 0;
  }
  .line {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }
  .txt {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .dots {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 2px;
  }
  .dots i {
    width: 6px;
    height: 6px;
  }
  .n {
    font: 500 11px var(--font-mono);
  }
  i {
    flex: none;
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 2px;
    background: var(--faint);
  }
  .k-xp {
    background: var(--hue-blue);
  }
  .k-level {
    background: var(--hue-violet);
  }
  .k-boss {
    background: var(--hue-red);
  }
  .k-drop {
    background: var(--hue-amber);
  }
  .k-quest {
    background: var(--hue-green);
  }
  .detail {
    margin-top: 8px;
    padding-top: 16px;
    border-top: 1px solid var(--line);
  }
  .detail-head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 14px;
    margin-bottom: 12px;
  }
  .detail-head :global(button) {
    margin-left: auto;
  }
  h3 {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
  }
  h3 span {
    margin-left: 6px;
    font-weight: 400;
    color: var(--muted);
  }
  .groups {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr));
    gap: 16px 32px;
  }
  h4 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 6px;
    font-size: 13px;
    font-weight: 600;
  }
  h4 .meta {
    margin-left: auto;
  }
  .groups ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .groups li {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 0;
    font-size: 13px;
    border-bottom: 1px solid var(--line);
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .groups li:last-child {
    border-bottom: 0;
  }
  .groups a {
    color: var(--text);
  }
  @media (max-width: 600px) {
    .grid {
      --who: 96px;
    }
  }
</style>
