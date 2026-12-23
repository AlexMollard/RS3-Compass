<script lang="ts">
  import { onDestroy } from "svelte";
  import { getCompass } from "../compassContext";
  import { fetchPlayer } from "../playerClient";
  import { publicProfileId } from "../playerName";
  import Button from "./Button.svelte";

  /** `names` must come from parseRoster: the link is untrusted. */
  let { names }: { names: readonly string[] } = $props();

  const controller = getCompass();
  const saved = controller.state;
  const request = new AbortController();
  onDestroy(() => request.abort());

  let adding = $state(false);
  let dismissed = $state(false);
  let failed = $state<{ name: string; message: string }[]>([]);
  // Saved players are left exactly as they are.
  let missing = $derived(
    names.filter(
      (name) => !$saved.profiles.some((p) => p.id === publicProfileId(name)),
    ),
  );

  // A first-time visitor hasn't said who they are, so ask rather than guess.
  let choices = $derived(
    $saved.welcomed === false && !adding
      ? $saved.profiles.filter((p) =>
          names.some((name) => p.id === publicProfileId(name)),
        )
      : [],
  );

  async function add() {
    if (adding) return;
    adding = true;
    failed = [];
    const mode =
      $saved.profiles.find((p) => p.id === $saved.activeId)?.mode ?? "f2p";
    // One at a time, so five lookups don't trip the rate limit.
    for (const name of [...missing]) {
      try {
        const player = await fetchPlayer(name, request.signal);
        if (request.signal.aborted) return;
        // The link is a group's. An Ironman Hiscores entry means solo, which addPlayer records.
        controller.addPlayer(
          player,
          player.ironman ? "Regular account" : "Group Ironman",
          mode,
          { select: false },
        );
      } catch (error) {
        if (request.signal.aborted) return;
        failed.push({
          name,
          message:
            error instanceof Error
              ? error.message
              : "Player lookup is unavailable. Try again later.",
        });
      }
    }
    adding = false;
  }
</script>

{#if (missing.length && !dismissed) || choices.length}
  <section class="invite" aria-label="Players in this link">
    {#if missing.length && !dismissed}
      <p>
        This link names <strong>{names.join(", ")}</strong>. Add
        <strong>{missing.join(", ")}</strong> to your saved players? Their public
        RuneScape data is looked up; your current player stays.
      </p>
      <div class="actions">
        <Button variant="primary" disabled={adding} onclick={add}
          >{adding ? "Adding…" : failed.length ? "Try again" : "Add"}</Button
        >
        <Button
          variant="quiet"
          disabled={adding}
          onclick={() => (dismissed = true)}>Not now</Button
        >
      </div>
      {#if failed.length}
        <ul role="alert">
          {#each failed as f (f.name)}<li>
              <strong>{f.name}</strong> was not added: {f.message}
            </li>{/each}
        </ul>
      {/if}
    {/if}
    {#if choices.length}
      <p id="which-player">Which one is you?</p>
      <div class="actions" role="group" aria-labelledby="which-player">
        {#each choices as p (p.id)}
          <Button onclick={() => controller.selectProfile(p.id)}
            >{p.name}</Button
          >
        {/each}
        <Button variant="quiet" onclick={() => controller.welcome()}
          >None of these</Button
        >
      </div>
    {/if}
  </section>
{/if}

<style>
  .invite {
    padding: 12px 0;
    border-block: 1px solid var(--line);
    overflow-wrap: anywhere;
  }
  p {
    margin: 0 0 8px;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  ul {
    list-style: none;
    margin: 8px 0 0;
    padding: 0;
    color: var(--bad);
    font-size: 13px;
  }
</style>
