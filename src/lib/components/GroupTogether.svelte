<script lang="ts">
  import { Package, ScrollText } from "@lucide/svelte";
  import { BOSSES, bossUniques, itemImage } from "../../bosses";
  import type { BossRecord } from "../../bossTypes";
  import { QUESTS, skillByName } from "../../data";
  import { bossPath, questPath } from "../navigation";
  import { playerColour } from "../playerColours";
  import {
    bossesTogether,
    questsTogether,
    type Short,
    type TogetherMember,
  } from "../groupTogether";
  import FallbackArt from "./FallbackArt.svelte";
  import GameArt from "./GameArt.svelte";

  let { members }: { members: TogetherMember[] } = $props();

  const LIMIT = 12;
  let loaded = $derived(members.filter((m) => m.profile).length);
  let bosses = $derived(bossesTogether(members, BOSSES));
  let quests = $derived(questsTogether(members, QUESTS));
  let more = $state<Record<string, boolean>>({});
  const cut = <T,>(key: string, list: T[]) =>
    more[key] ? list : list.slice(0, LIMIT);
  const colour = (name: string) =>
    playerColour(members.findIndex((m) => m.name === name));
  /** "70 Prayer" or "Prayer 2/5": the skill to draw an icon for, when there is one. */
  const skillOf = (need: string) => {
    const name =
      need.match(/^\d+ (.+)$/)?.[1] ?? need.match(/^([A-Za-z]+) \d+\/\d+/)?.[1];
    return name && skillByName(name) ? skillByName(name)!.icon : undefined;
  };
  const best = (boss: BossRecord) => bossUniques(boss)[0];
</script>

{#snippet toggle(key: string, total: number)}
  {#if total > LIMIT}
    <button class="more" onclick={() => (more[key] = !more[key])}>
      {more[key] ? "Show fewer" : `Show all ${total}`}
    </button>
  {/if}
{/snippet}

{#snippet shorts(list: Short[])}
  <ul class="shorts">
    {#each list as s (s.name)}
      {@const icon = skillOf(s.need)}
      <li>
        <span class="dot" style:background={colour(s.name)} aria-hidden="true"
        ></span>
        <span class="who">{s.name}</span>
        <span class="needs">
          {#if icon}<GameArt file={icon} size={16} />{/if}{s.need}
        </span>
      </li>
    {/each}
  </ul>
{/snippet}

{#if loaded < members.length}
  <p class="empty-state">
    Load every member to see what the group can do together.
  </p>
{:else}
  <div class="together">
    <section class="flat-section" aria-label="Bosses">
      <header>
        <h2>Bosses everyone is ready for</h2>
        <span class="count">{bosses.everyone.length}</span>
      </header>
      {#if bosses.everyone.length}
        <ul class="tiles">
          {#each cut("bosses", bosses.everyone) as boss (boss.id)}
            <li>
              <a class="tile" href={bossPath(boss.id)}>
                <FallbackArt file={boss.image} size={40} className="art" />
                <span class="text">
                  <span class="name">{boss.name}</span>
                  <span class="meta">Level {boss.level} · {boss.tier}</span>
                </span>
                {#if best(boss)}<FallbackArt
                    file={itemImage(best(boss))}
                    size={24}
                    icon={Package}
                    className="item"
                  />{/if}
              </a>
            </li>
          {/each}
        </ul>
        {@render toggle("bosses", bosses.everyone.length)}
      {:else}<p class="none">None yet.</p>{/if}

      <h3>Close to ready</h3>
      {#if bosses.near.length}
        <ul class="tiles wide">
          {#each cut("near", bosses.near) as { boss, short } (boss.id)}
            <li class="card">
              <a class="tile" href={bossPath(boss.id)}>
                <FallbackArt file={boss.image} size={40} className="art" />
                <span class="text">
                  <span class="name">{boss.name}</span>
                  <span class="meta">Level {boss.level} · {boss.tier}</span>
                </span>
              </a>
              {@render shorts(short)}
            </li>
          {/each}
        </ul>
        {@render toggle("near", bosses.near.length)}
      {:else}<p class="none">No boss is one or two members away.</p>{/if}
    </section>

    <section class="flat-section" aria-label="Quests">
      <header>
        <h2>Quests to start together</h2>
        <span class="count">{quests.ready.length}</span>
      </header>
      {#if quests.ready.length}
        <ul class="tiles">
          {#each cut("ready", quests.ready) as quest (quest.id)}
            <li>
              <a class="tile" href={questPath(quest.id)}>
                <FallbackArt
                  file={quest.icon}
                  size={32}
                  icon={ScrollText}
                  className="art"
                />
                <span class="text">
                  <span class="name">{quest.name}</span>
                  <span class="meta">{quest.difficulty} · {quest.length}</span>
                </span>
              </a>
            </li>
          {/each}
        </ul>
        {@render toggle("ready", quests.ready.length)}
      {:else}<p class="none">None yet.</p>{/if}

      <h3>Held back by one member</h3>
      {#if quests.blocked.length}
        <ul class="tiles wide">
          {#each cut("blocked", quests.blocked) as { quest, short } (quest.id)}
            <li class="card">
              <a class="tile" href={questPath(quest.id)}>
                <FallbackArt
                  file={quest.icon}
                  size={32}
                  icon={ScrollText}
                  className="art"
                />
                <span class="text">
                  <span class="name">{quest.name}</span>
                  <span class="meta">{quest.difficulty} · {quest.length}</span>
                </span>
              </a>
              {@render shorts([short])}
            </li>
          {/each}
        </ul>
        {@render toggle("blocked", quests.blocked.length)}
      {:else}<p class="none">No quest is held back by a single member.</p>{/if}
    </section>
  </div>
{/if}

<style>
  .together {
    display: grid;
    gap: 24px;
    min-width: 0;
  }
  h3 {
    margin-top: 12px;
    font-size: 13px;
    font-weight: 600;
    color: var(--muted);
  }
  .count,
  .none,
  .meta {
    color: var(--muted);
    font-size: 13px;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .tiles {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 230px), 1fr));
    gap: 8px;
  }
  .tiles.wide {
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
  }
  .tile {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 48px;
    padding: 6px 8px;
    color: var(--text);
    text-decoration: none;
    border: 1px solid var(--line);
    border-radius: 3px;
  }
  .card .tile {
    border: 0;
    padding: 0;
  }
  .tile:hover .name {
    text-decoration: underline;
    text-underline-offset: 4px;
  }
  .tile :global(.art) {
    flex: none;
    width: 40px;
    height: 40px;
    object-fit: contain;
    border-radius: 2px;
  }
  .tile :global(.item) {
    flex: none;
    margin-left: auto;
    border-radius: 2px;
  }
  .text {
    display: grid;
    min-width: 0;
  }
  .name {
    overflow-wrap: anywhere;
  }
  .card {
    display: grid;
    gap: 8px;
    padding: 8px;
    border: 1px solid var(--line);
    border-radius: 3px;
  }
  .shorts {
    display: grid;
    gap: 4px;
    padding-top: 8px;
    border-top: 1px solid var(--line);
    font-size: 13px;
  }
  .shorts li {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .dot {
    flex: none;
    width: 8px;
    height: 8px;
    border-radius: 1px;
  }
  .needs {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-left: auto;
    color: var(--muted);
    text-align: right;
  }
  .more {
    align-self: flex-start;
    min-height: 44px;
    padding: 0 4px;
    color: var(--acct);
    background: none;
    border: 0;
    cursor: pointer;
  }
</style>
