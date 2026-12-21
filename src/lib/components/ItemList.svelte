<script lang="ts">
  import type { Snippet } from "svelte";
  import type { GameTextReference } from "../gameText";
  import GameText from "./GameText.svelte";
  let {
    items,
    checked,
    onToggle,
    references,
    detail,
  }: {
    items: readonly string[];
    checked?: readonly string[];
    onToggle?: (item: string) => void;
    /** Per item line, its Wiki links (with item sprites); the catalogue covers the rest. */
    references?: ReadonlyMap<string, readonly GameTextReference[]>;
    /** An extra line under a checklist item, such as where to buy it. */
    detail?: Snippet<[string]>;
  } = $props();
  const id = $props.id();
</script>

{#if items.length === 0}<p class="muted">No items to prepare.</p>
{:else if onToggle}<div class="item-checklist">
    {#each items as item, index (item)}<div
        class="pack-row"
        class:checked={checked?.includes(item) ?? false}
      >
        <input
          type="checkbox"
          id={id + "-" + index}
          aria-label={item}
          checked={checked?.includes(item) ?? false}
          onchange={() => onToggle?.(item)}
        /><label
          class="pack-row-toggle"
          for={id + "-" + index}
          aria-hidden="true"
          title={"Toggle packed: " + item}
        ></label><span
          ><GameText
            text={item}
            references={references?.get(item)}
          />{@render detail?.(item)}</span
        >
      </div>{/each}
  </div>{:else}<ul class="plain-list">
    {#each items as item (item)}<li>
        <GameText text={item} references={references?.get(item)} />
      </li>{/each}
  </ul>{/if}
