<script lang="ts">
  import type { Snippet } from "svelte";
  import { getCompass, setCompass } from "../compassContext";
  import { createGuestController, type Keep } from "../guest";
  import Button from "./Button.svelte";

  /** `unready`: saved progress hasn't been read yet, so app.html's check may hide this. */
  let {
    unready,
    prompt,
    children,
  }: {
    unready: boolean;
    prompt: (keep?: Keep) => void;
    children: Snippet;
  } = $props();
  let refused = false;
  setCompass(
    createGuestController(getCompass(), (keep) => {
      refused = true;
      prompt(keep);
    }),
  );

  // The page's own handler runs first; if it was refused, the box must not stay ticked.
  function untick(event: Event) {
    const target = event.target as HTMLInputElement;
    if (refused && target.type === "checkbox") target.checked = !target.checked;
    refused = false;
  }
</script>

<div
  class="guest-view"
  class:unready
  onclickcapture={() => (refused = false)}
  onchange={untick}
>
  <div class="notice guest-prompt">
    <p>Add your character to check your levels.</p>
    <Button onclick={() => prompt()}>Add your character</Button>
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
