<script lang="ts">
  import { ChevronDown } from "@lucide/svelte";
  /** A compact dropdown for narrowing a page (group, player, period); tabs stay for switching views. */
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
  // Gold value text marks a filter that is narrowing the page.
  let narrowed = $derived(marks && options.length > 0 && value !== options[0].value);
</script>

<label class="filter-select" class:narrowed>
  <span class="name" aria-hidden="true">{label}</span>
  <select aria-label={label} {value} onchange={(e) => onChange(e.currentTarget.value)}>
    {#each options as option (option.value)}<option value={option.value}>{option.label}</option>{/each}
  </select>
  <ChevronDown size={14} aria-hidden="true" />
</label>

<style>
  .filter-select {
    position: relative;
    display: inline-flex;
    align-items: center;
    height: 36px;
    padding-left: 12px;
    border: 1px solid var(--line-strong);
    border-radius: 3px;
    background: var(--card);
    color: var(--muted);
    cursor: pointer;
  }
  .filter-select:hover {
    border-color: var(--muted);
  }
  .filter-select:focus-within {
    border-color: var(--acc);
  }
  .name {
    font-size: var(--font-caption);
    color: var(--faint);
    white-space: nowrap;
  }
  select {
    appearance: none;
    height: 100%;
    max-width: 200px;
    /* Room on the right for the chevron, which sits over the select. */
    padding: 0 32px 0 8px;
    border: 0;
    border-radius: 0;
    background: transparent;
    color: var(--text);
    font: inherit;
    font-size: var(--font-ui);
    font-weight: 500;
    text-overflow: ellipsis;
    cursor: pointer;
  }
  select:hover,
  select:focus-visible {
    border: 0;
    outline: none;
  }
  select option {
    background: var(--card);
    color: var(--text);
  }
  .narrowed select {
    color: var(--acct);
  }
  .filter-select :global(svg) {
    position: absolute;
    right: 10px;
    pointer-events: none;
  }
</style>
