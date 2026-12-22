<script lang="ts">
  import { onMount, untrack } from "svelte";
  import { SvelteSet } from "svelte/reactivity";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import {
    Check,
    ChevronDown,
    Hourglass,
    Minus,
    Play,
    RefreshCw,
    TriangleAlert,
  } from "@lucide/svelte";
  import {
    QUESTS,
    accountBadge,
    skillByName,
    type Profile,
    type QuestRecord,
  } from "../../data";
  import {
    GROUP_SECTIONS,
    SOLO_SECTIONS,
    type PlanQuest,
  } from "../../questPlan";
  import { getCompass } from "../compassContext";
  import { groupPlayers } from "../groupProgress";
  import { questPath } from "../navigation";
  import { playerColour } from "../playerColours";
  import { difficultyColor } from "../questMap";
  import {
    groupVerdict,
    memberQuestState,
    type GroupVerdict,
    type Blockers,
    type MemberQuestState,
  } from "../questPlanStatus";
  import { isSnapshotStale, isSyncBusy } from "../sourceStatus";
  import { startVisibleRefresh } from "../visibleRefresh";
  import { wikiHref } from "../../wiki";
  import Button from "../components/Button.svelte";
  import FilterSelect from "../components/FilterSelect.svelte";
  import GameArt from "../components/GameArt.svelte";
  import GameWindow from "../components/GameWindow.svelte";
  import PageHeading from "../components/PageHeading.svelte";
  import PlayerPortrait from "../components/PlayerPortrait.svelte";
  import StatusChip from "../components/StatusChip.svelte";

  const MAX_PICKED = 5;
  const BY_ID = new Map(QUESTS.map((q) => [q.id, q]));
  const BY_NAME = new Map(QUESTS.map((q) => [q.name, q]));
  const ALL_PLANS = [...GROUP_SECTIONS, ...SOLO_SECTIONS].flatMap(
    (s) => s.quests,
  );
  const GROUP_PLANS = GROUP_SECTIONS.flatMap((s) => s.quests);
  const SOLO_PLANS = SOLO_SECTIONS.flatMap((s) => s.quests);
  const RULES = [
    {
      icon: "Quest.png",
      title: "Grandmaster quests",
      count: GROUP_SECTIONS[0].quests.length + 2,
    },
    {
      icon: "Prifddinas_lodestone_icon.png",
      title: "The elven storyline",
      count: GROUP_SECTIONS[1].quests.length,
    },
    {
      icon: "Lumbridge_lodestone_icon.png",
      title: "Areas, spellbooks and prayers",
      count: GROUP_SECTIONS[2].quests.length,
    },
  ];
  const controller = getCompass();
  const saved = controller.state;
  const sync = controller.syncState;
  let mounted = $state(false);

  // Only public players have a Jagex quest log to check.
  let candidates = $derived(
    $saved.profiles.filter((p) => p.source === "hiscores"),
  );
  let groups = $derived($saved.groups ?? []);
  const param = (key: string) => page.url.searchParams.get(key);
  let picking = $derived(param("players") !== null || !groups.length);
  let group = $derived(
    groups.find((g) => String(g.id) === param("group")) ?? groups[0],
  );
  let pickedIds = $derived.by(() => {
    const listed = (param("players") ?? "")
      .split(",")
      .filter((id) => candidates.some((p) => p.id === id));
    return listed.length
      ? listed.slice(0, MAX_PICKED)
      : candidates.slice(0, 3).map((p) => p.id);
  });
  let players = $derived<{ name: string; profile?: Profile }[]>(
    picking || !group
      ? pickedIds.map((id) => {
          const profile = candidates.find((p) => p.id === id)!;
          return { name: profile.name, profile };
        })
      : groupPlayers(group, $saved.profiles).map((m) => ({
          name: m.member.name,
          profile: m.profile,
        })),
  );
  let ids = $derived(players.flatMap((p) => (p.profile ? [p.profile.id] : [])));
  let busy = $derived(ids.some((id) => isSyncBusy($sync[id])));
  let syncKey = $derived(JSON.stringify(ids));
  /** Every player's state on every planned quest, keyed by quest title. */
  let states = $derived(
    new Map(
      ALL_PLANS.map((plan) => {
        const quest = plan.id ? BY_ID.get(plan.id) : undefined;
        return [
          plan.title,
          players.map((p) => memberQuestState(plan, quest, p.profile, BY_ID)),
        ];
      }),
    ),
  );
  const statesFor = (plan: PlanQuest) => states.get(plan.title) ?? [];
  const count = (
    plans: PlanQuest[],
    player: number,
    kinds: MemberQuestState["kind"][],
  ) =>
    plans.filter((plan) => kinds.includes(statesFor(plan)[player]?.kind))
      .length;

  /** Group quests or solo quests; kept in the URL so links and reloads keep the tab. */
  let tab = $derived<"group" | "solo">(
    param("tab") === "solo" ? "solo" : "group",
  );
  function navigate(query: Record<string, string>, nextTab = tab) {
    const params = new URLSearchParams(query);
    if (nextTab === "solo") params.set("tab", "solo");
    void goto(`/group-quests?${params}`, {
      replace: true,
      reset: false,
    });
  }
  function chooseTab(next: "group" | "solo") {
    const query = Object.fromEntries(page.url.searchParams);
    delete query.tab;
    navigate(query, next);
  }
  function choose(value: string) {
    if (value === "pick") navigate({ players: pickedIds.join(",") });
    else navigate({ group: value.slice("group:".length) });
  }
  /** Adds or removes a picked player, keeping at least one and at most five. */
  function toggle(id: string) {
    const next = pickedIds.includes(id)
      ? pickedIds.length > 1
        ? pickedIds.filter((p) => p !== id)
        : pickedIds
      : pickedIds.length < MAX_PICKED
        ? [...pickedIds, id]
        : pickedIds;
    navigate({ players: next.join(",") });
  }
  function refresh(staleOnly = true) {
    if (document.visibilityState !== "hidden" && ids.length)
      void controller.refreshPlayers(ids, {
        staleOnly,
        scope: staleOnly ? "quest-plan-view" : undefined,
      });
  }
  onMount(() => {
    mounted = true;
    return startVisibleRefresh(() => refresh());
  });
  $effect(() => {
    syncKey;
    if (mounted) untrack(() => refresh());
    return () => controller.cancelRefreshScope("quest-plan-view");
  });

  const questOf = (plan: PlanQuest) =>
    plan.id ? BY_ID.get(plan.id) : undefined;
  const href = (plan: PlanQuest) =>
    plan.id && BY_ID.has(plan.id) ? questPath(plan.id) : wikiHref(plan.title);
  const questHref = (name: string) => {
    const quest = BY_NAME.get(name);
    return quest ? questPath(quest.id) : wikiHref(name);
  };
  const skillIcon = (skill: string) =>
    skillByName(skill)?.icon ?? `${skill}.png`;
  const VERDICT: Record<
    GroupVerdict,
    { tone: "ok" | "bad" | "info" | "warn" | "neutral"; label: string }
  > = {
    done: { tone: "ok", label: "Done by everyone" },
    split: { tone: "bad", label: "Done by only some" },
    ready: { tone: "info", label: "Ready together" },
    waiting: { tone: "warn", label: "Waiting on someone" },
    unknown: { tone: "neutral", label: "Can't tell yet" },
  };
  const STATE_LABEL: Record<MemberQuestState["kind"], string> = {
    done: "Done",
    started: "Started",
    ready: "Ready",
    blocked: "Not ready",
    unknown: "No data",
  };
  const STATE_ICON = {
    done: Check,
    started: Hourglass,
    ready: Play,
    blocked: TriangleAlert,
    unknown: Minus,
  };
  function tally(plans: PlanQuest[]) {
    const verdicts = plans.map((plan) => groupVerdict(statesFor(plan)));
    const of = (v: GroupVerdict) => verdicts.filter((x) => x === v).length;
    return {
      done: of("done"),
      split: of("split"),
      ready: of("ready"),
      waiting: of("waiting"),
      total: plans.length,
    };
  }
  /** Who has and hasn't finished a split group quest, by name. */
  function splitNames(row: MemberQuestState[]) {
    const done = players.filter((_, i) => row[i]?.kind === "done");
    const rest = players.filter((_, i) => row[i]?.kind !== "done");
    return {
      done: done.map((p) => p.name),
      rest: rest.map((p) => p.name),
    };
  }
  /** The verdict chip; a split names who is ahead so it reads at a glance. */
  function verdictChip(row: MemberQuestState[]) {
    const verdict = groupVerdict(row);
    if (verdict === "ready" && row.some((s) => s.kind === "started"))
      return { tone: "info" as const, label: "Ready or started" };
    if (verdict !== "split") return VERDICT[verdict];
    const { done } = splitNames(row);
    return {
      tone: "bad" as const,
      label:
        done.length === 1
          ? `Only ${done[0]} done`
          : `${done.length} of ${players.length} done`,
    };
  }
  /** Group quests that some players finished without the rest, across every section. */
  let splits = $derived(
    GROUP_PLANS.filter((plan) => groupVerdict(statesFor(plan)) === "split").map(
      (plan) => ({ plan, ...splitNames(statesFor(plan)) }),
    ),
  );
  /**
   * A quest row's players: those not blocked one by one, and blocked players grouped
   * by identical reasons, so a shared blocker is listed once.
   */
  function rowGroups(row: MemberQuestState[]) {
    const blocked = new Map<string, number[]>();
    const others: number[] = [];
    row.forEach((s, i) => {
      if (s.kind !== "blocked") return others.push(i);
      const key = JSON.stringify([s.levels, s.quests]);
      blocked.set(key, [...(blocked.get(key) ?? []), i]);
    });
    return { others, blocked: [...blocked.values()] };
  }
  /** Group quest rows whose blockers are unfolded, by quest title. */
  const open = new SvelteSet<string>();
  const toggleRow = (title: string) =>
    open.has(title) ? open.delete(title) : open.add(title);
  const missingCount = (s: MemberQuestState) =>
    s.kind === "blocked" ? s.levels.length + s.quests.length || 1 : 0;
  /** Share of a total as a CSS width. */
  const pct = (n: number, total: number) => `${total ? (n / total) * 100 : 0}%`;
</script>

{#snippet badge(state: MemberQuestState, size = 12)}
  {@const Icon = STATE_ICON[state.kind]}
  <span class="state-badge state-{state.kind}" title={STATE_LABEL[state.kind]}
    ><Icon {size} aria-hidden="true" /></span
  >
{/snippet}

{#snippet levelChips(levels: Blockers["levels"])}
  {#each levels as level (level.skill)}
    <span class="req" title={`${level.skill}: ${level.have} of ${level.need}`}
      ><GameArt file={skillIcon(level.skill)} size={18} /><span class="num"
        ><span class="have">{level.have}</span><span class="need"
          >/{level.need}</span
        ></span
      ></span
    >
  {/each}
{/snippet}

{#snippet questChips(quests: string[])}
  {#each quests as name (name)}
    <a class="req req-quest" href={questHref(name)} title={"Finish " + name}
      ><GameArt
        file={BY_NAME.get(name)?.icon ?? "Quest.png"}
        size={18}
      />{name}</a
    >
  {/each}
{/snippet}

{#snippet reasons(state: MemberQuestState, rowTitle: string)}
  {#if state.kind === "blocked"}
    {@const series = rowTitle.match(/^[^:]+: /)?.[0]}
    <span class="reqs">
      {#each state.levels as level (level.skill)}
        <span
          class="req"
          title={`${level.skill}: ${level.have} of ${level.need}`}
          ><GameArt file={skillIcon(level.skill)} size={18} /><span class="num"
            ><span class="have">{level.have}</span><span class="need"
              >/{level.need}</span
            ></span
          ></span
        >
      {/each}
      {#each state.quests as name (name)}
        <a class="req req-quest" href={questHref(name)} title={"Finish " + name}
          ><GameArt
            file={BY_NAME.get(name)?.icon ?? "Quest.png"}
            size={18}
          />{series && name.startsWith(series)
            ? name.slice(series.length)
            : name}</a
        >
      {/each}
      {#if state.later}
        <span class="req" title={"Then: " + state.later.join(", ")}
          >+{state.later.length} after</span
        >
      {/if}
      {#if !state.levels.length && !state.quests.length}
        <span class="req">Jagex says requirements not met</span>
      {/if}
    </span>
  {/if}
{/snippet}

{#snippet questTitle(
  plan: PlanQuest,
  quest: QuestRecord | undefined,
  note?: string,
)}
  <a class="quest-id" href={href(plan)} title={note}>
    <span class="quest-icon"
      ><GameArt file={quest?.icon ?? "Quest.png"} size={30} /></span
    >
    <span class="quest-text">
      <strong>{plan.title}</strong>
      <span class="meta"
        >{#if quest}<i
            class="diff"
            style:background={difficultyColor(quest.difficulty)}
          ></i>{quest.difficulty}{:else}Not in Compass yet{/if}{#if note}<span
            class="note">· {note}</span
          >{/if}</span
      >
    </span>
  </a>
{/snippet}

<div class="quest-plan-page page-enter">
  <PageHeading
    title="Group quests"
    subtitle="{GROUP_PLANS.length} group · {SOLO_PLANS.length} solo"
  />

  {#if candidates.length || groups.length}
    <section class="rule-banner" aria-labelledby="rule-title">
      <h2 id="rule-title">Solo questing is allowed, except for these</h2>
      <ul class="rules">
        {#each RULES as rule (rule.title)}
          <li class="rule">
            <GameArt file={rule.icon} size={24} />
            <span
              ><strong>{rule.title}</strong><span class="caption"
                >{rule.count} quests</span
              ></span
            >
          </li>
        {/each}
      </ul>
      <p class="banner-copy">
        Everything else is solo: skill unlocks, Necromancy training and the
        middle of storylines. Do any together when it sounds fun. Prepare for
        group quests on your own, but stop before starting one.
      </p>
    </section>

    <div class="sources">
      {#if groups.length}
        <FilterSelect
          label="Check quests for"
          marks={false}
          value={picking ? "pick" : "group:" + group?.id}
          options={[
            ...groups.map((g) => ({ value: "group:" + g.id, label: g.name })),
            { value: "pick", label: "Pick players" },
          ]}
          onChange={choose}
        />
      {/if}
      {#if picking}
        <div class="roster" role="group" aria-label="Players to check">
          <ul>
            {#each candidates as profile (profile.id)}
              {@const slot = pickedIds.indexOf(profile.id)}
              <li>
                <button
                  type="button"
                  class="roster-chip"
                  class:picked={slot !== -1}
                  style:--player={slot !== -1 ? playerColour(slot) : undefined}
                  aria-pressed={slot !== -1}
                  onclick={() => toggle(profile.id)}
                >
                  <GameArt file={accountBadge(profile.kind)} size={24} />
                  {profile.name}
                </button>
              </li>
            {/each}
          </ul>
          <span class="caption">Pick up to {MAX_PICKED}</span>
        </div>
      {/if}
    </div>

    <div class="member-cards">
      {#each players as player, i (player.name)}
        {@const state = player.profile ? $sync[player.profile.id] : undefined}
        <article class="member-card" style:--player={playerColour(i)}>
          <div class="member-heading">
            <PlayerPortrait name={player.name} size={52} />
            <div>
              <h3>{player.name}</h3>
              {#if !player.profile}<StatusChip
                  tone="neutral"
                  label="Not loaded"
                />
              {:else if isSyncBusy(state)}<StatusChip
                  tone="info"
                  label="Loading quests…"
                />
              {:else if !player.profile.questProgress}<StatusChip
                  tone="neutral"
                  label="No public quest data"
                />
              {:else if isSnapshotStale(player.profile, state)}<StatusChip
                  tone="warn"
                  label="Showing last saved data"
                />
              {/if}
            </div>
          </div>
          {#if player.profile?.questProgress}
            {@const groupDone = count(GROUP_PLANS, i, ["done"])}
            {@const groupReady = count(GROUP_PLANS, i, ["ready", "started"])}
            {@const soloDone = count(SOLO_PLANS, i, ["done"])}
            <dl class="member-stats">
              <div>
                <dt>
                  <GameArt file="Group_Ironman_badge.png" size={18} />Group
                  quests
                </dt>
                <dd>
                  <strong>{groupDone}</strong>/{GROUP_PLANS.length} done ·
                  {groupReady} ready or started
                </dd>
                <span class="bar"
                  ><i
                    class="bar-done"
                    style:width={pct(groupDone, GROUP_PLANS.length)}
                  ></i><i
                    class="bar-ready"
                    style:width={pct(groupReady, GROUP_PLANS.length)}
                  ></i></span
                >
              </div>
              <div>
                <dt><GameArt file="Quest.png" size={18} />Solo must-dos</dt>
                <dd><strong>{soloDone}</strong>/{SOLO_PLANS.length} done</dd>
                <span class="bar"
                  ><i
                    class="bar-done"
                    style:width={pct(soloDone, SOLO_PLANS.length)}
                  ></i></span
                >
              </div>
            </dl>
          {:else}
            <p class="caption">
              No public quest data yet, so this player's quests show No data. A
              private Adventurer's Log hides quests.
            </p>
          {/if}
        </article>
      {/each}
    </div>
    <div class="player-actions">
      <Button disabled={busy || !ids.length} onclick={() => refresh(false)}
        ><RefreshCw size={16} aria-hidden="true" />{busy
          ? "Refreshing…"
          : "Refresh quests"}</Button
      >
      {#if !picking && group && players.some((p) => !p.profile)}
        <Button
          disabled={busy}
          onclick={() => void controller.importGroupMembers(group!.id)}
          >Load missing players</Button
        >
      {/if}
    </div>

    <div class="plan-tabs" role="tablist" aria-label="Quest lists">
      <button
        type="button"
        role="tab"
        id="plan-tab-group"
        aria-controls="plan-panel"
        aria-selected={tab === "group"}
        onclick={() => chooseTab("group")}
        ><GameArt file="Group_Ironman_helm.png" size={24} />Do together<span
          class="tab-count">{GROUP_PLANS.length}</span
        >{#if splits.length}<span class="tab-split"
            >{splits.length}{" "}<span class="split-long"
              >done by only some</span
            ><span class="split-short">split</span></span
          >{/if}</button
      ><button
        type="button"
        role="tab"
        id="plan-tab-solo"
        aria-controls="plan-panel"
        aria-selected={tab === "solo"}
        onclick={() => chooseTab("solo")}
        ><GameArt file="Antique_lamp.png" size={24} />Solo<span
          class="tab-count">{SOLO_PLANS.length}</span
        ></button
      >
    </div>
    <div
      id="plan-panel"
      class="plan-panel"
      role="tabpanel"
      aria-labelledby={tab === "group" ? "plan-tab-group" : "plan-tab-solo"}
    >
      {#if tab === "group"}
        {#if splits.length}
          <section class="split-alert" aria-labelledby="split-alert-title">
            <h3 id="split-alert-title">
              <TriangleAlert size={20} aria-hidden="true" />
              {splits.length === 1
                ? "1 group quest is done by only some of you"
                : `${splits.length} group quests are done by only some of you`}
            </h3>
            <ul>
              {#each splits as item (item.plan.title)}
                <li>
                  <a class="split-quest" href={href(item.plan)}
                    ><GameArt
                      file={questOf(item.plan)?.icon ?? "Quest.png"}
                      size={22}
                    />{item.plan.title}</a
                  >
                  <span class="split-who"
                    ><span class="who-done"
                      ><Check size={14} aria-hidden="true" />{item.done.join(
                        ", ",
                      )}</span
                    ><span class="who-rest"
                      >not yet: {item.rest.join(", ")}</span
                    ></span
                  >
                </li>
              {/each}
            </ul>
          </section>
        {/if}
        {#each GROUP_SECTIONS as section (section.id)}
          {@const t = tally(section.quests)}
          <GameWindow
            title={section.title}
            icon={section.icon}
            trailing={`${t.done}/${t.total} done` +
              (t.split ? ` · ${t.split} split` : "")}
          >
            <div class="section-head">
              <p>{section.why}</p>
              <div class="progress" aria-hidden="true">
                <i class="bar-done" style:width={pct(t.done, t.total)}></i><i
                  class="bar-split"
                  style:width={pct(t.split, t.total)}
                ></i><i class="bar-ready" style:width={pct(t.ready, t.total)}
                ></i>
              </div>
              <span class="legend"
                ><i class="dot bar-done"></i>{t.done} done
                {#if t.split}<i class="dot bar-split"></i><strong
                    class="split-count">{t.split} done by only some</strong
                  >{/if}
                <i class="dot bar-ready"></i>{t.ready}
                ready or started <i class="dot bar-waiting"></i>{t.waiting} waiting</span
              >
            </div>
            <ul class="group-rows">
              {#each section.quests as plan (plan.title)}
                {@const row = statesFor(plan)}
                {@const verdict = verdictChip(row)}
                {@const quest = questOf(plan)}
                {@const split = rowGroups(row)}
                {@const unlisted =
                  players.length > 0 &&
                  players.every((p) => p.profile?.questProgress) &&
                  row.every((s) => s.kind === "unknown")}
                {@const expandable = split.blocked.length > 0 || unlisted}
                {@const isOpen = expandable && open.has(plan.title)}
                <li class="verdict-{groupVerdict(row)}" class:open={isOpen}>
                  <div class="row-line">
                    {@render questTitle(plan, quest, plan.why)}
                    <div class="verdict">
                      {#if verdict.tone === "bad" || verdict.tone === "warn"}<StatusChip
                          tone={verdict.tone}
                          label={verdict.label}
                        />{:else}<span class="verdict-text tone-{verdict.tone}"
                          >{verdict.label}</span
                        >{/if}
                    </div>
                    {#snippet strip()}
                      {#each players as player, i (player.name)}
                        {@const s = row[i]}
                        <span
                          class="mini state-{s.kind}"
                          style:--player={playerColour(i)}
                          title={player.name + ": " + STATE_LABEL[s.kind]}
                        >
                          <span class="avatar"
                            ><PlayerPortrait
                              name={player.name}
                              size={30}
                            />{@render badge(s)}</span
                          >
                          <span class="sr-only">{player.name}:</span>
                          <span class="state-text"
                            >{s.kind === "blocked"
                              ? missingCount(s) + " missing"
                              : STATE_LABEL[s.kind]}</span
                          >
                        </span>
                      {/each}
                    {/snippet}
                    {#if expandable}
                      <button
                        type="button"
                        class="strip"
                        aria-expanded={isOpen}
                        onclick={() => toggleRow(plan.title)}
                        >{@render strip()}<ChevronDown
                          class="chevron"
                          size={18}
                          aria-hidden="true"
                        /></button
                      >
                    {:else}
                      <div class="strip">
                        {@render strip()}<span class="chevron-space"></span>
                      </div>
                    {/if}
                  </div>
                  {#if isOpen}
                    <div class="panel">
                      {#if plan.why}<p class="panel-note">
                          <GameArt
                            file="Lumbridge_lodestone_icon.png"
                            size={18}
                          />{plan.why}
                        </p>{/if}
                      {#if split.blocked.length}
                        <div
                          class="blocker-grid"
                          role="table"
                          aria-label={"What's missing for " + plan.title}
                        >
                          <div class="grid-head" role="row">
                            <span role="columnheader">Who</span>
                            <span role="columnheader">Levels to train</span>
                            <span role="columnheader"
                              >Quests to finish first</span
                            >
                          </div>
                          {#each split.blocked as who (who.join())}
                            {@const s = row[who[0]]}
                            {#if s.kind === "blocked"}
                              <div class="grid-row" role="row">
                                <span class="who" role="cell">
                                  <span class="faces">
                                    {#each who as i (i)}
                                      <span
                                        class="face"
                                        style:--player={playerColour(i)}
                                        ><PlayerPortrait
                                          name={players[i].name}
                                          size={24}
                                        /></span
                                      >
                                    {/each}
                                  </span>
                                  <span class="member-name"
                                    >{who.length > 1 &&
                                    who.length === players.length
                                      ? "Everyone"
                                      : who
                                          .map((i) => players[i].name)
                                          .join(", ")}</span
                                  >
                                </span>
                                <span class="reqs" role="cell"
                                  >{#if s.levels.length}{@render levelChips(
                                      s.levels,
                                    )}{:else}<span class="none">—</span
                                    >{/if}</span
                                >
                                <span class="reqs" role="cell"
                                  >{#if s.quests.length}{@render questChips(
                                      s.quests,
                                    )}{:else if !s.levels.length}<span
                                      class="req"
                                      >Jagex says requirements not met</span
                                    >{:else}<span class="none">—</span
                                    >{/if}</span
                                >
                              </div>
                            {/if}
                          {/each}
                        </div>
                      {/if}
                      {#if unlisted}
                        <p class="caption">
                          Jagex's quest log doesn't list this quest yet; check
                          it in-game.
                        </p>
                      {/if}
                    </div>
                  {/if}
                </li>
              {/each}
            </ul>
          </GameWindow>
        {/each}
      {:else}
        {#each SOLO_SECTIONS as section (section.id)}
          <GameWindow title={section.title} icon={section.icon}>
            <div class="section-head"><p>{section.why}</p></div>
            <div class="table-scroll">
              <table style:--players={players.length}>
                <thead>
                  <tr>
                    <th scope="col" class="quest-col">Quest</th>
                    {#each players as player, i (player.name)}
                      <th
                        scope="col"
                        style:--player={playerColour(i)}
                        class="player-col"
                      >
                        <span class="col-head"
                          ><PlayerPortrait
                            name={player.name}
                            size={26}
                          />{player.name}</span
                        >
                      </th>
                    {/each}
                  </tr>
                </thead>
                <tbody>
                  {#each section.quests as plan (plan.title)}
                    {@const row = statesFor(plan)}
                    <tr>
                      <th scope="row">
                        {@render questTitle(plan, questOf(plan))}
                        {#if plan.why}<span class="unlock">{plan.why}</span
                          >{/if}
                        {#if plan.after}<span class="after"
                            ><span>After group quest:</span
                            >{#each plan.after as id (id)}<a
                                class="req req-quest"
                                href={questPath(id)}
                                ><GameArt
                                  file={BY_ID.get(id)?.icon ?? "Quest.png"}
                                  size={18}
                                />{BY_ID.get(id)?.name ?? id}</a
                              >{/each}</span
                          >{/if}
                      </th>
                      {#each row as s, i (players[i].name)}
                        <td>
                          <div class="cell state-{s.kind}">
                            {#if s.kind === "blocked"}
                              {@render reasons(s, plan.title)}
                            {:else}
                              {@render badge(s, 14)}<span
                                >{STATE_LABEL[s.kind]}</span
                              >
                            {/if}
                          </div>
                        </td>
                      {/each}
                    </tr>
                  {/each}
                </tbody>
              </table>
            </div>
          </GameWindow>
        {/each}
      {/if}
    </div>
  {:else}
    <p class="empty-state">
      Add your Group Ironman on <a href="/groups">Group Ironman</a>, or look up
      public players on <a href="/players">Players</a>, to check who is ready
      for each quest.
    </p>
  {/if}
</div>

<style>
  .quest-plan-page {
    display: grid;
    gap: 20px;
    min-width: 0;
    --state-done: var(--good);
    --state-ready: var(--info);
    --state-started: var(--acct);
    --state-blocked: var(--warn);
    --state-unknown: var(--muted);
  }
  .quest-plan-page :global(.btn) {
    min-height: 44px;
  }
  .caption {
    color: var(--muted);
    font-size: var(--font-caption);
    margin: 0;
  }

  /* Rule banner, framed like the Group Ironman banner. */
  .rule-banner {
    padding-top: 20px;
    border-top: 1px solid var(--line);
  }
  .rule-banner h2 {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
  }
  .rules {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 210px), 1fr));
    gap: 0 24px;
    margin: 8px 0 0;
    padding: 0;
    list-style: none;
  }
  .rule {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 0;
    border-bottom: 1px solid var(--line);
  }
  .rule > span {
    display: grid;
  }
  .banner-copy {
    margin: 12px 0 0;
    color: var(--muted);
    font-size: var(--font-ui);
  }
  .verdict-text {
    font-size: var(--font-caption);
  }
  .verdict-text.tone-ok {
    color: var(--good);
  }
  .verdict-text.tone-info {
    color: var(--info);
  }
  .verdict-text.tone-neutral {
    color: var(--muted);
  }

  /* Player picker. */
  .sources {
    display: grid;
    gap: 12px;
  }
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
  .roster-chip {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 40px;
    padding: 4px 12px 4px 8px;
    color: var(--muted);
    font: inherit;
    font-size: var(--font-ui);
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 3px;
    cursor: pointer;
  }
  .roster-chip:hover {
    color: var(--text);
    border-color: var(--line-strong);
  }
  .roster-chip.picked {
    color: var(--text);
    background: var(--raised);
    border-color: var(--player);
  }

  /* Member cards. */
  .member-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr));
    gap: 12px;
  }
  .member-card {
    display: grid;
    align-content: start;
    gap: 12px;
    padding: 14px;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: var(--card);
  }
  .member-heading {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .member-heading h3 {
    margin: 0 0 4px;
    font-size: 15px;
    font-weight: 600;
    color: var(--text);
  }
  .member-stats {
    display: grid;
    gap: 10px;
    margin: 0;
  }
  .member-stats > div {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 4px 8px;
    align-items: center;
  }
  .member-stats dt {
    display: flex;
    align-items: center;
    gap: 6px;
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .member-stats dd {
    margin: 0;
    font: 400 var(--font-ui) var(--font-mono);
  }
  .member-stats .bar {
    grid-column: 1 / -1;
  }
  .bar,
  .progress {
    display: flex;
    height: 6px;
    overflow: hidden;
    border-radius: 2px;
    background: var(--raised);
  }
  .bar-done {
    background: var(--state-done);
  }
  .bar-ready {
    background: var(--state-ready);
  }
  .bar-waiting {
    background: var(--state-blocked);
  }
  .bar-split {
    background: var(--bad);
  }
  .split-count {
    color: var(--bad);
  }
  /* Summary of group quests some players finished without the rest. */
  .split-alert {
    display: grid;
    gap: 10px;
    padding: 14px 16px;
    border: 1px solid var(--bad);
    border-radius: 4px;
  }
  .split-alert h3 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    color: var(--bad);
    font-size: 15px;
    font-weight: 600;
  }
  .split-alert ul {
    display: grid;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .split-alert li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 14px;
  }
  .split-quest {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-width: 220px;
    color: var(--acct);
    font-weight: 500;
    text-decoration: none;
  }
  .split-quest:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .split-who {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 14px;
    font-size: var(--font-caption);
  }
  .who-done {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: var(--state-done);
    font-weight: 500;
  }
  .who-rest {
    color: var(--text);
  }
  .player-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 16px;
    margin-top: -6px;
  }

  /* Section headings and windows. */
  /* Group and solo tabs, styled like the Quest page's tabs. */
  .plan-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 24px;
    margin-top: 8px;
    border-bottom: 1px solid var(--line);
  }
  .plan-tabs > button {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 40px;
    padding: 0;
    background: none;
    border: 0;
    border-bottom: 2px solid transparent;
    color: var(--muted);
    font: 400 14px/1 var(--font-sans);
    cursor: pointer;
  }
  .plan-tabs > button:hover {
    color: var(--text);
  }
  .plan-tabs > button[aria-selected="true"] {
    color: var(--text);
    border-bottom-color: var(--acc);
  }
  .plan-tabs > button:focus-visible {
    outline: 2px solid var(--acc);
    outline-offset: -2px;
  }
  .tab-count {
    color: var(--faint);
    font: 400 var(--font-caption) var(--font-mono);
  }
  .tab-split {
    color: var(--bad);
    font: 400 var(--font-caption) var(--font-sans);
  }
  .plan-panel {
    display: grid;
    gap: 20px;
    min-width: 0;
  }
  .section-head {
    display: grid;
    gap: 8px;
    padding: 12px 16px 6px;
  }
  .section-head p {
    margin: 0;
    color: var(--muted);
    font-size: var(--font-ui);
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 6px;
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .dot {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 2px;
    margin-left: 6px;
  }
  .dot:first-child {
    margin-left: 0;
  }

  /* Quest identity: icon tile, name, difficulty. */
  .quest-id {
    display: flex;
    align-items: center;
    gap: 10px;
    color: inherit;
    text-decoration: none;
  }
  .quest-icon {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
  }
  .quest-text {
    display: grid;
    gap: 1px;
  }
  .quest-text strong {
    color: var(--text);
    font-weight: 500;
  }
  .quest-id:hover strong {
    text-decoration: underline;
    text-underline-offset: 4px;
  }
  .meta {
    display: flex;
    align-items: center;
    gap: 6px;
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .diff {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 2px;
  }
  .unlock {
    display: block;
    margin: 4px 0 0 42px;
    color: var(--text);
    font-size: var(--font-caption);
  }

  /* Group quest rows. */
  .group-rows {
    list-style: none;
    margin: 0;
    padding: 4px 16px 12px;
  }
  .group-rows li {
    border-bottom: 1px solid var(--line);
  }
  /* One fixed-height line per quest; blockers unfold below on demand. */
  .row-line {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 190px auto;
    align-items: center;
    gap: 8px 16px;
    min-height: 64px;
    padding: 8px 0;
  }
  .row-line .quest-id {
    min-width: 0;
  }
  .row-line .quest-text,
  .row-line .meta {
    min-width: 0;
  }
  .row-line .meta {
    white-space: nowrap;
    overflow: hidden;
  }
  .note {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .strip {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 14px;
    min-height: 44px;
    padding: 4px 8px;
    color: inherit;
    font: inherit;
    background: none;
    border: 1px solid transparent;
    border-radius: 3px;
  }
  button.strip {
    cursor: pointer;
  }
  button.strip:hover,
  li.open button.strip {
    background: var(--raised);
  }
  button.strip:focus-visible {
    outline: 2px solid var(--acc);
    outline-offset: 2px;
  }
  .mini {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 104px;
  }
  .mini.state-done .state-text {
    color: var(--state-done);
  }
  .mini.state-ready .state-text {
    color: var(--state-ready);
  }
  .mini.state-started .state-text {
    color: var(--state-started);
  }
  .mini.state-blocked .state-text {
    color: var(--state-blocked);
  }
  .mini.state-unknown .state-text {
    color: var(--state-unknown);
  }
  .strip :global(.chevron) {
    flex: none;
    color: var(--muted);
    transition: transform 150ms ease;
  }
  /* Keeps portraits in rows that can't unfold in line with rows that can. */
  .chevron-space {
    flex: none;
    width: 18px;
  }
  li.open .strip :global(.chevron) {
    transform: rotate(180deg);
  }
  .group-rows li:last-child {
    border-bottom: 0;
  }
  /* A long player name wraps inside the fixed verdict column instead of spilling into the portraits. */
  .row-line .verdict {
    min-width: 0;
  }
  .row-line .verdict :global(.status-chip) {
    max-width: 100%;
    white-space: normal;
    overflow-wrap: anywhere;
  }
  /* The unfolded panel: an inset well holding a three-column blocker table. */
  .panel {
    display: grid;
    gap: 10px;
    margin: 0 0 12px;
    padding: 12px 14px;
    background: var(--raised);
    border-radius: 4px;
  }
  .panel-note {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    color: var(--text);
    font-size: var(--font-caption);
  }
  .blocker-grid {
    display: grid;
    grid-template-columns: minmax(150px, max-content) minmax(0, auto) minmax(
        0,
        1fr
      );
    column-gap: 18px;
  }
  .grid-head,
  .grid-row {
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: subgrid;
    align-items: center;
  }
  .grid-head {
    padding-bottom: 6px;
    color: var(--muted);
    font-size: var(--font-caption);
    border-bottom: 1px solid var(--line);
  }
  .grid-row {
    padding: 8px 0;
  }
  .grid-row + .grid-row {
    border-top: 1px solid var(--line);
  }
  .who {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .faces {
    display: flex;
  }
  .face {
    display: inline-flex;
    border-radius: 4px;
    outline: 2px solid var(--player);
  }
  .face + .face {
    margin-left: 6px;
  }
  .none {
    color: var(--muted);
  }
  .member-name {
    flex: none;
    color: var(--muted);
    font-size: var(--font-caption);
    font-weight: 500;
  }
  .state-text {
    font-size: var(--font-caption);
  }
  .avatar {
    position: relative;
    display: inline-flex;
    flex: none;
    border-radius: 4px;
    outline: 2px solid var(--player);
  }
  .state-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    border-radius: 3px;
    color: var(--bg);
  }
  .avatar .state-badge {
    position: absolute;
    right: -6px;
    bottom: -6px;
    outline: 2px solid var(--card);
  }
  .state-badge.state-done {
    background: var(--state-done);
  }
  .state-badge.state-ready {
    background: var(--state-ready);
  }
  .state-badge.state-started {
    background: var(--state-started);
  }
  .state-badge.state-blocked {
    background: var(--state-blocked);
  }
  .state-badge.state-unknown {
    background: var(--edge);
  }

  /* Requirement chips: a skill or quest icon with what's missing. */
  .reqs {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    min-width: 0;
  }
  .req {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: 26px;
    padding: 2px 8px 2px 4px;
    border-radius: 3px;
    background: var(--raised);
    color: var(--text);
    font-size: var(--font-caption);
    white-space: nowrap;
  }
  .req .num {
    display: inline-flex;
    font-family: var(--font-mono);
  }
  .req .have {
    color: var(--warn);
  }
  .req .need {
    color: var(--muted);
  }
  .req-quest {
    color: var(--acct);
    text-decoration: none;
    white-space: normal;
  }
  .req-quest:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  /* Solo table. */
  .table-scroll {
    overflow-x: auto;
    padding: 4px 16px 12px;
  }
  /* Fixed layout so every section's table shares the same column widths, whatever its rows hold. */
  table {
    width: 100%;
    min-width: calc(var(--quest-min, 230px) + var(--players, 1) * 130px);
    table-layout: fixed;
    border-collapse: collapse;
  }
  .quest-col {
    width: 55%;
  }
  thead th {
    padding: 8px 10px 8px 0;
    text-align: left;
    color: var(--muted);
    font-size: var(--font-caption);
    font-weight: 400;
    border-bottom: 1px solid var(--line);
  }
  .player-col {
    color: var(--text);
  }
  .col-head {
    display: flex;
    align-items: center;
    gap: 8px;
    white-space: nowrap;
  }
  tbody th {
    padding: 10px 16px 10px 0;
    text-align: left;
    font-weight: 400;
  }
  tbody td {
    padding: 10px 10px 10px 0;
    vertical-align: middle;
  }
  tbody tr {
    border-bottom: 1px solid var(--line);
  }
  tbody tr:last-child {
    border-bottom: 0;
  }
  .cell {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: var(--font-caption);
  }
  .cell.state-done {
    color: var(--state-done);
  }
  .cell.state-ready {
    color: var(--state-ready);
  }
  .cell.state-started {
    color: var(--state-started);
  }
  .cell.state-unknown {
    color: var(--state-unknown);
  }
  .after {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 6px;
    margin: 6px 0 0 42px;
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .empty-state {
    margin: 0;
    color: var(--muted);
  }
  @media (max-width: 1100px) {
    .row-line {
      grid-template-columns: minmax(0, 1fr) auto;
    }
    .row-line .strip {
      grid-column: 1 / -1;
      justify-content: flex-start;
    }
  }
  @media (max-width: 640px) {
    /* Stack each blocker row: who, then its chips. */
    .blocker-grid,
    .grid-row {
      display: grid;
      grid-template-columns: 1fr;
      row-gap: 6px;
    }
    .grid-head {
      display: none;
    }
  }
  @media (max-width: 760px) {
    .row-line {
      grid-template-columns: 1fr;
    }
    /* No hover on a phone, so the whole note has to be on screen. */
    .row-line .meta {
      flex-wrap: wrap;
      white-space: normal;
    }
    .note {
      min-width: 0;
    }
    .strip {
      flex-wrap: wrap;
      gap: 10px;
    }
    .mini {
      width: auto;
    }
  }
  @media (max-width: 760px) {
    table {
      --quest-min: 170px;
    }
    .unlock,
    .after {
      margin-left: 0;
    }
  }
  .split-short {
    display: none;
  }
  @media (max-width: 640px) {
    /* Both tabs share one row on a phone. */
    .plan-tabs {
      flex-wrap: nowrap;
    }
    .plan-tabs > button {
      flex: 1 1 0;
      min-width: 0;
      justify-content: center;
      gap: 6px;
      padding: 0 6px;
      font-size: 0.9rem;
      white-space: nowrap;
    }
    .plan-tabs > button > :global(:first-child),
    .tab-count {
      display: none;
    }
    .split-long {
      display: none;
    }
    .split-short {
      display: inline;
    }
  }
</style>
