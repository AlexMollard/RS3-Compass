<script lang="ts">
  import { getCompass, getPlayerActions } from "../compassContext";
  import {
    ACCOUNT_KINDS,
    accountBadge,
    progressionQuests,
    SKILLS,
    type AccountKind,
  } from "../../data";
  import {
    isSnapshotStale,
    isSyncBusy,
    rateLimitNotice,
    snapshotFetchedAt,
  } from "../sourceStatus";
  import SourceBanner from "./SourceBanner.svelte";
  import { relativeTime } from "../relativeTime";
  import GameArt from "./GameArt.svelte";
  import PlayerPortrait from "./PlayerPortrait.svelte";
  import StatusChip from "./StatusChip.svelte";
  import GameStat from "./GameStat.svelte";
  import Button from "./Button.svelte";
  import SearchField from "./SearchField.svelte";
  import ChoiceStrip from "./ChoiceStrip.svelte";
  import PlayerStatistics from "./PlayerStatistics.svelte";
  import RecentActivity from "./RecentActivity.svelte";

  const controller = getCompass();
  const actions = getPlayerActions();
  const saved = controller.state;
  const sync = controller.syncState;
  let search = $state("");
  let scope = $state("all");
  let newName = $state("");
  let removing = $state<string | null>(null);
  let expanded = $state<Record<string, boolean>>({});
  let counts = $derived({
    all: $saved.profiles.length,
    public: $saved.profiles.filter((p) => p.source === "hiscores").length,
    sample: $saved.profiles.filter((p) => p.source !== "hiscores").length,
  });
  let players = $derived(
    $saved.profiles
      .filter(
        (p) =>
          p.name
            .toLocaleLowerCase()
            .includes(search.trim().toLocaleLowerCase()) &&
          (scope === "all" ||
            (scope === "public"
              ? p.source === "hiscores"
              : p.source !== "hiscores")),
      )
      .toSorted(
        (a, b) =>
          Number(b.id === $saved.activeId) - Number(a.id === $saved.activeId) ||
          a.name.localeCompare(b.name),
      ),
  );
  const scopes = [
    ["all", "All"],
    ["public", "Public"],
    ["sample", "Sample"],
  ] as const;
  const date = (value: number) => new Date(value).toLocaleString();
  const number = (value?: number) => (value == null ? "?" : value.toLocaleString());
  function activities(profile: (typeof players)[number]) {
    const quests = progressionQuests(profile);
    const done = quests.filter((q) => profile.completedQuests.includes(q.id));
    return `${done.length} / ${quests.length}`;
  }
</script>

<div class="player-tools">
  <SearchField
    className="player-search"
    value={search}
    onChange={(value) => (search = value)}
    label="Find a saved player"
    placeholder="Find a player"
  />
  <div class="seg" role="group" aria-label="Show players">
    {#each scopes as [value, label] (value)}<button
        type="button"
        aria-pressed={scope === value}
        onclick={() => (scope = value)}>{label} {counts[value]}</button
      >{/each}
  </div>
  <details class="how-refresh">
    <summary>How refresh works</summary>
    <p class="sync-policy">
      Public snapshots refresh while this view is visible, when their cache
      expires. Jagex and Compass caching can each add delay. Notes, packing and
      planning settings stay on this device; refreshes do not switch your
      character.
    </p>
  </details>
</div>
<div class="players-layout">
<div class="player-list">
  {#each players as player (player.id)}
    {@const status = $sync[player.id]}
    {@const busy = isSyncBusy(status)}
    {@const isPublic = player.source === "hiscores"}
    {@const selected = player.id === $saved.activeId}
    {@const fetched = snapshotFetchedAt(player)}
    {@const stale = isSnapshotStale(player, status)}
    <section
      class="player-card"
      class:selected
      aria-label={player.name}
    >
      <div class="player-heading">
        {#if isPublic}<PlayerPortrait name={player.name} size={64} />{:else}<GameArt
            file={accountBadge(player.kind)}
            size={64}
          />{/if}
        <div>
          <h2>{player.name}</h2>
          <p>
            {player.kind} · {player.mode === "f2p" ? "F2P" : "Members"}{isPublic
              ? ""
              : " · sample"}{#if selected}<span class="current"> · Current</span>{/if}
          </p>
        </div>
      </div>
      <div class="stat-row row-stats">
        {#if isPublic}
          <GameStat
            label="Total level"
            value={number(player.statistics?.overall.level)}
          />
          <GameStat
            label="Quest points"
            value={number(player.questProgress?.questPoints)}
          />
        {:else}
          <GameStat
            label="Recorded"
            value={`${Object.keys(player.levels).length} / ${SKILLS.length}`}
          />
          <GameStat label="Activities" value={activities(player)} />
        {/if}
      </div>
      <div class="chips">
        {#if isPublic}
          {#if fetched != null}
            {#if stale}<StatusChip
                tone="warn"
                label={"Hiscores from " + relativeTime(fetched)}
              />{/if}
          {:else}<StatusChip label="No public snapshot" />{/if}
          {#if player.questImportStatus === "private-or-unavailable"}<StatusChip
              label="Quests private"
            />{/if}
        {:else}{/if}
      </div>
      {#if player.hiscoresImportStatus && player.hiscoresImportStatus !== "available"}<SourceBanner
          notice={{
            tone:
              player.hiscoresImportStatus === "unranked-or-unavailable"
                ? "private"
                : "failed",
            title: "Hiscores data unavailable",
            message:
              player.hiscoresImportStatus === "unranked-or-unavailable"
                ? "No main Hiscores entry; available quests and activity are kept."
                : "Latest Hiscores refresh unavailable; previous public levels are kept.",
            retry: false,
          }}
        />{/if}
      {#if status?.state === "error"}<SourceBanner
          notice={status.rateLimited
            ? rateLimitNotice(status.nextRefreshAt)
            : {
                tone: "failed",
                title: "The latest public-data refresh failed",
                message:
                  (status.message ?? "") +
                  (status.nextRefreshAt && !busy
                    ? ` Next request after ${date(status.nextRefreshAt)}.`
                    : ""),
                retry: false,
              }}
        />
      {:else if status}<p
          class="note sync-status"
          role="status"
        >
          {status.state === "queued"
            ? "Queued for refresh…"
            : status.state === "refreshing"
              ? "Refreshing public data…"
              : (status.message ?? "Snapshot loaded.")}
          {#if status.nextRefreshAt && !busy}<small
              >Next request after {date(status.nextRefreshAt)}</small
            >{/if}
        </p>{/if}
      <div class="actions">
        {#if !selected}<Button
            variant="primary"
            onclick={() => controller.selectProfile(player.id)}
            >Use {player.name}</Button
          >{/if}
        {#if isPublic}<Button
            disabled={busy}
            onclick={() => void controller.refreshPlayers([player.id])}
            >{busy ? "Refreshing…" : "Refresh"}</Button
          >{/if}
        {#if isPublic}<a
            class="btn btn-quiet"
            href={"/activity?player=" + encodeURIComponent(player.id)}
            >Activity</a
          >{/if}
        {#if removing !== player.id}<Button
            variant="quiet"
            className="danger"
            aria-label={"Remove " + player.name + " from this device"}
            onclick={() => (removing = player.id)}>Remove</Button
          >{/if}
      </div>
      {#if removing === player.id}<div class="removal">
          <p role="alert">
            Remove {player.name} and their local notes, packing and plans? This cannot
            be undone. Export anything you want to keep first.
          </p>
          <div class="actions">
            <Button
              className="danger"
              onclick={() => {
                controller.removePlayer(player.id);
                removing = null;
              }}>Remove from this device</Button
            ><Button onclick={() => (removing = null)}>Keep player</Button>
          </div>
        </div>{/if}
      <details class="settings">
        <summary>Planning settings</summary>
        <ChoiceStrip
          label={"Planning type for " + player.name}
          name={"kind-" + player.id}
          value={player.kind}
          choices={ACCOUNT_KINDS.map(({ kind, image }) => ({
            value: kind,
            label: kind,
            image,
          }))}
          onChange={(value) =>
            controller.updatePlayer(player.id, {
              kind: value as AccountKind,
              mode: player.mode,
            })}
        />
        <ChoiceStrip
          label={"Access planning for " + player.name}
          name={"mode-" + player.id}
          value={player.mode}
          choices={[
            { value: "f2p", label: "F2P" },
            { value: "members", label: "Members" },
          ]}
          onChange={(value) =>
            controller.updatePlayer(player.id, {
              kind: player.kind,
              mode: value as "f2p" | "members",
            })}
        />
        <p class="note">
          For public players, each refresh sets regular or Solo Ironman from
          the Ironman Hiscores. Group Ironman and membership are not checked.
        </p>
      </details>
      {#if isPublic}<details
          class="settings snapshot"
          ontoggle={(event) => (expanded[player.id] = event.currentTarget.open)}
        >
          <summary>Public statistics and recent activity</summary>
          <PlayerStatistics profile={player} activities />
          {#if player.questImportStatus && player.questImportStatus !== "available"}<p
              class="note"
            >
              Latest quest data is unavailable. Existing Compass checks and any
              previous snapshot are kept.
            </p>{/if}
          <RecentActivity
            playerName={player.name}
            events={player.eventLog?.events}
            fetchedAt={player.eventLog?.fetchedAt}
            status={player.eventImportStatus}
            active={expanded[player.id] ?? false}
          />
        </details>{/if}
    </section>
  {:else}<div class="empty-state">
      <h2>
        {search || scope !== "all" ? "No matching players" : "No saved players"}
      </h2>
      <p>
        {search || scope !== "all"
          ? "Change the search or filter."
          : "Look up a public player to start a separate preparation journal."}
      </p>
    </div>{/each}
</div>
  <form
    class="add-card"
    aria-labelledby="add-player"
    onsubmit={(event) => {
      event.preventDefault();
      actions.lookup(newName.trim());
      newName = "";
    }}
  >
    <h2 id="add-player">Add a player</h2>
    <label for="add-player-name">RuneScape name</label>
    <div class="add-row">
      <input
        id="add-player-name"
        bind:value={newName}
        autocomplete="off"
        placeholder="e.g. your display name"
      />
      <Button type="submit" variant="primary">Look up</Button>
    </div>
    <p class="note">Public profiles only</p>
  </form>
</div>

<style>
  .player-tools {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    margin-bottom: 22px;
  }
  .player-tools :global(.player-search) {
    flex: 1 1 260px;
    max-width: 420px;
  }
  .seg {
    display: inline-flex;
    border: 1px solid var(--line-strong);
    border-radius: 3px;
    overflow: hidden;
  }
  .seg button {
    min-height: 40px;
    padding: 0 14px;
    border: 0;
    background: transparent;
    color: var(--muted);
    font-size: var(--font-ui);
    font-weight: 500;
    cursor: pointer;
  }
  .seg button[aria-pressed="true"] {
    background: var(--raised);
    color: var(--text);
  }
  .how-refresh {
    margin-left: auto;
  }
  .how-refresh summary {
    cursor: pointer;
    min-height: 40px;
    display: flex;
    align-items: center;
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .sync-policy {
    max-width: 380px;
    margin: 6px 0 0;
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .players-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 320px;
    gap: 48px;
    align-items: start;
  }
  .player-list {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  /* One roster row: who | figures | actions, then details full width. */
  .player-card {
    display: grid;
    grid-template-columns: minmax(200px, 1fr) auto auto;
    /* Actions backfill the first row even when chips or notices sit between them. */
    grid-auto-flow: row dense;
    align-items: center;
    gap: 8px 32px;
    min-width: 0;
    padding: 16px 0;
    border-bottom: 1px solid var(--line);
  }
  .player-card > :not(.player-heading, .row-stats, .actions) {
    grid-column: 1 / -1;
  }
  .current {
    color: var(--acct);
  }
  .row-stats {
    gap: 32px;
  }
  .row-stats :global(dd) {
    font-size: 18px;
    line-height: 24px;
  }
  .chips:empty {
    display: none;
  }
  .player-heading {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .player-heading > div {
    flex-grow: 1;
    min-width: 0;
  }
  h2 {
    margin: 0;
    font: 500 15px var(--font-sans);
    color: var(--text);
    overflow-wrap: anywhere;
  }
  .player-heading :global(img) {
    width: 40px;
    height: 40px;
  }
  .player-heading p {
    margin: 2px 0 0;
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .note {
    margin: 0;
    color: var(--muted);
    font-size: var(--font-caption);
    overflow-wrap: anywhere;
  }
  .note small {
    display: block;
    margin-top: 4px;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    justify-content: flex-end;
  }
  .actions :global(.btn),
  .add-row :global(.btn) {
    min-height: 40px;
  }
  :global(.btn.danger) {
    color: var(--bad);
  }
  :global(.btn.danger:hover) {
    color: var(--bad);
    border-color: var(--bad);
  }
  .removal {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .removal p {
    margin: 0;
    font-size: var(--font-caption);
  }
  .settings {
    padding-top: 0;
  }
  summary {
    cursor: pointer;
    min-height: 36px;
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .add-card {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 18px;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: var(--card);
  }
  .add-card h2 {
    font-size: 18px;
  }
  .add-card p {
    margin: 0;
    color: var(--muted);
  }
  .add-card p.note {
    font-size: var(--font-caption);
  }
  .add-card label {
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .add-row {
    display: flex;
    gap: 8px;
  }
  .add-row :global(.btn) {
    white-space: nowrap;
  }
  .add-row input {
    flex-grow: 1;
    min-width: 0;
    height: 40px;
    box-sizing: border-box;
    border: 1px solid var(--line-strong);
    background: var(--deep);
    color: var(--text);
    border-radius: 3px;
    padding: 0 12px;
    font: inherit;
  }
  @media (max-width: 760px) {
    .add-row input {
      font-size: 16px;
    }
    .players-layout,
    .player-card {
      grid-template-columns: 1fr;
    }
    .actions {
      justify-content: flex-start;
    }
    .player-tools :global(.player-search) {
      flex-basis: 100%;
      max-width: none;
    }
    .how-refresh {
      margin-left: 0;
      flex-basis: 100%;
    }
    .actions :global(.btn),
    .seg button,
    .add-row :global(.btn),
    .add-row input {
      min-height: 44px;
      height: auto;
    }
  }
</style>
