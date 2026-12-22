<script lang="ts">
  import { onMount } from "svelte";
  import { activeProfile, getCompass } from "../compassContext";
  import RecapScreen from "./RecapScreen.svelte";
  import { shortXp } from "../activityDigest";
  import { relativeTime } from "../relativeTime";
  import { keyOf } from "../recap";
  import {
    diffPlayer,
    observe,
    orderPlayers,
    startVisit,
    takeSnapshot,
    type RecapStore,
  } from "../recap";

  /** `screen`: a modal shown once per visit when something changed, instead of the inline card. */
  let { screen = false }: { screen?: boolean } = $props();
  const KEY = "compass.recap.v1";
  const SEEN = "compass.recap.screen";
  let dialog = $state<HTMLDialogElement>();
  const controller = getCompass();
  const saved = controller.state;

  const load = (): RecapStore | undefined => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
      return raw && typeof raw.visitStart === "number" && raw.players
        ? raw
        : undefined;
    } catch {
      return undefined;
    }
  };

  const save = (next: RecapStore) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Storage full or blocked: the recap still works for this page view.
    }
  };

  let store = $state<RecapStore>();
  onMount(() => {
    const started = startVisit(load(), Date.now());
    save(started);
    store = started;
  });

  let players = $derived(
    orderPlayers(
      $saved.profiles.filter((p) => p.source === "hiscores"),
      ($saved.groups?.[0]?.members ?? []).map((m) => m.name),
    ),
  );

  // Fresh data only advances `latest`; the comparison base stays put for the whole visit.
  $effect(() => {
    if (!store) return;
    // Build on what is stored, so an import or another tab is not overwritten.
    let next = load() ?? store;
    for (const p of players) {
      const snap = takeSnapshot(p);
      if (snap) next = observe(next, p.name, snap, Date.now());
    }
    save(next);
  });

  let rows = $derived(
    store
      ? players.map((p) => {
          const base = store!.players[keyOf(p.name)]?.base;
          const titles = new Map(
            (p.questProgress?.records ?? []).map((q) => [q.id, q.title]),
          );
          const r = diffPlayer(p.name, base, p);
          return {
            ...r,
            questNames: r.quests.map((id) => titles.get(id) ?? id),
          };
        })
      : [],
  );
  let changed = $derived(rows.filter((r) => r.changed));
  let quiet = $derived(rows.filter((r) => !r.changed && !r.first));
  let firsts = $derived(rows.filter((r) => r.first));
  let since = $derived(store?.since ? relativeTime(store.since) : undefined);
  const cut = (list: string[], n = 3) =>
    list.length > n ? [...list.slice(0, n), `+${list.length - n}`] : list;

  // Opens once per visit, the first time there is something to say.
  $effect(() => {
    if (!screen || !store || !dialog || !changed.length || dialog.open) return;
    if (sessionStorage.getItem(SEEN) === String(store.visitStart)) return;
    sessionStorage.setItem(SEEN, String(store.visitStart));
    dialog.showModal();
  });
</script>

{#if screen}
  <dialog
    class="app-dialog recap-screen"
    bind:this={dialog}
    aria-label="Since you last looked"
    onclick={(e) => e.target === dialog && dialog?.close()}
  >
    <RecapScreen
      rows={changed.map((r) => ({ ...r, colour: rows.indexOf(r) }))}
      quiet={quiet.map((r) => r.name)}
      firsts={firsts.map((r) => r.name)}
      since={store?.since}
      activeName={activeProfile($saved).name}
      onclose={() => dialog?.close()}
    />
  </dialog>
{:else if store && changed.length}
  <section class="recap flat-section" aria-label="Since you last looked">
    {@render body()}
  </section>
{/if}

{#snippet body()}
  {#if store && rows.length}
    <h2>Since you last looked</h2>
    {#if changed.length}
      <ul class="plain-list">
        {#each changed as r (r.name)}
          <li>
            <strong class="who">{r.name}</strong>
            <span class="what">
              {#if r.levels.length}
                <span
                  >{cut(
                    r.levels.map((l) => `${l.skill} ${l.from}→${l.to}`),
                  ).join(", ")}</span
                >
              {/if}
              {#if r.xp}<span>+{shortXp(r.xp)} XP</span>{/if}
              {#if r.questNames.length}<span
                  >{cut(r.questNames, 2).join(", ")}</span
                >{/if}
              {#if r.kills.length}
                <span
                  >{cut(
                    r.kills.map((k) => `${k.name} ×${k.count}`),
                    2,
                  ).join(", ")}</span
                >
              {/if}
              {#if r.drops.length}<span>{cut(r.drops, 2).join(", ")}</span>{/if}
            </span>
          </li>
        {/each}
      </ul>
    {/if}
    {#if quiet.length}
      <p class="meta">No change: {quiet.map((r) => r.name).join(", ")}</p>
    {/if}
    {#if firsts.length}
      <p>
        First look for {firsts.length} player{firsts.length === 1 ? "" : "s"}
      </p>
    {/if}
    {#if since && (changed.length || quiet.length)}<p class="meta">
        Last looked {since}
      </p>{/if}
  {/if}
{/snippet}

<style>
  .recap {
    margin-bottom: 14px;
  }
  .recap-screen {
    width: min(42rem, calc(100vw - 24px));
    max-height: calc(100dvh - 48px);
    margin: auto; /* the global reset zeroes dialog margins */
    padding: 20px;
    overflow-y: auto;
  }
  h2 {
    font-size: 1rem;
    margin: 0 0 6px;
  }
  ul {
    margin: 0 0 6px;
    padding: 0;
    list-style: none;
  }
  li {
    display: grid;
    grid-template-columns: fit-content(12rem) 1fr;
    gap: 2px 12px;
    padding: 4px 0;
    border-top: 1px solid var(--line);
  }
  .what {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 12px;
    overflow-wrap: anywhere;
  }
  .meta {
    margin: 2px 0 0;
  }
  @media (max-width: 560px) {
    li {
      grid-template-columns: 1fr;
    }
  }
</style>
