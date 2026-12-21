<script lang="ts">
  import { Check } from "@lucide/svelte";
  import { QUESTS, type QuestRecord } from "../../data";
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
  const nameOf = new Map(QUESTS.map((q) => [q.id, q.name]));
  let inLine = $derived(new Set(quests.map((q) => q.id)));
  let count = $derived(quests.filter((q) => completed.includes(q.id)).length);
  let part = $derived(quests.findIndex((q) => q.id === current.id) + 1);

  type Tone = "here" | "done" | "ready" | "wait";
  // "After X" names an unfinished earlier quest in this storyline, "Also needs X" one outside it.
  function status(q: QuestRecord): { label: string; tone: Tone } {
    if (q.id === current.id) return { label: "You are here", tone: "here" };
    if (completed.includes(q.id)) return { label: "Done", tone: "done" };
    const left = q.questRequirements.filter(
      (id) => nameOf.has(id) && !completed.includes(id),
    );
    if (!left.length) return { label: "Can start now", tone: "ready" };
    const mine = left.filter((id) => inLine.has(id));
    const names = mine.length ? mine : left;
    const more = names.length > 1 ? ` and ${names.length - 1} more` : "";
    return {
      label: `${mine.length ? "After" : "Also needs"} ${nameOf.get(names[0])}${more}`,
      tone: "wait",
    };
  }
  let rows = $derived(quests.map((q) => ({ q, s: status(q) })));
  let ready = $derived(rows.filter((r) => r.s.tone === "ready"));
  let next = $derived(ready[0]?.q);
</script>

<section class="quest-line" aria-labelledby="quest-line-title">
  <header>
    <div class="title">
      <span class="eyebrow"
        >Storyline{#if part} · part {part} of {quests.length}{/if}</span
      >
      <h2 id="quest-line-title">{name}</h2>
    </div>
    <div class="progress-block">
      <div class="progress-text">
        <span>{count} of {quests.length} done</span>
        {#if ready.length}<span class="faint"
            >{ready.length} you can start now</span
          >{/if}
      </div>
      <span class="progress" aria-hidden="true">
        {#each rows as { q, s } (q.id)}<i class={s.tone}></i>{/each}
      </span>
    </div>
    {#if next}<a class="next" href={questPath(next.id)}>
        <span class="tile"><GameArt file={next.icon} size={24} /></span>
        <span class="next-text"
          ><small>Next up</small><strong>{next.name} ›</strong></span
        >
      </a>{/if}
  </header>
  <ol aria-label={`${name} storyline, in order`}>
    {#each rows as { q, s }, index (q.id)}
      <li
        class={s.tone}
        class:rail-from={completed.includes(q.id)}
        class:rail-to={completed.includes(quests[index + 1]?.id ?? "")}
      >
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
          <span class="tile"><GameArt file={q.icon} size={28} /></span>
          <strong>{q.name}</strong>
          <small>{s.label}</small>
        </a>
      </li>
    {/each}
  </ol>
</section>

<style>
  .quest-line {
    display: flex;
    flex-direction: column;
    gap: 28px;
    margin-top: 32px;
    padding: 36px 32px 40px;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: var(--deep);
  }
  header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 20px 32px;
  }
  .title {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .eyebrow {
    font: 500 var(--font-caption) / 1.4 var(--font-mono);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--faint);
  }
  h2 {
    margin: 0;
    font: 600 24px / 1.15 var(--font-title);
    color: var(--text);
  }
  .progress-block {
    display: flex;
    flex: 1 1 240px;
    flex-direction: column;
    gap: 8px;
    max-width: 420px;
    padding-bottom: 4px;
  }
  .progress-text {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    font-size: 13px;
    color: var(--muted);
  }
  .faint {
    color: var(--faint);
  }
  .progress {
    display: flex;
    gap: 3px;
  }
  .progress > i {
    flex: 1;
    height: 6px;
    border-radius: 1px;
    background: var(--raised);
  }
  .progress > .done {
    background: var(--good);
  }
  .progress > .here {
    background: var(--acc);
  }
  .progress > .ready {
    box-shadow: inset 0 0 0 1px var(--acct);
    background: transparent;
  }
  .next {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 48px;
    margin-left: auto;
    padding: 0 18px 0 8px;
    border: 1px solid var(--acc);
    border-radius: 4px;
    background: color-mix(in srgb, var(--acc) 8%, transparent);
    color: var(--acct);
  }
  .next:hover {
    background: color-mix(in srgb, var(--acc) 16%, transparent);
  }
  .next-text {
    display: flex;
    flex-direction: column;
  }
  .next-text small {
    font: 400 11px / 1.4 var(--font-mono);
    text-transform: uppercase;
    color: var(--muted);
  }
  .next-text strong {
    font-weight: 500;
  }
  ol {
    --cols: 7;
    display: grid;
    grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
    gap: 24px 12px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    position: relative;
    display: flex;
    flex-direction: column;
    padding-top: 34px;
  }
  /* The rail: each item draws its own stretch into the gap, green between two done quests. */
  li::before {
    content: "";
    position: absolute;
    top: 11px;
    left: 0;
    right: -12px;
    height: 2px;
    background: var(--line-strong);
  }
  /* Each half of a segment follows its own end, so every done quest stays joined, whatever the order. */
  li.rail-from::before {
    background: linear-gradient(90deg, var(--good) 50%, var(--line-strong) 50%);
  }
  li.rail-to::before {
    background: linear-gradient(90deg, var(--line-strong) 50%, var(--good) 50%);
  }
  li.rail-from.rail-to::before {
    background: var(--good);
  }
  li:nth-child(7n)::before,
  li:last-child::before {
    right: auto;
    width: 24px;
  }
  .node {
    position: absolute;
    top: 0;
    left: 0;
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    box-sizing: border-box;
    border: 1px solid var(--line-strong);
    border-radius: 50%;
    background: var(--deep);
    color: var(--muted);
    font: 500 11px / 1 var(--font-mono);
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
  li a {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 10px;
    min-height: 150px;
    box-sizing: border-box;
    padding: 14px;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: var(--bg);
    color: var(--text);
    text-decoration: none;
  }
  li a:hover {
    background: var(--raised);
  }
  .done a {
    background: transparent;
    border-color: var(--line);
  }
  .ready a {
    border-color: var(--line-strong);
    background: var(--card);
  }
  .here a {
    border-color: var(--acc);
    background: var(--card);
  }
  .tile {
    display: grid;
    flex: none;
    place-items: center;
    width: 38px;
    height: 38px;
    border-radius: 3px;
    background: var(--raised);
  }
  .tile :global(img) {
    width: 28px;
    height: 28px;
    object-fit: contain;
  }
  .next .tile {
    width: 34px;
    height: 34px;
  }
  .next .tile :global(img) {
    width: 24px;
    height: 24px;
  }
  .done .tile :global(img) {
    opacity: 0.7;
  }
  strong {
    font-weight: 500;
    line-height: 1.3;
    text-wrap: pretty;
  }
  .done strong {
    color: var(--muted);
  }
  .here strong {
    color: var(--acct);
  }
  li small {
    margin-top: auto;
    font-size: var(--font-caption);
    line-height: 1.35;
    color: var(--muted);
  }
  .done small {
    color: var(--good);
  }
  .here small,
  .ready small {
    color: var(--acct);
  }

  /* Fewer columns on narrower pages: move the end-of-row rail stop with them. */
  @container quest (max-width: 980px) {
    ol {
      --cols: 4;
    }
    li:nth-child(7n)::before {
      right: -12px;
      width: auto;
    }
    li:nth-child(4n)::before,
    li:last-child::before {
      right: auto;
      width: 24px;
    }
  }
  @container quest (max-width: 560px) {
    .quest-line {
      padding: 24px 16px 28px;
    }
    ol {
      --cols: 2;
    }
    li:nth-child(4n)::before {
      right: -12px;
      width: auto;
    }
    li:nth-child(2n)::before,
    li:last-child::before {
      right: auto;
      width: 24px;
    }
  }
</style>
