<script lang="ts">
  import { onMount } from "svelte";
  import { THEMES, initTheme, setTheme, theme } from "../theme";

  let { className = "" }: { className?: string } = $props();
  let group: HTMLDivElement;

  onMount(initTheme);

  // Radio group keys: arrows move the choice and the focus together.
  function keydown(event: KeyboardEvent) {
    const step =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? -1
          : 0;
    if (!step) return;
    event.preventDefault();
    const at = THEMES.findIndex((t) => t.id === $theme);
    const next = (at + step + THEMES.length) % THEMES.length;
    setTheme(THEMES[next].id);
    group.querySelectorAll<HTMLButtonElement>("button")[next]?.focus();
  }
</script>

<div
  class="theme-picker {className}"
  role="radiogroup"
  aria-label="Colour theme"
  tabindex="-1"
  bind:this={group}
  onkeydown={keydown}
>
  {#each THEMES as t (t.id)}<button
      type="button"
      role="radio"
      aria-checked={$theme === t.id}
      aria-label="{t.name} theme"
      title={t.name}
      tabindex={$theme === t.id ? 0 : -1}
      style:--swatch={t.swatch}
      style:--dot={t.dot}
      onclick={() => setTheme(t.id)}
    ></button>{/each}
</div>

<style>
  .theme-picker {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  button {
    position: relative;
    width: 24px;
    height: 24px;
    min-width: 24px;
    min-height: 24px;
    padding: 0;
    border: 1px solid var(--line-strong);
    border-radius: 3px;
    background: var(--swatch);
    outline-offset: 2px;
  }
  button::after {
    content: "";
    position: absolute;
    inset: 7px;
    border-radius: 2px;
    background: var(--dot);
  }
  button:hover {
    border-color: var(--edge);
  }
  button[aria-checked="true"] {
    border-color: var(--acc);
    box-shadow: 0 0 0 1px var(--acc);
  }
</style>
