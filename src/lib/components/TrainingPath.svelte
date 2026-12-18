<script lang="ts">
  import type { SkillRecord } from "../../data";

  type Stage = SkillRecord["stages"][number];
  let {
    stages,
    level,
    selected,
    label,
    onSelect,
  }: {
    stages: Stage[];
    /** The recorded level, or undefined when not recorded. */
    level?: number;
    selected?: number;
    label: (stage: Stage) => string;
    /** Omit for a read-only strip. */
    onSelect?: (from: number) => void;
  } = $props();
  let first = $derived(stages[0]?.from ?? 1);
  let last = $derived(stages.at(-1)?.to ?? 120);
  // Stages are [from, to): the marker sits in the stretch that holds the level.
  let marker = $derived(
    level == null
      ? undefined
      : Math.min(100, Math.max(0, ((level - first) / (last - first)) * 100)),
  );
</script>

<div class="path" class:readonly={!onSelect}>
  <div class="segments" role={onSelect ? "radiogroup" : undefined}>
    {#each stages as stage (stage.from)}
      {@const done = level != null && level >= stage.to}
      {@const on = stage.from === selected}
      {#if onSelect}
        <button
          type="button"
          role="radio"
          aria-checked={on}
          class:done
          class:on
          style:flex-grow={stage.to - stage.from}
          title={`${stage.title} · ${label(stage)}`}
          onclick={() => onSelect(stage.from)}
          ><b>{stage.title}</b><span
            >{label(stage).replace(/^Levels? /, "")}</span
          ></button
        >
      {:else}
        <span
          class="seg"
          class:done
          class:on
          style:flex-grow={stage.to - stage.from}
        ></span>
      {/if}
    {/each}
    {#if marker != null}<span
        class="marker"
        style:left={`${marker}%`}
        aria-hidden="true"
      ></span>{/if}
  </div>
  {#if onSelect}<div class="scale meta" aria-hidden="true">
      <span class:hidden={marker != null && marker < 8}>{first}</span>
      {#if marker != null}<span
          class="you"
          class:start={marker < 8}
          class:end={marker > 92}
          style:left={`${marker}%`}>you · {level}</span
        >{/if}
      <span class:hidden={marker != null && marker > 92}>{last}</span>
    </div>{/if}
</div>

<style>
  .segments {
    position: relative;
    display: flex;
    gap: 2px;
  }
  button,
  .seg {
    flex: 1 1 0;
    min-width: 0;
  }
  button {
    height: 48px;
    padding: 6px 8px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 2px;
    overflow: hidden;
    text-align: left;
    font: inherit;
    color: var(--muted);
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 2px;
    cursor: pointer;
  }
  button.done {
    background: transparent;
  }
  button:hover {
    border-color: var(--faint);
    color: var(--text);
  }
  button.on {
    border-color: var(--acc);
    background: var(--raised);
    color: var(--text);
  }
  button:focus-visible {
    outline: 2px solid var(--acc);
    outline-offset: 2px;
  }
  button b {
    font-size: 12px;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  button span {
    font: 11px var(--font-mono);
    color: var(--faint);
    white-space: nowrap;
  }
  .seg {
    height: 8px;
    border-radius: 1px;
    background: var(--line);
  }
  .seg.done {
    background: var(--good);
  }
  .seg.on {
    background: var(--acc);
  }
  .marker {
    position: absolute;
    top: -6px;
    bottom: -6px;
    width: 2px;
    margin-left: -1px;
    background: var(--acct);
    pointer-events: none;
  }
  .readonly .marker {
    top: -3px;
    bottom: -3px;
  }
  .scale {
    position: relative;
    display: flex;
    justify-content: space-between;
    height: 18px;
    margin-top: 8px;
  }
  .you {
    position: absolute;
    transform: translateX(-50%);
    color: var(--acct);
    white-space: nowrap;
  }
  .you.start {
    transform: none;
  }
  .you.end {
    transform: translateX(-100%);
  }
  .hidden {
    visibility: hidden;
  }
  @media (max-width: 760px) {
    button b {
      display: none;
    }
  }
</style>
