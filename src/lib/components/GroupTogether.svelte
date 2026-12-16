<script lang="ts">
  import { BOSSES } from "../../bosses";
  import { QUESTS } from "../../data";
  import { bossPath, questPath } from "../navigation";
  import { bossesTogether, questsTogether, type Short, type TogetherMember } from "../groupTogether";

  let { members }: { members: TogetherMember[] } = $props();

  const LIMIT = 12;
  let loaded = $derived(members.filter((m) => m.profile).length);
  let bosses = $derived(bossesTogether(members, BOSSES));
  let quests = $derived(questsTogether(members, QUESTS));
  let showBosses = $state(false);
  let showNear = $state(false);
  let showQuests = $state(false);
  let showBlocked = $state(false);
  const cut = <T,>(list: T[], all: boolean) => (all ? list : list.slice(0, LIMIT));
  const who = (short: Short[]) => short.map((s) => `${s.name} needs ${s.need}`).join(" · ");
</script>

{#if loaded < members.length}
  <p class="empty-state">Load every member to see what the group can do together.</p>
{:else}
  <div class="together">
    <section class="flat-section" aria-label="Bosses">
      <header>
        <h2>Bosses everyone is ready for</h2>
        <span class="count">{bosses.everyone.length}</span>
      </header>
      {#if bosses.everyone.length}
        <ul class="chips">
          {#each cut(bosses.everyone, showBosses) as boss (boss.id)}
            <li><a href={bossPath(boss.id)}>{boss.name}</a></li>
          {/each}
        </ul>
        {#if bosses.everyone.length > LIMIT}
          <button class="more" onclick={() => (showBosses = !showBosses)}>
            {showBosses ? "Show fewer" : `Show all ${bosses.everyone.length}`}
          </button>
        {/if}
      {:else}<p class="none">None yet.</p>{/if}
      <h3>Close</h3>
      {#if bosses.near.length}
        <ul class="rows">
          {#each cut(bosses.near, showNear) as { boss, short } (boss.id)}
            <li><a href={bossPath(boss.id)}>{boss.name}</a><span>{who(short)}</span></li>
          {/each}
        </ul>
        {#if bosses.near.length > LIMIT}
          <button class="more" onclick={() => (showNear = !showNear)}>
            {showNear ? "Show fewer" : `Show all ${bosses.near.length}`}
          </button>
        {/if}
      {:else}<p class="none">No boss is one or two members away.</p>{/if}
    </section>

    <section class="flat-section" aria-label="Quests">
      <header>
        <h2>Quests to start together</h2>
        <span class="count">{quests.ready.length}</span>
      </header>
      {#if quests.ready.length}
        <ul class="chips">
          {#each cut(quests.ready, showQuests) as quest (quest.id)}
            <li><a href={questPath(quest.id)}>{quest.name}</a></li>
          {/each}
        </ul>
        {#if quests.ready.length > LIMIT}
          <button class="more" onclick={() => (showQuests = !showQuests)}>
            {showQuests ? "Show fewer" : `Show all ${quests.ready.length}`}
          </button>
        {/if}
      {:else}<p class="none">None yet.</p>{/if}
      <h3>Held back by one member</h3>
      {#if quests.blocked.length}
        <ul class="rows">
          {#each cut(quests.blocked, showBlocked) as { quest, short } (quest.id)}
            <li><a href={questPath(quest.id)}>{quest.name}</a><span>{who([short])}</span></li>
          {/each}
        </ul>
        {#if quests.blocked.length > LIMIT}
          <button class="more" onclick={() => (showBlocked = !showBlocked)}>
            {showBlocked ? "Show fewer" : `Show all ${quests.blocked.length}`}
          </button>
        {/if}
      {:else}<p class="none">No quest is held back by a single member.</p>{/if}
    </section>
  </div>
{/if}

<style>
  .together {
    display: grid;
    gap: 20px;
    min-width: 0;
  }
  h3 {
    margin-top: 8px;
    font-size: 13px;
    font-weight: 600;
    color: var(--muted);
  }
  .count,
  .none {
    color: var(--muted);
    font-size: 13px;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .chips a {
    display: inline-flex;
    align-items: center;
    min-height: 32px;
    padding: 0 10px;
    border: 1px solid var(--line);
    border-radius: 3px;
  }
  .rows li {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 2px 16px;
    padding: 8px 0;
    border-top: 1px solid var(--line);
  }
  .rows span {
    color: var(--muted);
    font-size: 13px;
  }
  a {
    color: var(--text);
    text-underline-offset: 4px;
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
