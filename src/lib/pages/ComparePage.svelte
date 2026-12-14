<script lang="ts">
  import { onMount, untrack } from "svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import {
    Award,
    Crown,
    Gem,
    Hourglass,
    Play,
    TrendingUp,
    TriangleAlert,
  } from "@lucide/svelte";
  import {
    QUESTS,
    accountBadge,
    skillByName,
    type Profile,
    type QuestRecord,
  } from "../../data";
  import { QUICK_GUIDES } from "../../questsImported";
  import { questTitleKey } from "../playerProgress";
  import { getCompass } from "../compassContext";
  import { fetchPlayer } from "../playerClient";
  import {
    achievementSummary,
    questGaps,
    shortLabels,
    statStandings,
    togglePick,
    type ComparedPlayer,
    type QuestGap,
  } from "../groupProgress";
  import { memberQuestState, type MemberQuestState } from "../questPlanStatus";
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

  /** Quests shown per status group until a column is expanded. */
  const GROUP_LIMIT = 5;
  const QUEST_PAGES = new Map(QUESTS.map((q) => [questTitleKey(q.name), q.wiki]));
  /** A Hiscores quest title's Wiki quick guide, or its Wiki page when it has none. */
  function questGuide(title: string) {
    const page = QUEST_PAGES.get(questTitleKey(title)) ?? title;
    return wikiHref(
      QUICK_GUIDES.has(page.replaceAll(" ", "_")) ? page + "/Quick guide" : page,
    );
  }
  const TABS = [
    { id: "overview", label: "Overview" },
    { id: "skills", label: "Skills" },
    { id: "quests", label: "Quests" },
  ] as const;
  type Tab = (typeof TABS)[number]["id"];
  /** The open tab lives in ?tab= so a link can open straight to it. */
  let tab = $derived<Tab>(
    TABS.find((t) => t.id === page.url.searchParams.get("tab"))?.id ?? "overview",
  );
  function selectTab(id: Tab) {
    const url = new URL(page.url.href);
    if (id === "overview") url.searchParams.delete("tab");
    else url.searchParams.set("tab", id);
    void goto(url, { replace: true, reset: false });
  }

  /** Players whose quest column is shown in full, by id. */
  let showAllQuests = $state<Record<string, boolean>>({});

  const CATALOGUE = new Map(QUESTS.map((q) => [questTitleKey(q.name), q]));
  const BY_ID = new Map(QUESTS.map((q) => [q.id, q]));
  const skillIcon = (skill: string) => skillByName(skill)?.icon ?? `${skill}.png`;
  /** Status groups in a player's column, in reading order; the icons match Group quests. */
  const QUEST_GROUPS = [
    { kind: "ready", label: "Ready now", icon: Play },
    { kind: "started", label: "Started", icon: Hourglass },
    { kind: "blocked", label: "Needs requirements", icon: TriangleAlert },
  ] as const;
  type QuestRow = { gap: QuestGap; quest?: QuestRecord; state: MemberQuestState };
  /** Not-started quests that are neither ready nor blocked (no catalogue entry) sit with blocked. */
  const groupOf = (s: MemberQuestState) =>
    s.kind === "ready" || s.kind === "started" ? s.kind : "blocked";
  const qpTotal = (rows: QuestRow[]) =>
    rows.reduce((sum, { gap }) => sum + gap.questPoints, 0);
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
  let labels = $derived(shortLabels(compared.map((p) => p.name)));
  /** Per player with quest data, what the others have done that they haven't, by status, most QP first. */
  /** Per compared player, their achievement summary, whether they lead on score, and latest log entries. */
  let trophyColumns = $derived.by(() => {
    const sums = compared.map(achievementSummary);
    const scores = sums.map((s) => s?.score);
    const standings = statStandings(scores);
    const top = Math.max(0, ...scores.map((v) => v ?? 0));
    return compared.map((profile, i) => {
      const s = sums[i];
      return {
        profile,
        s,
        colour: playerColour(i),
        standing: standings[i],
        share: top && s?.score ? s.score / top : 0,
        badges: s && [
          { icon: Crown, value: s.at99 === s.skills ? "Yes" : "No", label: "Every skill 99", on: s.at99 === s.skills },
          { icon: Award, value: s.at99, label: "Skills at 99", on: s.at99 > 0 },
          { icon: Gem, value: s.at120, label: "Skills at 120", on: s.at120 > 0 },
          { icon: TrendingUp, value: s.at200m, label: "Skills at 200m XP", on: s.at200m > 0 },
        ],
        log: (profile.eventLog?.events ?? []).slice(0, 3),
      };
    });
  });
  let questColumns = $derived(
    compared.flatMap((profile, i) => {
      const gaps = quests?.[i];
      if (!gaps) return [];
      const rows: QuestRow[] = gaps
        .map((gap) => {
          const quest = CATALOGUE.get(questTitleKey(gap.title));
          return {
            gap,
            quest,
            state: memberQuestState({ title: gap.title }, quest, profile, BY_ID),
          };
        })
        .sort(
          (x, y) =>
            y.gap.questPoints - x.gap.questPoints || x.gap.title.localeCompare(y.gap.title, "en"),
        );
      const groups = QUEST_GROUPS.map((g) => ({
        ...g,
        rows: rows.filter((r) => groupOf(r.state) === g.kind),
      })).filter((g) => g.rows.length);
      return [{ profile, rows, groups, colour: playerColour(i) }];
    }),
  );
  let withoutQuests = $derived(
    quests ? compared.filter((_, i) => !quests![i]).map((p) => p.name) : [],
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
    if (tab !== "overview") query.set("tab", tab);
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
    <HeadToHead part="banner" profiles={compared} status={freshness} />
    <div class="compare-tabs" role="tablist" aria-label="Compare sections">
      {#each TABS as t (t.id)}<button
          type="button"
          role="tab"
          id={"compare-tab-" + t.id}
          aria-controls="compare-panel"
          aria-selected={tab === t.id}
          onclick={() => selectTab(t.id)}>{t.label}</button
        >{/each}
    </div>
    <div
      id="compare-panel"
      class="compare-panel"
      role="tabpanel"
      aria-labelledby={"compare-tab-" + tab}
    >
    {#if tab === "overview"}
    <HeadToHead part="detail" profiles={compared} status={freshness} />
    {:else if tab === "skills"}
    <SkillComparison
      {players}
      id="compare"
      highestLabel={compared.length > 2
        ? "Highest published level"
        : "Higher published level"}
      sourceNote="Each player's last check is shown under their name in Head to head."
    />
    {:else}
    <GameWindow
      title="Quests to catch up on"
      icon="Quest.png"
      trailing={quests ? "What each of you is missing that another has done" : undefined}
    >
      {#if quests}
        <div class="quest-columns">
          {#each questColumns as column (column.profile.id)}
            {@const all = showAllQuests[column.profile.id]}
            {@const hidden = column.groups.some((g) => g.rows.length > GROUP_LIMIT)}
            <section
              class="catch-up"
              style:--player={column.colour}
              aria-label={"Quests " + column.profile.name + " is missing"}
            >
              <div class="catch-up-head">
                <h3>{column.profile.name}</h3>
                <span class="caption"
                  >Missing {column.rows.length} · {qpTotal(column.rows)} QP</span
                >
              </div>
              {#if column.rows.length}
                <div class="mix" aria-hidden="true">
                  {#each column.groups as g (g.kind)}<span
                      class={"mix-" + g.kind}
                      style:flex-grow={g.rows.length}
                    ></span>{/each}
                </div>
                <div id={"quests-" + column.profile.id} class="status-groups">
                  {#each column.groups as g (g.kind)}
                    <div class="status-group">
                      <h4 class={"group-" + g.kind}>
                        <span><g.icon size={12} aria-hidden="true" />{g.label}</span>
                        <span class="count">{g.rows.length}</span>
                      </h4>
                      <ul>
                        {#each all ? g.rows : g.rows.slice(0, GROUP_LIMIT) as r (r.gap.title)}
                          <li>
                            <GameArt file={r.quest?.icon ?? "Quest.png"} size={24} />
                            <span class="quest-main">
                              <a
                                href={questGuide(r.gap.title)}
                                target="_blank"
                                rel="noopener noreferrer">{r.gap.title}</a
                              >
                              {#if r.state.kind === "blocked"}
                                <span class="reqs">
                                  {#each r.state.levels as level (level.skill)}
                                    <span
                                      class="req"
                                      title={`${level.skill}: ${level.have} of ${level.need}`}
                                      ><GameArt file={skillIcon(level.skill)} size={14} /><span
                                        ><span class="have">{level.have}</span>/{level.need}</span
                                      ></span
                                    >
                                  {/each}
                                  {#each r.state.quests.slice(0, 2) as name (name)}
                                    <span class="req" title={"Finish " + name}>{name}</span>
                                  {/each}
                                  {#if r.state.quests.length > 2}<span
                                      class="req"
                                      title={r.state.quests.slice(2).join(", ")}
                                      >+{r.state.quests.length - 2}
                                      {r.state.quests.length === 3 ? "quest" : "quests"}</span
                                    >{/if}
                                  {#if !r.state.levels.length && !r.state.quests.length}<span
                                      class="req">Jagex says requirements not met</span
                                    >{/if}
                                </span>
                              {:else if r.state.kind === "unknown"}
                                <span class="reqs"><span class="req">Not checked</span></span>
                              {/if}
                            </span>
                            {#if compared.length > 2}
                              <span
                                class="done-by"
                                title={"Done by " +
                                  r.gap.doneBy.map((j) => compared[j].name).join(", ")}
                              >
                                {#each r.gap.doneBy as j (j)}<span
                                    style:--player={playerColour(j)}>{labels[j]}</span
                                  >{/each}
                              </span>
                            {/if}
                            <span class="qp">{r.gap.questPoints} QP</span>
                          </li>
                        {/each}
                      </ul>
                    </div>
                  {/each}
                </div>
                {#if hidden}<button
                    type="button"
                    class="show-all"
                    aria-expanded={!!all}
                    aria-controls={"quests-" + column.profile.id}
                    onclick={() => (showAllQuests[column.profile.id] = !all)}
                    >{all ? "Show fewer" : `Show all ${column.rows.length}`}</button
                  >{/if}
              {:else}<p class="caption">
                  {compared.length > 2
                    ? "Nothing the other players have done that they haven't."
                    : "Nothing the other player has done that they haven't."}
                </p>{/if}
            </section>
          {/each}
        </div>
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
    {/if}
    {#if tab === "overview"}
    <GameWindow
      title="Achievements"
      icon="RuneScore.png"
      trailing="From the Hiscores and each Adventurer's Log"
    >
      <div class="trophy-columns">
        {#each trophyColumns as c (c.profile.id)}
          <section
            class="trophies"
            style:--player={c.colour}
            aria-label={"Achievements of " + c.profile.name}
          >
            <div class="catch-up-head">
              <h3>{c.profile.name}</h3>
              {#if c.s?.rank}<span class="caption">#{c.s.rank.toLocaleString("en")} in RuneScore</span
                >{/if}
            </div>
            {#if c.s}
              <div class="trophy-block">
                <h4>Achievement score</h4>
                <p class="score" class:best={c.standing.best}>
                  <b>{c.s.score?.toLocaleString("en") ?? "Unranked"}</b>
                  {#if c.standing.tied}<span>Tied</span>
                  {:else if c.standing.best}<span>Leads</span>
                  {:else if c.standing.behind}<span>−{c.standing.behind.toLocaleString("en")}</span>{/if}
                </p>
                <span class="meter"><i style:width={c.share * 100 + "%"}></i></span>
              </div>
              <div class="trophy-block">
                <h4>Milestones</h4>
                <ul class="badges">
                  {#each c.badges ?? [] as b (b.label)}
                    <li class:on={b.on}>
                      <span class="badge-icon"><b.icon size={14} aria-hidden="true" /></span>
                      <span><b>{b.value}</b><span class="caption">{b.label}</span></span>
                    </li>
                  {/each}
                </ul>
              </div>
              <div class="trophy-block">
                <h4>
                  Clue scrolls <b>{c.s.clueTotal.toLocaleString("en")} opened</b>
                </h4>
                <span class="clue-bar" aria-hidden="true">
                  {#each c.s.clues as clue (clue.tier)}<i
                      class={"tier-" + clue.tier.toLowerCase()}
                      style:flex-grow={clue.count}
                    ></i>{/each}
                </span>
                <ul class="clue-key">
                  {#each c.s.clues as clue (clue.tier)}
                    <li><i class={"tier-" + clue.tier.toLowerCase()}></i>{clue.tier} {clue.count}</li>
                  {/each}
                </ul>
              </div>
            {:else}<p class="caption">No published Hiscores.</p>{/if}
            <div class="trophy-block">
              <h4>Latest from their log</h4>
              {#if c.log.length}
                <ul class="log">
                  {#each c.log as e, k (k)}
                    <li>
                      <span class="caption">{relativeTime(Date.parse(e.date))}</span>
                      <span>{e.text}</span>
                    </li>
                  {/each}
                </ul>
              {:else}<p class="caption">No public Adventurer's Log entries.</p>{/if}
            </div>
          </section>
        {/each}
      </div>
    </GameWindow>
    {/if}
    </div>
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
  /* Same look as the quest page tabs. */
  .compare-tabs {
    display: flex;
    gap: 4px;
    margin-bottom: -8px;
    border-bottom: 1px solid var(--line);
  }
  .compare-tabs > button {
    min-height: 44px;
    padding: 0 18px;
    background: none;
    border: 0;
    border-bottom: 2px solid transparent;
    color: var(--muted);
    font: 600 var(--font-ui) / 1 "DM Sans", sans-serif;
    cursor: pointer;
  }
  .compare-tabs > button:hover,
  .compare-tabs > button[aria-selected="true"] {
    color: var(--gold-bright);
  }
  .compare-tabs > button[aria-selected="true"] {
    border-bottom-color: var(--gold);
  }
  .compare-panel {
    display: grid;
    gap: 20px;
    min-width: 0;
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
  /* One column per player, divided by rules; each topped with the player's colour. */
  .quest-columns {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
  }
  .catch-up {
    display: flex;
    flex-direction: column;
    gap: 14px;
    min-width: 0;
    padding: 16px 20px;
    border-top: 3px solid var(--player);
  }
  .catch-up + .catch-up,
  .trophies + .trophies {
    border-left: 1px solid var(--line);
  }
  .trophy-columns {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
  }
  .trophies {
    display: flex;
    flex-direction: column;
    gap: 18px;
    min-width: 0;
    padding: 16px 20px;
    border-top: 3px solid var(--player);
  }
  .trophies h3 {
    margin: 0;
    font-family: "Cinzel", serif;
    font-size: 1.05rem;
    color: var(--heading);
  }
  .trophy-block {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .trophy-block h4 {
    display: flex;
    justify-content: space-between;
    margin: 0;
    color: var(--muted);
    font-size: 0.6875rem;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .trophy-block h4 b {
    color: var(--text);
    letter-spacing: 0;
    text-transform: none;
  }
  .score {
    display: flex;
    align-items: baseline;
    gap: 8px;
    margin: 0;
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .score b {
    color: var(--text);
    font-size: 1.6rem;
    font-variant-numeric: tabular-nums;
  }
  .score.best,
  .score.best b {
    color: var(--gold-bright);
  }
  .meter {
    height: 5px;
    border-radius: 3px;
    background: var(--well);
    overflow: hidden;
  }
  .meter i {
    display: block;
    height: 100%;
    background: var(--player);
  }
  .score.best + .meter i {
    background: var(--gold-bright);
  }
  .badges {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .badges li {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 10px;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: var(--well);
    color: var(--muted);
  }
  .badges li.on {
    border-color: #6b5a36;
    color: var(--gold-bright);
  }
  .badges li > span:last-child {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .badge-icon {
    display: grid;
    flex: none;
    place-items: center;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: var(--panel-raised);
  }
  .badges li.on .badge-icon {
    background: #3a3220;
  }
  .clue-bar {
    display: flex;
    gap: 2px;
    height: 8px;
    border-radius: 3px;
    background: var(--well);
    overflow: hidden;
  }
  .clue-bar i {
    flex-basis: 0;
  }
  .tier-easy {
    background: #8eb7a3;
  }
  .tier-medium {
    background: #9cbacc;
  }
  .tier-hard {
    background: #e8a462;
  }
  .tier-elite {
    background: #f0948a;
  }
  .tier-master {
    background: #c79be0;
  }
  .clue-key {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
    margin: 0;
    padding: 0;
    list-style: none;
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .clue-key li {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .clue-key i {
    width: 7px;
    height: 7px;
    border-radius: 2px;
  }
  .log {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: var(--font-ui);
  }
  .log li {
    display: grid;
    grid-template-columns: 6.5em minmax(0, 1fr);
    gap: 8px;
    align-items: baseline;
  }
  .catch-up-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: 4px 12px;
  }
  .catch-up h3 {
    margin: 0;
    font-family: "Cinzel", serif;
    font-size: 1.05rem;
    color: var(--heading);
  }
  .mix {
    display: flex;
    gap: 2px;
    height: 6px;
    border-radius: 3px;
    overflow: hidden;
  }
  .mix span {
    flex-basis: 0;
  }
  .mix-ready,
  .group-ready {
    --state: var(--blue);
  }
  .mix-started,
  .group-started {
    --state: var(--gold-bright);
  }
  .mix-blocked,
  .group-blocked {
    --state: var(--warn);
  }
  .mix span {
    background: var(--state);
  }
  .status-groups {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .status-group h4 {
    display: flex;
    justify-content: space-between;
    margin: 0 0 2px;
    padding-bottom: 4px;
    border-bottom: 1px solid var(--line);
    color: var(--state);
    font-size: var(--font-caption);
    font-weight: 700;
    letter-spacing: 0.04em;
  }
  .status-group h4 > span:first-child {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .count {
    color: var(--muted);
    font-weight: 400;
  }
  .status-group li {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 4px 0;
  }
  .quest-main {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
  }
  .reqs {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 6px;
  }
  .req {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    color: var(--warn);
    font-size: var(--font-caption);
  }
  .have {
    font-weight: 700;
  }
  .done-by {
    display: flex;
    gap: 3px;
  }
  .done-by span {
    padding: 1px 4px;
    border-radius: 3px;
    color: var(--bg);
    background: var(--player);
    font-size: 0.625rem;
    font-weight: 700;
  }
  .qp {
    flex: none;
    width: 3.5em;
    text-align: right;
    color: var(--muted);
    font-size: var(--font-caption);
    font-variant-numeric: tabular-nums;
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
  .status-group ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .quest-main a {
    color: var(--gold-bright);
    font-weight: 600;
    text-underline-offset: 4px;
  }
  .show-all {
    align-self: flex-start;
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
