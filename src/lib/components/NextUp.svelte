<script lang="ts">
  import type { Snippet } from "svelte";
  import GameArt from "./GameArt.svelte";
  let {
    title,
    detail,
    image,
    picture,
    actions,
    children,
    className = "",
  }: {
    /** The one thing to do next, e.g. "Next: Ernest the Chicken". */
    title: string;
    detail?: string;
    /** A Wiki file shown in the picture slot. */
    image?: string;
    /** Custom picture content, used instead of image. */
    picture?: Snippet;
    /** Primary action first (variant="primary"), then secondary. */
    actions?: Snippet;
    children?: Snippet;
    className?: string;
  } = $props();
</script>

<section class="next-up {className}">
  {#if picture || image}<div class="next-up-picture">
      {#if picture}{@render picture()}{:else if image}<GameArt
          file={image}
          size={48}
        />{/if}
    </div>{/if}
  <div class="next-up-text">
    <h2>{title}</h2>
    {#if detail}<p>{detail}</p>{/if}
    {@render children?.()}
  </div>
  {#if actions}<div class="next-up-actions">{@render actions()}</div>{/if}
</section>
