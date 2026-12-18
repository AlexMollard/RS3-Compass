<script lang="ts">
  import { Check } from "@lucide/svelte";
  import type { QuestRecord } from "../../data";
  import { questPath } from "../navigation";
  import GameArt from "./GameArt.svelte";

  let {
    name,
    quests,
    current,
    completed,
  }: {
    name: string;
    quests: readonly QuestRecord[];
    current: QuestRecord;
    completed: readonly string[];
  } = $props();
  let count = $derived(quests.filter((q) => completed.includes(q.id)).length);
  let track = $state<HTMLOListElement>();

  function status(q: QuestRecord): {
    label: string;
    tone: "here" | "done" | "ready" | "wait";
  } {
    if (q.id === current.id) return { label: "This quest", tone: "here" };
    if (completed.includes(q.id)) return { label: "Done", tone: "done" };
    const left = q.questRequirements.filter(
      (id) => !completed.includes(id),
    ).length;
    return left
      ? {
          label: `${left} earlier ${left === 1 ? "quest" : "quests"} first`,
          tone: "wait",
        }
      : { label: "Can start", tone: "ready" };
  }

  // Long storylines scroll sideways: bring this quest into view without moving the page.
  $effect(() => {
    const here = track?.querySelector<HTMLElement>("li.here");
    if (track && here)
      track.scrollLeft =
        here.offsetLeft - (track.clientWidth - here.offsetWidth) / 2;
  });
</script>

<section class="flat-section quest-line" aria-labelledby="quest-line-title">
  <header>
    <h2 id="quest-line-title">{name} storyline</h2>
    <span class="meta">{count} of {quests.length} done</span>
    <span class="progress" aria-hidden="true"
      ><i style:width="{(count / quests.length) * 100}%"></i></span
    >
  </header>
  <ol bind:this={track} aria-label={`${name} storyline, in order`}>
    {#each quests as q, index (q.id)}
      {@const s = status(q)}
      <li class={s.tone} class:complete={completed.includes(q.id)}>
        <span class="node" aria-hidden="true"
          >{#if s.tone === "done"}<Check
              size={11}
              strokeWidth={3.5}
            />{:else}{index + 1}{/if}</span
        >
        <a
          href={questPath(q.id)}
          aria-current={s.tone === "here" ? "page" : undefined}
        >
          <span class="tile"><GameArt file={q.icon} size={24} /></span>
          <span class="text">
            <strong>{q.name}</strong>
            <small class="state">{s.label}</small>
          </span>
        </a>
      </li>
    {/each}
  </ol>
</section>

<style>
  header {
    display: flex;
    align-items: baseline;
    gap: 12px;
  }
  .progress {
    flex: 0 1 160px;
    align-self: center;
    height: 4px;
    margin-left: auto;
    border-radius: 1px;
    background: var(--raised);
    overflow: hidden;
  }
  .progress > i {
    display: block;
    height: 100%;
    background: var(--good);
  }
  ol {
    display: grid;
    grid-auto-columns: minmax(176px, 1fr);
    grid-auto-flow: column;
    margin: 0;
    padding: 12px 0 8px;
    list-style: none;
    overflow-x: auto;
    scroll-snap-type: x proximity;
    scrollbar-width: thin;
  }
  li {
    position: relative;
    padding: 22px 16px 0 0;
    scroll-snap-align: start;
  }
  /* The rail: each item draws its own stretch, so done ones turn green up to where you are. */
  li::before {
    content: "";
    position: absolute;
    top: 9px;
    left: 0;
    right: 0;
    height: 2px;
    background: var(--line-strong);
  }
  li:last-child::before {
    right: auto;
    width: 20px;
  }
  li.complete::before {
    background: var(--good);
  }
  .node {
    position: absolute;
    top: 0;
    left: 0;
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    box-sizing: border-box;
    border: 1px solid var(--line-strong);
    border-radius: 50%;
    background: var(--bg);
    color: var(--muted);
    font: 500 10px / 1 var(--font-mono);
  }
  .done .node {
    border-color: var(--good);
    background: var(--good);
    color: var(--deep);
  }
  .here .node {
    border-color: var(--acc);
    background: var(--acc);
    color: var(--onacc);
  }
  .ready .node {
    border-color: var(--acc);
    color: var(--acct);
  }
  a {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    color: var(--text);
    text-decoration: none;
  }
  .tile {
    display: grid;
    flex: none;
    place-items: center;
    width: 36px;
    height: 36px;
    box-sizing: border-box;
    border: 1px solid transparent;
    border-radius: 3px;
    background: var(--raised);
  }
  .tile :global(img) {
    width: 24px;
    height: 24px;
    object-fit: contain;
  }
  .here .tile {
    border-color: var(--acc);
  }
  .text {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
  }
  strong {
    font-weight: 500;
    line-height: 1.3;
    text-wrap: pretty;
  }
  a:hover strong {
    color: var(--acct);
  }
  .done strong {
    color: var(--muted);
  }
  .here strong {
    color: var(--acct);
  }
  small {
    font: 400 var(--font-caption) / 1.4 var(--font-mono);
    color: var(--faint);
  }
  .state {
    color: var(--muted);
  }
  .here .state {
    color: var(--acct);
  }
  .done .state {
    color: var(--good);
  }
  .ready .state {
    color: var(--text);
  }
</style>
