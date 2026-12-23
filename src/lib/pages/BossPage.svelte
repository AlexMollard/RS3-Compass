<script lang="ts">
  import { onMount, untrack } from "svelte";
  import { page } from "$app/state";
  import { ExternalLink } from "@lucide/svelte";
  import { BOSS_GUIDES } from "../../bossGuides";
  import { BOSSES, bossById, bossUniques } from "../../bosses";
  import { QUESTS } from "../../data";
  import { wikiHref } from "../../wiki";
  import {
    TIER_STATS,
    bossStatus,
    defaultDropVersion,
    ladderPosition,
    meetsTier,
  } from "../bossLadder";
  import { lootRows, lootSummary, type Prices } from "../bossLoot";
  import { bossLogProgress, toggleCollected } from "../collectionLog";
  import { activeProfile, getCompass } from "../compassContext";
  import { effectiveMode } from "../groupProgress";
  import { GUEST_ID } from "../guest";
  import { bossPath, questPath } from "../navigation";
  import { fetchPrices } from "../priceClient";
  import BossBar from "../components/BossBar.svelte";
  import BossGuide from "../components/BossGuide.svelte";
  import BossLoot from "../components/BossLoot.svelte";
  import FallbackArt from "../components/FallbackArt.svelte";
  import PageHeading from "../components/PageHeading.svelte";
  import StatusChip from "../components/StatusChip.svelte";

  let { selectedId }: { selectedId: string } = $props();
  const compass = getCompass();
  const saved = compass.state;
  const TONES = {
    ready: "ok",
    quest: "warn",
    skill: "warn",
    levels: "info",
    members: "neutral",
    unknown: "neutral",
  } as const;
  const compact = new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  });

  let profile = $derived(activeProfile($saved));
  // The route 404s an unknown id, so this always finds the boss.
  let boss = $derived(bossById(selectedId)!);
  let guide = $derived(BOSS_GUIDES[boss.id]);
  // The query string can't be read while prerendering, so the first render matches it.
  let mounted = $state(false);
  onMount(() => {
    mounted = true;
  });
  let tab = $derived.by(() => {
    if (!mounted) return "loot";
    const t = page.url.searchParams.get("tab");
    return t === "guide" || t === "achievements" ? t : "loot";
  });
  // Same ladder as the top bar's previous/next.
  let position = $derived(ladderPosition(profile, BOSSES, boss.id));
  let at = $derived(position.at);
  let nextOnLadder = $derived(position.next);
  let status = $derived(bossStatus(profile, boss));
  // Badges are for exceptions only; "ready" is a rough stat check, so it gets none.
  // A guest's quests are unknown, not undone.
  let blocked = $derived(status.kind !== "ready" && profile.id !== GUEST_ID);
  // So a group can see who else looks ready.
  let team = $derived($saved.profiles.filter((p) => p.source === "hiscores"));
  let others = $derived(team.some((p) => p.id !== profile.id));
  let log = $derived(bossLogProgress(profile, boss, bossUniques));
  let recorded = $derived(Object.keys(profile.levels).length > 0);
  let levelsOk = $derived(recorded && meetsTier(profile.levels, boss.tier));
  let strategyHref = $derived(wikiHref(boss.strategyPage ?? boss.wiki));
  const questName = (id: string) => QUESTS.find((q) => q.id === id)?.name ?? id;

  // The drop-table version: the player's pick for this boss, else the default for their mode.
  let picked = $state<{ id: string; version: string }>();
  let version = $derived(
    picked?.id === boss.id && boss.drops[picked.version]
      ? picked.version
      : defaultDropVersion(boss, profile.mode),
  );
  let drops = $derived(version ? (boss.drops[version] ?? []) : []);
  let priceKey = $derived(`${boss.id}|${version}`);

  // One request per boss and visible version; a late answer for another boss or version is dropped.
  let priced = $state<{
    key: string;
    prices: Prices | undefined;
    failed: boolean;
  }>();
  $effect(() => {
    const key = priceKey;
    const names = [
      ...new Set(
        [...drops.map((d) => d.item), ...bossUniques(boss)].filter(
          (item) => item !== "Coins",
        ),
      ),
    ];
    if (untrack(() => priced?.key) === key) return;
    priced = undefined;
    const finish = (prices: Prices | undefined, failed: boolean) => {
      if (untrack(() => priceKey) !== key) return;
      priced = { key, prices, failed };
    };
    if (!names.length) finish(undefined, false);
    else
      void fetchPrices(names).then((prices) =>
        finish(prices, prices === undefined),
      );
  });
  let current = $derived(priced?.key === priceKey ? priced : undefined);
  let priceState = $derived<"loading" | "failed" | "ready">(
    !current ? "loading" : current.failed ? "failed" : "ready",
  );
  let rows = $derived(lootRows(drops, current?.prices));
  let summary = $derived(lootSummary(rows));

  function toggle(key: string) {
    compass.updateProfile((p) => toggleCollected(p, key));
  }
</script>

<div class="boss-page page-enter">
  <!-- Desktop shows this bar in the app top bar; phones keep it in the page. -->
  <div class="boss-bar-phone"><BossBar {profile} {selectedId} /></div>

  <PageHeading
    id="boss-title"
    title={boss.name}
    subtitle={`${boss.tier} tier · level ${boss.level} · ${boss.team}${at >= 0 ? ` · step ${at + 1} of ${position.list.length}` : ""}`}
  >
    {#snippet trailing()}<a class="crumb" href="/bossing">‹ Boss ladder</a
      >{/snippet}
    {#snippet tabs()}
      <nav class="boss-tabs" aria-label="Boss sections">
        <a
          href={bossPath(boss.id)}
          data-sveltekit-noscroll
          aria-current={tab === "loot" ? "page" : undefined}
          >Loot &amp; collection log<span class="num"
            >{log.got} / {log.total}</span
          ></a
        ><a
          href="{bossPath(boss.id)}?tab=guide"
          data-sveltekit-noscroll
          aria-current={tab === "guide" ? "page" : undefined}>Guide</a
        ><a
          href="{bossPath(boss.id)}?tab=achievements"
          data-sveltekit-noscroll
          aria-current={tab === "achievements" ? "page" : undefined}
          >Achievements<span class="num">{boss.achievements.length}</span></a
        ><a
          class="tab-wiki"
          href={wikiHref(boss.wiki)}
          target="_blank"
          rel="noopener noreferrer"
          >Wiki page <ExternalLink size={13} aria-hidden="true" /></a
        >
      </nav>
    {/snippet}
  </PageHeading>

  <section class="boss-hero" aria-label="{boss.name} overview">
    <a
      class="boss-hero-art"
      href={wikiHref(boss.wiki)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={boss.name + " on RuneScape Wiki"}
      ><FallbackArt
        file={boss.image}
        size={220}
        thumbnail
        className="hero-art"
      /></a
    >
    <div class="boss-hero-copy">
      <h2>Why fight it</h2>
      <ul class="why">
        {#if guide}<li>{guide.why}</li>{/if}
        {#if priceState === "ready" && rows.length}<li>
            <strong class="num"
              >{summary.unrated > 0 ? "at least " : ""}~{compact
                .format(summary.average)
                .toLowerCase()} gp</strong
            > average loot per kill at today's GE prices
          </li>{/if}
        {#if boss.achievements.length}<li>
            {boss.achievements.length}
            {boss.achievements.length === 1 ? "achievement" : "achievements"}
          </li>{/if}
      </ul>
      {#if boss.lifepoints || boss.weakness}<p class="meta">
          {#if boss.lifepoints}{boss.lifepoints.toLocaleString("en")} life points{/if}{#if boss.lifepoints && boss.weakness}{" · "}{/if}{#if boss.weakness}Weakness:
            {boss.weakness.toLowerCase()}{/if}
        </p>{/if}
    </div>
    <aside class="ready" aria-labelledby="ready-title">
      <h2 id="ready-title">Ready to fight?</h2>
      {#if blocked}<div class="ready-status">
          {#if status.kind === "quest" && status.quest}<a
              href={questPath(status.quest)}
              ><StatusChip tone={TONES[status.kind]} label={status.text} /></a
            >{:else}<StatusChip
              tone={TONES[status.kind]}
              label={status.text}
            />{/if}
        </div>{/if}
      <div class="dl">
        <span>Recommended stats</span>
        <span class:warn={recorded && !levelsOk && status.kind !== "unknown"}
          >{recorded
            ? `${TIER_STATS[boss.tier]}+ combat stats`
            : "Levels not recorded"}</span
        >
      </div>
      <div class="dl">
        <span>Requirements</span>
        {#if !boss.requirements.length}<span>None</span>{:else}<ul
            class="req-list"
          >
            {#each boss.requirements as req, i (i)}<li>
                {#if req.kind === "quest"}<a href={questPath(req.quest)}
                    >{questName(req.quest)}</a
                  >{profile.completedQuests.includes(req.quest)
                    ? " ✓"
                    : ""}{:else if req.kind === "skill"}{req.level}
                  {req.skill}{:else}{req.text}{/if}
              </li>{/each}
          </ul>{/if}
      </div>
      <div class="dl">
        <span>Bring</span><span
          >{guide ? guide.bring.join(", ") : "Guide coming"}</span
        >
      </div>
      {#if guide}<div class="dl">
          <span>Get there</span><span>{guide.getThere}</span>
        </div>{/if}
      {#if others}<div class="dl">
          <span>Saved players</span>
          <ul class="req-list team">
            {#each team as member (member.id)}
              {@const s = bossStatus(
                { ...member, mode: effectiveMode(member) },
                boss,
              )}
              <li>
                <span>{member.name}</span><StatusChip
                  tone={TONES[s.kind]}
                  label={s.kind === "ready" ? "Stats look ready" : s.text}
                />
              </li>
            {/each}
          </ul>
        </div>{/if}
      <a
        class="btn btn-primary strategy"
        href={strategyHref}
        target="_blank"
        rel="noopener noreferrer"
        >{boss.strategyPage ? "Wiki strategy ↗" : "Boss page on the Wiki ↗"}</a
      >
    </aside>
  </section>

  {#if tab === "loot"}<BossLoot
      {boss}
      {profile}
      {version}
      onVersion={(v) => (picked = { id: boss.id, version: v })}
      {rows}
      {summary}
      prices={current?.prices}
      {priceState}
      onToggle={toggle}
    />{:else if tab === "guide"}<BossGuide
      {boss}
      {profile}
      {guide}
      {strategyHref}
      next={nextOnLadder}
    />{:else}<section class="flat-section" aria-labelledby="achievements-title">
      <header>
        <h2 id="achievements-title">Achievements</h2>
        <span class="meta">{boss.achievements.length}</span>
      </header>
      {#if boss.achievements.length}<ul class="achievements">
          {#each boss.achievements as name (name)}<li>
              <a href={wikiHref(name)} target="_blank" rel="noopener noreferrer"
                >{name}</a
              >
            </li>{/each}
        </ul>{:else}<p class="note">
          The Wiki lists no achievements for this boss.
        </p>{/if}
      <p class="note">
        Jagex doesn't expose achievement progress, so these link to the Wiki.
      </p>
    </section>{/if}
</div>

<style>
  /* Layout switches on the page's own width (sidebar or not), not the window's. */
  .boss-page {
    container: boss / inline-size;
    display: flex;
    flex-direction: column;
    gap: 32px;
  }
  .boss-bar-phone {
    display: none;
  }
  .boss-hero {
    display: grid;
    grid-template-columns: 240px minmax(0, 1fr) minmax(280px, 340px);
    align-items: start;
    gap: 16px 32px;
  }
  .boss-hero-art {
    display: grid;
    place-items: center;
    height: 220px;
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 4px;
  }
  .boss-hero-art :global(.hero-art) {
    width: 100%;
    height: 100%;
    max-width: 220px;
    max-height: 220px;
  }
  .boss-hero-copy {
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-width: 0;
  }
  .boss-hero h2 {
    margin: 0;
    font: 500 15px/20px var(--font-sans);
    color: var(--text);
  }
  .crumb {
    align-self: flex-end;
    padding-bottom: 16px;
    font-size: 13px;
  }
  .why {
    display: flex;
    flex-direction: column;
    gap: 6px;
    max-width: 640px;
    margin: 0;
    padding-left: 18px;
    line-height: 21px;
    color: var(--muted);
  }
  .why strong {
    font-weight: 500;
    text-align: left;
  }
  .ready {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .ready h2 {
    margin-bottom: 8px;
  }
  .ready-status {
    margin-bottom: 8px;
  }
  .ready-status a {
    text-decoration: none;
  }
  .ready-status a:hover :global(.status-chip) {
    text-decoration: underline;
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
  .dl .warn {
    color: var(--warn);
  }
  .req-list {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .team li {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 4px 8px;
    padding: 2px 0;
  }
  .team :global(.status-chip) {
    white-space: normal;
  }
  .strategy {
    align-self: flex-start;
    margin-top: 8px;
  }
  .boss-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
  }
  .boss-tabs > a {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 36px;
    padding: 0 0 8px;
    border-bottom: 2px solid transparent;
    color: var(--muted);
    text-decoration: none;
    white-space: nowrap;
  }
  .boss-tabs > a span {
    color: var(--faint);
    text-align: left;
  }
  .boss-tabs > a[aria-current="page"] {
    color: var(--text);
    border-bottom-color: var(--acc);
  }
  .boss-tabs > a:hover {
    color: var(--text);
  }
  .boss-tabs .tab-wiki {
    margin-left: auto;
  }
  .achievements {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(240px, 100%), 1fr));
    gap: 6px 20px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .note {
    margin: 0;
    font-size: var(--font-caption);
    color: var(--faint);
  }
  @container boss (max-width: 1080px) {
    .boss-hero {
      grid-template-columns: 200px minmax(0, 1fr);
    }
    .ready {
      grid-column: 1 / -1;
    }
  }
  @container boss (max-width: 600px) {
    .boss-hero {
      grid-template-columns: minmax(0, 1fr);
    }
    .dl {
      grid-template-columns: minmax(0, 1fr);
      gap: 2px;
    }
  }
  @media (max-width: 760px) {
    .boss-bar-phone {
      display: flex;
    }
    .boss-hero-art {
      height: 150px;
    }
  }
</style>
