<script lang="ts">
  import {
    activityWikiLookup,
    type ActivityWikiArticle,
  } from "../activityWiki";
  import {
    activityReference,
    activitySkillReferences,
    activitySubject,
  } from "../activityPresentation";
  import {
    FILTER_GROUPS,
    filterGroup,
    groupActivity,
    isHighlight,
    mergeActivity,
    type ActivityRow,
    type ActivitySource,
  } from "../activityFeed";
  import { shortXp, type Kill } from "../activityDigest";
  import { levelUp } from "../levelUp";
  import { INFERRED_LEVELUP } from "../eventLog";
  import { Activity, Star, Swords } from "@lucide/svelte";
  import { wikiImage, wikiThumbnail } from "../../wiki";
  import { relativeTime } from "../relativeTime";
  import GameText from "./GameText.svelte";
  import ChoiceStrip from "./ChoiceStrip.svelte";
  import Button from "./Button.svelte";
  import SourceBanner from "./SourceBanner.svelte";

  let {
    sources,
    active = false,
    showFilters = false,
    initialLimit = 20,
    playerId = "all",
    framed = false,
    help = true,
    compact = false,
  }: {
    sources: ActivitySource[];
    active?: boolean;
    /** Shows the category chips; the page owns the player filter. */
    showFilters?: boolean;
    initialLimit?: number;
    playerId?: string;
    /** Page mode: the feed sits in a window and per-player status lives in a separate panel. */
    framed?: boolean;
    /** Shows the About this log and Event settings notes. */
    help?: boolean;
    /** Side-column density: small art, tight rows, plain day labels. */
    compact?: boolean;
  } = $props();
  // Re-stamped whenever a refresh brings new sources, so ages do not freeze at mount.
  let now = $derived.by(() => {
    void sources;
    return Date.now();
  });
  const instance = $props.id();
  let category = $state("all");
  let showAll = $state(false);
  let articles = $state<Map<string, ActivityWikiArticle>>(new Map());
  let resolving = $state(false);
  let selectedPlayer = $derived(
    sources.some((source) => source.playerId === playerId) ? playerId : "all",
  );
  let scopedSources = $derived(
    selectedPlayer === "all"
      ? sources
      : sources.filter((source) => source.playerId === selectedPlayer),
  );
  let allRows = $derived(mergeActivity(sources));
  let rows = $derived(
    selectedPlayer === "all"
      ? allRows
      : allRows.filter((row) => row.playerId === selectedPlayer),
  );
  const tally = (
    list: readonly ActivityRow[],
    pick: (row: ActivityRow) => string,
  ) => {
    const counts = new Map<string, number>();
    for (const row of list)
      counts.set(pick(row), (counts.get(pick(row)) ?? 0) + 1);
    return counts;
  };
  let categoryCounts = $derived(
    tally(rows, (row) => filterGroup(row.category)),
  );
  let categories = $derived(FILTER_GROUPS.filter((g) => categoryCounts.has(g)));
  const plural = (n: number, word: string) =>
    `${n} ${word}${n === 1 ? "" : "s"}`;
  let selectedCategory = $derived(
    categories.includes(category) ? category : "all",
  );
  let filtered = $derived(
    selectedCategory === "all"
      ? rows
      : rows.filter((row) => filterGroup(row.category) === selectedCategory),
  );
  let visible = $derived(
    filtered.slice(0, showAll ? undefined : Math.max(1, initialLimit)),
  );
  let days = $derived(groupActivity(visible, now));
  // One player in the log: their name on every row is noise.
  let showNames = $derived(new Set(rows.map((row) => row.playerId)).size > 1);
  /** "I found an X" → "Found an X", or "found an X" after a player's name. */
  const plainText = (text: string) =>
    text.replace(/^I (\w)/, (_, c: string) =>
      showNames ? c.toLocaleLowerCase("en") : c.toLocaleUpperCase("en"),
    );
  const date = (value: string | number) => {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime())
      ? String(value)
      : parsed.toLocaleString();
  };
  $effect(() => {
    const names = active
      ? [
          ...new Set(
            visible
              .map((row) => activitySubject(row.event))
              .filter((subject) => subject && !subject.reference)
              .map((subject) => subject!.name),
          ),
        ]
      : [];
    const request = new AbortController();
    articles = new Map();
    resolving = names.length > 0;
    if (names.length) {
      void activityWikiLookup.lookup(names, request.signal).then((found) => {
        if (request.signal.aborted) return;
        articles = found;
        resolving = false;
      });
    }
    return () => request.abort();
  });
</script>

<div class="feed" class:compact aria-busy={resolving}>
  {#if !framed}{#each scopedSources as source (source.playerId)}
      <div class="source">
        <strong>{source.name}</strong>
        {#if source.status !== "available"}
          ·
          <a
            href={"https://secure.runescape.com/m=adventurers-log/api/v1/playerEvents/" +
              encodeURIComponent(source.name)}
            target="_blank"
            rel="noopener noreferrer">Jagex source ↗</a
          >
        {/if}
        {#if source.fetchedAt != null}
          {#if source.status !== "available"}
            <span> · Last available snapshot {date(source.fetchedAt)}</span>
          {/if}
        {:else if !source.status}
          <span> · Refresh this player to load public activity.</span>
        {/if}
        {#if source.status && source.status !== "available"}
          <SourceBanner
            notice={{
              tone:
                source.status === "private-or-unavailable" ? "private" : "info",
              title: "Event log unavailable",
              message:
                source.status === "not-member"
                  ? "This event log requires active membership; Jagex reports this account is not a member."
                  : source.status === "private-or-unavailable"
                    ? "Jagex did not expose an event log for this player."
                    : "The event service could not be reached. Any last available snapshot is kept.",
              retry: false,
            }}
          />
        {:else if source.fetchedAt != null && !source.events?.length}
          <p>No public events were returned.</p>
        {/if}
      </div>
    {/each}{/if}
  {#if framed}
    <!-- Page mode sits under the page's Log tab, which names it and counts the events. -->
    <section class="page-log" aria-labelledby={instance + "-log"}>
      <h2 id={instance + "-log"} class="sr-only">Log</h2>
      {@render body()}
    </section>
  {:else}
    {@render body()}
  {/if}
</div>

{#snippet body()}
  {#if showFilters && categories.length > 1}<div class="categories">
      <ChoiceStrip
        label="Category"
        legend="hidden"
        name={instance + "-category"}
        value={selectedCategory}
        choices={[
          { value: "all", label: `All · ${rows.length}` },
          ...categories.map((value) => ({
            value,
            label: `${value} · ${categoryCounts.get(value)}`,
          })),
        ]}
        onChange={(value) => {
          category = value;
          showAll = false;
        }}
      />
    </div>{/if}
  {#if resolving}<p class="source" role="status">
      Resolving Wiki artwork…
    </p>{/if}
  {#each scopedSources as source (source.playerId)}
    {#each source.gaps ?? [] as gap (gap.after + gap.before)}
      <p class="source gap">
        {showNames ? `${source.name}: some` : "Some"} events between {date(
          gap.after,
        )} and {date(gap.before)} may be missing. Jagex shares only the 20 newest,
        and more happened before Compass refreshed.
      </p>
    {/each}
  {/each}
  {#if visible.length}
    {#each days as day (day.key)}
      <svelte:element this={framed ? "h3" : "h4"} class="day"
        >{day.label} <span>{plural(day.count, "event")}</span></svelte:element
      >
      <ul class="events">
        {#each day.items as item (item.key)}
          {#if item.kind === "levels"}
            {@const newest = item.rows[0]}
            {@const icon =
              item.skills.length === 1
                ? activitySkillReferences(newest.event)?.[0]?.image
                : undefined}
            <li>
              <span class="art batch" aria-hidden="true"
                >{#if icon}<img
                    src={wikiImage(icon)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />{:else}+{item.rows.length}{/if}</span
              >
              <div class="ev-main">
                <p class="title">
                  {#if showNames}<strong>{item.playerName}</strong> gained{:else}Gained{/if}
                  {item.rows.length} levels
                  {#if item.highlight}{@render highlight()}{/if}
                </p>
                <ul class="levels">
                  {#each item.skills as run (run.skill)}
                    <li>
                      {run.skill}
                      {#if run.from != null && run.to != null && run.from !== run.to}{run.from}
                        → {run.to}{:else if run.to != null}{run.to}{:else if run.count > 1}×{run.count}{/if}
                    </li>
                  {/each}
                </ul>
                {@render meta(
                  newest,
                  item.rows.some((r) => r.event.type === INFERRED_LEVELUP)
                    ? `${newest.category} · some from Hiscores`
                    : newest.category,
                )}
              </div>
            </li>
          {:else if item.kind === "xp"}
            {@const newest = item.rows[0]}
            {@const icon =
              item.runs.length === 1
                ? activitySkillReferences(newest.event)?.[0]?.image
                : undefined}
            <li>
              <span class="art" aria-hidden="true"
                >{#if icon}<img
                    src={wikiImage(icon)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />{:else}<Activity size={20} />{/if}</span
              >
              <div class="ev-main">
                {#each item.runs as run (run.skill)}
                  <p class="title">
                    {#if showNames}<strong>{item.playerName}</strong>{/if}
                    {run.skill}
                    {run.count > 1
                      ? `${shortXp(run.from)} → ${shortXp(run.to)} XP`
                      : `reached ${shortXp(run.to)} XP`}
                  </p>
                {/each}
                {@render meta(
                  newest,
                  item.rows.length > 1
                    ? plural(item.rows.length, "milestone")
                    : "XP milestone",
                )}
              </div>
            </li>
          {:else if item.kind === "kills"}
            {@const newest = item.rows[0]}
            {@const single =
              item.kills.length === 1 ? item.kills[0] : undefined}
            <li>
              <span class="art" aria-hidden="true"
                >{#if single?.boss?.image}<img
                    src={wikiThumbnail(single.boss.image, 64)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />{:else}<Swords size={20} />{/if}</span
              >
              <div class="ev-main">
                <p class="title">
                  {#if showNames}<strong>{item.playerName}</strong>{/if}
                  {#if single}Killed {@render bossName(single)}
                    {single.count === 1
                      ? "once"
                      : `${single.count} times`}{:else}{item.total}
                    kills across {item.kills.length} bosses{/if}
                </p>
                {#if !single}<ul class="levels">
                    {#each item.kills as kill (kill.name)}
                      <li>{@render bossName(kill)} ×{kill.count}</li>
                    {/each}
                  </ul>{/if}
                {@render meta(
                  newest,
                  single ? "Boss kills" : "Bossing session",
                )}
              </div>
            </li>
          {:else}
            {@const row = item.row}
            {@const subject = activitySubject(row.event)}
            {@const references = subject
              ? [activityReference(subject, articles.get(subject.name))]
              : activitySkillReferences(row.event)}
            {@const reference = references?.find((r) => r.imageUrl || r.image)}
            {@const art = reference
              ? (reference.imageUrl ?? wikiImage(reference.image!))
              : undefined}
            <li>
              <span class="art" aria-hidden="true"
                >{#if art}<img
                    src={art}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />{:else}<Activity size={20} />{/if}</span
              >
              <div class="ev-main">
                <p class="title">
                  {#if showNames}<strong>{row.playerName}</strong>{/if}
                  <GameText
                    text={plainText(row.event.text)}
                    {references}
                    catalogue={false}
                    images={!art}
                  />
                  {#if isHighlight(row.event)}{@render highlight()}{/if}
                </p>
                {#if row.event.details && row.event.details !== row.event.text && !/^quest complete!?$/i.test(row.event.details.trim()) && !levelUp(row.event)?.level}
                  <p class="detail">
                    <GameText
                      text={row.event.details}
                      {references}
                      catalogue={false}
                    />
                  </p>
                {/if}
                {@render meta(row)}
              </div>
            </li>
          {/if}
        {/each}
      </ul>
    {/each}
    {#if filtered.length > Math.max(1, initialLimit)}
      <Button
        variant="quiet"
        aria-expanded={showAll}
        onclick={() => (showAll = !showAll)}
        >{showAll
          ? "Show fewer events"
          : `Show all ${filtered.length} events`}</Button
      >
    {/if}
  {:else if rows.length}
    <p>No events match this category.</p>
  {:else if framed}
    <p class="source">No public events yet for the players in scope.</p>
  {/if}
  {#if help}<details class="help">
      <summary>About this log</summary>
      <p class="source">
        Jagex returns each player's latest 20 events, and Jagex and Compass can
        each cache them for up to 10 minutes. Compass keeps every event it has
        seen, and adds level-ups the Hiscores show but the log missed, dated
        when Compass noticed them. The log shows what happened, not what a
        player holds now.
      </p>
    </details>
  {/if}
  {#if help && !framed}<details class="help">
      <summary>Event settings</summary>
      <p>
        Active members can enable event types in Settings → Gameplay → Chat
        &amp; Social → RuneMetrics Event Log. Changes are not retroactive; kills
        and level-ups can be batched. Compass planning mode does not change
        account membership.
      </p>
    </details>{/if}
{/snippet}

{#snippet bossName(kill: Kill)}{#if kill.boss}<a
      href={`/bossing/${kill.boss.id}`}>{kill.name}</a
    >{:else}{kill.name}{/if}{/snippet}

{#snippet highlight()}<span class="highlight"
    ><Star size={12} aria-hidden="true" />Highlight</span
  >{/snippet}

{#snippet meta(row: ActivityRow, label?: string)}
  {@const when = Date.parse(row.event.date)}
  {@const level = levelUp(row.event)?.level}
  <div class="meta">
    <span
      >{label ??
        (level
          ? `Level ${level}`
          : row.category)}{#if !label && row.event.type === INFERRED_LEVELUP}
        · from Hiscores{/if}</span
    >
    <time datetime={row.event.date} title={date(row.event.date)}
      >{Number.isNaN(when)
        ? date(row.event.date)
        : relativeTime(when, now)}</time
    >
  </div>
{/snippet}

<style>
  .feed {
    overflow-wrap: anywhere;
  }
  .source,
  .meta,
  small {
    font-size: var(--font-caption);
    color: var(--muted);
  }
  .source {
    margin: 8px 0;
  }
  .source p,
  .feed p {
    margin: 6px 0;
  }
  .events {
    list-style: none;
    padding: 0;
    margin: 0 0 8px;
    display: grid;
    gap: 0;
  }
  .day {
    display: flex;
    align-items: baseline;
    gap: 10px;
    margin: 16px 0 0;
    padding: 8px 0;
    font-family: inherit;
    font-size: 15px;
    font-weight: 600;
    color: var(--text);
    border-bottom: 1px solid var(--line);
  }
  .day span {
    font: var(--font-caption) var(--font-mono);
    color: var(--muted);
  }
  .page-log .categories {
    padding-top: 0;
  }
  .art.batch {
    font-size: var(--font-caption);
    font-weight: 600;
  }
  .feed p.detail {
    margin: 2px 0;
    color: var(--muted);
  }
  .levels {
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
    margin: 6px 0;
    padding: 0;
  }
  .levels li {
    font: var(--font-caption) var(--font-mono);
    color: var(--muted);
    line-height: 22px;
  }
  .highlight {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-left: 6px;
    font-size: var(--font-caption);
    color: var(--acct);
    vertical-align: 1px;
  }
  .events > li {
    display: flex;
    gap: 14px;
    align-items: flex-start;
    border-top: 1px solid var(--line);
    padding-top: 12px;
    padding-bottom: 12px;
    min-width: 0;
  }
  .events > li:first-child {
    border-top: 0;
  }
  .art {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    box-sizing: border-box;
    padding: 3px;
    background: var(--raised);
    border-radius: 3px;
    color: var(--muted);
  }
  .art img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
  }
  .ev-main {
    flex: 1 1 0;
    min-width: 0;
  }
  .compact .day {
    margin-top: 12px;
    padding: 0 0 4px;
    font-size: var(--font-caption);
    border-bottom: 0;
  }
  .compact .events > li {
    gap: 8px;
    padding-top: 6px;
    padding-bottom: 6px;
    border-top: 0;
  }
  .compact .art {
    width: 20px;
    height: 20px;
    padding: 0;
    background: none;
  }
  .compact .title {
    font-weight: 400;
  }
  .compact .levels {
    margin: 2px 0;
  }
  .compact .levels li {
    line-height: 1.5;
  }
  .compact p.detail {
    margin: 0;
  }
  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
  }
  .title strong {
    font-weight: 600;
    margin-right: 4px;
  }
  .title {
    font-weight: 500;
    margin: 0;
  }
  details > summary {
    cursor: pointer;
    min-height: 44px;
    padding: 10px 0;
  }
  code {
    overflow-wrap: anywhere;
  }
  .help {
    margin-top: 6px;
  }
</style>
