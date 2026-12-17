<script lang="ts">
  import { untrack } from "svelte";
  import { page } from "$app/state";
  import { goto } from "$app/navigation";
  import { Package } from "@lucide/svelte";
  import { BOSS_GUIDES } from "../../bossGuides";
  import { BOSSES, bossById, bossUniques, itemImage } from "../../bosses";
  import type { BossRecord, BossTier } from "../../bossTypes";
  import { lootRows, lootSummary, type Prices } from "../bossLoot";
  import {
    TIER_STATS,
    bossStatus,
    defaultDropVersion,
    meetsTier,
    nextBoss,
    stageOf,
    visibleBosses,
  } from "../bossLadder";
  import {
    bossLogProgress,
    isAutoCollected,
    isCollected,
    logKey,
    toggleCollected,
  } from "../collectionLog";
  import { activeProfile, getCompass } from "../compassContext";
  import { bossPath, questPath } from "../navigation";
  import { fetchPrices } from "../priceClient";
  import BossRow from "../components/BossRow.svelte";
  import FallbackArt from "../components/FallbackArt.svelte";
  import NextUp from "../components/NextUp.svelte";
  import PageHeading from "../components/PageHeading.svelte";
  import Tabs from "../components/Tabs.svelte";

  const compass = getCompass();
  const saved = compass.state;
  const TIERS: BossTier[] = ["Free", "Low", "Mid", "High"];

  let profile = $derived(activeProfile($saved));
  let f2p = $derived(profile.mode === "f2p");
  let iron = $derived(profile.kind === "Solo Ironman" || profile.kind === "Group Ironman");
  let visible = $derived(visibleBosses(profile, BOSSES));
  let rank = $derived(new Map(visible.map((b, i) => [b.id, i + 1])));
  let status = $derived(new Map(visible.map((b) => [b.id, bossStatus(profile, b)])));
  let progress = $derived(new Map(visible.map((b) => [b.id, bossLogProgress(profile, b, bossUniques)])));

  /** The open view lives in ?view= so a link can open straight to it. */
  let view = $derived(
    ["all", "log"].find((v) => v === page.url.searchParams.get("view")) ?? "ladder",
  );
  function selectView(next: string) {
    const url = new URL(page.url.href);
    if (next === "ladder") url.searchParams.delete("view");
    else url.searchParams.set("view", next);
    void goto(url, { replace: true, reset: false });
  }
  let readyOnly = $state(false);
  let soloOnly = $state(false);
  let f2pOnly = $state(false);
  let missingOnly = $state(false);
  // Tiles ticked while "Missing only" is on stay put (and keep focus) until the toggle or view changes.
  let kept = $state<string[]>([]);

  let rows = $derived(
    visible.filter(
      (b) =>
        (!readyOnly || status.get(b.id)?.kind === "ready") &&
        (!soloOnly || b.team.startsWith("Solo")) &&
        (f2p || !f2pOnly || !b.members),
    ),
  );
  let stages = $derived(
    TIERS.map((tier) => ({ tier, bosses: rows.filter((b) => b.tier === tier) })).filter(
      (s) => s.bosses.length,
    ),
  );

  let next = $derived(nextBoss(profile, BOSSES, new Set(profile.collected ?? []), bossUniques));
  let nextStatus = $derived(next ? bossStatus(profile, next) : undefined);
  let nextGuide = $derived(next ? BOSS_GUIDES[next.id] : undefined);
  let nextLog = $derived(next ? bossLogProgress(profile, next, bossUniques) : undefined);
  let nextVersion = $derived(next ? defaultDropVersion(next, profile.mode) : undefined);
  let recorded = $derived(Object.keys(profile.levels).length > 0);
  let nextLevelsOk = $derived(!!next && recorded && meetsTier(profile.levels, next.tier));
  let nextRequirement = $derived.by(() => {
    if (!next || !nextStatus) return undefined;
    if (nextStatus.kind === "quest" || nextStatus.kind === "skill" || nextStatus.kind === "members")
      return { ok: false, text: nextStatus.text, quest: nextStatus.quest };
    const text = next.requirements.find((r) => r.kind === "text");
    if (text?.kind === "text") return { ok: false, text: text.text };
    return { ok: true, text: next.requirements.length ? "Met" : "None" };
  });

  // Average loot for the next boss only: undefined while loading, null when prices failed.
  let average = $state<
    { key: string; value: number | null; unrated: number } | undefined
  >();
  $effect(() => {
    if (!next || !nextVersion) return;
    const key = `${next.id}|${nextVersion}`;
    const drops = next.drops[nextVersion] ?? [];
    const names = [...new Set(drops.map((d) => d.item).filter((item) => item !== "Coins"))];
    if (untrack(() => average?.key) === key) return;
    average = undefined;
    const finish = (prices: Prices | undefined, failed: boolean) => {
      if (untrack(() => `${next?.id}|${nextVersion}`) !== key) return;
      const summary = lootSummary(lootRows(drops, prices));
      average = { key, value: failed ? null : summary.average, unrated: summary.unrated };
    };
    // Coins need no price; a coins-only table still has an average.
    if (!names.length) finish(undefined, false);
    else void fetchPrices(names).then((prices) => finish(prices, prices === undefined));
  });
  let averageText = $derived.by(() => {
    if (!next || !nextVersion) return "No drop table";
    if (!average || average.key !== `${next.id}|${nextVersion}`) return "—";
    if (average.value === null) return "Prices unavailable";
    return `${average.unrated > 0 ? "at least " : ""}~${new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 })
      .format(average.value)
      .toLowerCase()} gp / kill`;
  });

  let logBosses = $derived(
    visible
      .map((boss) => ({
        boss,
        items: bossUniques(boss).map((item) => ({ item, key: logKey(boss.id, item) })),
      }))
      .filter((entry) => entry.items.length),
  );
  let logTotal = $derived(logBosses.reduce((n, e) => n + e.items.length, 0));
  let logGot = $derived(
    logBosses.reduce((n, e) => n + e.items.filter((i) => isCollected(profile, i.key)).length, 0),
  );
  let shownLog = $derived(
    missingOnly
      ? logBosses
          .map((e) => ({
            ...e,
            items: e.items.filter((i) => !isCollected(profile, i.key) || kept.includes(i.key)),
          }))
          .filter((e) => e.items.length)
      : logBosses,
  );
  let recent = $derived(
    (profile.collected ?? [])
      .slice(-3)
      .reverse()
      .flatMap((key) => {
        const [, id, ...rest] = key.split(":");
        const boss = bossById(id);
        return boss && rest.length ? [{ key, boss, item: rest.join(":") }] : [];
      }),
  );
  let ironList = $derived(visible.filter((b) => BOSS_GUIDES[b.id]?.ironman).slice(0, 4));

  function toggle(key: string) {
    if (missingOnly && !kept.includes(key)) kept = [...kept, key];
    compass.updateProfile((p) => toggleCollected(p, key));
  }
</script>

{#snippet bossTable(list: BossRecord[], caption: string)}
  <table class="data-table ladder">
    <caption class="sr-only">{caption}</caption>
    <thead>
      <tr>
        <th scope="col">#</th>
        <th scope="col">Boss</th>
        <th scope="col" class="num">Level</th>
        <th scope="col">Best drop</th>
        <th scope="col" class="num">Log</th>
      </tr>
    </thead>
    <tbody>
      {#each list as boss (boss.id)}
        <BossRow
          {boss}
          rank={rank.get(boss.id) ?? 0}
          status={status.get(boss.id)!}
          got={progress.get(boss.id)?.got ?? 0}
          total={progress.get(boss.id)?.total ?? 0}
        />
      {/each}
    </tbody>
  </table>
{/snippet}

<div class="bossing-home page-enter">
  <PageHeading
    title="Bossing"
    subtitle={`${f2p ? "F2P · " : ""}${visible.length} bosses · ${f2p ? "easiest first" : "tier, then level"}`}
  >
    {#snippet tabs()}
      <Tabs
        variant="page"
        label="Bossing views"
        value={view}
        items={[
          { value: "ladder", label: "Ladder" },
          { value: "all", label: "All bosses" },
          { value: "log", label: "Collection log" },
        ]}
        onChange={(v) => {
          selectView(v);
          kept = [];
        }}
      />
    {/snippet}
  </PageHeading>

  {#if next && nextStatus && view !== "log"}
    <NextUp title={next.name} detail={nextGuide?.why}>
      {#snippet picture()}
        <a class="next-art" href={bossPath(next!.id)} tabindex="-1" aria-hidden="true"
          ><FallbackArt file={next!.image} size={56} className="next-art-img" /></a
        >
      {/snippet}
      <p class="meta">Your next boss</p>
      <div class="dl-list">
        <div class="dl">
          <span>Level</span><span class="num">{next.level} · {next.team}</span>
        </div>
        <div class="dl">
          <span>Combat levels</span>
          <span class:warn={recorded && !nextLevelsOk}
            >{recorded ? (nextLevelsOk ? "Ready" : `Around ${TIER_STATS[next.tier]}`) : "Levels not recorded"}</span
          >
        </div>
        {#if nextRequirement}<div class="dl">
            <span>Requirements</span>
            <span class:warn={!nextRequirement.ok}
              >{#if nextRequirement.quest}<a href={questPath(nextRequirement.quest)}>{nextRequirement.text}</a
                >{:else}{nextRequirement.text}{/if}</span
            >
          </div>{/if}
        <div class="dl">
          <span>Bring</span><span>{nextGuide ? nextGuide.bring.join(", ") : "Guide coming"}</span>
        </div>
        <div class="dl"><span>Average loot</span><span class="num">{averageText}</span></div>
        {#if nextLog}<div class="dl">
            <span>Collection log</span><span class="num">{nextLog.got} / {nextLog.total}</span>
          </div>{/if}
      </div>
      {#snippet actions()}
        {#if nextGuide}<a class="btn btn-primary" href="{bossPath(next!.id)}?tab=guide">Open guide</a>{/if}
        <a class="btn {nextGuide ? 'btn-secondary' : 'btn-primary'}" href={bossPath(next!.id)}>Loot table</a>
      {/snippet}
    </NextUp>
  {/if}

  <div class="bossing-body">
    <section class="main-col" aria-labelledby="boss-list-title">
      {#if view === "log"}
        <div class="section-head">
          <h2 id="boss-list-title">Collection log</h2>
          <label class="check"
            ><input type="checkbox" bind:checked={missingOnly} onchange={() => (kept = [])} />Missing only</label
          >
        </div>
        {#if shownLog.length}<div class="log-groups">
            {#each shownLog as entry (entry.boss.id)}<section class="log-group" aria-label={entry.boss.name}>
                <h3>
                  <a href={bossPath(entry.boss.id)}>{entry.boss.name}</a>
                  <small class="num"
                    >{progress.get(entry.boss.id)?.got ?? 0} / {progress.get(entry.boss.id)?.total ?? 0}</small
                  >
                </h3>
                <ul class="log-grid">
                  {#each entry.items as tile (tile.key)}<li>
                      <label class="log-tile" class:got={isCollected(profile, tile.key)}
                        ><input
                          type="checkbox"
                          checked={isCollected(profile, tile.key)}
                          onchange={() => toggle(tile.key)}
                        /><FallbackArt file={itemImage(tile.item)} size={20} icon={Package} className="tile-art" /><span
                          >{tile.item}{#if isAutoCollected(profile, tile.key)}<small>auto from activity</small
                            >{/if}</span
                        ></label
                      >
                    </li>{/each}
                </ul>
              </section>{/each}
          </div>{:else if missingOnly}<p class="empty">Every unique is ticked.</p>{/if}
      {:else}
        <div class="section-head">
          <h2 id="boss-list-title">{view === "all" ? "All bosses" : "Ladder"}</h2>
          <div class="filters" role="group" aria-label="Filters">
            <label class="check"><input type="checkbox" bind:checked={readyOnly} />Ready now</label>
            <label class="check"><input type="checkbox" bind:checked={soloOnly} />Solo</label>
            {#if !f2p}<label class="check"><input type="checkbox" bind:checked={f2pOnly} />F2P only</label>{/if}
          </div>
          <details class="how">
            <summary>How it's ordered</summary>
            <p>
              Bosses are ordered by the Wiki's PvM tier, then boss level. Each is checked against your levels
              and the quests you've completed. Drops are ticked by hand, or automatically when your activity
              log shows one.
            </p>
          </details>
        </div>
        {#if !rows.length}<p class="empty">No bosses match these filters.</p>{:else if view === "all" || f2p}
          {@render bossTable(rows, view === "all" ? "All bosses" : "Free-to-play bosses")}
        {:else}{#each stages as stage (stage.tier)}<div class="stage">
              <h3>{stageOf(stage.tier)}<span class="meta">{stage.tier} tier · around {TIER_STATS[stage.tier]} combat stats</span></h3>
              {@render bossTable(stage.bosses, stageOf(stage.tier))}
            </div>{/each}{/if}
      {/if}
    </section>

    <aside class="bossing-side">
      <section class="side-section" aria-labelledby="log-summary-title">
        <h2 id="log-summary-title">Collection log</h2>
        <div class="big num">{logGot} <span>of {logTotal} uniques</span></div>
        <div class="track"><div style:width="{logTotal ? (logGot / logTotal) * 100 : 0}%"></div></div>
        {#if recent.length}<p class="meta latest">Latest</p>
          <ul class="recent">
            {#each recent as r (r.key)}<li>
                <FallbackArt file={itemImage(r.item)} size={32} icon={Package} className="recent-art" />
                <span
                  ><span>{r.item}</span>
                  <small
                    ><a href={bossPath(r.boss.id)}>{r.boss.name}</a>{isAutoCollected(profile, r.key)
                      ? " · auto from activity"
                      : ""}</small
                  ></span
                >
              </li>{/each}
          </ul>{:else}<p class="empty">Nothing ticked yet.</p>{/if}
      </section>

      {#if iron && ironList.length}<section class="side-section" aria-labelledby="iron-title">
          <h2 id="iron-title">Ironman</h2>
          <ul class="iron-list">
            {#each ironList as boss (boss.id)}<li>
                <a href="{bossPath(boss.id)}?tab=guide">{boss.name}</a>
                <small>{BOSS_GUIDES[boss.id].ironman!.gives.slice(0, 2).join(", ")}</small>
              </li>{/each}
          </ul>
        </section>{/if}
    </aside>
  </div>
</div>

<style>
  .bossing-home {
    display: flex;
    flex-direction: column;
    gap: 32px;
    container-type: inline-size;
  }
  .next-art {
    display: grid;
    place-items: center;
  }
  .bossing-home :global(.next-art-img) {
    width: 56px;
    height: 56px;
  }
  .dl-list {
    margin-top: 12px;
  }
  .dl {
    display: grid;
    grid-template-columns: 120px minmax(0, 1fr);
    gap: 8px;
    padding: 8px 0;
    border-top: 1px solid var(--line);
    color: var(--text);
  }
  .dl > span:first-child {
    color: var(--faint);
  }
  .dl .num {
    text-align: left;
  }
  .dl .warn,
  .dl .warn a {
    color: var(--warn);
  }
  /* Phone: facts in two columns, label above value, instead of one tall stack. */
  @media (max-width: 760px) {
    .dl-list {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      column-gap: 16px;
    }
    .dl {
      grid-template-columns: minmax(0, 1fr);
      gap: 2px;
      font-size: var(--font-ui);
    }
  }
  .bossing-body {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 32px 48px;
  }
  .main-col {
    display: flex;
    flex: 3 1 600px;
    flex-direction: column;
    gap: 16px;
    min-width: 0;
  }
  .section-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 20px;
  }
  h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 500;
    color: var(--text);
  }
  .section-head h2 {
    flex: 1;
  }
  .filters {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 20px;
  }
  .check {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 32px;
    color: var(--muted);
    cursor: pointer;
  }
  .check input {
    accent-color: var(--acc);
  }
  .how {
    font-size: 13px;
    color: var(--muted);
  }
  .how summary {
    color: var(--acct);
    cursor: pointer;
  }
  .how p {
    max-width: 420px;
    margin: 8px 0 0;
  }
  .stage {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .stage + .stage {
    margin-top: 16px;
  }
  .stage h3 {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 12px;
    margin: 0;
    font: 500 15px/20px var(--font-sans);
    color: var(--text);
  }
  .ladder :global(.num) {
    white-space: nowrap;
  }
  .bossing-side {
    display: flex;
    flex: 1 1 260px;
    flex-direction: column;
    gap: 32px;
    min-width: 0;
  }
  .side-section {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .big {
    font-size: 28px;
    font-weight: 500;
    text-align: left;
  }
  .big span {
    font: 400 14px var(--font-sans);
    color: var(--faint);
  }
  .track {
    height: 4px;
    border-radius: 1px;
    background: var(--raised);
  }
  .track > div {
    min-width: 4px;
    height: 4px;
    border-radius: 1px;
    background: var(--acc);
  }
  .latest {
    margin: 12px 0 0;
  }
  .recent,
  .iron-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .recent li {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }
  .recent li > span,
  .iron-list li {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .side-section :global(.recent-art) {
    width: 32px;
    height: 32px;
    border-radius: 2px;
  }
  .recent small,
  .iron-list small {
    font-size: 12px;
    line-height: 16px;
    color: var(--faint);
  }
  .recent a,
  .iron-list a {
    color: var(--acct);
  }
  .empty {
    margin: 0;
    font-size: 13px;
    color: var(--muted);
  }
  .log-groups {
    display: flex;
    flex-direction: column;
  }
  .log-group {
    padding: 16px 0;
    border-top: 1px solid var(--line);
  }
  .log-group h3 {
    display: flex;
    align-items: baseline;
    gap: 10px;
    margin: 0 0 8px;
    font: 500 15px/20px var(--font-sans);
  }
  .log-group h3 a {
    color: var(--text);
  }
  .log-group h3 a:hover {
    color: var(--acct);
  }
  .log-group h3 small {
    font-size: 12px;
    color: var(--faint);
  }
  .log-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 4px 16px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .log-tile {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 36px;
    color: var(--muted);
    cursor: pointer;
  }
  .log-tile input {
    accent-color: var(--acc);
  }
  .log-tile.got {
    color: var(--text);
  }
  .log-tile :global(.tile-art) {
    width: 20px;
    height: 20px;
    border-radius: 2px;
  }
  .log-tile span {
    display: flex;
    flex-direction: column;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .log-tile small {
    font-size: 11px;
    color: var(--faint);
  }
  @container (max-width: 520px) {
    .log-grid {
      grid-template-columns: minmax(0, 1fr);
    }
    .dl {
      grid-template-columns: minmax(0, 1fr);
      gap: 2px;
    }
  }
</style>
