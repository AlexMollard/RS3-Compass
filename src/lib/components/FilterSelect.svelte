<script lang="ts">
  import { Check, ChevronDown } from "@lucide/svelte";
  /**
   * A compact dropdown for narrowing a page (group, player, period); tabs stay for switching views.
   * A popover list rather than a native <select>, whose open list the browser styles in system colours.
   */
  let {
    label,
    value,
    options,
    onChange,
    marks = true,
  }: {
    label: string;
    value: string;
    /** The first option is the unfiltered default. */
    options: readonly { value: string; label: string }[];
    onChange: (value: string) => void;
    /** Off for choices with no "everything" option, such as a period. */
    marks?: boolean;
  } = $props();
  const id = $props.id();
  let trigger: HTMLButtonElement;
  let list: HTMLElement;
  let open = $state(false);
  let current = $derived(options.find((o) => o.value === value) ?? options[0]);
  // Gold value text marks a filter that is narrowing the page.
  let narrowed = $derived(
    marks && options.length > 0 && value !== options[0].value,
  );

  const items = () => [
    ...list.querySelectorAll<HTMLButtonElement>("[role=option]"),
  ];
  const close = () => list.hidePopover();

  function place(event: ToggleEvent) {
    open = event.newState === "open";
    if (!open) return;
    const box = trigger.getBoundingClientRect();
    list.style.minWidth = box.width + "px";
    list.style.left =
      Math.max(
        8,
        Math.min(
          box.left,
          document.documentElement.clientWidth - 8 - Math.max(box.width, 180),
        ),
      ) + "px";
    // Open upwards when there is no room below.
    const below = innerHeight - box.bottom;
    const height = Math.min(320, options.length * 34 + 10);
    list.style.top =
      (below < height + 12 && box.top > below
        ? box.top - height - 4
        : box.bottom + 4) + "px";
  }
  function focusSelected(event: ToggleEvent) {
    if (event.newState !== "open") return;
    // preventScroll: focusing inside the top layer otherwise scrolls the page, which would close the list.
    (
      items().find((b) => b.getAttribute("aria-selected") === "true") ??
      items()[0]
    )?.focus({ preventScroll: true });
  }
  function keys(event: KeyboardEvent) {
    const all = items();
    const at = all.indexOf(document.activeElement as HTMLButtonElement);
    const next =
      event.key === "ArrowDown"
        ? at + 1
        : event.key === "ArrowUp"
          ? at - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? all.length - 1
              : null;
    if (next === null) return;
    event.preventDefault();
    all[(next + all.length) % all.length]?.focus({ preventScroll: true });
  }
  function pick(next: string) {
    close();
    trigger.focus({ preventScroll: true });
    if (next !== value) onChange(next);
  }
  // A fixed list would drift off its button, so scrolling or resizing closes it.
  $effect(() => {
    if (!open) return;
    const onScroll = (event: Event) => {
      if (!list.contains(event.target as Node)) close();
    };
    addEventListener("scroll", onScroll, true);
    addEventListener("resize", close);
    return () => {
      removeEventListener("scroll", onScroll, true);
      removeEventListener("resize", close);
    };
  });
</script>

<button
  type="button"
  class="filter-select"
  class:narrowed
  class:open
  bind:this={trigger}
  popovertarget={id + "-list"}
  aria-haspopup="listbox"
  aria-expanded={open}
  aria-label={`${label}: ${current?.label ?? ""}`}
  ><span class="name" aria-hidden="true">{label}</span><span
    class="value"
    aria-hidden="true">{current?.label}</span
  ><ChevronDown size={14} aria-hidden="true" /></button
>
<div
  class="filter-list"
  id={id + "-list"}
  popover
  role="listbox"
  aria-label={label}
  tabindex="-1"
  bind:this={list}
  onbeforetoggle={place}
  ontoggle={focusSelected}
  onkeydown={keys}
>
  {#each options as option (option.value)}
    {@const selected = option.value === value}
    <button
      type="button"
      role="option"
      aria-selected={selected}
      class:selected
      onclick={() => pick(option.value)}
      ><span>{option.label}</span>{#if selected}<Check
          size={14}
          aria-hidden="true"
        />{/if}</button
    >
  {/each}
</div>

<style>
  .filter-select {
    display: inline-flex;
    align-items: center;
    justify-self: start;
    align-self: start;
    gap: 8px;
    height: 36px;
    padding: 0 10px 0 12px;
    border: 1px solid var(--line-strong);
    border-radius: 3px;
    background: var(--card);
    color: var(--text);
    font: inherit;
    font-size: var(--font-ui);
    cursor: pointer;
  }
  .filter-select:hover {
    border-color: var(--muted);
  }
  .filter-select:focus-visible,
  .filter-select.open {
    border-color: var(--acc);
    outline: none;
  }
  .name {
    font-size: var(--font-caption);
    color: var(--faint);
    white-space: nowrap;
  }
  .value {
    max-width: 200px;
    overflow: hidden;
    font-weight: 500;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .narrowed .value {
    color: var(--acct);
  }
  .filter-select :global(svg) {
    color: var(--muted);
    transition: transform var(--dur-fast) var(--ease-out);
  }
  .open :global(svg) {
    transform: rotate(180deg);
  }
  .filter-list {
    position: fixed;
    inset: auto;
    max-height: 320px;
    margin: 0;
    padding: 4px;
    overflow-y: auto;
    border: 1px solid var(--line-strong);
    border-radius: 4px;
    background: var(--card);
    color: var(--text);
    box-shadow: 0 8px 24px rgb(0 0 0 / 0.35);
  }
  .filter-list:popover-open {
    display: grid;
    animation: pop-in var(--dur-fast) var(--ease-out);
  }
  [role="option"] {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    min-height: 34px;
    padding: 0 10px;
    border: 0;
    border-radius: 3px;
    background: none;
    color: var(--muted);
    font: inherit;
    font-size: var(--font-ui);
    text-align: left;
    white-space: nowrap;
    cursor: pointer;
  }
  [role="option"]:hover,
  [role="option"]:focus-visible {
    background: var(--raised);
    color: var(--text);
    outline: none;
  }
  [role="option"].selected {
    color: var(--text);
    font-weight: 500;
  }
  [role="option"] :global(svg) {
    color: var(--acc);
  }
</style>
