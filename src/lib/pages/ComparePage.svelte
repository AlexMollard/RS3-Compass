<script lang="ts">
  import { onMount, untrack } from "svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { QUESTS, accountBadge, type Profile } from "../../data";
  import { QUICK_GUIDES } from "../../questsImported";
  import { questTitleKey } from "../playerProgress";
  import { getCompass } from "../compassContext";
  import { fetchPlayer } from "../playerClient";
  import {
    questGaps,
    togglePick,
    type ComparedPlayer,
    type QuestGap,
  } from "../groupProgress";
  import { blockerText, memberQuestState } from "../questPlanStatus";
  import ChoiceStrip from "../components/ChoiceStrip.svelte";
  import { publicProfileId } from "../playerName";
  import { relativeTime } from "../relativeTime";
  import {
    isSnapshotStale,
    isSyncBusy,
    snapshotFetchedAt,
  } from "../sourceStatus";
  import { startVisibleRefresh } from "../visibleRefresh";
  import { wikiHref } from "../../wiki";
  import PageHeading from "../components/PageHeading.svelte";
  import GameArt from "../components/GameArt.svelte";
  import GameWindow from "../components/GameWindow.svelte";
  import HeadToHead from "../components/HeadToHead.svelte";
  import SourceBanner from "../components/SourceBanner.svelte";
  import StatusChip from "../components/StatusChip.svelte";
  import SkillComparison from "../components/SkillComparison.svelte";
  import { playerColour } from "../playerColours";
  import Button from "../components/Button.svelte";

  const QUEST_LIST_LIMIT = 10;
  const QUEST_PAGES = new Map(QUESTS.map((q) => [questTitleKey(q.name), q.wiki]));
  /** A Hiscores quest title's Wiki quick guide, or its Wiki page when it has none. */
  function questGuide(title: string) {
    const page = QUEST_PAGES.get(questTitleKey(title)) ?? title;
    return wikiHref(
      QUICK_GUIDES.has(page.replaceAll(" ", "_")) ? page + "/Quick guide" : page,
    );
  }
  /** Quest lists shown in full, by player id or "nobody". */
  let showAllQuests = $state<Record<string, boolean>>({});
  let questSort = $state("next");
  let questFilter = $state("all");

  const CATALOGUE = new Map(QUESTS.map((q) => [questTitleKey(q.name), q]));
  const BY_ID = new Map(QUESTS.map((q) => [q.id, q]));
  /** `text` is the first blockers in short; `full` lists them all. */
  type Standing = {
    kind: "started" | "ready" | "blocked" | "unknown";
    text?: string;
    full?: string;
  };
  /** A listed quest: a player's own standing when it is in their column, else how many could start it. */
  type QuestItem = { gap: QuestGap; rank: number; state?: Standing; ready?: number; of?: number };
  /** A player's standing on a quest they haven't completed. */
  function standing(gap: QuestGap, profile: Profile): Standing {
    const s = memberQuestState(
      { title: gap.title },
      CATALOGUE.get(questTitleKey(gap.title)),
      profile,
      BY_ID,
    );
    if (s.kind === "blocked") {
      const full = blockerText(s);
      const parts = full.split(", ");
      return {
        kind: "blocked",
        full,
        text: parts.length > 2 ? `${parts.slice(0, 2).join(", ")} +${parts.length - 2} more` : full,
      };
    }
    return { kind: s.kind === "done" ? "unknown" : s.kind };
  }
  /** Filters by membership and sorts; `rank` orders "Next up": lower comes first. */
  function arrange(items: QuestItem[]): QuestItem[] {
    const by: Record<string, (x: QuestItem, y: QuestItem) => number> = {
      next: (x, y) => x.rank - y.rank || y.gap.questPoints - x.gap.questPoints,
      points: (x, y) => y.gap.questPoints - x.gap.questPoints,
      difficulty: (x, y) => x.gap.difficulty - y.gap.difficulty,
      name: () => 0,
    };
    return items
      .filter(
        ({ gap }) =>
          questFilter === "all" || gap.members === (questFilter === "members"),
      )
      .sort((x, y) => by[questSort](x, y) || x.gap.title.localeCompare(y.gap.title, "en"));
  }
  const RANK = { started: 0, ready: 1, blocked: 2, unknown: 3 } as const;
  const qpTotal = (items: { gap: QuestGap }[]) =>
    items.reduce((sum, { gap }) => sum + gap.questPoints, 0);
  const controller = getCompass();
  const saved = controller.state;
  const sync = controller.syncState;
  let name = $state("");
  let lookupError = $state("");
  let loading = $state(false);
  let mounted = $state(false);
  let request: AbortController | undefined;

  // Only public players have published levels to compare.
  let candidates = $derived(
    $saved.profiles.filter((p) => p.source === "hiscores"),
  );
  const param = (key: string) => page.url.searchParams.get(key);
  const pick = (id: string | null, taken: (string | undefined)[] = []) =>
    candidates.find((p) => p.id === id && !taken.includes(p.id));
  // The first two slots always fill when they can; the third is optional (?c=).
  let a = $derived(
    pick(param("a")) ?? candidates.find((p) => p.id !== param("b")),
  );
  let b = $derived(
    pick(param("b"), [a?.id]) ?? candidates.find((p) => p.id !== a?.id),
  );
  let c = $derived(pick(param("c"), [a?.id, b?.id]));
  let compared = $derived([a, b, c].filter((p): p is Profile => !!p));
  let players = $derived<ComparedPlayer[]>(
    compared.map((profile) => ({ member: { name: profile.name }, profile })),
  );
  let quests = $derived(questGaps(compared));
  let questColumns = $derived(
    compared.flatMap((profile, i) => {
      const gaps = quests?.missing[i];
      if (!gaps) return [];
      const items = arrange(
        gaps.map((gap) => {
          const state = standing(gap, profile);
          return { gap, state, rank: RANK[state.kind] };
        }),
      );
      return [{ profile, items, colour: playerColour(i) }];
    }),
  );
  /** Quests no compared player has done, with how many of those with quest data could start them. */
  let nobody = $derived.by(() => {
    if (!quests) return [];
    const known = compared.filter((p) => p.questProgress);
    return arrange(
      quests.nobody.map((gap) => {
        const ready = known.filter((p) =>
          ["ready", "started"].includes(standing(gap, p).kind),
        ).length;
        return {
          gap,
          ready,
          of: known.length,
          rank: ready === known.length ? 0 : ready ? 1 : 2,
        };
      }),
    );
  });
  let withoutQuests = $derived(
    quests ? compared.filter((_, i) => !quests!.missing[i]).map((p) => p.name) : [],
  );
  let syncKey = $derived(JSON.stringify(compared.map((p) => p.id)));

  /** Adds or removes a player on the roster; the URL keeps the picked order. */
  function toggle(id: string) {
    const next = togglePick(
      compared.map((p) => p.id),
      id,
    );
    const query = new URLSearchParams({ a: next[0] ?? "", b: next[1] ?? "" });
    if (next[2]) query.set("c", next[2]);
    void goto(`/compare?${query}`, { replace: true, reset: false });
  }
  function cancelLookup() {
    request?.abort();
    request = undefined;
    loading = false;
  }
  async function add(event: SubmitEvent) {
    event.preventDefault();
    cancelLookup();
    const current = new AbortController();
    request = current;
    loading = true;
    lookupError = "";
    try {
      const player = await fetchPlayer(name, current.signal);
      if (current.signal.aborted || request !== current) return;
      const mode =
        $saved.profiles.find((p) => p.id === $saved.activeId)?.mode ?? "f2p";
      controller.addPlayer(player, "Regular account", mode, { select: false });
      const id = publicProfileId(player.name);
      name = "";
      // The newcomer takes the first empty slot, else replaces the third player.
      if (!compared.some((p) => p.id === id)) toggle(id);
    } catch (error) {
      if (!current.signal.aborted && request === current)
        lookupError =
          error instanceof Error ? error.message : "Player lookup is unavailable.";
    } finally {
      if (request === current) {
        request = undefined;
        loading = false;
      }
    }
  }
  function refresh(staleOnly = true) {
    if (document.visibilityState !== "hidden" && compared.length)
      void controller.refreshPlayers(
        compared.map((p) => p.id),
        { staleOnly, scope: staleOnly ? "compare-view" : undefined },
      );
  }
  onMount(() => {
    mounted = true;
    const stop = startVisibleRefresh(() => refresh());
    return () => {
      cancelLookup();
      stop();
    };
  });
  $effect(() => {
    syncKey;
    if (mounted) untrack(() => refresh());
    return () => controller.cancelRefreshScope("compare-view");
  });
  /** Each saved public player once, with their compare slot when picked. */
  let roster = $derived(
    candidates.map((p) => ({
      profile: p,
      slot: compared.findIndex((q) => q.id === p.id),
    })),
  );
</script>

<div class="compare-page page-enter">
  <PageHeading
    title="Compare players"
    subtitle="Two or three public players, side by side: levels, gaps and quests."
  />
  {#if candidates.length >= 2}
    <div class="roster" role="group" aria-labelledby="roster-label">
      <span id="roster-label" class="roster-label">Players</span>
      <ul>
        {#each roster as { profile, slot } (profile.id)}
          {@const picked = slot !== -1}
          {@const locked = picked && compared.length <= 2}
          <li>
            <button
              type="button"
              class="roster-chip"
              class:picked
              style:--player={picked ? playerColour(slot) : undefined}
              aria-pressed={picked}
              aria-disabled={locked}
              title={locked
                ? "Two players are always compared; pick another to swap"
                : picked
                  ? "Remove from the comparison"
                  : compared.length >= 3
                    ? "Replace the third player"
                    : "Add to the comparison"}
              onclick={() => toggle(profile.id)}
            >
              <GameArt file={accountBadge(profile.kind)} size={24} />
              <span class="roster-name">{profile.name}</span>
              {#if picked}<span class="slot" aria-label={"slot " + (slot + 1)}
                  >{slot + 1}</span
                >{/if}
            </button>
          </li>
        {/each}
      </ul>
      <span class="roster-hint">Pick two or three</span>
    </div>
  {/if}
  {#snippet lookupWindow()}<GameWindow
      title="Add a player to compare"
      icon="Friends_List_icon.png"
    >
    <form class="lookup-form" onsubmit={(event) => void add(event)}>
      <label class="lookup-name"
        >Player name<input
          required
          maxlength="12"
          autocomplete="off"
          bind:value={name}
          disabled={loading}
        /></label
      >
      <div class="actions">
        <Button type="submit" variant="primary" disabled={loading}
          >{loading ? "Looking up…" : "Look up and compare"}</Button
        >{#if loading}<Button onclick={cancelLookup}>Cancel</Button>{/if}
      </div>
      <p class="caption">
        Public Hiscores and Adventurer's Log only. The player is saved on this
        device and appears on Players; who you are planning as doesn't change.
      </p>
      {#if lookupError}<div class="form-notice">
          <SourceBanner
            notice={{
              tone: "failed",
              title: "Player lookup failed",
              message: lookupError,
              retry: false,
            }}
          />
        </div>{/if}
    </form>
  </GameWindow>{/snippet}
  <!-- With a pair on screen, the lookup moves below the results. -->
  {#if !(a && b)}{@render lookupWindow()}{/if}
  {#if a && b}
    {#snippet freshness(profile: Profile)}
      {@const state = $sync[profile.id]}
      {#if isSyncBusy(state)}<StatusChip
          tone="info"
          label="Loading public data…"
        />
      {:else if state?.state === "error"}<StatusChip
          tone="warn"
          label="Refresh failed"
        />
      {:else if isSnapshotStale(profile, state)}<StatusChip
          tone="warn"
          label="Showing last saved data"
        />
      {:else if !profile.hiscoresLevels}<StatusChip
          tone="neutral"
          label="No published levels"
        />
      {:else}<StatusChip
          tone="ok"
          label={"Checked " + relativeTime(snapshotFetchedAt(profile) ?? 0)}
        />{/if}
    {/snippet}
    <HeadToHead profiles={compared} status={freshness} />
    <SkillComparison
      {players}
      id="compare"
      highestLabel={compared.length > 2
        ? "Highest published level"
        : "Higher published level"}
      sourceNote="Each player's last check is shown under their name in Head to head."
    />
    {#snippet questList(key: string, items: QuestItem[], empty: string)}
      {@const all = showAllQuests[key]}
      {#if items.length}
        <ul id={"quests-" + key}>
          {#each all ? items : items.slice(0, QUEST_LIST_LIMIT) as item (item.gap.title)}
            <li>
              <span class="quest-line">
                <a href={questGuide(item.gap.title)} target="_blank" rel="noopener noreferrer"
                  >{item.gap.title} ↗</a
                >
                <span class="qp">{item.gap.questPoints} QP</span>
              </span>
              <span class="quest-tags">
                {#if item.state?.kind === "started"}<span class="tag info">Started</span>
                {:else if item.state?.kind === "ready"}<span class="tag ok">Ready</span>
                {:else if item.state?.kind === "blocked"}<span class="tag warn">Needs</span
                  ><span class="why" title={item.state.full}>{item.state.text}</span>
                {:else if item.of && item.ready === item.of}<span class="tag ok">Ready for all</span>
                {:else if item.of && item.ready}<span class="tag info"
                    >Ready for {item.ready} of {item.of}</span
                  >{/if}
                {#if item.state && compared.length > 2}<span class="why"
                    >Done by {item.gap.doneBy.map((i) => compared[i].name).join(", ")}</span
                  >{/if}
              </span>
            </li>
          {/each}
        </ul>
        {#if items.length > QUEST_LIST_LIMIT}<button
            type="button"
            class="show-all"
            aria-expanded={!!all}
            aria-controls={"quests-" + key}
            onclick={() => (showAllQuests[key] = !all)}
            >{all ? "Show fewer" : `Show all ${items.length}`}</button
          >{/if}
      {:else}<p class="caption">
          {questFilter === "all"
            ? empty
            : `None among ${questFilter === "free" ? "free" : "members"} quests.`}
        </p>{/if}
    {/snippet}
    <GameWindow
      title="Quests"
      icon="Quest.png"
      trailing={quests ? "Each opens its Wiki quick guide" : undefined}
    >
      {#if quests}
        <div class="quest-controls">
          <ChoiceStrip
            label="Sort"
            legend="inline"
            name="compare-quest-sort"
            value={questSort}
            choices={[
              { value: "next", label: "Next up" },
              { value: "points", label: "Quest points" },
              { value: "difficulty", label: "Difficulty" },
              { value: "name", label: "A–Z" },
            ]}
            onChange={(v) => (questSort = v)}
          />
          <ChoiceStrip
            label="Show"
            legend="inline"
            name="compare-quest-filter"
            value={questFilter}
            choices={[
              { value: "all", label: "All" },
              { value: "free", label: "Free" },
              { value: "members", label: "Members" },
            ]}
            onChange={(v) => (questFilter = v)}
          />
        </div>
        <div class="quest-columns">
          {#each questColumns as column (column.profile.id)}
            <section aria-label={"Quests " + column.profile.name + " is missing"}>
              <h3 style:--player={column.colour}>
                {column.profile.name} is missing
                <span class="caption"
                  >{column.items.length} · {qpTotal(column.items)} QP</span
                >
              </h3>
              {@render questList(
                column.profile.id,
                column.items,
                compared.length > 2
                  ? "Nothing the other players have done that they haven't."
                  : "Nothing the other player has done that they haven't.",
              )}
            </section>
          {/each}
        </div>
        <section class="nobody" aria-label="Quests none of you have done">
          <h3>
            None of you have done
            <span class="caption">{nobody.length} · {qpTotal(nobody)} QP</span>
            <a class="plan-link" href="/group-quests">Plan group quests</a>
          </h3>
          {@render questList(
            "nobody",
            nobody,
            "Every quest here is done by at least one of you.",
          )}
        </section>
        {#if withoutQuests.length}<p class="side-copy">
            {withoutQuests.join(", ")}
            {withoutQuests.length === 1 ? "has" : "have"} no public quest data, so
            {withoutQuests.length === 1 ? "they are" : "they are all"} left out of
            quest differences.
          </p>{/if}
      {:else}
        <p class="side-copy">
          Quest differences need public quest data from at least two players. A
          private Adventurer's Log hides it.
        </p>
      {/if}
    </GameWindow>
    {@render lookupWindow()}
  {:else}
    <p class="empty-state">
      {candidates.length === 1
        ? "Look up one more public player to compare with " +
          candidates[0].name +
          "."
        : "Look up two public players to compare them. Fictional sample players have no published levels, so they can't be compared."}
    </p>
  {/if}
</div>

<style>
  .compare-page {
    display: grid;
    gap: 20px;
    min-width: 0;
  }
  .compare-page :global(.btn) {
    min-height: 44px;
  }
  /* One row: every saved player once; picked chips carry their slot colour. */
  .roster {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px 16px;
  }
  .roster ul {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .roster-label,
  .roster-hint {
    color: var(--muted);
    font-size: var(--font-caption);
    font-weight: 600;
  }
  .roster-label {
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  .roster-hint {
    font-weight: 400;
  }
  .roster-chip {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 40px;
    padding: 4px 12px 4px 8px;
    color: var(--muted);
    font: inherit;
    font-size: var(--font-ui);
    background: var(--well);
    border: 1px solid #33434d;
    border-left: 4px solid #33434d;
    border-radius: 4px;
    cursor: pointer;
  }
  .roster-chip:hover {
    color: var(--text);
    border-color: #8fa3b1;
  }
  .roster-chip.picked {
    color: var(--text);
    background: var(--panel-raised);
    border-color: #4b5e6a;
    border-left-color: var(--player);
  }
  .roster-chip[aria-disabled="true"] {
    cursor: default;
  }
  .slot {
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    color: var(--text);
    font-size: 0.6875rem;
    font-weight: 700;
    border: 2px solid var(--player);
  }
  .lookup-form {
    display: grid;
    grid-template-columns: minmax(180px, 360px) auto;
    align-items: end;
    gap: 12px 16px;
    padding: 16px 20px;
  }
  .lookup-name {
    display: grid;
    gap: 8px;
  }
  .lookup-name input {
    min-height: 44px;
    width: 100%;
    padding: 8px 12px;
    color: var(--text);
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: 3px;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
  .lookup-form .caption,
  .form-notice {
    grid-column: 1 / -1;
  }
  .form-notice :global(.source-banner) {
    margin-top: 0;
  }
  .caption {
    color: var(--muted);
    font-size: var(--font-caption);
    margin: 0;
  }
  .quest-columns {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
    gap: 16px 32px;
    padding: 14px 16px 16px;
  }
  .quest-controls {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 24px;
    padding: 14px 16px 0;
  }
  .quest-columns h3,
  .nobody h3 {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 8px;
    margin: 0 0 8px;
    font-family: "Cinzel", serif;
    font-size: 1.05rem;
    color: var(--heading);
    padding-left: 10px;
    border-left: 3px solid var(--player, #4b5f6d);
  }
  .nobody {
    margin: 0 16px 16px;
    padding-top: 14px;
    border-top: 1px solid var(--line);
  }
  .plan-link {
    margin-left: auto;
    font-family: inherit;
    font-size: var(--font-caption);
    color: var(--gold-bright);
    text-underline-offset: 4px;
  }
  .nobody ul {
    columns: 2 320px;
    column-gap: 32px;
  }
  .quest-columns li,
  .nobody li {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0 10px;
    break-inside: avoid;
  }
  .quest-line {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0 10px;
  }
  .qp {
    color: var(--muted);
    font-size: var(--font-caption);
    font-variant-numeric: tabular-nums;
  }
  .quest-tags {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 2px 8px;
  }
  .quest-tags:empty {
    display: none;
  }
  .tag {
    padding: 0 6px;
    border-radius: 3px;
    font-size: 0.6875rem;
    font-weight: 600;
    letter-spacing: 0.02em;
    border: 1px solid currentColor;
  }
  .tag.ok {
    color: #7fc796;
  }
  .tag.info {
    color: #7fb4d9;
  }
  .tag.warn {
    color: #d9a65a;
  }
  .why {
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .show-all {
    min-height: 32px;
    padding: 0;
    color: var(--gold-bright);
    background: none;
    border: 0;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
  .show-all:hover {
    text-decoration: underline;
    text-underline-offset: 4px;
  }
  .quest-columns ul,
  .nobody ul {
    list-style: none;
    margin: 0 0 6px;
    padding: 0;
  }
  .quest-columns li a,
  .nobody li a {
    display: inline-flex;
    align-items: center;
    min-height: 32px;
    color: var(--gold-bright);
    text-underline-offset: 4px;
  }
  .side-copy {
    margin: 0;
    padding: 12px 16px 14px;
    color: var(--muted);
    font-size: var(--font-ui);
  }
  .empty-state {
    margin: 0;
    color: var(--muted);
  }
  @media (max-width: 760px) {
    .lookup-form {
      grid-template-columns: 1fr;
      padding: 16px;
    }
  }
</style>
