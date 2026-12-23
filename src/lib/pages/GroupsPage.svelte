<script lang="ts">
  import { onMount, untrack } from "svelte";
  import { MediaQuery } from "svelte/reactivity";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { SKILLS } from "../../data";
  import { getCompass } from "../compassContext";
  import { fetchGroup } from "../groupClient";
  import { continuesGroup } from "../groupData";
  import type { GroupLookup, GroupSize } from "../groupTypes";
  import {
    groupPlayers,
    groupSkillSummary,
    type ComparedPlayer,
  } from "../groupProgress";
  import { playerKey, publicProfileId } from "../playerName";
  import { relativeTime } from "../relativeTime";
  import {
    isSnapshotStale,
    isSyncBusy,
    rateLimitNotice,
  } from "../sourceStatus";
  import { startVisibleRefresh } from "../visibleRefresh";
  import { linkedMembers, pageUrl, parseRoster } from "../rosterLink";
  import RosterInvite from "../components/RosterInvite.svelte";
  import SkillComparison from "../components/SkillComparison.svelte";
  import { playerColour } from "../playerColours";
  import { RefreshCw } from "@lucide/svelte";
  import PageHeading from "../components/PageHeading.svelte";
  import ChoiceStrip from "../components/ChoiceStrip.svelte";
  import FilterSelect from "../components/FilterSelect.svelte";
  import GameWindow from "../components/GameWindow.svelte";
  import GameArt from "../components/GameArt.svelte";
  import GameStat from "../components/GameStat.svelte";
  import PlayerPortrait from "../components/PlayerPortrait.svelte";
  import SourceBanner from "../components/SourceBanner.svelte";
  import StatusChip from "../components/StatusChip.svelte";
  import Button from "../components/Button.svelte";
  import WhoCanMake from "../components/WhoCanMake.svelte";

  const controller = getCompass();
  const saved = controller.state;
  const sync = controller.syncState;
  let name = $state("");
  let size = $state<GroupSize>(2);
  let competitive = $state(false);
  // Selected group and view live in the URL so refresh, Back and links keep them.
  let selectedId = $derived(page.url.searchParams.get("group") ?? "");
  function setUrl(next: {
    group?: string;
    view?: string;
    out?: string;
    goal?: string;
  }) {
    void goto(pageUrl(page.url.href, next), { replace: true, reset: false });
  }
  // A shared link's players are viewed for this visit only, ahead of any saved group.
  let linkedNames = $derived(parseRoster(page.url.search));
  let linked = $derived(linkedNames.length > 0);
  const LINK = "link";
  let goal = $derived(page.url.searchParams.get("goal") ?? "");
  let lookupError = $state("");
  let loading = $state(false);
  let adding = $state(false);
  let refreshing = $state(false);
  let messages = $state<Record<number, string>>({});
  let failures = $state<Record<number, string>>({});
  let removing = $state<number | null>(null);
  let mounted = $state(false);
  let view = $derived(page.url.searchParams.get("view") ?? "skills");
  let request: AbortController | undefined;
  const attempted = new Map<number, number>();
  let groups = $derived($saved.groups ?? []);
  // With no official group, or when picked, the saved public players stand in for one.
  const MAX_TONIGHT = 5;
  const OWN = "saved";
  let savedPlayers = $derived(
    $saved.profiles.filter((p) => p.source === "hiscores"),
  );
  let group = $derived(
    linked || (selectedId === OWN && savedPlayers.length >= 2)
      ? undefined
      : (groups.find((g) => String(g.id) === selectedId) ?? groups[0]),
  );
  // One player is enough to answer "can I make this?", where search's items lead.
  let own = $derived(
    !linked && !group && savedPlayers.length >= (view === "makers" ? 1 : 2),
  );
  // Phones put the tabs and the view's picks above the tall player cards.
  const phone = new MediaQuery("max-width: 760px");
  let cardsLast = $derived(
    phone.current && (view === "together" || view === "goal"),
  );
  // Who's sitting out is a URL choice, not saved state.
  let out = $derived(page.url.searchParams.get("out")?.split(",") ?? []);
  let playing = $derived.by(() => {
    const left = savedPlayers.filter((p) => !out.includes(p.id));
    return (left.length >= 2 ? left : savedPlayers).slice(0, MAX_TONIGHT);
  });
  function setPlaying(id: string, on: boolean) {
    const next = on ? out.filter((o) => o !== id) : [...out, id];
    setUrl({ out: next.join(",") });
  }
  let members = $derived<ComparedPlayer[]>(
    linked
      ? linkedMembers(linkedNames, $saved.profiles)
      : group
        ? groupPlayers(group, $saved.profiles)
        : own
          ? playing.map((p) => ({ member: { name: p.name }, profile: p }))
          : [],
  );
  let together = $derived(
    members.map((m) => ({ name: m.member.name, profile: m.profile })),
  );
  let ids = $derived(members.flatMap((m) => (m.profile ? [m.profile.id] : [])));
  let syncKey = $derived(JSON.stringify([group?.id, ids]));
  let memberIds = $derived(members.map((m) => publicProfileId(m.member.name)));
  let memberBusy = $derived(memberIds.some((id) => isSyncBusy($sync[id])));
  // Skills where a member is among the leaders; unknown without published levels.
  let highestCounts = $derived(
    members.map((m) =>
      m.profile?.hiscoresLevels
        ? SKILLS.filter((s) =>
            groupSkillSummary(members, s.name).leaders.includes(m.member.name),
          ).length
        : undefined,
    ),
  );
  const number = (value: number) => value.toLocaleString();
  const sourceUrl = (g: GroupLookup) =>
    `https://rs.runescape.com/hiscores/group-ironman/${g.isCompetitive ? "competitive" : "regular"}/group/${encodeURIComponent(g.name)}`;
  function cancelLookup() {
    request?.abort();
    request = undefined;
    loading = false;
    refreshing = false;
  }
  async function add(event: SubmitEvent) {
    event.preventDefault();
    cancelLookup();
    const current = new AbortController();
    request = current;
    loading = true;
    lookupError = "";
    try {
      const found = await fetchGroup(
        { name, size, isCompetitive: competitive },
        current.signal,
      );
      if (current.signal.aborted || request !== current) return;
      controller.saveGroup(found);
      setUrl({ group: String(found.id) });
      adding = false;
      request = undefined;
      loading = false;
      void controller.importGroupMembers(found.id);
    } catch (error) {
      if (!current.signal.aborted && request === current)
        lookupError =
          error instanceof Error
            ? error.message
            : "Group lookup is unavailable.";
    } finally {
      if (request === current) {
        request = undefined;
        loading = false;
      }
    }
  }
  async function refresh(staleOnly = true) {
    if (document.visibilityState === "hidden") return;
    if (ids.length)
      void controller.refreshPlayers(ids, {
        staleOnly,
        scope: staleOnly ? "group-view" : undefined,
      });
    if (!group) return;
    const target = group;
    if (Date.now() - target.fetchedAt < 600_000) {
      if (!staleOnly)
        messages[target.id] =
          "Using the cached group snapshot. Player requests also respect their cache.";
      return;
    }
    if (request || Date.now() - (attempted.get(target.id) ?? 0) < 60_000)
      return;
    const current = new AbortController();
    request = current;
    attempted.set(target.id, Date.now());
    refreshing = true;
    try {
      const found = await fetchGroup(
        {
          name: target.name,
          size: target.size,
          isCompetitive: target.isCompetitive,
        },
        current.signal,
      );
      if (
        current.signal.aborted ||
        request !== current ||
        !$saved.groups?.some((g) => g.id === target.id)
      )
        return;
      if (!continuesGroup(target, found))
        throw new Error(
          "This name now identifies a different group. Add it separately to keep the old snapshot distinct.",
        );
      controller.saveGroup(found, target.id);
      if (selectedId === String(target.id)) setUrl({ group: String(found.id) });
      failures[found.id] = "";
      messages[found.id] = "Group snapshot loaded.";
      const known = new Set(target.members.map((m) => playerKey(m.name)));
      if (found.members.some((m) => !known.has(playerKey(m.name))))
        void controller.importGroupMembers(found.id);
    } catch (error) {
      if (!current.signal.aborted && request === current)
        failures[target.id] =
          (error instanceof Error
            ? error.message
            : "Group service unavailable.") + " The previous roster is kept.";
    } finally {
      if (request === current) {
        request = undefined;
        refreshing = false;
      }
    }
  }
  function retry() {
    if (!group) return;
    attempted.delete(group.id);
    void refresh(false);
  }
  onMount(() => {
    mounted = true;
    const stop = startVisibleRefresh(() => void refresh());
    return () => {
      cancelLookup();
      stop();
    };
  });
  $effect(() => {
    syncKey;
    if (mounted) untrack(() => void refresh());
    return () => controller.cancelRefreshScope("group-view");
  });
</script>

<div class="groups-page page-enter">
  <PageHeading
    title="Group Ironman"
    subtitle={linked
      ? "Players from a link"
      : own
        ? "Your saved players"
        : `${groups.length} saved ${groups.length === 1 ? "group" : "groups"}`}
  >
    {#snippet trailing()}{#if groups.length || own || linked}<Button
          onclick={() => {
            cancelLookup();
            lookupError = "";
            adding = !adding;
          }}
          >{adding
            ? "Close group search"
            : groups.length
              ? "Add another group"
              : "Load official group"}</Button
        >{/if}{/snippet}
  </PageHeading>
  {#if linked}<RosterInvite names={linkedNames} />{/if}
  {#if (!groups.length && !own && !linked) || adding}
    <GameWindow title="Find your group" icon="Group_Ironman_badge.png">
      <form class="group-form" onsubmit={(event) => void add(event)}>
        <label class="group-name"
          >Group name<input
            required
            maxlength="25"
            bind:value={name}
            disabled={loading}
            autocomplete="off"
          /></label
        >
        <ChoiceStrip
          label="Group size"
          name="group-size"
          value={String(size)}
          choices={[2, 3, 4, 5].map((n) => ({
            value: String(n),
            label: String(n) + " players",
          }))}
          onChange={(value) => {
            size = Number(value) as GroupSize;
            cancelLookup();
          }}
        />
        <ChoiceStrip
          label="Hiscores category"
          name="group-category"
          value={competitive ? "competitive" : "regular"}
          choices={[
            { value: "regular", label: "Regular" },
            { value: "competitive", label: "Competitive" },
          ]}
          onChange={(value) => {
            competitive = value === "competitive";
            cancelLookup();
          }}
        />
        <div class="actions">
          <Button type="submit" variant="primary" disabled={loading}
            >{loading ? "Loading group…" : "Add group and load players"}</Button
          >{#if loading}<Button onclick={cancelLookup}>Cancel</Button>{/if}
        </div>
        {#if lookupError}<div class="form-notice">
            <SourceBanner
              notice={{
                tone: "failed",
                title: "Group lookup failed",
                message: lookupError,
                retry: false,
              }}
            />
          </div>{/if}
      </form>
    </GameWindow>
  {/if}
  {#if group || own || linked}
    {#if groups.length > 1 || (groups.length && savedPlayers.length >= 2) || (linked && (groups.length || savedPlayers.length >= 2))}<div
        class="saved-group-picker"
      >
        <FilterSelect
          label="Group"
          marks={false}
          value={linked ? LINK : group ? String(group.id) : OWN}
          options={[
            ...(linked
              ? [{ value: LINK, label: "Players from the link" }]
              : []),
            ...groups.map((g) => ({
              value: String(g.id),
              label: `${g.name} · ${g.size} players`,
            })),
            ...(savedPlayers.length >= 2
              ? [{ value: OWN, label: "Your saved players" }]
              : []),
          ]}
          onChange={(value) => {
            if (value === LINK) return;
            cancelLookup();
            setUrl({ group: value });
            removing = null;
          }}
        />
      </div>{/if}
    {#if linked}
      <div>
        <Button disabled={memberBusy} onclick={() => void refresh(false)}>
          <RefreshCw size={16} aria-hidden="true" />{memberBusy
            ? "Refreshing…"
            : "Refresh"}
        </Button>
      </div>
    {:else if !group}
      <fieldset class="playing">
        <legend>Playing tonight</legend>
        {#each savedPlayers as p (p.id)}
          {@const on = playing.some((x) => x.id === p.id)}
          <label>
            <input
              type="checkbox"
              checked={on}
              disabled={on
                ? playing.length <= 2
                : playing.length >= MAX_TONIGHT}
              onchange={(event) =>
                setPlaying(p.id, event.currentTarget.checked)}
            />{p.name}
          </label>
        {/each}
        {#if savedPlayers.length > MAX_TONIGHT}<p class="source">
            Up to {MAX_TONIGHT} at a time.
          </p>{/if}
        <Button disabled={memberBusy} onclick={() => void refresh(false)}>
          <RefreshCw size={16} aria-hidden="true" />{memberBusy
            ? "Refreshing…"
            : "Refresh"}
        </Button>
      </fieldset>
    {:else}
      <section
        class="group-banner flat-section"
        aria-label={group.name + " overview"}
      >
        <div class="banner-body">
          <span class="helm">
            <GameArt
              file={group.isCompetitive
                ? "Competitive_Group_Ironman_helm.png"
                : "Group_Ironman_helm.png"}
              size={40}
            />
          </span>
          <div class="banner-title">
            <span class="meta"
              >{group.isCompetitive ? "Competitive" : "Regular"} · {group.size}
              players{group.founder ? " · Founder group" : ""}</span
            >
            <h2>{group.name}</h2>
          </div>
          <div class="banner-actions">
            {#if Date.now() - group.fetchedAt > 86_400_000}<StatusChip
                tone="warn"
                label={"Roster checked " + relativeTime(group.fetchedAt)}
              />{/if}
            <Button
              disabled={refreshing || memberBusy}
              onclick={() => void refresh(false)}
            >
              <RefreshCw size={16} aria-hidden="true" />{refreshing ||
              memberBusy
                ? "Refreshing…"
                : "Refresh"}
            </Button>
            {#if members.some((m) => !m.profile)}
              <Button
                disabled={memberBusy}
                onclick={() => void controller.importGroupMembers(group!.id)}
                >Load missing players</Button
              >
            {/if}
            <a class="btn btn-quiet" href={"/activity?group=" + group.id}
              >Group activity</a
            >
          </div>
        </div>
        <div class="stat-row">
          <GameStat
            label="Group total level"
            value={number(group.totalLevel)}
          />
          <GameStat label="Group XP" value={number(group.totalXp)} />
          <GameStat
            label="Group rank"
            value={group.rank == null ? "Not reported" : number(group.rank)}
          />
        </div>
        <a
          class="official-link"
          href={sourceUrl(group)}
          target="_blank"
          rel="noopener noreferrer">Official Hiscores ↗</a
        >
      </section>
      {#if failures[group.id]}<SourceBanner
          notice={{
            tone: "stale",
            title: "Group service unavailable",
            message: failures[group.id],
            retry: true,
          }}
          onRetry={retry}
        />{/if}
      {#if messages[group.id]}<p class="source" role="status">
          {messages[group.id]}
        </p>{/if}
    {/if}
    {#snippet roster()}<div
        class="roster-grid"
        role="list"
        aria-label="Members, {members.filter((m) => m.profile)
          .length} of {members.length} loaded"
      >
        {#each members as member, index (member.member.name)}
          {@const id = publicProfileId(member.member.name)}
          {@const memberSync = $sync[id]}
          {@const profile = member.profile}
          {@const active = profile?.id === $saved.activeId}
          {@const stale = profile
            ? isSnapshotStale(profile, memberSync)
            : false}
          <article
            class="member-card"
            class:selected={active}
            style:--player={playerColour(index)}
            role="listitem"
            aria-label={member.member.name}
          >
            <div class="member-heading">
              <PlayerPortrait name={member.member.name} size={56} />
              <div>
                <a
                  class="member-name"
                  href={"/activity?player=" + encodeURIComponent(id)}
                  >{member.member.name}</a
                >
                <div class="member-chip">
                  {#if memberSync?.state === "error"}<StatusChip
                      tone="warn"
                      label="Refresh failed"
                    />
                  {:else if isSyncBusy(memberSync)}<StatusChip
                      tone="info"
                      label={memberSync?.state === "queued"
                        ? "Queued for refresh"
                        : "Loading public data…"}
                    />
                  {:else if !profile}<StatusChip
                      tone="neutral"
                      label="Not loaded"
                    />
                  {:else if stale}<StatusChip
                      tone="warn"
                      label="Showing last saved data"
                    />
                  {:else if !profile.hiscoresLevels}<StatusChip
                      tone="neutral"
                      label="No published levels"
                    />
                  {/if}
                </div>
              </div>
            </div>
            <div class="stat-row">
              <GameStat
                label="Total"
                value={profile?.statistics?.overall.level ?? "?"}
              />
              <GameStat
                label="Quest pts"
                value={profile?.questProgress?.questPoints ?? "?"}
              />
              <GameStat label="Highest" value={highestCounts[index] ?? "?"} />
            </div>
            {#if memberSync?.state === "error"}<SourceBanner
                notice={memberSync.rateLimited
                  ? rateLimitNotice(memberSync.nextRefreshAt)
                  : {
                      tone: "failed",
                      title: "Refresh failed",
                      message: memberSync.message ?? "",
                      retry: false,
                    }}
              />
            {:else if !profile}<p class="source">
                {linked
                  ? "Not one of your saved players yet."
                  : "Player not loaded. Use Load missing players above."}
              </p>{/if}
            {#if profile}
              <div class="member-actions">
                <Button
                  disabled={active}
                  onclick={() => controller.selectProfile(profile.id)}
                  >{active ? "Selected" : "Use player"}</Button
                >
                <a href={"/activity?player=" + encodeURIComponent(id)}
                  >Activity →</a
                >
              </div>
            {/if}
          </article>
        {/each}
      </div>{/snippet}
    <!-- Rendered before or after the view, so tab order follows what is on screen. -->
    {#if !cardsLast}{@render roster()}{/if}
    <!-- Home links here. -->
    <div id="views">
      <ChoiceStrip
        label="Group view"
        legend="hidden"
        variant="joined"
        name="group-view"
        value={view}
        choices={[
          { value: "skills", label: "Skills" },
          { value: "together", label: "Tonight" },
          { value: "goal", label: "Goal" },
          { value: "makers", label: "Who can make it" },
        ]}
        onChange={(value) =>
          setUrl({ view: value === "skills" ? undefined : value })}
      />
    </div>
    {#if view === "together"}
      <button
        type="button"
        class="text-link goal-link"
        onclick={() => setUrl({ view: "goal" })}
        >Work towards a goal quest ›</button
      >
      {#await import("../components/GroupTogether.svelte")}
        <p class="meta" role="status">Loading tonight's picks…</p>
      {:then { default: GroupTogether }}
        <GroupTogether members={together} />
      {:catch}
        <p class="meta" role="alert">
          Couldn't load tonight's picks. Reload the page.
        </p>
      {/await}{:else if view === "goal"}
      {#await import("../components/GroupGoal.svelte")}
        <p class="meta" role="status">Loading the goal view…</p>
      {:then { default: GroupGoal }}
        <GroupGoal
          members={together}
          {goal}
          onPick={(id) => setUrl({ goal: id })}
        />
      {:catch}
        <p class="meta" role="alert">
          Couldn't load the goal view. Reload the page.
        </p>
      {/await}{:else if view === "makers"}<WhoCanMake
        players={members}
      />{:else}<div class="two">
        <SkillComparison
          players={members}
          id="group"
          highestLabel={group
            ? "Highest published in the group"
            : "Highest published among them"}
          sourceNote="Individual source times are shown under each member."
        />
        <aside class="side-panels">
          <GameWindow title={group ? "Latest from the group" : "Latest"}>
            <a
              class="side-link"
              href={group ? "/activity?group=" + group.id : "/activity"}
              >Open the {group ? "group" : "activity"} feed</a
            >
          </GameWindow>
        </aside>
      </div>{/if}
    {#if cardsLast}{@render roster()}{/if}
    {#if group}<div class="remove-group">
        {#if removing === group.id}<p role="alert">
            Remove this cached group? Individual players and their local plans
            will stay.
          </p>
          <div class="actions">
            <Button
              onclick={() => {
                const id = group!.id;
                cancelLookup();
                controller.removeGroup(id);
                setUrl({ group: undefined });
                removing = null;
              }}>Remove group</Button
            ><Button onclick={() => (removing = null)}>Keep group</Button>
          </div>{:else}<Button
            variant="quiet"
            onclick={() => (removing = group!.id)}>Remove cached group</Button
          >{/if}
      </div>{/if}
  {:else}<p class="empty-state">
      Add a group, or <a href="/players">save two or more players</a>, to
      compare them and see what to do together.
    </p>{/if}
</div>

<style>
  .groups-page {
    display: grid;
    gap: 20px;
    min-width: 0;
  }
  .groups-page :global(.btn),
  .goal-link {
    min-height: 44px;
  }
  .goal-link {
    justify-self: start;
  }
  .groups-page a {
    color: var(--acct);
    text-underline-offset: 4px;
  }
  .groups-page a.btn {
    text-decoration: none;
  }
  .group-form {
    display: grid;
    grid-template-columns: minmax(180px, 1fr) auto;
    gap: 12px 24px;
    padding: 20px;
  }
  .group-name {
    display: grid;
    gap: 8px;
    align-content: start;
  }
  .group-name input {
    min-height: 44px;
    width: 100%;
    padding: 8px 12px;
    color: var(--text);
    background: var(--deep);
    border: 1px solid var(--line-strong);
    border-radius: 3px;
  }
  .group-form .actions,
  .form-notice {
    grid-column: 1 / -1;
  }
  .form-notice :global(.source-banner) {
    margin-top: 0;
  }
  .banner-body {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    align-items: center;
  }
  .helm {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    background: var(--raised);
    border-radius: 3px;
  }
  .banner-title {
    flex: 1 1 260px;
    min-width: 0;
  }
  .banner-title h2 {
    margin: 0;
    font: 500 1.125rem var(--font-sans);
    color: var(--text);
    overflow-wrap: anywhere;
  }
  .banner-actions,
  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
  }
  .official-link {
    align-self: flex-start;
    font-size: var(--font-caption);
  }
  .roster-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
    gap: 32px;
  }
  .member-card {
    padding-top: 16px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    min-width: 0;
    border-top: 1px solid var(--line);
  }
  .member-card.selected {
    border-top-color: var(--acc);
  }
  .member-heading {
    display: flex;
    gap: 14px;
    align-items: center;
  }
  .member-heading > div {
    min-width: 0;
  }
  .member-name {
    font-size: 1.125rem;
    font-weight: 500;
    color: var(--text);
    overflow-wrap: anywhere;
  }
  .member-chip {
    margin-top: 6px;
  }
  .member-chip:empty {
    display: none;
  }
  .member-actions {
    margin-top: auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .source {
    color: var(--muted);
    font-size: var(--font-ui);
    margin: 0;
  }
  .two {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 300px;
    gap: 24px;
    align-items: start;
  }
  .side-panels {
    display: flex;
    flex-direction: column;
    gap: 20px;
    min-width: 0;
  }
  .side-link {
    display: block;
    padding: 12px 16px;
    font-weight: 500;
  }
  .remove-group {
    padding-top: 4px;
  }
  .playing {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 20px;
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }
  .playing legend {
    font-weight: 600;
  }
  .playing label {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    overflow-wrap: anywhere;
    cursor: pointer;
  }
  .playing input {
    width: 18px;
    height: 18px;
    accent-color: var(--acc);
  }
  @media (max-width: 980px) {
    .two {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  @media (max-width: 760px) {
    .group-form {
      grid-template-columns: 1fr;
      padding: 16px;
    }
  }
</style>
