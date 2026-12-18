<script lang="ts">
  import {
    SKILLS,
    skillByName,
    availableStages,
    type Profile,
    toggleItem,
    skillNeedsMembership,
    trainingStage,
    trainingMethod,
    trainingSupplies,
    trainingRangeLabel,
  } from "../../data";
  import { activeProfile, getCompass } from "../compassContext";
  import { parseLevel } from "../levelChanges";
  import { skillPath } from "../navigation";
  import { packKey } from "../packing";
  import { xpForLevel } from "../xpLevels";
  import ActivityNotes from "../components/ActivityNotes.svelte";
  import Button from "../components/Button.svelte";
  import GameText from "../components/GameText.svelte";
  import ItemList from "../components/ItemList.svelte";
  import PageHeading from "../components/PageHeading.svelte";
  import SourceBanner from "../components/SourceBanner.svelte";
  import TrainingMethods from "../components/TrainingMethods.svelte";
  import TrainingMap from "../components/TrainingMap.svelte";
  import TrainingPath from "../components/TrainingPath.svelte";
  import WikiAction from "../components/WikiAction.svelte";
  import PlayerStatistics from "../components/PlayerStatistics.svelte";
  let { selectedSkill = "" }: { selectedSkill?: string } = $props();
  const controller = getCompass();
  const saved = controller.state;
  const saveError = controller.storageError;
  let profile = $derived(activeProfile($saved));
  let skill = $derived(skillByName(selectedSkill) ?? SKILLS[0]);
  let index = $derived(SKILLS.indexOf(skill));
  let previous = $derived(SKILLS[(index + SKILLS.length - 1) % SKILLS.length]);
  let following = $derived(SKILLS[(index + 1) % SKILLS.length]);
  let isSlayer = $derived(skill.name === "Slayer");
  let isRunecraftingGuide = $derived(
    skill.name === "Runecrafting" && profile.mode === "members",
  );
  let level = $state("");
  let message = $state("");
  let identity = $state("");
  $effect(() => {
    const key = profile.id + "::" + skill.name;
    if (key !== identity) {
      identity = key;
      level = profile.levels[skill.name]?.toString() ?? "";
      message = "";
    }
  });
  let current = $derived(profile.levels[skill.name]);
  $effect(() => {
    level = current?.toString() ?? "";
  });
  let stages = $derived(availableStages(skill, profile.mode));
  let needsMembership = $derived(skillNeedsMembership(skill, profile));
  let stage = $derived(
    needsMembership ? undefined : trainingStage(skill, profile),
  );
  let method = $derived(trainingMethod(skill, profile, stage));
  // The stretch the recorded level falls in, when the saved plan sits elsewhere.
  let levelStage = $derived(
    needsMembership || current == null
      ? undefined
      : trainingStage(skill, { ...profile, trainingRanges: undefined }),
  );
  let supplies = $derived(
    stage && method ? trainingSupplies(stage, method) : [],
  );
  let task = $derived("train-" + skill.name);
  let packedItems = $derived(
    supplies.filter((item) => profile.packed.includes(packKey(task, item))),
  );
  let cap = $derived(
    profile.mode === "f2p"
      ? (skill.freeToPlayCap ?? skill.maxLevel)
      : skill.maxLevel,
  );
  let xp = $derived(profile.statistics?.skills[skill.name]?.xp);
  const short = new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 2,
  });
  let heading = $derived.by(() => {
    const parts = ["Level " + (current ?? "?")];
    if (xp != null) parts.push(xp.toLocaleString() + " XP");
    if (xp != null && current != null && current < cap)
      parts.push(
        short.format(Math.max(0, xpForLevel(current + 1) - xp)).toLowerCase() +
          " XP to " +
          (current + 1),
      );
    return parts.join(" · ");
  });
  function saveLevel(event: SubmitEvent) {
    event.preventDefault();
    const n = parseLevel(level, skill.maxLevel);
    if (typeof n !== "number") {
      message = `Enter a level from 1 to ${skill.maxLevel}`;
      return;
    }
    controller.updateProfile((p) => ({
      ...p,
      levels: { ...p.levels, [skill.name]: n },
    }));
    message = $saveError
      ? "Level changed in this tab, but the browser could not save it."
      : skill.name + " level saved.";
  }
  function selectTraining(from: number, selectedId?: string) {
    const range = stages.find((entry) => entry.from === from);
    if (!range || needsMembership) return;
    const selected = trainingMethod(skill, profile, range, selectedId);
    if (!selected) return;
    controller.updateProfile((p) => {
      const previousRange =
        p.trainingRanges?.[skill.name] ?? trainingStage(skill, p)?.from;
      const previousMethod =
        p.trainingMethods?.[skill.name] ?? trainingMethod(skill, p, range)?.id;
      const changed =
        previousRange !== range.from || previousMethod !== selected.id;
      return {
        ...p,
        activeTask: task,
        trainingRanges: { ...p.trainingRanges, [skill.name]: range.from },
        trainingMethods: { ...p.trainingMethods, [skill.name]: selected.id },
        completedTasks: changed
          ? p.completedTasks.filter((id) => id !== task)
          : p.completedTasks,
      };
    });
  }
  function selectMethod(id: string) {
    if (stage) selectTraining(stage.from, id);
  }
  function rememberTrainingSelection(p: Profile): Profile {
    if (
      !stage ||
      !method ||
      (p.trainingRanges?.[skill.name] !== undefined &&
        p.trainingMethods?.[skill.name] !== undefined)
    )
      return p;
    return {
      ...p,
      trainingRanges: {
        ...p.trainingRanges,
        [skill.name]: p.trainingRanges?.[skill.name] ?? stage.from,
      },
      trainingMethods: {
        ...p.trainingMethods,
        [skill.name]: p.trainingMethods?.[skill.name] ?? method.id,
      },
    };
  }
  function toggleSupply(item: string) {
    controller.updateProfile((p) => ({
      ...rememberTrainingSelection(p),
      activeTask: task,
      packed: toggleItem(p.packed, packKey(task, item)),
    }));
  }
  function switchMembers() {
    controller.updateProfile((p) => ({ ...p, mode: "members" }));
  }
</script>

<div class="skill-page page-enter">
  <PageHeading title={skill.name} subtitle={heading} id="skill-title">
    {#snippet trailing()}
      <nav class="skill-nav" aria-label="Other skills">
        <a href={skillPath(previous.name)} rel="prev">‹ {previous.name}</a>
        <a href="/skills">All skills</a>
        <a href={skillPath(following.name)} rel="next">{following.name} ›</a>
      </nav>
    {/snippet}
  </PageHeading>

  {#if stage && !isSlayer}
    <section class="path-section" aria-labelledby="path-title">
      <header>
        <h2 id="path-title">Training path</h2>
        <span class="meta"
          >{current == null ? "level not recorded" : `you're at ${current}`} · cap
          {cap}</span
        >
        {#if levelStage && levelStage.from !== stage.from}<button
            type="button"
            class="to-level"
            onclick={() => selectTraining(levelStage!.from)}
            >Back to your level: {levelStage.title}</button
          >{/if}
      </header>
      <TrainingPath
        {stages}
        level={current}
        selected={stage.from}
        label={(entry) => trainingRangeLabel(skill, entry, profile.mode)}
        onSelect={(from) => selectTraining(from)}
      />
    </section>
  {/if}

  <div class="skill-layout">
    <div class="skill-main">
      {#if isSlayer}
        {#await import("../components/SlayerGuide.svelte")}
          <p class="cap" role="status">Loading the Slayer guide…</p>
        {:then { default: SlayerGuide }}
          <SlayerGuide {profile} />
        {:catch}
          <p class="cap" role="alert">
            Couldn't load the Slayer guide. Reload the page.
          </p>
        {/await}
      {/if}

      {#if skill.name === "Necromancy"}
        <!-- The level-range methods stay below: they don't contradict the Necromancy guide. -->
        {#await import("../components/NecromancyGuide.svelte")}
          <p class="cap" role="status">Loading the Necromancy guide…</p>
        {:then { default: NecromancyGuide }}
          <NecromancyGuide {profile} />
        {:catch}
          <p class="cap" role="alert">
            Couldn't load the Necromancy guide. Reload the page.
          </p>
        {/await}
      {/if}

      {#if isRunecraftingGuide}
        {#await import("../components/RunecraftingGuide.svelte")}
          <p class="cap" role="status">Loading the Runecrafting guide…</p>
        {:then { default: RunecraftingGuide }}
          <RunecraftingGuide {profile} part="kit" />
          <RunecraftingGuide {profile} />
        {:catch}
          <p class="cap" role="alert">
            Couldn't load the Runecrafting guide. Reload the page.
          </p>
        {/await}
      {/if}

      {#if isSlayer && !needsMembership}
        <!-- The Slayer guide replaces the level-range methods, which can't follow the player's own master (Ruling 3). -->
      {:else if stage && method}
        <TrainingMethods
          {skill}
          {stage}
          {profile}
          selectedId={method.id}
          onSelect={selectMethod}
        />
      {:else}
        <div class="skill-lock">
          <SourceBanner
            notice={{
              tone: needsMembership ? "private" : "info",
              title: needsMembership
                ? "Members only past this level"
                : "No training method here",
              message: needsMembership
                ? skill.freeToPlayCap === 0
                  ? "This skill needs membership."
                  : `Free-to-play training stops at level ${skill.freeToPlayCap}.`
                : "Open the Wiki training guide for this skill.",
              retry: false,
            }}
          />
          {#if needsMembership}<Button onclick={switchMembers}
              >Switch to Members view</Button
            >{/if}
        </div>
      {/if}
    </div>

    <aside class="skill-aside" aria-label="Training preparation">
      {#if stage && method && !isSlayer}
        <section class="flat-section" aria-labelledby="where-title">
          <h2 id="where-title">Where</h2>
          <div class="where"><TrainingMap {method} {profile} /></div>
        </section>
        {#if supplies.length}<section
            class="flat-section"
            aria-labelledby="bring-title"
          >
            <header>
              <h2 id="bring-title">Bring</h2>
              <span class="meta">{packedItems.length} of {supplies.length}</span
              >
            </header>
            <ItemList
              items={supplies}
              checked={packedItems}
              onToggle={toggleSupply}
            />
          </section>{/if}
      {/if}
      <ActivityNotes
        value={profile.notes[task] || ""}
        onChange={(value) => {
          const id = task;
          controller.updateProfile((p) => ({
            ...rememberTrainingSelection(p),
            activeTask: id,
            notes: { ...p.notes, [id]: value },
          }));
        }}
      />
      <section class="flat-section more">
        <details class="level-update">
          <summary>Set your level by hand</summary>
          <PlayerStatistics {profile} skill={skill.name} />
          <form class="level-form" onsubmit={saveLevel}>
            <label
              >{skill.name} level<input
                aria-label={skill.name + " level"}
                type="number"
                min="1"
                max={skill.maxLevel}
                step="1"
                required
                value={level}
                oninput={(e) => (level = e.currentTarget.value)}
              /></label
            ><Button type="submit">Save level</Button>
          </form>
          <p class="cap" role="status"><GameText text={message} /></p>
        </details>
        {#if profile.mode === "f2p"}<p class="cap">
            <GameText text={skill.membersNote} />
          </p>{/if}
        <WikiAction
          page={profile.mode === "f2p"
            ? (skill.trainingWiki ?? skill.wiki)
            : skill.wiki}
          label="Wiki training guide"
        />
      </section>
    </aside>
  </div>
</div>

<style>
  .cap {
    margin: 0;
    font-size: var(--font-caption);
    line-height: 1.5;
    color: var(--muted);
  }
  .skill-nav {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 20px;
  }
  .skill-nav a {
    display: inline-flex;
    align-items: center;
    min-height: 36px;
    color: var(--muted);
    text-decoration: none;
  }
  .skill-nav a:hover {
    color: var(--text);
  }
  .path-section {
    display: flex;
    flex-direction: column;
    gap: 14px;
    margin-bottom: 28px;
  }
  .path-section header {
    display: flex;
    align-items: baseline;
    gap: 12px;
  }
  .to-level {
    margin-left: auto;
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    color: var(--acct);
    cursor: pointer;
  }
  .to-level:hover {
    text-decoration: underline;
  }
  .path-section h2 {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
  }
  .skill-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 28px 48px;
    align-items: start;
  }
  .skill-main,
  .skill-aside {
    display: flex;
    flex-direction: column;
    gap: 28px;
    min-width: 0;
  }
  @media (min-width: 1100px) {
    .skill-layout {
      grid-template-columns: minmax(0, 1fr) 340px;
    }
  }
  .where :global(.training-map > h3) {
    display: none;
  }
  .skill-aside :global(.pack-row input) {
    accent-color: var(--acc);
  }
  .more {
    gap: 8px;
  }
  .level-update > summary {
    display: inline-flex;
    align-items: center;
    min-height: 36px;
    color: var(--muted);
    cursor: pointer;
  }
  .level-update > summary:hover {
    color: var(--text);
  }
  .level-update :global(.level-form) {
    margin-top: 8px;
    flex-wrap: wrap;
  }
  .level-update :global(.level-form input) {
    max-width: 120px;
  }
  .skill-lock {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  .skill-lock :global(.source-banner) {
    margin: 0;
    align-self: stretch;
  }
</style>
