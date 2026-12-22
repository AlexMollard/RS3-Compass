<script lang="ts">
  import type { Snippet } from "svelte";
  import { getCompass, setCompass } from "../compassContext";
  import { createGuestController } from "../guest";
  import Button from "./Button.svelte";

  /** `unready`: saved progress hasn't been read yet, so app.html's check may hide this. */
  let {
    unready,
    prompt,
    children,
  }: { unready: boolean; prompt: () => void; children: Snippet } = $props();
  setCompass(createGuestController(getCompass(), () => prompt()));

  // Cancelling the click also stops the box ticking itself for a player who isn't there.
  function guardTicks(event: MouseEvent) {
    const target = event.target as HTMLInputElement;
    if (target.type !== "checkbox") return;
    event.preventDefault();
    prompt();
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (keyboard ticks arrive as clicks) -->
<div class="guest-view" class:unready onclickcapture={guardTicks}>
  <div class="notice guest-prompt">
    <p>Add your character to check your levels.</p>
    <Button onclick={prompt}>Add your character</Button>
  </div>
  {@render children()}
</div>

<style>
  .guest-view {
    display: contents;
  }
  .guest-prompt {
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    margin: 0 0 24px;
  }
  .guest-prompt p {
    margin: 0;
  }
  :global(:root[data-saved]) .guest-view.unready {
    visibility: hidden;
  }
  /* The top bar's ladder needs a player, so the page's own copy shows at every width. */
  .guest-view :global(.boss-bar-phone) {
    display: flex;
  }
</style>
