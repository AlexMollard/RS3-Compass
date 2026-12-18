<script lang="ts">
  import {
    Clock,
    Hourglass,
    Play,
    TriangleAlert,
    Users,
    X,
  } from "@lucide/svelte";
  import {
    QUESTS,
    skillByName,
    type Profile,
    type QuestRecord,
  } from "../../data";
  import { QUICK_GUIDES } from "../../questsImported";
  import { wikiHref } from "../../wiki";
  import { questTitleKey } from "../playerProgress";
  import { questGaps, type QuestGap } from "../groupProgress";
  import {
    memberQuestState,
    type Blockers,
    type MemberQuestState,
  } from "../questPlanStatus";
  import {
    DIFFICULTIES,
    bestNextStep,
    filterQuests,
    guideQuests,
    overlapCounts,
    overlapOf,
    questLines,
    togetherQuests,
    type MembersFilter,
    type NextStep,
    type OverlapSet,
    type QuestFilters,
    type QuestSort,
  } from "../questCompare";
  import { playerColour } from "../playerColours";
  import { skillPath } from "../navigation";
  import { xpForLevel } from "../xpLevels";
  import ChoiceStrip from "./ChoiceStrip.svelte";
  import FilterSelect from "./FilterSelect.svelte";
  import GameArt from "./GameArt.svelte";
  import GameWindow from "./GameWindow.svelte";
  import SearchField from "./SearchField.svelte";

  let { profiles, labels }: { profiles: Profile[]; labels: string[] } =
    $props();
  const uid = $props.id();

  /** Quests shown per status group until a column is expanded. */
  const GROUP_LIMIT = 5;
  /** Rows per "Do together next" list, and table rows, until expanded. */
  const TOGETHER_LIMIT = 3;
  const GUIDE_LIMIT = 6;
  const TABLE_LIMIT = 40;
  const QUEST_PAGES = new Map(
    QUESTS.map((q) => [questTitleKey(q.name), q.wiki]),
  );
  /** A Hiscores quest title's Wiki quick guide, or its Wiki page when it has none. */
  function questGuide(title: string) {
    const page = QUEST_PAGES.get(questTitleKey(title)) ?? title;
    return wikiHref(
      QUICK_GUIDES.has(page.replaceAll(" ", "_"))
        ? page + "/Quick guide"
        : page,
    );
  }
  const CATALOGUE = new Map(QUESTS.map((q) => [questTitleKey(q.name), q]));
  const BY_ID = new Map(QUESTS.map((q) => [q.id, q]));
  const catalogued = (title: string) => CATALOGUE.get(questTitleKey(title));
  const skillIcon = (skill: string) =>
    skillByName(skill)?.icon ?? `${skill}.png`;
  /** Status groups in a player's column, in reading order; the icons match Group quests. */
  const QUEST_GROUPS = [
    { kind: "ready", label: "Ready now", icon: Play },
    { kind: "started", label: "Started", icon: Hourglass },
    { kind: "blocked", label: "Needs requirements", icon: TriangleAlert },
  ] as const;
  type QuestRow = {
    gap: QuestGap;
    quest?: QuestRecord;
    state: MemberQuestState;
  };
  /** Not-started quests that are neither ready nor blocked (no catalogue entry) sit with blocked. */
  const groupOf = (s: MemberQuestState) =>
    s.kind === "ready" || s.kind === "started" ? s.kind : "blocked";
  const qpTotal = (rows: QuestRow[]) =>
    rows.reduce((sum, { gap }) => sum + gap.questPoints, 0);
  const OVERLAP: { set: OverlapSet; label: string }[] = [
    { set: "all", label: "Done by all" },
    { set: "some", label: "Some of you" },
    { set: "none", label: "Nobody" },
  ];
  const compact = new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  });
  const names = (indexes: number[]) =>
    indexes.map((i) => profiles[i].name).join(", ");
  const plural = (n: number, one: string, many = one + "s") =>
    `${n} ${n === 1 ? one : many}`;

  let withData = $derived(
    profiles.flatMap((p, i) => (p.questProgress?.records ? [i] : [])),
  );
  let lines = $derived(questLines(profiles));
  let gaps = $derived(questGaps(profiles));
  const stateOf = (title: string, profile: Profile) =>
    memberQuestState({ title }, catalogued(title), profile, BY_ID);
  /** states[q][i]: player i's standing on lines[q]; undefined for players without quest data. */
  let states = $derived(
    lines?.map((line) =>
      profiles.map((p, i) =>
        withData.includes(i) ? stateOf(line.title, p) : undefined,
      ),
    ) ?? [],
  );
  let overlap = $derived(lines ? overlapCounts(lines, withData) : undefined);
  let together = $derived(
    lines ? togetherQuests(lines, states, withData) : undefined,
  );
  let guides = $derived(lines ? guideQuests(lines, states, withData) : []);
  let withoutQuests = $derived(
    lines
      ? profiles.filter((_, i) => !withData.includes(i)).map((p) => p.name)
      : [],
  );

  let cards = $derived.by(() => {
    const points = withData.map((i) => profiles[i].questProgress!.questPoints);
    const top = Math.max(0, ...points);
    const tied = points.every((p) => p === top);
    return withData.map((i, k) => {
      const records = profiles[i].questProgress!.records;
      return {
        i,
        profile: profiles[i],
        points: points[k],
        share: top ? points[k] / top : 0,
        leads: !tied && points[k] === top,
        behind: top - points[k],
        done: records.filter((r) => r.status === "COMPLETED").length,
        started: records.filter((r) => r.status === "STARTED").length,
      };
    });
  });

  let filters = $state<QuestFilters>({
    search: "",
    members: "all",
    difficulty: "",
    sort: "qp",
  });
  let view = $state<"player" | "all">("player");
  let overlapSet = $state<OverlapSet>();
  let expanded = $state<Record<string, boolean>>({});
  const toggle = (key: string) => (expanded[key] = !expanded[key]);
  /** The By player columns already hold the "some of you" set, so a segment opens the table filtered to it. */
  function pickOverlap(set: OverlapSet) {
    overlapSet = overlapSet === set ? undefined : set;
    if (overlapSet) view = "all";
  }
  function pickView(next: string) {
    view = next as typeof view;
    if (view === "player") overlapSet = undefined;
  }

  let columns = $derived(
    profiles.flatMap((profile, i) => {
      const list = gaps?.[i];
      if (!list) return [];
      const rows: QuestRow[] = list.map((gap) => {
        const quest = catalogued(gap.title);
        return {
          gap,
          quest,
          state: memberQuestState({ title: gap.title }, quest, profile, BY_ID),
        };
      });
      const shown = filterQuests(
        rows,
        (r) => ({
          title: r.gap.title,
          questPoints: r.gap.questPoints,
          members: r.gap.members,
          difficulty: r.quest?.difficulty,
        }),
        filters,
      );
      const groups = QUEST_GROUPS.map((g) => ({
        ...g,
        rows: shown.filter((r) => groupOf(r.state) === g.kind),
      })).filter((g) => g.rows.length);
      const step = bestNextStep(
        rows.map((r) => ({
          title: r.gap.title,
          questPoints: r.gap.questPoints,
          state: r.state,
        })),
      );
      return [{ profile, i, rows, shown, groups, step }];
    }),
  );

  let tableRows = $derived(
    lines
      ? filterQuests(
          lines
            .map((line, q) => ({ line, q }))
            .filter(
              ({ line }) =>
                !overlapSet || overlapOf(line, withData) === overlapSet,
            ),
          ({ line }) => ({
            ...line,
            difficulty: catalogued(line.title)?.difficulty,
          }),
          filters,
        )
      : [],
  );

  /** What closing a step costs: XP when the Hiscores publish the skill's XP, else levels. */
  function stepCost(profile: Profile, step: NextStep) {
    if (step.kind === "quest") {
      const kind = stateOf(step.name, profile).kind;
      return kind === "started"
        ? "Started"
        : kind === "ready"
          ? "Ready now"
          : "";
    }
    const xp = profile.statistics?.skills?.[step.skill]?.xp;
    if (xp === undefined) return plural(step.to - step.from, "level");
    return (
      compact.format(Math.max(0, xpForLevel(step.to) - xp)).toLowerCase() +
      " XP"
    );
  }
</script>

{#snippet questLink(title: string)}<a
    href={questGuide(title)}
    target="_blank"
    rel="noopener noreferrer">{title}</a
  >{/snippet}

{#snippet blockers(state: Blockers)}
  <span class="reqs">
    {#each state.levels as level (level.skill)}
      <span class="req" title={`${level.skill}: ${level.have} of ${level.need}`}
        ><GameArt file={skillIcon(level.skill)} size={14} /><span
          ><span class="have">{level.have}</span>/{level.need}</span
        ></span
      >
    {/each}
    {#each state.quests.slice(0, 2) as name (name)}<span
        class="req"
        title={"Finish " + name}>{name}</span
      >{/each}
    {#if state.quests.length > 2}<span
        class="req"
        title={state.quests.slice(2).join(", ")}
        >+{plural(state.quests.length - 2, "quest")}</span
      >{/if}
    {#if !state.levels.length && !state.quests.length}<span class="req"
        >Jagex says requirements not met</span
      >{/if}
  </span>
{/snippet}

{#snippet doneBy(indexes: number[])}
  {#if profiles.length > 2}
    <span class="done-by" title={"Done by " + names(indexes)}
      >{#each indexes as j (j)}<span style:--player={playerColour(j)}
          >{labels[j]}</span
        >{/each}</span
    >
  {:else}<span></span>{/if}
{/snippet}

{#snippet more(key: string, total: number, limit: number, controls: string)}
  {#if total > limit}<button
      type="button"
      class="show-all"
      aria-expanded={!!expanded[key]}
      aria-controls={controls}
      onclick={() => toggle(key)}
      >{expanded[key] ? "Show fewer" : `Show all ${total}`}</button
    >{/if}
{/snippet}

{#if lines && overlap && together}
  <GameWindow
    title="Quests at a glance"
    trailing={plural(lines.length, "quest") + " across your logs"}
  >
    <div class="glance">
      <div class="cards" data-player-cols>
        {#each cards as card (card.profile.id)}
          <div
            class="card"
            data-player-col={card.i}
            style:--player={playerColour(card.i)}
          >
            <div class="card-head">
              <strong>{card.profile.name}</strong>
              <span class="points">{card.points.toLocaleString("en")}</span
              ><span class="caption">QP</span>
            </div>
            <div class="meter" aria-hidden="true">
              <i style:width={card.share * 100 + "%"}></i>
            </div>
            <div class="card-foot">
              <span class="caption"
                >{card.done} done · {card.started} started</span
              >
              {#if card.leads}<span class="leads">Leads</span
                >{:else if card.behind}<span class="behind">−{card.behind}</span
                >{/if}
            </div>
          </div>
        {/each}
      </div>
      <div class="overlap">
        <div class="overlap-bar" aria-hidden="true">
          {#each OVERLAP as o (o.set)}
            {#if overlap[o.set]}<i
                class="seg-{o.set}"
                class:picked={overlapSet === o.set}
                style:flex={overlap[o.set]}
              ></i>{/if}
          {/each}
        </div>
        <div
          class="overlap-key"
          role="group"
          aria-label="Show quests in the table by who has done them"
        >
          {#each OVERLAP as o (o.set)}
            <button
              type="button"
              class="key"
              aria-label={`${o.label}: ${plural(overlap[o.set], "quest")}`}
              aria-pressed={overlapSet === o.set}
              disabled={!overlap[o.set]}
              onclick={() => pickOverlap(o.set)}
              ><i class="seg-{o.set}" aria-hidden="true"></i>{o.label}<b
                >{overlap[o.set]}</b
              ></button
            >
          {/each}
        </div>
      </div>
    </div>
  </GameWindow>

  <GameWindow
    title="Do together next"
    trailing="Quests none of you have finished"
  >
    <div class="together">
      {#if together.ready.length || together.waiting.length}
        <div class="together-lists">
          {#if together.ready.length}<div>
              <h3 class="group-head tone-ready">
                <Play size={12} aria-hidden="true" /><span
                  >Everyone can start now</span
                ><span class="count"
                  >{together.ready.length} · {together.ready.reduce(
                    (s, l) => s + l.questPoints,
                    0,
                  )} QP</span
                >
              </h3>
              <ul id={uid + "-ready"} class="rows">
                {#each expanded.ready ? together.ready : together.ready.slice(0, TOGETHER_LIMIT) as line (line.title)}
                  <li class="row">
                    <GameArt
                      file={catalogued(line.title)?.icon ?? "Quest.png"}
                      size={24}
                    />
                    <span class="quest-main"
                      >{@render questLink(line.title)}</span
                    >
                    <span class="caption"
                      >{catalogued(line.title)?.difficulty ?? ""}</span
                    >
                    <span class="qp">{line.questPoints} QP</span>
                  </li>
                {/each}
              </ul>
              {@render more(
                "ready",
                together.ready.length,
                TOGETHER_LIMIT,
                uid + "-ready",
              )}
            </div>{/if}
          {#if together.waiting.length}<div>
              <h3 class="group-head tone-started">
                <Clock size={12} aria-hidden="true" /><span
                  >Waiting on one of you</span
                ><span class="count"
                  >{together.waiting.length} · {together.waiting.reduce(
                    (s, w) => s + w.line.questPoints,
                    0,
                  )} QP</span
                >
              </h3>
              <ul id={uid + "-waiting"} class="rows">
                {#each expanded.waiting ? together.waiting : together.waiting.slice(0, TOGETHER_LIMIT) as w (w.line.title)}
                  <li class="row">
                    <GameArt
                      file={catalogued(w.line.title)?.icon ?? "Quest.png"}
                      size={24}
                    />
                    <span class="quest-main"
                      >{@render questLink(w.line.title)}<span class="who"
                        ><span
                          class="who-name"
                          style:--player={playerColour(w.player)}
                          >{profiles[w.player].name}</span
                        >{@render blockers(w.state)}</span
                      ></span
                    >
                    <span></span>
                    <span class="qp">{w.line.questPoints} QP</span>
                  </li>
                {/each}
              </ul>
              {@render more(
                "waiting",
                together.waiting.length,
                TOGETHER_LIMIT,
                uid + "-waiting",
              )}
            </div>{/if}
        </div>
      {:else}<p class="caption">
          No quest that none of you have done is open to all of you, or to all
          but one.
        </p>{/if}
      {#if guides.length}<div class="guides">
          <span class="guides-label"
            ><Users size={12} aria-hidden="true" />Can guide</span
          >
          {#each expanded.guides ? guides : guides.slice(0, GUIDE_LIMIT) as g (g.line.title)}
            <span class="guide">
              <GameArt
                file={catalogued(g.line.title)?.icon ?? "Quest.png"}
                size={18}
              />{@render questLink(g.line.title)}<span class="caption"
                >{#each g.doers as d, k (d)}{#if k}{", "}{/if}<span
                    style:color={playerColour(d)}>{profiles[d].name}</span
                  >{/each} → {names(g.ready)}</span
              >
            </span>
          {/each}
          {#if guides.length > GUIDE_LIMIT}<button
              type="button"
              class="show-all"
              aria-expanded={!!expanded.guides}
              onclick={() => toggle("guides")}
              >{expanded.guides
                ? "Show fewer"
                : `Show all ${guides.length}`}</button
            >{/if}
        </div>{/if}
    </div>
  </GameWindow>
{/if}

<GameWindow title="Quests to catch up on" icon="Quest.png">
  {#if lines}
    <div class="toolbar">
      <SearchField
        label="Search quests"
        placeholder="Search quests"
        value={filters.search}
        onChange={(v) => (filters.search = v)}
      />
      <FilterSelect
        label="Type"
        value={filters.members}
        options={[
          { value: "all", label: "All" },
          { value: "members", label: "Members" },
          { value: "f2p", label: "Free" },
        ]}
        onChange={(v) => (filters.members = v as MembersFilter)}
      />
      <FilterSelect
        label="Difficulty"
        value={filters.difficulty}
        options={[
          { value: "", label: "Any" },
          ...DIFFICULTIES.map((d) => ({ value: d, label: d })),
        ]}
        onChange={(v) => (filters.difficulty = v)}
      />
      <FilterSelect
        label="Sort"
        marks={false}
        value={filters.sort}
        options={[
          { value: "qp", label: "Quest points" },
          { value: "name", label: "Name" },
          { value: "difficulty", label: "Difficulty" },
        ]}
        onChange={(v) => (filters.sort = v as QuestSort)}
      />
      {#if overlapSet}<button
          type="button"
          class="overlap-chip"
          onclick={() => (overlapSet = undefined)}
          >{OVERLAP.find((o) => o.set === overlapSet)?.label}<X
            size={14}
            aria-label="Clear"
          /></button
        >{/if}
      <div class="view-switch">
        <ChoiceStrip
          variant="joined"
          legend="hidden"
          label="Quest view"
          name={uid + "-view"}
          value={view}
          choices={[
            { value: "player", label: "By player" },
            { value: "all", label: "All quests" },
          ]}
          onChange={pickView}
        />
      </div>
    </div>

    {#if view === "player"}
      <div class="quest-columns" data-player-cols>
        {#each columns as column (column.profile.id)}
          {@const all = expanded[column.profile.id]}
          {@const hidden = column.groups.some(
            (g) => g.rows.length > GROUP_LIMIT,
          )}
          <section
            class="catch-up"
            data-player-col={column.i}
            style:--player={playerColour(column.i)}
            aria-label={"Quests " + column.profile.name + " is missing"}
          >
            <div class="catch-up-head">
              <h3>{column.profile.name}</h3>
              <span class="caption"
                >Missing {column.rows.length} · {qpTotal(column.rows)} QP</span
              >
            </div>
            {#if column.step}
              {@const step = column.step}
              {@const cost = stepCost(column.profile, step)}
              <div class="step">
                <div class="step-head">
                  <span class="caption">Best next step</span><span class="opens"
                    >Opens {step.opens.length} · {step.questPoints} QP</span
                  >
                </div>
                <div class="step-what">
                  {#if step.kind === "skill"}
                    <GameArt file={skillIcon(step.skill)} size={18} />
                    {#if skillByName(step.skill)}<a
                        class="step-name"
                        href={skillPath(step.skill)}
                        >{step.skill} {step.from} → {step.to}</a
                      >{:else}<strong
                        >{step.skill} {step.from} → {step.to}</strong
                      >{/if}
                  {:else}
                    <GameArt
                      file={catalogued(step.name)?.icon ?? "Quest.png"}
                      size={18}
                    />
                    <a
                      class="step-name"
                      href={questGuide(step.name)}
                      target="_blank"
                      rel="noopener noreferrer">Finish {step.name}</a
                    >
                  {/if}
                  {#if cost}<span class="qp step-cost">{cost}</span>{/if}
                </div>
                <div class="step-opens">
                  {#each step.opens.slice(0, 4) as title (title)}<a
                      href={questGuide(title)}
                      target="_blank"
                      rel="noopener noreferrer"
                      {title}
                      aria-label={title}
                      ><GameArt
                        file={catalogued(title)?.icon ?? "Quest.png"}
                        size={24}
                      /></a
                    >{/each}
                  {#if step.opens.length > 4}<span class="caption"
                      >+{step.opens.length - 4}</span
                    >{/if}
                </div>
              </div>
            {/if}
            {#if column.rows.length}
              {#if column.groups.length}
                <div id={"quests-" + column.profile.id} class="status-groups">
                  {#each column.groups as g (g.kind)}
                    <div class="status-group">
                      <h4 class="group-head tone-{g.kind}">
                        <g.icon size={12} aria-hidden="true" /><span
                          >{g.label}</span
                        ><span class="count">{g.rows.length}</span>
                      </h4>
                      <ul class="rows">
                        {#each all ? g.rows : g.rows.slice(0, GROUP_LIMIT) as r (r.gap.title)}
                          <li class="row">
                            <GameArt
                              file={r.quest?.icon ?? "Quest.png"}
                              size={24}
                            />
                            <span class="quest-main">
                              {@render questLink(r.gap.title)}
                              {#if r.state.kind === "blocked"}{@render blockers(
                                  r.state,
                                )}
                              {:else if r.state.kind === "unknown"}<span
                                  class="reqs"
                                  ><span class="req">Not checked</span></span
                                >{/if}
                            </span>
                            {@render doneBy(r.gap.doneBy)}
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
                    onclick={() => toggle(column.profile.id)}
                    >{all
                      ? "Show fewer"
                      : `Show all ${column.shown.length}`}</button
                  >{/if}
              {:else}<p class="caption">
                  No quests match the search or filters.
                </p>{/if}
            {:else}<p class="caption">
                {profiles.length > 2
                  ? "Nothing the other players have done that they haven't."
                  : "Nothing the other player has done that they haven't."}
              </p>{/if}
          </section>
        {/each}
      </div>
    {:else}
      <div class="table-wrap">
        <table class="data-table quest-table">
          <thead>
            <tr>
              <th scope="col">Quest</th>
              {#each profiles as profile, i (profile.id)}<th
                  scope="col"
                  style:color={playerColour(i)}>{profile.name}</th
                >{/each}
              <th scope="col" class="num">QP</th>
            </tr>
          </thead>
          <tbody id={uid + "-table"}>
            {#each expanded.table ? tableRows : tableRows.slice(0, TABLE_LIMIT) as { line, q } (line.title)}
              {@const quest = catalogued(line.title)}
              <tr>
                <th scope="row">
                  <span class="table-quest"
                    ><GameArt
                      file={quest?.icon ?? "Quest.png"}
                      size={24}
                    /><span class="quest-main"
                      >{@render questLink(line.title)}<small class="caption"
                        >{[quest?.difficulty, line.members ? "Members" : "Free"]
                          .filter(Boolean)
                          .join(" · ")}</small
                      ></span
                    ></span
                  >
                </th>
                {#each profiles as profile, i (profile.id)}
                  {@const s = states[q][i]}
                  <td>
                    {#if !s}<span class="caption">No data</span>
                    {:else if s.kind === "done"}<span class="tone-done"
                        >Done</span
                      >
                    {:else if s.kind === "started"}<span class="tone-started"
                        >Started</span
                      >
                    {:else if s.kind === "ready"}<span class="tone-ready"
                        >Ready</span
                      >
                    {:else if s.kind === "blocked"}{@render blockers(s)}
                    {:else}<span class="caption">Not checked</span>{/if}
                  </td>
                {/each}
                <td class="num qp">{line.questPoints}</td>
              </tr>
            {:else}
              <tr
                ><td colspan={profiles.length + 2} class="caption"
                  >No quests match the search or filters.</td
                ></tr
              >
            {/each}
          </tbody>
        </table>
      </div>
      <div class="table-foot">
        {@render more("table", tableRows.length, TABLE_LIMIT, uid + "-table")}
      </div>
    {/if}
    {#if withoutQuests.length}<p class="side-copy">
        {withoutQuests.join(", ")}
        {withoutQuests.length === 1 ? "has" : "have"} no public quest data, so
        {withoutQuests.length === 1 ? "they are" : "they are all"} left out of quest
        differences.
      </p>{/if}
  {:else}
    <p class="side-copy">
      Quest differences need public quest data from at least two players. A
      private Adventurer's Log hides it.
    </p>
  {/if}
</GameWindow>

<style>
  .caption {
    margin: 0;
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .glance,
  .together {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 16px 20px 18px;
  }
  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
    gap: 12px;
  }
  .card {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 0;
    padding: 12px 16px;
    border-left: 3px solid var(--player);
    border-radius: 3px;
    background: var(--raised);
  }
  .card-head {
    display: flex;
    align-items: baseline;
    gap: 8px;
  }
  .card-head strong {
    color: var(--player);
    font-weight: 600;
  }
  .points {
    margin-left: auto;
    font: 500 1.375rem var(--font-mono);
    font-variant-numeric: tabular-nums;
  }
  .meter {
    height: 4px;
    border-radius: 2px;
    background: var(--bg);
  }
  .meter i {
    display: block;
    height: 100%;
    border-radius: 2px;
    background: var(--player);
  }
  .card-foot {
    display: flex;
    justify-content: space-between;
    gap: 8px;
  }
  .leads,
  .behind {
    font: 500 var(--font-caption) var(--font-mono);
  }
  .leads {
    color: var(--gold);
  }
  .behind {
    color: var(--muted);
    font-weight: 400;
  }
  .overlap {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  /* A picture of the split; the key below holds the labels and the filter buttons. */
  .overlap-bar {
    display: flex;
    gap: 2px;
    height: 10px;
    border-radius: 2px;
    overflow: hidden;
  }
  .overlap-bar i {
    min-width: 4px;
  }
  .overlap-bar i.picked {
    box-shadow: inset 0 0 0 2px var(--text);
  }
  .seg-all {
    background: var(--acct);
  }
  .seg-some {
    background: var(--muted);
  }
  .seg-none {
    background: var(--icon);
  }
  .overlap-key {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 8px;
  }
  .key {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 32px;
    padding: 0 10px;
    border: 1px solid transparent;
    border-radius: 16px;
    background: none;
    color: var(--muted);
    font: inherit;
    font-size: var(--font-caption);
    cursor: pointer;
  }
  .key i {
    width: 10px;
    height: 10px;
    border-radius: 2px;
  }
  .key b {
    color: var(--text);
    font: 500 var(--font-caption) var(--font-mono);
  }
  .key:hover:not(:disabled) {
    border-color: var(--line-strong);
    color: var(--text);
  }
  .key[aria-pressed="true"] {
    border-color: var(--acc);
    color: var(--acct);
  }
  .key:disabled {
    opacity: 0.5;
    cursor: default;
  }

  .together-lists {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 360px), 1fr));
    gap: 16px 40px;
  }
  .who {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 6px;
  }
  .who-name {
    color: var(--player);
    font-size: var(--font-caption);
  }
  .guides {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 10px;
    padding-top: 12px;
    border-top: 1px solid var(--line);
  }
  .guides-label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--hue-blue);
    font-size: var(--font-caption);
    font-weight: 600;
  }
  .guide {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    border-radius: 3px;
    background: var(--raised);
  }

  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 10px;
    padding: 14px 20px 0;
  }
  /* One 40px row: the house controls each bring their own height and margins. */
  .toolbar :global(.search-field) {
    width: min(100%, 220px);
    height: 40px;
  }
  .view-switch {
    margin-left: auto;
  }
  .toolbar :global(.filter-select) {
    align-self: center;
  }
  .view-switch :global(.choice-fieldset) {
    margin: 0;
  }
  /* Two short labels never overflow; auto here showed a stray scrollbar. */
  .view-switch :global(.choice-strip) {
    overflow: visible;
  }
  .view-switch :global(.choice-option) {
    min-height: 39px;
  }
  .overlap-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 40px;
    padding: 0 10px 0 12px;
    border: 1px solid var(--acc);
    border-radius: 3px;
    background: transparent;
    color: var(--acct);
    font: inherit;
    font-size: var(--font-ui);
    cursor: pointer;
  }

  /* One column per player, divided by rules; each topped with the player's colour. */
  .quest-columns {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
  }
  .catch-up {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
    padding: 16px 20px;
  }
  .catch-up + .catch-up {
    border-left: 1px solid var(--line);
  }
  .catch-up-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: 4px 12px;
    padding-bottom: 8px;
    border-bottom: 2px solid var(--player);
  }
  .catch-up h3 {
    margin: 0;
    font: 500 1.125rem var(--font-sans);
    color: var(--player);
  }
  .step {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px;
    border-radius: 3px;
    background: var(--raised);
  }
  .step-head,
  .step-what {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .step-head {
    justify-content: space-between;
  }
  .opens {
    color: var(--good);
    font-size: var(--font-caption);
  }
  .step-name {
    color: var(--text);
    font-weight: 600;
  }
  .step-name:hover {
    color: var(--acct);
  }
  .step-cost {
    margin-left: auto;
    width: auto;
  }
  .step-opens {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .status-groups {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .group-head {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0 0 2px;
    padding-bottom: 4px;
    border-bottom: 1px solid var(--line);
    font-size: var(--font-caption);
    font-weight: 600;
  }
  .group-head .count {
    margin-left: auto;
    color: var(--muted);
    font: 400 var(--font-caption) var(--font-mono);
  }
  .tone-ready {
    color: var(--good);
  }
  .tone-started {
    color: var(--warn);
  }
  .tone-blocked {
    color: var(--hue-red);
  }
  .tone-done {
    color: var(--gold);
  }
  .rows {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  /* Icon, quest, done-by, QP: a grid so tags and points line up down the column. */
  .row {
    display: grid;
    grid-template-columns: 24px minmax(0, 1fr) auto 3.5em;
    align-items: center;
    gap: 10px;
    padding: 5px 0;
  }
  .row + .row {
    border-top: 1px solid var(--line);
  }
  .quest-main {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  .quest-main a,
  .guide a {
    color: var(--acct);
    font-weight: 500;
    text-underline-offset: 4px;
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
    font-weight: 600;
  }
  .done-by {
    display: flex;
    gap: 3px;
  }
  .done-by span {
    color: var(--player);
    font: 500 var(--font-caption) var(--font-mono);
  }
  .qp {
    text-align: right;
    color: var(--muted);
    font: var(--font-caption) var(--font-mono);
    white-space: nowrap;
  }
  .show-all {
    align-self: flex-start;
    min-height: 32px;
    padding: 0;
    color: var(--acct);
    background: none;
    border: 0;
    font: inherit;
    font-weight: 500;
    cursor: pointer;
  }
  .show-all:hover {
    text-decoration: underline;
    text-underline-offset: 4px;
  }

  .table-wrap {
    overflow-x: auto;
    padding: 14px 20px 0;
  }
  .quest-table {
    min-width: 640px;
  }
  .quest-table th,
  .quest-table td {
    vertical-align: middle;
  }
  .table-quest {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 400;
  }
  .table-foot {
    padding: 4px 20px 12px;
  }
  .side-copy {
    margin: 0;
    padding: 12px 20px 14px;
    color: var(--muted);
    font-size: var(--font-ui);
  }
  /* styles.css grows .filter-select to a 44px touch target here; the rest of the row follows. */
  @media (max-width: 760px) {
    .toolbar :global(.search-field),
    .overlap-chip {
      height: 44px;
    }
    .view-switch :global(.choice-option) {
      min-height: 43px;
    }
  }
  @media (max-width: 640px) {
    .view-switch {
      margin-left: 0;
    }
  }
</style>
