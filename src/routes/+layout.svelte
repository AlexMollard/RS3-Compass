<script lang="ts">
  import { onMount } from "svelte";
  import type { Snippet } from "svelte";
  import { setCompass } from "../lib/compassContext";
  import { createCompassController } from "../lib/profileStore";
  import AppShell from "../lib/AppShell.svelte";
  import { page } from "$app/state";
  import { pageMeta } from "../lib/pageMeta";
  import "../styles.css";

  let { children }: { children: Snippet } = $props();
  // Set here because page components don't render during prerender.
  let meta = $derived(
    pageMeta({
      routeId: page.route.id,
      pathname: page.url.pathname,
      status: page.status,
      name: page.data.name,
    }),
  );
  const controller = createCompassController();
  setCompass(controller);
  onMount(() => {
    controller.initialize();
    return () => controller.destroy();
  });
</script>

<svelte:head>
  <title>{meta.title}</title>
  <meta name="description" content={meta.description} />
  {#if meta.url}
    <link rel="canonical" href={meta.url} />
    <meta property="og:url" content={meta.url} />
  {/if}
  <meta property="og:type" content="website" />
  <meta property="og:title" content={meta.title} />
  <meta property="og:description" content={meta.description} />
  <meta name="twitter:card" content="summary" />
</svelte:head>

<AppShell>{@render children()}</AppShell>
