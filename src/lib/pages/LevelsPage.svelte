<script lang="ts">
  import { beforeNavigate, goto } from "$app/navigation";
  import { ChevronLeft } from "@lucide/svelte";
  import { skillByName } from "../../data";
  import { SKILL_GAME_ORDER } from "../../skillNames";
  import { activeProfile, getCompass } from "../compassContext";
  import { applyLevelChanges, levelChanges, parseLevel } from "../levelChanges";
  import GameArt from "../components/GameArt.svelte";
  import PageHeading from "../components/PageHeading.svelte";

  const controller = getCompass();
  const saved = controller.state;
  let profile = $derived(activeProfile($saved));
  // Edits belong to one player; switching players drops them.
  let draft = $state<{ id: string; values: Record<string, string> }>({
    id: "",
    values: {},
  });
  let edits = $derived(draft.id === profile.id ? draft.values : {});
  let changes = $derived(levelChanges(profile.levels, edits));
  let changed = $derived(new Map(changes.map((c) => [c.skill, c])));
  let recorded = $derived(
    SKILL_GAME_ORDER.filter((name) => profile.levels[name] !== undefined)
      .length,
  );
  const skills = SKILL_GAME_ORDER.map((name) => skillByName(name)!);

  function edit(name: string, value: string) {
    if (draft.id !== profile.id) draft = { id: profile.id, values: {} };
    draft.values[name] = value;
  }
  function invalid(name: string, cap: number) {
    const value = edits[name];
    return value !== undefined && parseLevel(value, cap) === null;
  }
  let anyInvalid = $derived(
    skills.some((skill) => invalid(skill.name, skill.maxLevel)),
  );
  function note(name: string, cap: number) {
    if (invalid(name, cap)) return `Enter a level from 1 to ${cap}`;
    const change = changed.get(name);
    if (change)
      return change.from === null ? "Was unknown" : `Was ${change.from}`;
    return profile.levels[name] === undefined ? "Unknown" : "Recorded";
  }
  function describe(change: (typeof changes)[number]) {
    if (change.from === null) return `${change.skill} added at ${change.to}`;
    if (change.to === null) return `${change.skill} now unknown`;
    return `${change.skill} ${change.from} → ${change.to}`;
  }
  // Saving clears the draft before it navigates, so a saved page never asks.
  beforeNavigate(({ cancel, type }) => {
    // Closing the tab is handled by the beforeunload guard below.
    if (
      type !== "leave" &&
      changes.length &&
      !confirm("Leave without saving your level changes?")
    )
      cancel();
  });
  function leave() {
    draft = { id: "", values: {} };
    void goto("/");
  }
  function save() {
    if (!changes.length || anyInvalid) return;
    const saving = changes;
    controller.updateProfile((p) => ({
      ...p,
      levels: applyLevelChanges(p.levels, saving),
    }));
    controller.notify(
      `Saved ${saving.length} level ${saving.length === 1 ? "change" : "changes"} for ${profile.name}.`,
    );
    leave();
  }
</script>

<svelte:window
  onbeforeunload={(event) => {
    if (changes.length) event.preventDefault();
  }}
/>

<form
  class="levels-page page-enter"
  onsubmit={(event) => {
    event.preventDefault();
    save();
  }}
>
  <PageHeading
    title="Update recorded levels"
    subtitle={`${profile.name} · ${recorded} of ${skills.length} recorded`}
  >
    {#snippet trailing()}
      <a class="btn btn-quiet" href="/"
        ><ChevronLeft size={16} aria-hidden="true" />Back</a
      >
    {/snippet}
  </PageHeading>
  <p class="cap">
    Leave a skill blank if you don't know it; blank means unknown, never zero.
    Group comparisons use published Hiscores levels, never what's typed here.
  </p>

  <table class="data-table levels-table">
    <thead>
      <tr>
        <th scope="col">Skill</th>
        <th scope="col">Status</th>
        <th scope="col" class="num">Level</th>
      </tr>
    </thead>
    <tbody>
      {#each skills as skill (skill.name)}
        <tr
          class:changed={changed.has(skill.name)}
          class:invalid={invalid(skill.name, skill.maxLevel)}
        >
          <td
            ><span class="cell-art"
              ><GameArt file={skill.icon} size={24} /><label
                for={"level-" + skill.name}>{skill.name}</label
              ></span
            ></td
          >
          <td class="note">{note(skill.name, skill.maxLevel)}</td>
          <td class="num"
            ><input
              id={"level-" + skill.name}
              class="level-input num"
              inputmode="numeric"
              autocomplete="off"
              maxlength="3"
              placeholder="?"
              aria-invalid={invalid(skill.name, skill.maxLevel) || undefined}
              value={edits[skill.name] ?? profile.levels[skill.name] ?? ""}
              oninput={(event) => edit(skill.name, event.currentTarget.value)}
            /></td
          >
        </tr>
      {/each}
    </tbody>
  </table>

  <div class="levels-bar">
    <span class="levels-summary" role="status"
      ><b
        >{changes.length
          ? `${changes.length} ${changes.length === 1 ? "change" : "changes"}`
          : "No changes"}</b
      >
      {#if changes.length}<span class="cap"
          >{changes.map(describe).join(" · ")}</span
        >{/if}</span
    >
    <button type="button" class="btn btn-quiet" onclick={leave}>Cancel</button>
    <button
      type="submit"
      class="btn btn-primary"
      disabled={!changes.length || anyInvalid}>Save levels</button
    >
  </div>
</form>

<style>
  .levels-page {
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding-top: 4px;
  }
  .cap {
    font-size: var(--font-caption);
    color: var(--muted);
  }
  .cap {
    margin: 0;
    max-width: 680px;
  }
  .levels-table td {
    height: 44px;
  }
  .levels-table .note {
    font-size: var(--font-caption);
  }
  tr.changed .note {
    color: var(--acct);
  }
  tr.invalid .note {
    color: var(--bad);
  }
  .levels-table label {
    color: var(--text);
  }
  .level-input {
    width: 64px;
    height: var(--control-size);
    border: 1px solid var(--edge);
    border-radius: 3px;
    background: var(--deep);
    color: var(--text);
    text-align: right;
    font-size: 14px;
  }
  tr.invalid .level-input {
    border-color: var(--bad);
  }
  .level-input::placeholder {
    color: var(--muted);
  }
  .levels-bar {
    position: sticky;
    bottom: 0;
    z-index: 5;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    padding: 14px 16px;
    background: color-mix(in srgb, var(--bg) 95%, transparent);
    border-top: 1px solid var(--line);
  }
  .levels-summary {
    flex-grow: 1;
  }
  .levels-bar .btn-primary:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
  @media (max-width: 760px) {
    .levels-bar {
      bottom: calc(60px + env(safe-area-inset-bottom));
      padding: 12px;
    }
  }
</style>
