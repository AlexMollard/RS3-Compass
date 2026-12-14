<script lang="ts">
  import { page } from "$app/state";
  import PageHeading from "../lib/components/PageHeading.svelte";
  let notFound = $derived(page.status === 404);
</script>

<svelte:head
  ><title
    >{notFound ? "Page not found" : "Something went wrong"} · RS3 Compass</title
  ></svelte:head
>

<div class="not-found page-enter">
  {#if notFound}
    <PageHeading
      id="error-title"
      subtitle="Error 404"
      title="This page isn't on the map"
    />
    <p>
      The link may be old, or the quest or skill name may be spelled
      differently.
    </p>
  {:else}
    <PageHeading
      id="error-title"
      subtitle={`Error ${page.status}`}
      title="Something went wrong"
    />
    <p>
      Compass couldn't open this page. Your notes, packing and plans are
      untouched.
    </p>
  {/if}
  <div class="not-found-actions">
    <a class="btn btn-primary" href="/">Back to Home</a><a
      class="btn btn-secondary"
      href="/quests">Browse quests</a
    >
  </div>
</div>

<style>
  .not-found {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  p {
    margin: 0;
    max-width: 460px;
    color: var(--muted);
  }
  .not-found-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
</style>
