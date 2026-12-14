<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import {
    SKILLS,
    skillByName,
    availableStages,
    nextQuest,
    type Profile,
    toggleItem,
    skillNeedsMembership,
    trainingStage,
    trainingMethod,
    trainingSupplies,
    trainingRangeLabel,
  } from "../../data";
  import { wikiHref } from "../../wiki";
  import { activeProfile, getCompass } from "../compassContext";
  import { parseLevel } from "../levelChanges";
  import { questPath } from "../navigation";
  import { packKey } from "../packing";
  import ActivityNotes from "../components/ActivityNotes.svelte";
  import Button from "../components/Button.svelte";
  import ChoiceStrip from "../components/ChoiceStrip.svelte";
  import GameArt from "../components/GameArt.svelte";
  import GameStat from "../components/GameStat.svelte";
  import GameText from "../components/GameText.svelte";
  import GameWindow from "../components/GameWindow.svelte";
  import ItemList from "../components/ItemList.svelte";
  import LevelBar from "../components/LevelBar.svelte";
  import NextUp from "../components/NextUp.svelte";
  import PageHeading from "../components/PageHeading.svelte";
  import SkillGrid from "../components/SkillGrid.svelte";
  import ResponsivePicker from "../components/ResponsivePicker.svelte";
  import SearchField from "../components/SearchField.svelte";
  import SourceBanner from "../components/SourceBanner.svelte";
  import TrainingMethods from "../components/TrainingMethods.svelte";
  import TrainingMap from "../components/TrainingMap.svelte";
  import WikiAction from "../components/WikiAction.svelte";
  import PlayerStatistics from "../components/PlayerStatistics.svelte";
  let { selectedSkill = "" }: { selectedSkill?: string } = $props();
  const controller = getCompass();
  const saved = controller.state;
  const compact = controller.compact;
  const saveError = controller.storageError;
  let profile = $derived(activeProfile($saved));
  let skill = $derived(skillByName(selectedSkill) ?? SKILLS[0]);
  let isSlayer = $derived(skill.name === "Slayer");
  let isRunecraftingGuide = $derived(
    skill.name === "Runecrafting" && profile.mode === "members",
  );
  // The Runecrafting kit sits in the aside only while the aside is a column
  // beside the centre; until mounted (SSR) it takes the narrow slot.
  let wide = $state(false);
  onMount(() => {
    const query = window.matchMedia("(min-width: 1200px)");
    const update = () => (wide = query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  });
  let kitInAside = $derived(wide && !$compact);
  let search = $state("");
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
  let supplies = $derived(
    stage && method ? trainingSupplies(stage, method) : [],
  );
  let task = $derived("train-" + skill.name);
  let packedItems = $derived(
    supplies.filter((item) => profile.packed.includes(packKey(task, item))),
  );
  let done = $derived(profile.completedTasks.includes(task));
  let next = $derived(nextQuest(profile));
  // Session target: the level after the selected range, capped at the view's
  // maximum (10–19 aims for 20; the last range aims for the cap itself).
  let target = $derived.by(() => {
    if (!stage) return undefined;
    const cap =
      profile.mode === "f2p"
        ? (skill.freeToPlayCap ?? skill.maxLevel)
        : skill.maxLevel;
    return Math.min(stage.to, cap);
  });
  let filtered = $derived(
    SKILLS.filter((s) => s.name.toLowerCase().includes(search.toLowerCase())),
  );
  let xp = $derived(profile.statistics?.skills[skill.name]?.xp);
  let heading = $derived(
    "Level " +
      (current ?? "?") +
      (xp == null ? "" : " · " + xp.toLocaleString() + " XP"),
  );
  let showNext = $derived(!!stage && !!method && !isSlayer);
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
      : skill.name + " level saved on this device.";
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
        p.trainingMethods?.[skill.name] ??
        trainingMethod(skill, p, range)?.id;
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
  function complete() {
    controller.updateProfile((p) => ({
      ...rememberTrainingSelection(p),
      activeTask: task,
      completedTasks: toggleItem(p.completedTasks, task),
    }));
  }
  function switchMembers() {
    controller.updateProfile((p) => ({ ...p, mode: "members" }));
  }
</script>

{#snippet rangeStrip(range: NonNullable<typeof stage>)}
  <div class="skill-range">
    <ChoiceStrip
      variant="joined"
      label="Training range"
      name={`training-range-${skill.name}`}
      value={String(range.from)}
      choices={stages.map((entry) => ({
        value: String(entry.from),
        label: trainingRangeLabel(skill, entry, profile.mode).replace(
          /^Levels? /,
          "",
        ),
        description: trainingRangeLabel(skill, entry, profile.mode),
      }))}
      onChange={(value) => selectTraining(Number(value))}
    />
  </div>
{/snippet}

{#snippet sessionActions()}
  <Button
    variant={done ? "success" : "primary"}
    aria-pressed={done}
    disabled={(!stage || !method || needsMembership) && !done}
    onclick={complete}
  >
    {done ? "Recorded complete · undo" : "Mark session complete"}
  </Button>
  {#if done && next}<Button
      variant="link"
      onclick={() => void goto(questPath(next!.id))}
      >Open next quest →</Button
    >{/if}
{/snippet}

<div class="skill-page page-enter">
  <PageHeading title={skill.name} subtitle={heading} id="skill-title">
    {#snippet trailing()}
      <span class="skill-toolbar"
        ><Button
          variant="quiet"
          aria-pressed={$compact}
          onclick={() => compact.update((value) => !value)}
        >
          {$compact ? "Expand workspace" : "Compact training"}
        </Button></span
      >
    {/snippet}
  </PageHeading>
  <div class="skill-layout">
    <ResponsivePicker
      label="Skill"
      selection={skill.name}
      icon={skill.icon}
      mode="panel"
    >
      <aside class="tool-window skill-picker" aria-label="Skills">
        <SearchField
          label="Filter skills"
          placeholder="Filter skills"
          value={search}
          onChange={(v) => (search = v)}
        />
        <SkillGrid
          skills={filtered}
          levels={profile.levels}
          selected={skill.name}
          compact
          label="Skills"
        />
        <span class="cap">? = not recorded</span>
      </aside>
    </ResponsivePicker>

    <div class="skill-centre">
      <section class="skill-hero" aria-label={skill.name + " progress"}>
        <div class="skill-hero-main">
          <a
            class="skill-hero-icon"
            href={wikiHref(skill.wiki)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={skill.name + " on RuneScape Wiki"}
            ><GameArt file={skill.icon} size={48} /></a
          >
          <div class="stat-row">
            <GameStat label="Recorded level" value={current ?? "?"} />
            {#if target}<GameStat label="Session target" value={target} />{/if}
            {#if current != null && target}<GameStat
                label="Levels to go"
                value={Math.max(0, target - current)}
              />{/if}
          </div>
        </div>
        {#if target}<div class="skill-progress">
            <LevelBar value={current ?? 0} max={target} />
          </div>{/if}
        <p class="skill-description"><GameText text={skill.description} /></p>
        <div class="skill-progress-details">
            <details class="level-update">
              <summary>Update level</summary>
              <PlayerStatistics {profile} skill={skill.name} />
              <form class="level-form" onsubmit={saveLevel}>
                <label
                  >Recorded level<input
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
              <p class="form-message" role="status">
                <GameText text={message} />
              </p>
            </details>
        </div>
        {#if stage && method && !isSlayer}
          {@render rangeStrip(stage)}
        {/if}
      </section>

      {#if showNext && method}
        <NextUp
          title={"Next: " + method.title}
          detail={done
            ? "Session recorded. Levels, XP and supplies are not changed."
            : "Marking a session complete doesn't add XP or change levels."}
          image={method.image}
          actions={sessionActions}
        />
      {/if}

      {#if isSlayer}
        {#await import("../components/SlayerGuide.svelte")}
          <p class="cap" role="status">Loading the Slayer guide…</p>
        {:then { default: SlayerGuide }}
          <SlayerGuide {profile} />
        {:catch}
          <p class="cap" role="alert">
            Couldn't load the Slayer guide — reload the page.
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
            Couldn't load the Necromancy guide — reload the page.
          </p>
        {/await}
      {/if}

      {#if isRunecraftingGuide}
        {#await import("../components/RunecraftingGuide.svelte")}
          <p class="cap" role="status">Loading the Runecrafting guide…</p>
        {:then { default: RunecraftingGuide }}
          {#if !kitInAside}<RunecraftingGuide {profile} part="kit" />{/if}
          <RunecraftingGuide {profile} />
        {:catch}
          <p class="cap" role="alert">
            Couldn't load the Runecrafting guide — reload the page.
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
                ? "Free-to-play access limit"
                : "No training method in this view",
              message:
                (needsMembership
                  ? skill.freeToPlayCap === 0
                    ? "This skill requires membership."
                    : `The free-to-play trial ends at level ${skill.freeToPlayCap}.`
                  : "Open the skill reference to review available training.") +
                " Your recorded progress remains safe.",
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
      {#if isRunecraftingGuide && kitInAside}
        <!-- The kit half of the same lazy module; the centre mount shows its loading and error copy. -->
        {#await import("../components/RunecraftingGuide.svelte") then { default: RunecraftingGuide }}
          <RunecraftingGuide {profile} part="kit" />
        {/await}
      {/if}
      {#if stage && method && !isSlayer}
        <GameWindow
          title="Before you go"
          trailing={supplies.length
            ? packedItems.length + " / " + supplies.length
            : undefined}
          className="skill-pack"
        >
          <div class="window-body">
            <ItemList
              items={supplies}
              checked={packedItems}
              onToggle={toggleSupply}
            />
            <p class="cap">Manual checks. Compass can't see your bank.</p>
          </div>
        </GameWindow>
        <GameWindow title="Where to train" className="skill-where">
          <div class="window-body">
            <TrainingMap {method} {profile} />
          </div>
        </GameWindow>
      {/if}
      <details class="training-access">
        <summary>Access and progression</summary>
        <p><GameText text={skill.membersNote} /></p>
        <WikiAction
          page={profile.mode === "f2p"
            ? (skill.trainingWiki ?? skill.wiki)
            : skill.wiki}
          label="Wiki training reference"
        />
      </details>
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
      {#if !showNext}
        <div class="skill-actions">
          {@render sessionActions()}
          {#if done}<p class="training-completion" role="status">
              Session recorded. Levels, XP and supplies are not changed.
            </p>{/if}
        </div>
      {/if}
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

  /* Layout: picker | centre | aside from 1200px; the aside drops under the
     centre below that, and the picker becomes the "Change skill" sheet below
     1001px. */
  .skill-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
    align-items: start;
  }
  .skill-centre,
  .skill-aside {
    display: flex;
    flex-direction: column;
    gap: 20px;
    min-width: 0;
  }
  .skill-centre > *,
  .skill-aside > * {
    min-width: 0;
  }
  @media (min-width: 1001px) {
    .skill-layout {
      grid-template-columns: 216px minmax(0, 1fr);
    }
    .skill-layout > :global(.guide-picker) {
      grid-row: 1 / span 2;
      position: sticky;
      top: calc(var(--topbar-height, 72px) + 16px);
      max-height: calc(100dvh - var(--topbar-height, 72px) - 32px);
      overflow-y: auto;
      overscroll-behavior: contain;
    }
    .skill-aside {
      grid-column: 2;
    }
  }
  @media (min-width: 1200px) {
    .skill-layout {
      grid-template-columns: 216px minmax(0, 1fr) 300px;
    }
    .skill-aside {
      grid-column: 3;
      grid-row: 1;
    }
  }
  :global(.is-compact) .skill-layout {
    grid-template-columns: minmax(0, 1fr);
  }
  :global(.is-compact) .skill-aside {
    grid-column: auto;
    grid-row: auto;
  }

  /* Picker: the board's icon-and-level tiles on desktop; names return in the
     wider phone sheet. */
  .skill-picker {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px;
  }
  .skill-picker :global(.skill-grid.compact) {
    gap: 4px;
  }
  @media (min-width: 1001px) {
    .skill-picker :global(.compact .skill-tile) {
      min-height: 44px;
      padding: 0 6px;
      grid-template-columns: auto minmax(0, 1fr);
      background: var(--deep);
      border-color: var(--line);
      border-radius: 3px;
    }
    .skill-picker :global(.compact .skill-tile.selected) {
      border-color: var(--acc);
      background: var(--raised);
    }
    .skill-picker :global(.compact .skill-tile:hover) {
      border-color: var(--faint);
    }
    .skill-picker :global(.compact .skill-name) {
      display: none;
    }
    .skill-picker :global(.compact .skill-level) {
      font: 600 13px "IBM Plex Sans", sans-serif;
      color: var(--text);
    }
    .skill-picker :global(.compact .skill-level.unrecorded) {
      color: var(--muted);
      font-weight: 500;
    }
  }
  @media (max-width: 1000px) {
    .skill-picker {
      padding: 0;
      gap: 10px;
      border: 0;
      background: none;
      box-shadow: none;
      overflow: visible;
    }
    .skill-picker :global(.search-field) {
      min-height: 44px;
    }
    .skill-picker :global(.compact .skill-tile.selected) {
      background: var(--raised);
    }
  }

  /* Header and progress */
  .skill-hero {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .skill-hero-main {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 16px 24px;
  }
  .skill-hero-icon {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 56px;
    height: 56px;
    background: var(--raised);
    border-radius: 3px;
  }
  .skill-hero-icon :global(.game-art) {
    width: 40px;
    height: 40px;
    object-fit: contain;
  }
  .skill-description {
    margin: 0;
    color: var(--muted);
    max-width: 680px;
  }
  .level-update {
    margin-top: 0;
  }
  .level-update > summary {
    display: inline-flex;
    align-items: center;
    min-height: 40px;
    color: var(--text);
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
  .level-update > summary:hover {
    color: var(--acct);
  }
  .level-update :global(.level-form) {
    margin-top: 8px;
    flex-wrap: wrap;
  }
  .level-update :global(.level-form input) {
    max-width: 120px;
  }
  .skill-range {
    padding-top: 4px;
  }
  .skill-range :global(.choice-fieldset) {
    margin: 0;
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

  /* Aside */
  .window-body {
    padding: 14px 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .skill-aside :global(.skill-pack .pack-row) {
    align-items: center;
    min-height: 44px;
    padding: 6px 10px;
    border-bottom: 1px solid var(--line);
  }
  .skill-aside :global(.skill-pack .pack-row input) {
    margin-top: 0;
    accent-color: var(--acc);
    width: 18px;
    height: 18px;
  }
  .skill-aside :global(.skill-where .training-map > h3) {
    display: none;
  }
  .skill-aside :global(.notes-card) {
    border-radius: 3px;
  }
  .training-access {
    border-top: 1px solid var(--line);
  }
  .training-access > summary {
    min-height: 44px;
    padding-block: 0.7rem;
    cursor: pointer;
    font-size: 0.875rem;
  }
  .training-access p {
    font-size: 0.875rem;
    line-height: 1.6;
  }
  .skill-actions {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
  .skill-actions :global(.btn) {
    justify-content: center;
  }
  .training-completion {
    color: var(--good);
    margin: 0;
  }

  @media (max-width: 760px) {
    .skill-toolbar {
      display: none;
    }
    .skill-layout {
      gap: 16px;
    }
    .skill-centre,
    .skill-aside {
      gap: 16px;
    }
    .skill-actions :global(.btn) {
      min-height: 48px;
    }
  }
</style>
