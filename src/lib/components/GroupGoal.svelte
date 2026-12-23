<script lang="ts">
  import { ScrollText } from "@lucide/svelte";
  import { QUESTS, skillByName, type QuestRecord } from "../../data";
  import { ITEM_SOURCES } from "../../itemSourcesImported";
  import { REWARD_REFERENCES, SUPPLY_LINKS } from "../../questDetailsImported";
  import {
    goalPlan,
    nextStep,
    planText,
    suggestedGoals,
    supplyMakers,
    type LevelNeed,
    type NextQuest,
    type PlayerGoal,
  } from "../groupGoal";
  import type { TogetherMember } from "../groupTogether";
  import { supplyReferences } from "../inventorySlots";
  import { questPath } from "../navigation";
  import { playerColour } from "../playerColours";
  import { rosterLink } from "../rosterLink";
  import Button from "./Button.svelte";
  import ChoiceStrip from "./ChoiceStrip.svelte";
  import FallbackArt from "./FallbackArt.svelte";
  import GameArt from "./GameArt.svelte";
  import SearchField from "./SearchField.svelte";
  import StatusChip from "./StatusChip.svelte";

  let {
    members,
    goal,
    onPick,
  }: {
    members: TogetherMember[];
    /** A catalogue quest id, or "" for none. */
    goal: string;
    onPick: (id: string) => void;
  } = $props();

  const SHOWN = 4;
  const RESULTS = 8;
  const uid = $props.id();
  let query = $state("");
  let copied = $state("");

  let suggestions = $derived(suggestedGoals(members, QUESTS).slice(0, RESULTS));
  let results = $derived.by(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return words.length
      ? QUESTS.filter(
          (q) =>
            q.availability !== "removed" &&
            words.every((w) => q.name.toLowerCase().includes(w)),
        )
      : [];
  });
  let plan = $derived(goalPlan(members, goal, QUESTS));
  // The next one or two quests, the shared ones first.
  let upcoming = $derived(
    plan ? [...plan.together, ...plan.some].slice(0, 2) : [],
  );
  let supplies = $derived(
    upcoming.map(({ quest }) => ({
      quest,
      makers: supplyMakers(
        [...supplyReferences(quest, SUPPLY_LINKS, REWARD_REFERENCES).values()]
          .flat()
          .filter((ref) => ref.kind === "item")
          .map((ref) => ref.wiki),
        ITEM_SOURCES,
        members,
      ),
    })),
  );

  function pick(id: string) {
    query = "";
    onPick(id);
  }
  async function copy(what: "link" | "plan") {
    let text: string;
    if (what === "plan") text = planText(plan!);
    else {
      const url = new URL(location.href);
      url.searchParams.set("goal", goal);
      text = rosterLink(
        url.href,
        members.map((m) => m.name),
      );
    }
    try {
      await navigator.clipboard.writeText(text);
      copied = what;
    } catch {
      copied = "failed";
    }
    setTimeout(() => (copied = ""), 2000);
  }
  const colour = (i: number) => playerColour(i);
</script>

{#snippet questLink(quest: QuestRecord)}
  <a href={questPath(quest.id)}>{quest.name}</a>
{/snippet}

{#snippet levels(list: LevelNeed[])}
  <ul class="chips">
    {#each list as l (l.skill)}
      {@const icon = skillByName(l.skill)?.icon}
      <li>
        {#if icon}<GameArt file={icon} size={16} />{/if}{l.skill}
        {l.have}/{l.need}{#if l.boost}<small>boostable</small>{/if}
      </li>
    {/each}
  </ul>
{/snippet}

{#snippet questList(list: QuestRecord[])}
  <ul class="quests">
    {#each list.slice(0, SHOWN) as q (q.id)}<li>
        {@render questLink(q)}
      </li>{/each}
  </ul>
  {#if list.length > SHOWN}
    <details>
      <summary>{list.length - SHOWN} more</summary>
      <ul class="quests">
        {#each list.slice(SHOWN) as q (q.id)}<li>
            {@render questLink(q)}
          </li>{/each}
      </ul>
    </details>
  {/if}
{/snippet}

{#snippet person(p: PlayerGoal, i: number)}
  <li class="person">
    <div class="who">
      <span class="dot" style:background={colour(i)} aria-hidden="true"></span>
      <strong>{p.name}</strong>
      {#if p.state === "done"}<StatusChip tone="ok" label="Done" />
      {:else if p.state === "unknown"}<StatusChip label="Unknown" />
      {:else}
        {#if p.needsMembership}<StatusChip
            tone="warn"
            label="Needs membership"
          />{/if}
        <span class="muted">{p.progress!.done}/{p.progress!.total} quests</span>
      {/if}
    </div>
    {#if p.progress}<progress
        aria-label="{p.name}: quests done on the way"
        value={p.progress.done}
        max={p.progress.total}
      ></progress>{/if}
    {#if p.state === "unknown"}
      <p class="muted">No public quest data for this quest.</p>
    {:else if p.state === "todo"}
      {#if !p.needsMembership}<p>Closest step: {nextStep(p)}</p>{/if}
      {#if p.levels.length}{@render levels(p.levels)}{/if}
      {#if p.unknownLevels.length}<p class="muted">
          Level unknown: {p.unknownLevels.join(", ")}
        </p>{/if}
      {#if p.recommended.length}
        <p class="muted">Recommended, not required:</p>
        {@render levels(p.recommended)}
      {/if}
      {#if p.questPoints}<p>
          Quest points {p.questPoints.have}/{p.questPoints.need}
        </p>{/if}
      <p class="muted">
        {p.quests.length}
        {p.quests.length === 1 ? "quest" : "quests"} left
      </p>
      {@render questList(p.quests)}
      {#if p.unknownQuests.length}
        <p class="muted">Not in their quest log, so unknown:</p>
        {@render questList(p.unknownQuests)}
      {/if}
    {/if}
  </li>
{/snippet}

{#snippet nextList(list: NextQuest[], say: boolean)}
  <ul class="next">
    {#each list as n (n.quest.id)}
      <li>
        <FallbackArt file={n.quest.icon} size={24} icon={ScrollText} />
        <span>
          {@render questLink(n.quest)}
          <span class="muted">
            {say ? `for ${n.names.join(", ")}` : ""}
            {n.started.length ? `started by ${n.started.join(", ")}` : ""}
          </span>
        </span>
      </li>
    {/each}
  </ul>
{/snippet}

<div class="goal">
  <div class="picker">
    <ChoiceStrip
      label="Suggested goals"
      name="goal-{uid}"
      value={goal}
      choices={suggestions.map((q) => ({ value: q.id, label: q.name }))}
      onChange={pick}
    />
    <SearchField
      label="Quest search"
      placeholder="Search all quests…"
      value={query}
      onChange={(v) => (query = v)}
      onkeydown={(event) => {
        if (event.key === "Escape") query = "";
        else if (event.key === "Enter" && results[0]) pick(results[0].id);
      }}
    />
    {#if query.trim()}
      <ul class="results">
        {#each results.slice(0, RESULTS) as q (q.id)}
          <li>
            <button type="button" onclick={() => pick(q.id)}>{q.name}</button>
          </li>
        {:else}
          <li class="muted">No quest matches.</li>
        {/each}
      </ul>
      {#if results.length > RESULTS}<p class="muted">
          {results.length - RESULTS} more: keep typing.
        </p>{/if}
    {/if}
  </div>

  {#if plan}
    <header class="head">
      <h2>{@render questLink(plan.goal)}</h2>
      <Button onclick={() => copy("link")}
        >{copied === "link" ? "Copied" : "Copy link"}</Button
      >
      <Button onclick={() => copy("plan")}
        >{copied === "plan" ? "Copied" : "Copy plan"}</Button
      >
      <span class="muted" role="status"
        >{copied === "failed" ? "Could not copy." : ""}</span
      >
    </header>

    <section class="flat-section" aria-label="What to do next">
      <header><h2>What to do next</h2></header>
      {#if plan.together.length}
        <h3>Together</h3>
        {@render nextList(plan.together, false)}
      {/if}
      {#if plan.some.length}
        <h3>Only some still need</h3>
        {@render nextList(plan.some, true)}
      {/if}
      {#if !upcoming.length}<p class="muted">
          {plan.players.every((p) => p.state === "done")
            ? "Everyone has finished it."
            : "No quest is open yet. See each closest step below."}
        </p>{/if}
    </section>

    {#if supplies.length}
      <section class="flat-section" aria-label="Supplies">
        <header><h2>Supplies</h2></header>
        {#each supplies as { quest, makers } (quest.id)}
          <h3>{@render questLink(quest)}</h3>
          {#if quest.supplies.length}
            <ul class="quests">
              {#each quest.supplies as line (line)}<li>{line}</li>{/each}
            </ul>
          {:else}<p class="muted">Nothing to pack.</p>{/if}
          {#each makers as { need, makers: m } (need.skill)}
            {@const able = m.makers.filter((x) => x.short === 0)}
            <p>
              {need.item}: {need.skill}
              {need.level}.
              <span class="muted"
                >{able.length
                  ? `Can make it: ${able.map((x) => x.name).join(", ")}`
                  : m.makers[0]?.short !== undefined
                    ? `Nobody yet; ${m.makers[0].name} is ${m.makers[0].short} short`
                    : "Levels unknown"}</span
              >
            </p>
          {/each}
        {/each}
      </section>
    {/if}

    <section class="flat-section" aria-label="Where everyone stands">
      <header><h2>Where everyone stands</h2></header>
      <ul class="people">
        {#each plan.players as p, i (p.name)}{@render person(p, i)}{/each}
      </ul>
    </section>
  {:else}
    <p class="muted">Pick a goal quest.</p>
  {/if}
</div>

<style>
  .goal {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
    overflow-wrap: anywhere;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  p {
    margin: 4px 0;
  }
  h3 {
    margin: 12px 0 4px;
    font-size: 14px;
  }
  .muted,
  small {
    color: var(--muted);
    font-size: 13px;
  }
  .head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .head h2 {
    margin: 0 auto 0 0;
  }
  .results button {
    width: 100%;
    min-height: 44px;
    padding: 0 8px;
    color: var(--text);
    text-align: left;
    background: none;
    border: 0;
    border-bottom: 1px solid var(--line);
    cursor: pointer;
  }
  .results button:hover {
    color: var(--acct);
  }
  .person {
    padding: 12px 0;
    border-top: 1px solid var(--line);
  }
  .who {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .dot {
    width: 8px;
    height: 8px;
    border-radius: 1px;
  }
  progress {
    display: block;
    width: 100%;
    height: 4px;
    margin: 8px 0;
    border: 0;
    accent-color: var(--acc);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
    margin: 4px 0;
  }
  .chips li {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .quests li {
    padding: 2px 0;
  }
  summary {
    min-height: 44px;
    line-height: 44px;
    color: var(--acct);
    cursor: pointer;
  }
  .next li {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    border-top: 1px solid var(--line);
  }
</style>
