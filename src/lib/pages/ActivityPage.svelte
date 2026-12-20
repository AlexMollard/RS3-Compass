<script lang="ts">
  import { onMount, untrack } from "svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { getCompass, getPlayerActions } from "../compassContext";
  import { keyOf } from "../playerName";
  import { mergeActivity, type ActivitySource } from "../activityFeed";
  import ActivityFeed from "../components/ActivityFeed.svelte";
  import RecapCard from "../components/RecapCard.svelte";
  import ActivityDigest from "../components/ActivityDigest.svelte";
  import ActivityCalendar from "../components/ActivityCalendar.svelte";
  import ActivityProgress from "../components/ActivityProgress.svelte";
  import { recordXp } from "../xpHistoryStore";
  import { PERIODS, defaultPeriod } from "../activityDigest";
  import PageHeading from "../components/PageHeading.svelte";
  import FilterSelect from "../components/FilterSelect.svelte";
  import Button from "../components/Button.svelte";
  import ShareImageButton from "../components/ShareImageButton.svelte";
  import { activityCard } from "../shareCards";
  import Tabs from "../components/Tabs.svelte";
  import GameWindow from "../components/GameWindow.svelte";
  import PlayerPortrait from "../components/PlayerPortrait.svelte";
  import StatusChip from "../components/StatusChip.svelte";
  import { isSnapshotStale } from "../sourceStatus";
  import { relativeTime } from "../relativeTime";
  import { startVisibleRefresh } from "../visibleRefresh";
  import type { Profile } from "../../data";

  const controller = getCompass();
  const actions = getPlayerActions();
  const saved = controller.state;
  const sync = controller.syncState;
  // Filters live in the URL so refresh, Back and shared links keep them.
  let groupFilter = $derived(page.url.searchParams.get("group") ?? "all");
  let playerFilter = $derived(page.url.searchParams.get("player") ?? "all");
  function setUrl(next: Record<string, string | undefined>) {
    const url = new URL(page.url.href);
    for (const [key, value] of Object.entries(next))
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    void goto(url, { replace: true, reset: false });
  }
  let mounted = $state(false);
  let groups = $derived($saved.groups ?? []);
  let selectedGroup = $derived(
    groups.find((g) => String(g.id) === groupFilter),
  );
  let roster = $derived(
    new Set((selectedGroup?.members ?? []).map((m) => keyOf(m.name))),
  );
  let profiles = $derived(
    $saved.profiles.filter(
      (p) =>
        p.source === "hiscores" &&
        (!selectedGroup || roster.has(keyOf(p.name))),
    ),
  );
  let selectedPlayer = $derived(
    profiles.some((p) => p.id === playerFilter) ? playerFilter : "all",
  );
  let watched = $derived(
    selectedPlayer === "all"
      ? profiles
      : profiles.filter((p) => p.id === selectedPlayer),
  );
  let sourceIds = $derived(watched.map((p) => p.id));
  let sourceKey = $derived(JSON.stringify(sourceIds));
  let sources: ActivitySource[] = $derived(
    profiles.map((p) => ({
      playerId: p.id,
      name: p.name,
      events: p.eventLog?.events,
      fetchedAt: p.eventLog?.fetchedAt,
      gaps: p.eventLog?.gaps,
      status: p.eventImportStatus,
    })),
  );
  let refreshing = $derived(
    watched.filter((p) => $sync[p.id]?.state === "refreshing").length,
  );
  let queued = $derived(
    watched.filter((p) => $sync[p.id]?.state === "queued").length,
  );
  // Re-stamped whenever a refresh brings new sources, so ages do not freeze at mount.
  let now = $derived.by(() => {
    void sources;
    return Date.now();
  });
  let rows = $derived(
    mergeActivity(
      selectedPlayer === "all"
        ? sources
        : sources.filter((s) => s.playerId === selectedPlayer),
    ),
  );
  let period = $derived.by(() => {
    const n = Number(page.url.searchParams.get("period"));
    return PERIODS.some((p) => p.days === n) &&
      page.url.searchParams.has("period")
      ? n
      : undefined;
  });
  let days = $derived(period ?? defaultPeriod(rows, now));
  let lanePlayers = $derived(
    sources
      .filter((s) => rows.some((r) => r.playerId === s.playerId))
      .map((s) => ({ id: s.playerId, name: s.name })),
  );
  let eventCounts = $derived(
    new Map(sources.map((s) => [s.playerId, mergeActivity([s]).length])),
  );
  // Players with nothing loaded are explained under Needs attention, not offered as a filter.
  let playerChoices = $derived(profiles.filter((p) => eventCounts.get(p.id)));
  const plural = (n: number, word: string) =>
    `${n} ${word}${n === 1 ? "" : "s"}`;
  let attention = $derived(
    profiles.filter((p) => {
      const state = $sync[p.id]?.state;
      return (
        state !== "refreshing" && state !== "queued" && chipFor(p).tone !== "ok"
      );
    }),
  );
  type Tab = "summary" | "calendar" | "progress" | "log" | "attention";
  // Every saved player is recorded, whatever the group or player filter shows.
  $effect(() => {
    if (mounted)
      recordXp($saved.profiles.filter((p) => p.source === "hiscores"));
  });
  let tab = $derived<Tab>(
    (page.url.searchParams.get("tab") as Tab | null) ?? "summary",
  );
  let tabs = $derived([
    { value: "summary", label: "Summary" },
    { value: "calendar", label: "Calendar" },
    { value: "progress", label: "Progress" },
    { value: "log", label: `Log · ${rows.length}` },
    ...(attention.length
      ? [{ value: "attention", label: `Needs attention · ${attention.length}` }]
      : []),
  ]);
  // Falls back when the attention tab empties or there is nothing to summarise yet.
  let shownTab = $derived<Tab>(
    tabs.some((t) => t.value === tab) && (rows.length || tab !== "summary")
      ? tab
      : rows.length
        ? "summary"
        : "log",
  );
  /** Mirrors chipFor's order so the chip and the sentence agree. */
  function attentionCopy(profile: Profile): {
    message: string;
    retry: boolean;
  } {
    const syncState = $sync[profile.id];
    const status = profile.eventImportStatus;
    if (syncState?.state === "error")
      return {
        message:
          `${syncState.message ?? ""} Any previous snapshot is kept.`.trim(),
        retry: true,
      };
    if (quiet(status))
      return { message: statusCopy(status)!.message, retry: false };
    if (isSnapshotStale(profile, syncState))
      return {
        message: profile.eventLog
          ? `The last refresh failed. Showing events from ${relativeTime(profile.eventLog.fetchedAt, now)}.`
          : "The last refresh failed. Showing the last snapshot.",
        retry: true,
      };
    const copy = statusCopy(status);
    if (copy) return { message: copy.message, retry: true };
    return { message: "Events have not been loaded yet.", retry: true };
  }
  function statusCopy(status?: string) {
    if (status === "not-member")
      return {
        tone: "private" as const,
        message:
          "This event log requires active membership; Jagex reports this account is not a member.",
      };
    if (status === "private-or-unavailable")
      return {
        tone: "private" as const,
        message: "Jagex did not expose an event log for this player.",
      };
    if (status === "service-unavailable")
      return {
        tone: "failed" as const,
        message:
          "The event service could not be reached. Any last available snapshot is kept.",
      };
    return undefined;
  }
  const quiet = (status?: string) =>
    status === "private-or-unavailable" || status === "not-member";
  function chipFor(profile: Profile): {
    tone: "ok" | "warn" | "bad" | "info" | "neutral";
    label: string;
  } {
    const status = profile.eventImportStatus;
    const n = profile.eventLog?.events.length ?? 0;
    if ($sync[profile.id]?.state === "error")
      return { tone: "bad", label: "Refresh failed" };
    if (status === "not-member")
      return { tone: "info", label: "Needs membership" };
    if (status === "private-or-unavailable")
      return { tone: "neutral", label: "Private or unavailable" };
    if (isSnapshotStale(profile, $sync[profile.id]))
      return { tone: "warn", label: "Stale snapshot" };
    if (profile.eventLog)
      return { tone: "ok", label: `${n} ${n === 1 ? "event" : "events"}` };
    if (status === "service-unavailable")
      return { tone: "bad", label: "Event service unavailable" };
    return { tone: "neutral", label: "Not loaded yet" };
  }
  function refresh(staleOnly = true) {
    if (document.visibilityState !== "hidden" && sourceIds.length)
      void controller.refreshPlayers(sourceIds, {
        staleOnly,
        scope: staleOnly ? "activity" : undefined,
      });
  }
  onMount(() => {
    mounted = true;
    return startVisibleRefresh(() => refresh());
  });
  $effect(() => {
    sourceKey;
    if (mounted) untrack(() => refresh());
    return () => controller.cancelRefreshScope("activity");
  });
</script>

<div class="page-enter activity-page">
  <RecapCard />
  <PageHeading
    title="Activity"
    subtitle={profiles.length === 1 && profiles[0].eventLog
      ? `${profiles[0].name} · updated ${relativeTime(profiles[0].eventLog.fetchedAt, now)}`
      : plural(profiles.length, "player")}
    tabs={profiles.length ? tabBar : undefined}
  >
    <!-- Every filter sits beside Refresh as a dropdown; the underlined tabs below only switch views. -->
    {#snippet trailing()}<div class="toolbar">
        {#if groups.length}<FilterSelect
            label="Group"
            value={selectedGroup ? groupFilter : "all"}
            options={[
              { value: "all", label: "Everyone saved" },
              ...groups.map((g) => ({ value: String(g.id), label: g.name })),
            ]}
            onChange={(value) =>
              setUrl({
                group: value === "all" ? undefined : value,
                player: undefined,
              })}
          />{/if}
        {#if playerChoices.length > 1}<FilterSelect
            label="Player"
            value={selectedPlayer}
            options={[
              { value: "all", label: "All players" },
              ...playerChoices.map((p) => ({ value: p.id, label: p.name })),
            ]}
            onChange={(value) =>
              setUrl({ player: value === "all" ? undefined : value })}
          />{/if}
        {#if rows.length}<FilterSelect
            label="Period"
            marks={false}
            value={String(days)}
            options={PERIODS.map((p) => ({
              value: String(p.days),
              label: p.days ? `Last ${p.label}` : p.label,
            }))}
            onChange={(value) => setUrl({ period: value })}
          />{/if}
        <Button
          onclick={() => refresh(false)}
          disabled={!sourceIds.length || !!refreshing || !!queued}
          >{refreshing || queued ? "Refreshing…" : "Refresh"}</Button
        >
        {#if rows.length && lanePlayers.length}<ShareImageButton
            card={() => activityCard(rows, lanePlayers, days, now)}
            filename="rs3-compass-activity.png"
          />{/if}
      </div>{/snippet}
  </PageHeading>
  {#snippet tabBar()}<Tabs
      variant="page"
      label="Activity views"
      items={tabs}
      value={shownTab}
      onChange={(value) =>
        setUrl({ tab: value === "summary" ? undefined : value })}
    />{/snippet}
  {#if selectedGroup && profiles.length < selectedGroup.members.length}<p
      class="source"
    >
      {profiles.length} of {selectedGroup.members.length} members loaded.
      <a href="/groups">Load the rest</a>.
    </p>{/if}
  {#if !profiles.length}<p>No saved public players in this scope.</p>
    <Button onclick={() => actions.lookup()}>Add a player</Button>
  {:else}
    {#if shownTab === "summary"}<ActivityDigest {rows} {now} {days} />{/if}
    {#if shownTab === "calendar"}<ActivityCalendar
        {rows}
        players={lanePlayers}
        {now}
        span={Math.max(7, days)}
        onPlayer={lanePlayers.length > 1
          ? (id) => setUrl({ player: id })
          : undefined}
      />{/if}
    {#if shownTab === "progress"}<ActivityProgress
        players={watched.map((p) => ({ id: p.id, name: p.name }))}
        {now}
      />{/if}
    {#if shownTab === "log"}<ActivityFeed
        {sources}
        active={true}
        showFilters={true}
        framed={true}
        initialLimit={20}
        playerId={selectedPlayer}
      />{/if}
    <div class="side">
      {#if shownTab === "attention" && attention.length}<div
          id="needs-attention"
        >
          <GameWindow title="Needs attention">
            <ul class="people">
              {#each attention as profile (profile.id)}
                {@const chip = chipFor(profile)}
                {@const copy = attentionCopy(profile)}
                <li>
                  <PlayerPortrait name={profile.name} size={28} />
                  <span class="who">
                    <b>{profile.name}</b>
                    <StatusChip tone={chip.tone} label={chip.label} />
                    <span class="cap">{copy.message}</span>
                    <span class="links">
                      {#if copy.retry}<Button
                          variant="quiet"
                          onclick={() =>
                            void controller.refreshPlayers([profile.id], {
                              staleOnly: false,
                            })}>Try again</Button
                        >{/if}
                      <a
                        class="cap"
                        href={"https://secure.runescape.com/m=adventurers-log/api/v1/playerEvents/" +
                          encodeURIComponent(profile.name)}
                        target="_blank"
                        rel="noopener noreferrer">Jagex source ↗</a
                      >
                    </span>
                  </span>
                </li>
              {/each}
            </ul>
            <details class="note">
              <summary>How to share your Event Log</summary>
              <p>
                Active members can turn it on in Settings → Gameplay → Chat
                &amp; Social → RuneMetrics Event Log. Changes are not
                retroactive, and kills and level-ups can be batched.
              </p>
            </details>
          </GameWindow>
        </div>{/if}
    </div>
  {/if}
</div>

<style>
  .activity-page :global(.utility-heading) {
    margin-bottom: 20px;
  }
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
  }
  @media (max-width: 760px) {
    /* One scrolling row of filters instead of three stacked ones. */
    .toolbar {
      flex: 1 0 100%;
      flex-wrap: nowrap;
      justify-content: flex-start;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .toolbar > :global(*) {
      flex: none;
    }
  }
  .source {
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .people {
    list-style: none;
    margin: 0;
    padding: 6px 16px 10px;
  }
  .people li {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 10px;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid var(--line);
  }
  .people li:last-child {
    border-bottom: 0;
  }
  .who {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    flex: 1 1 100px;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .side {
    display: grid;
    gap: 20px;
    min-width: 0;
  }
  .people li {
    align-items: flex-start;
  }
  .links {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 12px;
  }
  details.note summary {
    cursor: pointer;
    min-height: 36px;
    display: flex;
    align-items: center;
    color: var(--acct);
    font-weight: 500;
  }
  details.note p {
    margin: 0;
    color: var(--text);
    font-size: var(--font-ui);
  }
  .cap,
  .note {
    font-size: var(--font-caption);
    color: var(--muted);
  }
  .note {
    margin: 0;
    padding: 0 16px 16px;
  }
  .side:empty {
    display: none;
  }
</style>
