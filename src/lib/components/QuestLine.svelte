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
</script>

<section class="flat-section quest-line" aria-labelledby="quest-line-title">
  <header>
    <h2 id="quest-line-title">Quest line · {name}</h2>
    <span class="meta">{count} / {quests.length} done</span>
  </header>
  <ol aria-label={`${name} quest line, in order`}>
    {#each quests as q (q.id)}
      {@const done = completed.includes(q.id)}
      {@const here = q.id === current.id}
      <li class:done class:here>
        <span class="line-node" aria-hidden="true"
          >{#if done}<Check size={10} strokeWidth={4} />{/if}</span
        >
        <a href={questPath(q.id)} aria-current={here ? "page" : undefined}
          ><GameArt file={q.icon} size={28} /><strong>{q.name}</strong><small
            >{here ? "This quest" : done ? "Completed" : "Not started"}</small
          ></a
        >
      </li>
    {/each}
  </ol>
</section>

<style>
  ol {
    list-style: none;
    margin: 0;
    padding: 10px 0 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(120px, 100%), 1fr));
    row-gap: 28px;
  }
  li {
    position: relative;
    padding: 16px 10px 0 0;
    border-top: 2px solid var(--line-strong);
  }
  li.done {
    border-top-color: var(--good);
  }
  li.here {
    border-top-color: var(--acc);
  }
  .line-node {
    position: absolute;
    top: -8px;
    left: 0;
    display: grid;
    place-items: center;
    width: 14px;
    height: 14px;
    box-sizing: border-box;
    border: 2px solid var(--edge);
    border-radius: 3px;
    background: var(--bg);
    color: var(--bg);
  }
  .done .line-node {
    background: var(--good);
    border-color: var(--good);
  }
  .here .line-node {
    background: var(--acc);
    border-color: var(--acc);
  }
  a {
    display: flex;
    flex-direction: column;
    gap: 2px;
    color: var(--text);
    text-decoration: none;
  }
  a :global(.game-art) {
    margin-bottom: 6px;
  }
  strong {
    line-height: 18px;
    text-wrap: pretty;
  }
  a:hover strong {
    color: var(--acct);
    text-decoration: underline;
  }
  .done strong {
    color: var(--muted);
  }
  .here strong {
    color: var(--acct);
  }
  small {
    font-size: var(--font-caption);
    color: var(--muted);
  }
</style>
