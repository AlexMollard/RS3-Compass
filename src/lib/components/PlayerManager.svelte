<script lang="ts">
  import {
    ChevronDown,
    Activity,
    Ellipsis,
    RefreshCw,
    Trash2,
  } from "@lucide/svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { onDestroy, tick } from "svelte";
  import { getCompass } from "../compassContext";
  import { fetchPlayer } from "../playerClient";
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
  import Button from "./Button.svelte";
  import SearchField from "./SearchField.svelte";
  import ChoiceStrip from "./ChoiceStrip.svelte";
  import PlayerStatistics from "./PlayerStatistics.svelte";
  import RecentActivity from "./RecentActivity.svelte";

  const controller = getCompass();
  const saved = controller.state;
  const sync = controller.syncState;
  const initial = page.url.searchParams;
  let search = $state(initial.get("q") ?? "");
  let scope = $state(
    ["public", "sample"].find((v) => v === initial.get("show")) ?? "all",
  );
  function setUrl(next: { q?: string; show?: string }) {
    const url = new URL(page.url.href);
    for (const [key, value] of Object.entries(next))
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    void goto(url, { replace: true, reset: false });
  }
  let newName = $state(""),
    addError = $state(""),
    adding = $state(false);
  const addRequest = new AbortController();
  onDestroy(() => addRequest.abort());
  // Saves a teammate without taking over from the current player.
  async function addByName() {
    const name = newName.trim();
    if (!name || adding) return;
    adding = true;
    addError = "";
    try {
      const player = await fetchPlayer(name, addRequest.signal);
      if (addRequest.signal.aborted) return;
      const current = $saved.profiles.find((p) => p.id === $saved.activeId);
      // Group Ironman can't be detected, but an Ironman Hiscores entry rules it out.
      const kind =
        current?.kind === "Group Ironman" && !player.ironman
          ? "Group Ironman"
          : "Regular account";
      controller.addPlayer(player, kind, current?.mode ?? "f2p", {
        select: !current,
      });
      newName = "";
      controller.notify(`Added ${player.name}.`);
    } catch (error) {
      if (addRequest.signal.aborted) return;
      addError =
        error instanceof Error
          ? error.message
          : "Player lookup is unavailable. Try again later.";
    } finally {
      adding = false;
    }
  }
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
  type Player = (typeof players)[number];
  const scopes = [
    ["all", "All"],
    ["public", "Public"],
    ["sample", "Sample"],
  ] as const;
  const date = (value: number) => new Date(value).toLocaleString();
  const number = (value?: number) =>
    value == null ? "?" : value.toLocaleString();
  function activities(profile: Player) {
    const quests = progressionQuests(profile);
    const done = quests.filter((q) => profile.completedQuests.includes(q.id));
    return { done: done.length, of: quests.length };
  }
  /** One short status per row; the full message lives in the expanded panel. */
  function rowStatus(player: Player) {
    const status = $sync[player.id];
    if (player.source !== "hiscores")
      return { tone: "neutral", label: "Sample" } as const;
    if (isSyncBusy(status))
      return {
        tone: "info",
        label: status?.state === "queued" ? "Queued" : "Refreshing…",
      } as const;
    if (status?.state === "error")
      return status.rateLimited
        ? ({ tone: "warn", label: "Rate limited" } as const)
        : ({ tone: "bad", label: "Refresh failed" } as const);
    if (player.hiscoresImportStatus === "unranked-or-unavailable")
      return { tone: "neutral", label: "Not on Hiscores" } as const;
    const fetched = snapshotFetchedAt(player);
    if (fetched == null)
      return { tone: "neutral", label: "No snapshot" } as const;
    return {
      tone: isSnapshotStale(player, status) ? "warn" : "ok",
      label: "Updated " + relativeTime(fetched),
    } as const;
  }
  function placeMenu(event: ToggleEvent, button: string) {
    if (event.newState !== "open") return;
    const anchor = document.getElementById(button);
    if (!anchor) return;
    const menu = event.currentTarget as HTMLElement;
    const box = anchor.getBoundingClientRect();
    menu.style.top = box.bottom + 4 + "px";
    menu.style.right =
      Math.max(8, document.documentElement.clientWidth - box.right) + "px";
  }
  const closeMenu = (id: string) => document.getElementById(id)?.hidePopover();
  /** A popover does not move focus in by itself; Escape and light dismiss return it to the trigger. */
  function focusFirstItem(event: ToggleEvent) {
    if (event.newState === "open")
      (event.currentTarget as HTMLElement)
        .querySelector<HTMLElement>("button:not(:disabled), a")
        ?.focus();
  }
  async function remove(id: string) {
    controller.removePlayer(id);
    removing = null;
    await tick();
    // The row is gone; Undo is the next thing anyone would want.
    document.querySelector<HTMLElement>(".toast button")?.focus();
  }
  // The menu is fixed in place, so it would float away from its row.
  const closeOnScroll = () =>
    document
      .querySelector<HTMLElement>(".row-menu:popover-open")
      ?.hidePopover();
  // The safe choice gets focus, so a stray Enter keeps the player.
  function focusKeep(node: HTMLElement) {
    node.querySelector<HTMLElement>("button:last-of-type")?.focus();
  }
  function refreshFromMenu(player: Player) {
    void controller.refreshPlayers([player.id]);
    const status = $sync[player.id];
    if (status?.state !== "idle" || !status.nextRefreshAt) return;
    const fetched = snapshotFetchedAt(player);
    controller.notify(
      `${player.name} is up to date${fetched == null ? "" : ` (read ${relativeTime(fetched)})`}. Jagex can be asked again after ${new Date(status.nextRefreshAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}.`,
    );
  }
</script>

<svelte:window onscrollcapture={closeOnScroll} />

<div class="player-tools">
  <SearchField
    className="player-search"
    value={search}
    onChange={(value) => {
      search = value;
      setUrl({ q: value.trim() });
    }}
    label="Find a saved player"
    placeholder="Find a player"
  />
  <div class="seg" role="group" aria-label="Show players">
    {#each scopes as [value, label] (value)}<button
        type="button"
        aria-pressed={scope === value}
        onclick={() => {
          scope = value;
          setUrl({ show: value === "all" ? undefined : value });
        }}>{label} {counts[value]}</button
      >{/each}
  </div>
</div>

<div class="players-layout">
  <div class="roster">
    {#if players.length}
      <div class="roster-head" aria-hidden="true">
        <span>Player</span><span class="num-col">Total level</span><span
          class="num-col">Quest points</span
        ><span>Status</span><span></span>
      </div>
    {/if}
    {#each players as player, i (player.id)}
      {@const status = $sync[player.id]}
      {@const busy = isSyncBusy(status)}
      {@const isPublic = player.source === "hiscores"}
      {@const selected = player.id === $saved.activeId}
      {@const open = expanded[player.id] ?? false}
      {@const chip = rowStatus(player)}
      {@const done = activities(player)}
      {@const menuId = "player-row-menu-" + i}
      {@const panelId = "player-row-panel-" + i}
      <section
        class="player-row"
        class:selected
        class:open
        aria-label={player.name}
      >
        <div class="who">
          {#if isPublic}<PlayerPortrait
              name={player.name}
              size={36}
            />{:else}<GameArt file={accountBadge(player.kind)} size={36} />{/if}
          <div>
            <h2>
              {player.name}{#if selected}<span class="current">Current</span
                >{/if}
            </h2>
            <p>{player.kind} · {player.mode === "f2p" ? "F2P" : "Members"}</p>
          </div>
        </div>
        <div class="figures">
          <div class="num-col" data-label="Total level">
            {#if isPublic}<span class="num"
                >{number(player.statistics?.overall.level)}</span
              >{:else}<span class="num"
                >{Object.keys(player.levels).length}</span
              ><small>/ {SKILLS.length} skills</small>{/if}
          </div>
          <div class="num-col" data-label="Quest points">
            {#if isPublic}<span class="num"
                >{number(player.questProgress?.questPoints)}</span
              >{:else}<span class="num">{done.done}</span><small
                >/ {done.of} done</small
              >{/if}
          </div>
        </div>
        <div class="status-col">
          <span
            title={status?.state === "error"
              ? (status.message ?? undefined)
              : undefined}
            ><StatusChip tone={chip.tone} label={chip.label} /></span
          >
        </div>
        <div class="row-actions">
          {#if selected}<span class="use-placeholder"></span>{:else}<Button
              variant="primary"
              onclick={() => controller.selectProfile(player.id)}>Use</Button
            >{/if}
          <button
            type="button"
            class="icon-btn"
            id={menuId + "-btn"}
            popovertarget={menuId}
            aria-label={"More for " + player.name}
            ><Ellipsis size={18} /></button
          >
          <button
            type="button"
            class="icon-btn expand"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={(open ? "Hide details for " : "Show details for ") +
              player.name}
            onclick={() => (expanded[player.id] = !open)}
            ><ChevronDown size={18} /></button
          >
          <div
            class="player-menu row-menu"
            id={menuId}
            popover
            onbeforetoggle={(event) => placeMenu(event, menuId + "-btn")}
            ontoggle={focusFirstItem}
          >
            {#if isPublic}<button
                class="menu-item"
                disabled={busy}
                onclick={() => {
                  closeMenu(menuId);
                  refreshFromMenu(player);
                }}
                ><RefreshCw size={15} />{busy
                  ? "Refreshing…"
                  : "Refresh"}</button
              ><a
                class="menu-item"
                href={"/activity?player=" + encodeURIComponent(player.id)}
                onclick={() => closeMenu(menuId)}
                ><Activity size={15} />Activity</a
              >{/if}<button
              class="menu-item danger"
              onclick={() => {
                closeMenu(menuId);
                removing = player.id;
              }}><Trash2 size={15} />Remove…</button
            >
          </div>
        </div>

        {#if status?.state === "error" && !open}<p class="note error-note">
            {status.message}
          </p>{/if}

        {#if removing === player.id}<div class="removal" use:focusKeep>
            <p role="alert">
              Remove {player.name} and their local notes, packing and plans? You can
              undo this for a few seconds afterwards.
            </p>
            <div class="removal-actions">
              <Button className="danger" onclick={() => void remove(player.id)}
                >Remove from this device</Button
              ><Button
                onclick={() => {
                  removing = null;
                  document.getElementById(menuId + "-btn")?.focus();
                }}>Keep player</Button
              >
            </div>
          </div>{/if}

        {#if open}<div class="row-panel" id={panelId}>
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
              />{:else if status?.nextRefreshAt && !busy}<p class="note">
                Next request after {date(status.nextRefreshAt)}
              </p>{/if}
            {#if player.questImportStatus === "private-or-unavailable"}<p
                class="note"
              >
                Quest data is private or unavailable. Existing Compass checks
                and any previous snapshot are kept.
              </p>{/if}
            <div class="panel-section">
              <h3>Planning settings</h3>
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
                {isPublic
                  ? "Each refresh sets regular or Solo Ironman from the Ironman Hiscores. Group Ironman and membership are not checked."
                  : "A sample player with fictional data."}
              </p>
            </div>
            {#if isPublic}<div class="panel-section">
                <h3>Public statistics</h3>
                <PlayerStatistics profile={player} activities />
                <RecentActivity
                  playerName={player.name}
                  events={player.eventLog?.events}
                  fetchedAt={player.eventLog?.fetchedAt}
                  status={player.eventImportStatus}
                  active={open}
                  help={false}
                  compact
                />
              </div>{/if}
          </div>{/if}
      </section>
    {:else}<div class="empty-state">
        <h2>
          {search || scope !== "all"
            ? "No matching players"
            : "No saved players"}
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
      void addByName();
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
        required
        maxlength="12"
        readonly={adding}
      />
      <Button type="submit" variant="primary" disabled={adding}
        >{adding ? "Looking up…" : "Add"}</Button
      >
    </div>
    {#if addError}<p class="note" role="alert">{addError}</p>{/if}
    <p class="note">Public profiles only</p>
    <details class="how-refresh">
      <summary>How refresh works</summary>
      <p class="note">
        Public snapshots refresh while this view is visible, when their cache
        expires. Jagex and Compass caching can each add delay. Notes, packing
        and planning settings stay on this device; refreshes do not switch your
        character.
      </p>
    </details>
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
  .players-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 320px;
    gap: 48px;
    align-items: start;
  }

  /* Every row shares the roster's columns through subgrid, so figures line up. */
  .roster {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 7.5rem 7.5rem 11rem auto;
    column-gap: 24px;
    min-width: 0;
  }
  .roster-head,
  .player-row {
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: subgrid;
    align-items: center;
  }
  .roster-head {
    padding-bottom: 8px;
    border-bottom: 1px solid var(--line);
    font: 400 var(--font-caption) var(--font-mono);
    color: var(--faint);
  }
  .player-row {
    row-gap: 12px;
    padding: 12px 0;
    border-bottom: 1px solid var(--line);
  }
  .player-row > .removal,
  .player-row > .error-note,
  .player-row > .row-panel {
    grid-column: 1 / -1;
  }
  /* Transparent on desktop so each figure sits in the shared roster column. */
  .figures {
    display: contents;
  }
  .num-col {
    text-align: right;
  }
  .num-col .num {
    font: 500 16px var(--font-mono);
    color: var(--text);
  }
  .num-col small {
    margin-left: 4px;
    font: var(--font-caption) var(--font-mono);
    color: var(--faint);
  }
  .who {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }
  .who > div {
    min-width: 0;
  }
  .who :global(img) {
    flex: none;
    width: 36px;
    height: 36px;
  }
  h2 {
    margin: 0;
    font: 500 15px var(--font-sans);
    color: var(--text);
    overflow-wrap: anywhere;
  }
  .who p {
    margin: 1px 0 0;
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .current {
    margin-left: 8px;
    font: 500 var(--font-caption) var(--font-mono);
    color: var(--acct);
  }
  .row-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 4px;
  }
  .row-actions :global(.btn) {
    min-height: 34px;
    margin-right: 4px;
  }
  /* Keeps the icon buttons in line on the current player's row, which has no Use. */
  .use-placeholder {
    width: 0;
  }
  .icon-btn {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border: 0;
    border-radius: 3px;
    background: transparent;
    color: var(--muted);
    cursor: pointer;
  }
  .icon-btn:hover {
    background: var(--raised);
    color: var(--text);
  }
  .expand :global(svg) {
    transition: transform var(--dur, 0.15s) var(--ease-out, ease);
  }
  .open .expand :global(svg) {
    transform: rotate(180deg);
  }
  .row-menu {
    width: 180px;
    padding: 6px;
  }
  .row-menu .menu-item {
    width: 100%;
    border: 0;
    background: transparent;
    font: inherit;
    font-size: var(--font-ui);
    cursor: pointer;
  }
  .row-menu .menu-item:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .menu-item.danger,
  .menu-item.danger:hover {
    color: var(--bad);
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
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 16px;
    padding: 10px 12px;
    border: 1px solid var(--line-strong);
    border-radius: 3px;
  }
  .removal p {
    flex: 1 1 260px;
    margin: 0;
    font-size: var(--font-caption);
  }
  .removal-actions {
    display: flex;
    gap: 8px;
  }
  .row-panel {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 4px 0 8px 48px;
  }
  .panel-section {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding-top: 14px;
    border-top: 1px solid var(--line);
  }
  .panel-section:first-child {
    padding-top: 0;
    border-top: 0;
  }
  .panel-section h3 {
    margin: 0;
    font-size: 13px;
    font-weight: 600;
    color: var(--text);
  }
  .note {
    margin: 0;
    color: var(--muted);
    font-size: var(--font-caption);
    overflow-wrap: anywhere;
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
  .add-card label {
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .add-row {
    display: flex;
    gap: 8px;
  }
  .add-row :global(.btn) {
    min-height: 40px;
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
  .how-refresh {
    padding-top: 10px;
    border-top: 1px solid var(--line);
  }
  .how-refresh summary {
    cursor: pointer;
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .how-refresh .note {
    margin-top: 8px;
  }
  .empty-state {
    grid-column: 1 / -1;
  }

  /* Tablet: drop the side card under the roster. */
  @media (max-width: 1100px) {
    .players-layout {
      grid-template-columns: 1fr;
    }
    .add-card {
      order: -1;
    }
  }
  /* Phone: name and actions on top, figures and status on a second line. */
  @media (max-width: 760px) {
    /* The roster is the content; the add form follows it instead of leading. */
    .add-card {
      order: 1;
      gap: 8px;
      padding: 12px;
    }
    .add-card h2 {
      font-size: 15px;
    }
    .add-row input,
    .add-row :global(.btn) {
      height: 44px;
      min-height: 44px;
    }
    .add-row input {
      font-size: 16px;
    }
    .roster {
      display: flex;
      flex-direction: column;
    }
    .roster-head {
      display: none;
    }
    .player-row {
      grid-template-columns: minmax(0, 1fr) auto;
      grid-template-areas:
        "who actions"
        "figures figures"
        "status status";
      column-gap: 16px;
      row-gap: 8px;
    }
    .player-row > .who {
      grid-area: who;
    }
    .player-row > .row-actions {
      grid-area: actions;
    }
    .player-row > .figures {
      grid-area: figures;
      display: flex;
      gap: 16px;
      padding-left: 48px;
    }
    .player-row > .status-col {
      grid-area: status;
      padding-left: 48px;
    }
    .num-col {
      text-align: left;
      white-space: nowrap;
    }
    .num-col::before {
      content: attr(data-label);
      display: block;
      font: var(--font-caption) var(--font-mono);
      color: var(--faint);
    }
    .row-panel {
      padding-left: 0;
    }
    .player-tools :global(.player-search) {
      flex-basis: 100%;
      max-width: none;
    }
    .seg button,
    .add-row :global(.btn),
    .add-row input,
    .row-actions :global(.btn),
    .icon-btn {
      min-height: 44px;
      height: auto;
    }
    .icon-btn {
      width: 44px;
    }
  }
</style>
