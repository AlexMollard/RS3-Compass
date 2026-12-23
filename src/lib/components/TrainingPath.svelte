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
  // Stages are [from, to). Segments have a minimum width, so the marker is placed
  // inside the segment that holds the level rather than along the whole strip.
  let marker = $derived.by(() => {
    if (level == null || !stages.length) return undefined;
    const found = stages.findIndex((s) => level < s.to);
    const at = found < 0 ? stages.length - 1 : found;
    const { from, to } = stages[at];
    const part = Math.min(1, Math.max(0, (level - from) / (to - from)));
    return {
      at,
      part,
      start: at === 0 && part < 0.5,
      end: at === stages.length - 1 && part > 0.5,
    };
  });

  // One tab stop: the chosen segment, else the current level's, else the first.
  let stop = $derived.by(() => {
    const picked = stages.findIndex((s) => s.from === selected);
    return picked < 0 ? (marker?.at ?? 0) : picked;
  });
  // Like native radios, the arrow keys move and choose together.
  function onKeydown(event: KeyboardEvent, at: number) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const to = {
      ArrowRight: at + 1,
      ArrowDown: at + 1,
      ArrowLeft: at - 1,
      ArrowUp: at - 1,
      Home: 0,
      End: -1,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    const next = stages.at(to % stages.length)!;
    scroller?.querySelectorAll("button")[stages.indexOf(next)].focus();
    onSelect?.(next.from);
  }

  let scroller = $state<HTMLDivElement>();
  // Keeps the chosen (else current) segment visible; only the strip scrolls, never the page.
  $effect(() => {
    const picked = stages.findIndex((s) => s.from === selected);
    const at = picked < 0 ? marker?.at : picked;
    if (!scroller || at === undefined) return;
    const cell = scroller.querySelectorAll<HTMLElement>(".cell")[at];
    if (
      !cell ||
      (cell.offsetLeft >= scroller.scrollLeft &&
        cell.offsetLeft + cell.offsetWidth <=
          scroller.scrollLeft + scroller.clientWidth)
    )
      return;
    scroller.scrollLeft =
      cell.offsetLeft - (scroller.clientWidth - cell.offsetWidth) / 2;
  });
</script>

<div class="path" class:readonly={!onSelect} bind:this={scroller}>
  <div class="track">
    <div
      class="segments"
      role={onSelect ? "radiogroup" : undefined}
      aria-label={onSelect ? "Training stage" : undefined}
    >
      {#each stages as stage, i (stage.from)}
        {@const done = level != null && level >= stage.to}
        {@const on = stage.from === selected}
        <span class="cell" style:flex-grow={stage.to - stage.from}>
          {#if onSelect}
            <button
              type="button"
              role="radio"
              aria-checked={on}
              tabindex={i === stop ? 0 : -1}
              onkeydown={(e) => onKeydown(e, i)}
              class:done
              class:on
              title={`${stage.title} · ${label(stage)}`}
              onclick={() => onSelect(stage.from)}
              ><b>{stage.title}</b><span
                >{label(stage).replace(/^Levels? /, "")}</span
              ></button
            >
          {:else}
            <span class="seg" class:done class:on></span>
          {/if}
          {#if marker?.at === i}
            <span
              class="marker"
              style:left={`${marker.part * 100}%`}
              aria-hidden="true"
            ></span>
            {#if onSelect}<span
                class="you meta"
                class:start={marker.at === 0 && marker.part < 0.35}
                class:end={i === stages.length - 1 && marker.part > 0.65}
                style:left={`${marker.part * 100}%`}
                aria-hidden="true">you · {level}</span
              >{/if}
          {/if}
        </span>
      {/each}
    </div>
    {#if onSelect}<div class="scale meta" aria-hidden="true">
        <span class:hidden={marker?.start}>{first}</span>
        <span class:hidden={marker?.end}>{last}</span>
      </div>{/if}
  </div>
</div>

<style>
  /* Scrolls sideways when the segments can't fit; the padding keeps the marker and focus ring unclipped. */
  .path {
    position: relative;
    overflow-x: auto;
    margin: -6px -4px;
    padding: 6px 4px;
  }
  /* As wide as the segments, so the scale's end label sits under the last one. */
  .track {
    min-width: min-content;
  }
  .segments {
    display: flex;
    gap: 2px;
  }
  .cell {
    position: relative;
    display: flex;
    flex: 1 1 0;
  }
  button,
  .seg {
    flex: 1 1 0;
  }
  button {
    min-width: 84px;
    min-height: 48px;
    padding: 6px 8px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 2px;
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
    line-height: 1.3;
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
    top: calc(100% + 8px);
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
    button {
      min-width: 72px;
    }
    button b {
      display: none;
    }
  }
</style>
