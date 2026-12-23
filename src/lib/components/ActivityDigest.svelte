<script lang="ts">
  import { Activity, Package, ScrollText, Swords } from "@lucide/svelte";
  import Button from "./Button.svelte";
  import { PERIODS, digest, periodStart, shortXp } from "../activityDigest";
  import type { ActivityRow } from "../activityFeed";
  import { fetchPrices } from "../priceClient";
  import type { Prices } from "../bossLoot";
  import { BOSS_ITEM_IMAGES } from "../../bossesImported";
  import {
    activityWikiLookup,
    type ActivityWikiArticle,
  } from "../activityWiki";
  import { wikiImage } from "../../wiki";
  import { QUESTS, skillByName } from "../../data";
  import FallbackArt from "./FallbackArt.svelte";
  import GameArt from "./GameArt.svelte";

  let {
    rows,
    now,
    days,
  }: {
    rows: ActivityRow[];
    now: number;
    /** The page's period: 0 for today, else days back. */
    days: number;
  } = $props();
  const instance = $props.id();
  const questIds = new Map(
    QUESTS.map((q) => [q.name.toLocaleLowerCase("en"), q.id]),
  );
  const questIdByName = (name: string) =>
    questIds.get(name.replaceAll("’", "'").toLocaleLowerCase("en"));
  // Several players: say whose level or quest each row is.
  let multi = $derived(new Set(rows.map((r) => r.playerId)).size > 1);
  let summary = $derived(digest(rows, periodStart(days, now)));
  let top = $derived(Math.max(1, ...summary.skills.map((s) => s.gain)));
  let prices = $state<Prices>({});
  // Jagex writes "a Croesus spore sack" mid-sentence; the Grand Exchange names start with a capital.
  const itemName = (name: string) =>
    name.charAt(0).toLocaleUpperCase("en") + name.slice(1);
  let priceOf = (name: string) => prices[itemName(name)];
  let dropValue = $derived(
    summary.drops.reduce((sum, d) => sum + (priceOf(d.name) ?? 0), 0),
  );
  // Same lookup and cache the log uses for its artwork.
  let articles = $state<Map<string, ActivityWikiArticle>>(new Map());
  $effect(() => {
    const names = [...new Set(summary.drops.map((d) => d.name))];
    if (!names.length) return;
    const request = new AbortController();
    void activityWikiLookup.lookup(names, request.signal).then((found) => {
      if (!request.signal.aborted) articles = found;
    });
    return () => request.abort();
  });
  const artFor = (name: string) => {
    const article = articles.get(name);
    if (article?.imageUrl) return article.imageUrl;
    const file = article?.image ?? BOSS_ITEM_IMAGES[itemName(name)];
    return file ? wikiImage(file) : undefined;
  };
  $effect(() => {
    const names = [...new Set(summary.drops.map((d) => itemName(d.name)))];
    if (!names.length) return;
    let live = true;
    void fetchPrices(names).then((found) => {
      if (live && found) prices = found;
    });
    return () => (live = false);
  });
  const label = (n: number) => PERIODS.find((p) => p.days === n)!.label;
  const CAP = 6;
  let expanded = $state(false);
  const cut = <T,>(list: T[]) => (expanded ? list : list.slice(0, CAP));
  let longest = $derived(
    Math.max(
      summary.skills.length,
      summary.levelUps.length,
      summary.bosses.length,
      summary.questList.length,
      summary.drops.length,
    ),
  );
</script>

<section class="digest" aria-label="Summary">
  <dl class="stats">
    <div>
      <dt>XP gained</dt>
      <dd>{summary.xp ? shortXp(summary.xp) : "–"}</dd>
    </div>
    <div>
      <dt>Boss kills</dt>
      <dd>{summary.kills}</dd>
    </div>
    <div>
      <dt>Drops</dt>
      <dd>{summary.drops.length}</dd>
    </div>
    {#if dropValue}<div>
        <dt>Drop value</dt>
        <dd class="gold">{shortXp(dropValue)}</dd>
      </div>{/if}
    {#if summary.quests}<div>
        <dt>Quests</dt>
        <dd>{summary.quests}</dd>
      </div>{/if}
    {#if summary.levels}<div>
        <dt>Levels</dt>
        <dd>{summary.levels}</dd>
      </div>{/if}
    <div>
      <dt>Active days</dt>
      <dd>{summary.activeDays}</dd>
    </div>
  </dl>
  {#if !summary.events}
    <p class="meta">
      Nothing {days === 1
        ? "since yesterday"
        : `in the ${label(days).toLowerCase()} window`}. Jagex returns each
      player's latest 20 events.
    </p>
  {:else if summary.skills.length || summary.levelUps.length || summary.bosses.length || summary.questList.length || summary.drops.length}
    <div class="cols">
      {#if summary.skills.length}<section aria-labelledby={instance + "-xp"}>
          <header><h2 id={instance + "-xp"}>XP by skill</h2></header>
          <ul>
            {#each cut(summary.skills) as skill (skill.skill)}
              {@const icon = skillByName(skill.skill)?.icon}
              <li>
                <span class="tile"
                  >{#if icon}<GameArt file={icon} size={24} />{:else}<Activity
                      size={18}
                    />{/if}</span
                >
                <div class="grow">
                  <div class="line">
                    <span>{skill.skill}</span><span class="num"
                      >{skill.gain ? "+" + shortXp(skill.gain) : ""}</span
                    >
                  </div>
                  <div class="line">
                    {#if skill.gain}<span class="bar"
                        ><i style:width="{(skill.gain / top) * 100}%"></i></span
                      >{/if}
                    <span class="meta"
                      >{skill.gain
                        ? `${shortXp(skill.from)} → ${shortXp(skill.to)}`
                        : `reached ${shortXp(skill.to)} XP`}</span
                    >
                  </div>
                </div>
              </li>
            {/each}
          </ul>
        </section>{/if}
      {#if summary.levelUps.length}<section aria-labelledby={instance + "-lvl"}>
          <header>
            <h2 id={instance + "-lvl"}>Levels</h2>
            <span class="meta">{summary.levels} gained</span>
          </header>
          <ul>
            {#each cut(summary.levelUps) as gain (gain.playerId + gain.skill)}
              {@const icon = skillByName(gain.skill)?.icon}
              {@const reached =
                gain.to == null
                  ? ""
                  : gain.from !== gain.to
                    ? `${gain.from! - 1} → ${gain.to}`
                    : `Level ${gain.to}`}
              <li>
                <span class="tile"
                  >{#if icon}<GameArt file={icon} size={24} />{:else}<Activity
                      size={18}
                    />{/if}</span
                >
                <div class="grow">
                  <div class="line">
                    <span>{gain.skill}</span><span class="num"
                      >+{gain.gained}</span
                    >
                  </div>
                  {#if multi || reached}<div class="meta">
                      {[multi ? gain.playerName : "", reached]
                        .filter(Boolean)
                        .join(" · ")}
                    </div>{/if}
                </div>
              </li>
            {/each}
          </ul>
        </section>{/if}
      {#if summary.bosses.length}<section aria-labelledby={instance + "-boss"}>
          <header>
            <h2 id={instance + "-boss"}>Bosses</h2>
            <span class="meta">{summary.kills} kills</span>
          </header>
          <ul>
            {#each cut(summary.bosses) as tally (tally.name)}
              <li>
                <span class="tile"
                  >{#if tally.boss?.image}<FallbackArt
                      file={tally.boss.image}
                      size={28}
                      thumbnail={64}
                      icon={Swords}
                    />{:else}<Swords size={18} />{/if}</span
                >
                {#if tally.boss}<a
                    class="grow"
                    href={`/bossing/${tally.boss.id}`}>{tally.name}</a
                  >{:else}<span class="grow">{tally.name}</span>{/if}
                <span class="num">{tally.kills}</span>
              </li>
            {/each}
          </ul>
        </section>{/if}
      {#if summary.questList.length}<section
          aria-labelledby={instance + "-quest"}
        >
          <header>
            <h2 id={instance + "-quest"}>Quests</h2>
            <span class="meta">{summary.quests} completed</span>
          </header>
          <ul>
            {#each cut(summary.questList) as quest (quest.row.key)}
              {@const id = questIdByName(quest.name)}
              <li>
                <span class="tile"><ScrollText size={18} /></span>
                <div class="grow">
                  {#if id}<a href={`/quests/${id}`}>{quest.name}</a>{:else}<div>
                      {quest.name}
                    </div>{/if}
                  {#if multi}<div class="meta">{quest.row.playerName}</div>{/if}
                </div>
              </li>
            {/each}
          </ul>
        </section>{/if}
      {#if summary.drops.length}<section aria-labelledby={instance + "-drop"}>
          <header>
            <h2 id={instance + "-drop"}>Drops</h2>
            <span class="meta">Grand Exchange price</span>
          </header>
          <ul>
            {#each cut(summary.drops) as drop (drop.row.key)}
              {@const price = priceOf(drop.name)}
              {@const art = artFor(drop.name)}
              <li>
                <span class="tile"
                  >{#if art}<img
                      src={art}
                      alt=""
                      width="28"
                      height="28"
                      loading="lazy"
                      decoding="async"
                    />{:else}<Package size={18} />{/if}</span
                >
                <div class="grow">
                  <div>{itemName(drop.name)}</div>
                  <div class="meta">
                    {drop.rare ? "Rare drop · " : ""}{new Date(
                      drop.row.event.date,
                    ).toLocaleDateString(undefined, {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                    })}
                  </div>
                </div>
                <span class="num" class:gold={drop.rare}
                  >{price ? shortXp(price) : ""}</span
                >
              </li>
            {/each}
          </ul>
        </section>{/if}
    </div>
    {#if longest > CAP}<Button
        variant="quiet"
        aria-expanded={expanded}
        onclick={() => (expanded = !expanded)}
        >{expanded ? "Show fewer" : "Show everything"}</Button
      >{/if}
  {/if}
</section>

<style>
  .digest {
    display: grid;
    gap: 24px;
    margin-bottom: 20px;
  }
  .digest > :global(button) {
    justify-self: start;
  }
  .stats {
    display: flex;
    flex-wrap: wrap;
    gap: 12px 44px;
    margin: 0;
  }
  dt {
    font-size: var(--font-caption);
    color: var(--muted);
  }
  dd {
    margin: 0;
    font: 500 26px / 1.2 var(--font-mono);
    font-variant-numeric: tabular-nums;
  }
  .gold {
    color: var(--acct);
  }
  .cols {
    display: grid;
    /* auto-fill, so a lone column keeps its width instead of stretching its bars across the page */
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
    gap: 24px 40px;
  }
  header {
    display: flex;
    align-items: baseline;
    gap: 12px;
    margin-bottom: 4px;
  }
  h2 {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
  }
  header .meta {
    margin-left: auto;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  li {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 0;
    border-bottom: 1px solid var(--line);
    min-width: 0;
  }
  li:last-child {
    border-bottom: 0;
  }
  .tile {
    display: grid;
    place-items: center;
    flex: none;
    width: 36px;
    height: 36px;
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
  }
  a.grow,
  .grow a {
    color: var(--text);
  }
  .line {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .line + .line {
    margin-top: 4px;
  }
  .num {
    margin-left: auto;
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    text-align: right;
  }
  .bar {
    flex: 1;
    height: 6px;
    border-radius: 1px;
    background: var(--raised);
    overflow: hidden;
  }
  .bar i {
    display: block;
    height: 100%;
    background: var(--acc);
  }
</style>
