<script lang="ts">
  import { Package, ScrollText } from "@lucide/svelte";
  import { BOSSES, bossUniques, itemImage } from "../../bosses";
  import type { BossRecord } from "../../bossTypes";
  import { QUESTS, skillByName, type QuestRecord } from "../../data";
  import { bossPath, questPath } from "../navigation";
  import { playerColour } from "../playerColours";
  import {
    bossesTogether,
    closestBlockers,
    isGroupQuest,
    questsTogether,
    type Short,
    type TogetherMember,
  } from "../groupTogether";
  import FallbackArt from "./FallbackArt.svelte";
  import GameArt from "./GameArt.svelte";

  let { members }: { members: TogetherMember[] } = $props();

  const LIMIT = 6;
  const names = (list: TogetherMember[]) => list.map((m) => m.name).join(", ");
  let missing = $derived(members.filter((m) => !m.profile));
  let noLog = $derived(
    members.filter((m) => m.profile && !m.profile.questProgress),
  );
  let noLevels = $derived(
    members.filter((m) => m.profile && !m.profile.hiscoresLevels),
  );
  let bosses = $derived(
    bossesTogether(members, BOSSES, (b) => bossUniques(b).length > 0),
  );
  let quests = $derived(questsTogether(members, QUESTS));
  let blockers = $derived(closestBlockers(members, QUESTS, BOSSES));
  let more = $state<Record<string, boolean>>({});
  const cut = <T,>(key: string, list: T[]) =>
    more[key] ? list : list.slice(0, LIMIT);
  const colour = (name: string) =>
    playerColour(members.findIndex((m) => m.name === name));
  /** "70 Prayer" or "Prayer 2/5": the skill to draw an icon for, when there is one. */
  const skillOf = (need: string) => {
    const name =
      need.match(/^\d+ ([A-Za-z]+)/)?.[1] ??
      need.match(/^([A-Za-z]+) \d+\/\d+/)?.[1];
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

{#snippet dot(name: string)}
  <span class="dot" style:background={colour(name)} aria-hidden="true"></span>
{/snippet}

{#snippet shorts(list: Short[])}
  <ul class="shorts">
    {#each list as s (s.name)}
      {@const icon = skillOf(s.need)}
      <li>
        {@render dot(s.name)}
        <span class="who">{s.name}</span>
        <span class="needs">
          {#if icon}<GameArt file={icon} size={16} />{/if}{s.need}
        </span>
      </li>
    {/each}
  </ul>
{/snippet}

{#snippet questTile(quest: QuestRecord, note = "")}
  <a class="tile" href={questPath(quest.id)}>
    <FallbackArt
      file={quest.icon}
      size={32}
      icon={ScrollText}
      className="art"
    />
    <span class="text">
      <span class="name">{quest.name}</span>
      <span class="meta"
        >{isGroupQuest(quest) ? "Group quest · " : ""}{note ||
          `${quest.difficulty} · ${quest.length}`}</span
      >
    </span>
  </a>
{/snippet}

{#snippet bossTile(boss: BossRecord, item: boolean)}
  <a class="tile" href={bossPath(boss.id)}>
    <FallbackArt file={boss.image} size={40} thumbnail={64} className="art" />
    <span class="text">
      <span class="name">{boss.name}</span>
      <span class="meta">Level {boss.level} · {boss.tier}</span>
    </span>
    {#if item && best(boss)}<FallbackArt
        file={itemImage(best(boss))}
        size={24}
        icon={Package}
        className="item"
      />{/if}
  </a>
{/snippet}

{#if missing.length}
  <p class="empty-state">
    {names(missing)}
    {missing.length === 1 ? "isn't" : "aren't"} loaded. Load every member to see what
    you can do together.
  </p>
{:else}
  <div class="together">
    {#if noLog.length}<p class="none">
        No public quest log for {names(noLog)}, so quests can't be compared.
      </p>{/if}
    {#if noLevels.length}<p class="none">
        No published levels for {names(noLevels)}.
      </p>{/if}

    <section class="flat-section" aria-label="Pick up where you left off">
      <header>
        <h2>Pick up where you left off</h2>
        <span class="count">{quests.resume.length}</span>
      </header>
      {#if quests.resume.length}
        <ul class="tiles">
          {#each cut("resume", quests.resume) as { quest, started, short } (quest.id)}
            <li>
              {@render questTile(
                quest,
                short.length
                  ? `Started · ${short.map((s) => `${s.name} needs ${s.need}`).join("; ")}`
                  : `Started by ${started.join(", ")}`,
              )}
            </li>
          {/each}
        </ul>
        {@render toggle("resume", quests.resume.length)}
      {:else}<p class="none">Nothing half-done.</p>{/if}
    </section>

    <section class="flat-section" aria-label="Ready now">
      <header>
        <h2>Ready now</h2>
        <span class="count">{quests.ready.length}</span>
      </header>
      {#if quests.ready.length}
        <ul class="tiles">
          {#each cut("ready", quests.ready) as quest (quest.id)}
            {@const fight = quests.fights?.[quest.id]}
            <li>
              {@render questTile(quest, fight ? `Level ${fight} fight` : "")}
            </li>
          {/each}
        </ul>
        {@render toggle("ready", quests.ready.length)}
      {:else}<p class="none">No quest everyone can start.</p>{/if}
    </section>

    <section class="flat-section" aria-label="Bosses">
      <header>
        <h2>Bosses</h2>
        <span class="count">{bosses.everyone.length}</span>
      </header>
      <p class="none">
        A rough check of levels and quests, not of gear or practice.
      </p>
      {#if bosses.everyone.length}
        <ul class="tiles">
          {#each cut("bosses", bosses.everyone) as boss (boss.id)}
            <li>{@render bossTile(boss, true)}</li>
          {/each}
        </ul>
        {@render toggle("bosses", bosses.everyone.length)}
      {:else}<p class="none">None yet.</p>{/if}
    </section>

    <section class="flat-section" aria-label="Closest blockers">
      <header><h2>Closest blockers</h2></header>
      {#if blockers.length}
        <ul class="blockers">
          {#each blockers as b (b.name)}
            <li>
              {@render dot(b.name)}
              <span>
                <strong>{b.name}</strong> needs {b.need} for
                <a href={b.kind === "boss" ? bossPath(b.id) : questPath(b.id)}
                  >{b.target}</a
                >
              </span>
            </li>
          {/each}
        </ul>
      {:else}<p class="none">
          Nothing measurable is held up by one person.
        </p>{/if}
    </section>

    <section class="flat-section" aria-label="Bosses close to ready">
      <header><h2>Bosses close to ready</h2></header>
      {#if bosses.near.length}
        <ul class="tiles wide">
          {#each cut("near", bosses.near) as { boss, short } (boss.id)}
            <li class="card">
              {@render bossTile(boss, false)}
              {@render shorts(short)}
            </li>
          {/each}
        </ul>
        {@render toggle("near", bosses.near.length)}
      {:else}<p class="none">No boss is one or two members away.</p>{/if}
    </section>

    <section class="flat-section" aria-label="Quests held back by one member">
      <header><h2>Quests held back by one member</h2></header>
      {#if quests.blocked.length}
        <ul class="tiles wide">
          {#each cut("blocked", quests.blocked) as { quest, short } (quest.id)}
            <li class="card">
              {@render questTile(quest)}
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
  .count,
  .none,
  .meta {
    color: var(--muted);
    font-size: 13px;
  }
  .none {
    margin: 0 0 8px;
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
    align-content: start;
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
  .shorts li,
  .blockers li {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .blockers li {
    min-height: 44px;
    border-top: 1px solid var(--line);
    overflow-wrap: anywhere;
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
    min-height: 44px;
    padding: 0 4px;
    color: var(--acct);
    background: none;
    border: 0;
    cursor: pointer;
  }
</style>
