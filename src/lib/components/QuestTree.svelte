<script lang="ts">
  import { Check, ChevronRight } from "@lucide/svelte";
  import type { Profile, QuestRecord } from "../../data";
  import { levelStatus } from "../levelStatus";
  import { questPath } from "../navigation";
  import { questStartStatus } from "../questReadiness";
  import { finishedBranches, prerequisiteTree } from "../questTree";
  import GameArt from "./GameArt.svelte";

  let {
    goal,
    quests,
    profile,
    startWith,
  }: {
    goal: QuestRecord;
    quests: readonly QuestRecord[];
    profile: Pick<Profile, "levels" | "packed" | "completedQuests">;
    /** The earlier quest to do first (firstToDo), which gets the Start here button. */
    startWith?: string;
  } = $props();

  let byId = $derived(new Map(quests.map((q) => [q.id, q])));
  let completed = $derived(new Set(profile.completedQuests));
  let rows = $derived(prerequisiteTree(goal.id, quests));
  let foldable = $derived(
    rows.flatMap((r, i) => (r.parent && i > 0 ? [i] : [])),
  );
  // A branch starts open while anything in it is unfinished, and folded once all of it is done.
  let folded = $state<Set<number>>(new Set());
  $effect.pre(() => {
    folded = new Set(finishedBranches(rows, completed));
  });
  let visible = $derived.by(() => {
    const out: number[] = [];
    let hideBelow = Infinity;
    rows.forEach((row, i) => {
      if (row.depth > hideBelow) return;
      hideBelow = folded.has(i) ? row.depth : Infinity;
      out.push(i);
    });
    return out;
  });
  // Guide columns narrow together on deep trees, so names keep their room.
  let depth = $derived(Math.max(1, ...rows.map((r) => r.depth)));
  let earlier = $derived(new Set(rows.slice(1).map((r) => r.id)));
  let done = $derived([...earlier].filter((id) => completed.has(id)).length);

  function toggle(i: number) {
    const next = new Set(folded);
    if (!next.delete(i)) next.add(i);
    folded = next;
  }

  /** The biggest required level the player is short on, as "Herblore 37 · you 34". */
  function levelGap(q: QuestRecord): string | undefined {
    let worst: { text: string; by: number } | undefined;
    for (const r of q.requirements) {
      const have = profile.levels[r.skill];
      if (r.recommended || levelStatus(have, r.level) !== "below") continue;
      const by = r.level - have!;
      if (!worst || by > worst.by)
        worst = { text: `${r.skill} ${r.level} · you ${have}`, by };
    }
    return worst?.text;
  }

  function forYou(q: QuestRecord): {
    text: string;
    tone: "done" | "gap" | "ready" | "wait" | "here";
  } {
    if (completed.has(q.id)) return { text: "Done", tone: "done" };
    const gap = levelGap(q);
    if (q.id === goal.id)
      return gap
        ? { text: gap, tone: "gap" }
        : { text: "This quest", tone: "here" };
    const status = questStartStatus(q, profile, completed);
    if (status === "ready") return { text: "Can start", tone: "ready" };
    if (status === "levels" && gap) return { text: gap, tone: "gap" };
    const left = q.questRequirements.filter(
      (id) => byId.has(id) && !completed.has(id),
    );
    const first = byId.get(left[0])?.name ?? "earlier quests";
    return {
      text:
        left.length > 1
          ? `After ${first} and ${left.length - 1} more`
          : `After ${first}`,
      tone: "wait",
    };
  }
</script>

<section
  class="flat-section quest-tree"
  aria-labelledby="tree-title"
  style:--depth={depth}
>
  <header>
    <h2 id="tree-title">Earlier quests</h2>
    <span class="meta">{done} of {earlier.size} done</span>
    {#if foldable.length}<span class="fold-all">
        <button
          type="button"
          disabled={folded.size === 0}
          onclick={() => (folded = new Set())}>Expand all</button
        ><button
          type="button"
          disabled={folded.size === foldable.length}
          onclick={() => (folded = new Set(foldable))}>Collapse all</button
        >
      </span>{/if}
    <a
      class="map-link"
      href="/quests?goal={encodeURIComponent(goal.id)}&view=path"
      >See on the quest map ›</a
    >
  </header>
  <div class="head" aria-hidden="true">
    <span>Quest</span><span>Difficulty · length</span><span>For you</span>
  </div>
  <ul aria-label={`Quests needed before ${goal.name}`}>
    {#each visible as i (i)}
      {@const row = rows[i]}
      {@const q = byId.get(row.id)!}
      {@const you = forYou(q)}
      {@const start = !row.repeat && q.id === startWith}
      {@const canFold = row.parent && i > 0}
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
      <!-- A mouse shortcut only: the row's fold button is the keyboard and screen reader control. -->
      <li
        class="row tone-{you.tone}"
        class:goal={i === 0}
        class:can-fold={canFold}
        onclick={(e) => {
          if (canFold && !(e.target as Element).closest("a, button")) toggle(i);
        }}
      >
        <span class="quest">
          {#each row.through as through, d (d)}<span
              class="guide"
              class:through
              aria-hidden="true"
            ></span>{/each}
          {#if row.depth}<span
              class="guide elbow"
              class:last={row.last}
              aria-hidden="true"
            ></span>{/if}
          {#if row.parent && i > 0}<button
              type="button"
              class="fold"
              aria-expanded={!folded.has(i)}
              aria-label={`${folded.has(i) ? "Show" : "Hide"} quests needed for ${q.name}`}
              onclick={() => toggle(i)}
              ><ChevronRight size={14} aria-hidden="true" /></button
            >{:else if i > 0}<span class="fold" aria-hidden="true"></span>{/if}
          <span class="tile"
            ><GameArt file={q.icon} size={24} /><span
              class="status-badge"
              aria-hidden="true"
              >{#if you.tone === "done"}<Check
                  size={10}
                  strokeWidth={3}
                />{/if}</span
            ></span
          >
          <span class="name">
            <a
              href={questPath(q.id)}
              aria-current={i === 0 ? "page" : undefined}>{q.name}</a
            >
            {#if row.repeat}<small>Listed above</small>{/if}
          </span>
        </span>
        <span class="diff"
          ><span>{q.difficulty}</span
          >{#if q.length !== "None" && q.length !== "Unknown"}<small
              >{q.length}</small
            >{/if}</span
        >
        <span class="you"
          >{#if start}<a class="start" href={questPath(q.id)}>Start here ›</a
            >{:else}{you.text}{/if}</span
        >
      </li>
    {/each}
  </ul>
</section>

<style>
  .fold-all {
    display: flex;
    gap: 4px;
    margin-left: auto;
  }
  .fold-all button {
    min-height: 28px;
    padding: 0 8px;
    border-radius: 3px;
    font-size: var(--font-caption);
    color: var(--muted);
  }
  .fold-all button:hover:not(:disabled) {
    background: var(--raised);
    color: var(--text);
  }
  .fold-all button:disabled {
    opacity: 0.45;
    cursor: default;
  }
  .fold-all + .map-link {
    margin-left: 12px;
  }
  header .map-link {
    margin-left: auto;
    font-size: var(--font-caption);
    color: var(--acct);
  }
  .head,
  .row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 150px 190px;
    column-gap: 16px;
    padding: 0 8px;
  }
  .head {
    padding-bottom: 8px;
    border-bottom: 1px solid var(--line);
    font: 500 11px / 1.4 var(--font-mono);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--faint);
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .row {
    /* --reserve: the padding, other columns, gaps, fold, icon and a readable name. */
    --step: clamp(3px, (100cqi - var(--reserve)) / var(--depth), 20px);
    align-items: center;
    min-height: 54px;
    border-bottom: 1px solid var(--line);
    border-radius: 3px;
  }
  .row:hover {
    background: var(--card);
  }
  .row.can-fold {
    cursor: pointer;
  }
  .quest {
    display: flex;
    align-items: center;
    align-self: stretch;
    min-width: 0;
  }
  /* Guide lines: one column per depth, the last one an elbow into this row. */
  .guide {
    position: relative;
    flex: none;
    align-self: stretch;
    width: var(--step);
  }
  .guide.through::before,
  .elbow::before {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    left: calc(var(--step) / 2 - 1px);
    width: 1px;
    background: var(--edge);
  }
  .elbow.last::before {
    bottom: 50%;
  }
  .elbow::after {
    content: "";
    position: absolute;
    top: 50%;
    left: calc(var(--step) / 2 - 1px);
    right: 0;
    height: 1px;
    background: var(--edge);
  }
  .fold {
    display: grid;
    flex: none;
    place-items: center;
    width: 24px;
    height: 24px;
    margin-left: -2px;
    border-radius: 3px;
    color: var(--muted);
  }
  .fold:hover {
    color: var(--text);
    background: var(--raised);
  }
  .fold :global(svg) {
    transition: transform var(--dur-fast) var(--ease-out);
  }
  .fold[aria-expanded="true"] :global(svg) {
    transform: rotate(90deg);
  }
  .tile {
    position: relative;
    display: grid;
    flex: none;
    place-items: center;
    width: 34px;
    height: 34px;
    margin: 0 12px 0 4px;
    border-radius: 3px;
    background: var(--raised);
  }
  .tile :global(img) {
    width: 24px;
    height: 24px;
    object-fit: contain;
  }
  .status-badge {
    position: absolute;
    right: -6px;
    bottom: -6px;
    display: none;
    place-items: center;
    width: 18px;
    height: 18px;
    box-sizing: border-box;
    border: 2px solid var(--bg);
    border-radius: 50%;
    color: var(--deep);
  }
  .tone-done .status-badge {
    display: grid;
    background: var(--good);
  }
  .tone-ready .status-badge,
  .tone-gap .status-badge {
    display: grid;
    background: var(--acc);
  }
  .tone-gap .status-badge {
    background: var(--warn);
  }
  .tone-done .tile :global(img) {
    opacity: 0.6;
  }
  .goal .tile {
    box-shadow: inset 0 0 0 1px var(--acc);
  }
  .name {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
    padding: 8px 0;
  }
  .name a {
    overflow-wrap: anywhere;
    font-weight: 500;
    line-height: 1.3;
    color: var(--text);
  }
  .name a:hover,
  .goal .name a {
    color: var(--acct);
  }
  .name a:hover,
  .tone-done .name a:hover {
    color: var(--acct);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .tone-done .name a {
    color: var(--muted);
  }
  .name small {
    font-size: var(--font-caption);
    color: var(--faint);
  }
  .diff {
    display: flex;
    flex-direction: column;
    gap: 1px;
    font-size: 13px;
    color: var(--muted);
  }
  .diff small {
    font: 400 11px / 1.4 var(--font-mono);
    color: var(--faint);
  }
  .you {
    font-size: 13px;
    color: var(--muted);
  }
  .tone-done .you {
    color: var(--good);
  }
  .tone-gap .you {
    color: var(--warn);
  }
  .tone-ready .you,
  .tone-here .you {
    color: var(--acct);
  }
  .start {
    display: inline-flex;
    align-items: center;
    min-height: 32px;
    padding: 0 12px;
    border: 1px solid var(--acc);
    border-radius: 3px;
    color: var(--acct);
  }
  .start:hover {
    background: color-mix(in srgb, var(--acc) 12%, transparent);
  }
  /* The tree's own width: it sits in one column of the quest page, far narrower than the page. */
  .quest-tree {
    container: tree / inline-size;
  }
  .row {
    --reserve: 560px;
  }
  @container tree (max-width: 640px) {
    .head,
    .row {
      grid-template-columns: minmax(0, 1fr) 130px;
    }
    .row {
      --reserve: 340px;
    }
    .head span:nth-child(2),
    .diff {
      display: none;
    }
  }
  /* Phones: "For you" drops under the name. */
  @container tree (max-width: 420px) {
    .head {
      display: none;
    }
    .row {
      --reserve: 200px;
      grid-template-columns: minmax(0, 1fr);
    }
    .you {
      padding: 0 0 8px 50px;
    }
  }
</style>
