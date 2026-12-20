<script lang="ts">
  import type { Snippet } from "svelte";
  let {
    title,
    subtitle,
    leading,
    trailing,
    tabs,
    id,
  }: {
    title: string;
    /** Short mono meta line above the title: counts, mode, status. Not a sentence. */
    subtitle?: string;
    /** Art before the title block, e.g. the quest icon. */
    leading?: Snippet;
    trailing?: Snippet;
    /** Underline tabs under the title, e.g. <Tabs variant="page">. */
    tabs?: Snippet;
    id?: string;
  } = $props();
</script>

<header class="utility-heading" class:has-tabs={!!tabs}>
  {@render leading?.()}
  <div class="utility-heading-text">
    {#if subtitle}<p class="meta">{subtitle}</p>{/if}
    <h1 {id}>{title}</h1>
  </div>
  {@render trailing?.()}
  {#if tabs}<div class="utility-heading-tabs">{@render tabs()}</div>{/if}
</header>
