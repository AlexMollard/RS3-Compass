<script lang="ts">
  import {
    availableTrainingOptions,
    trainingMethod,
    trainingRangeLabel,
    type Profile,
    type SkillRecord,
  } from "../../data";
  import { efficientSlayerRoute } from "../../slayerMasters";
  import { wikiHref } from "../../wiki";
  import { skillPath } from "../navigation";
  import CheckedSources from "./CheckedSources.svelte";
  import GameArt from "./GameArt.svelte";
  import GameText from "./GameText.svelte";
  import TrainingEquipment from "./TrainingEquipment.svelte";
  let {
    skill,
    stage,
    profile,
    selectedId,
    onSelect,
  }: {
    skill: SkillRecord;
    stage: SkillRecord["stages"][number];
    profile: Profile;
    selectedId?: string;
    onSelect: (id: string) => void;
  } = $props();
  const options = $derived(
    availableTrainingOptions(stage, profile.mode, profile.kind),
  );
  const selected = $derived(trainingMethod(skill, profile, stage, selectedId));
  const rangeLabel = $derived(trainingRangeLabel(skill, stage, profile.mode));
  // Computed from the profile's levels, not the range: it shows once the player can use Vannaka or above.
  const route = $derived(efficientSlayerRoute(skill.name, profile));
</script>

{#if selected}
  <div class="training-method-view">
    <section class="flat-section" aria-labelledby={`stage-${skill.name}`}>
      <header>
        <h2 id={`stage-${skill.name}`}>{stage.title}</h2>
        <span class="meta">{rangeLabel}</span>
      </header>
      <table class="data-table methods">
        <thead>
          <tr>
            <th scope="col">Method</th>
            <th scope="col">Where</th>
            <th scope="col">Needs</th>
          </tr>
        </thead>
        <tbody>
          {#each options as option (option.id)}
            {@const isSelected = option.id === selected.id}
            {@const site = option.sites[0]}
            <tr class:selected={isSelected}>
              <td>
                <label class="method">
                  <input
                    class="sr-only"
                    type="radio"
                    name={`training-method-${skill.name}`}
                    value={option.id}
                    checked={isSelected}
                    onchange={() => {
                      if (option.id !== selected.id) onSelect(option.id);
                    }}
                  />
                  <span class="cell-art"
                    ><GameArt file={option.image} size={32} /></span
                  >
                  <span class="method-copy">
                    <b>{option.title}</b>
                  </span>
                </label>
              </td>
              <td>
                {#if site}<a
                    href={wikiHref(site.wiki)}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={site.label + " on RuneScape Wiki (opens a new tab)"}
                    >{site.label}</a
                  >{/if}
              </td>
              <td class="needs">
                {#each option.requirements ?? [] as requirement}<span
                    ><GameText text={requirement} /></span
                  >{/each}
              </td>
            </tr>
          {/each}
          {#if route}
            <tr>
              <td>
                <a class="method" href={skillPath("Slayer")}>
                  {#if route.master.image}<span class="cell-art"
                      ><GameArt file={route.master.image} size={32} /></span
                    >{/if}
                  <span class="method-copy">
                    <b>Slayer tasks from {route.master.name}</b>
                    <span class="method-description">{route.reason}</span>
                  </span>
                </a>
              </td>
              <td colspan="2" class="needs"
                >Also trains {route.feeds.join(", ")}</td
              >
            </tr>
          {/if}
        </tbody>
      </table>
      <p class="method-detail">
        <strong>{selected.title}:</strong>
        <GameText text={selected.method} />
      </p>
      <p class="lead"><GameText text={selected.benefit} /></p>
      {#if selected.risks}<p class="risk">
          <strong>Take care:</strong>
          <GameText text={selected.risks} />
        </p>{/if}
      {#if stage.method}<p class="note">
          <GameText text={stage.method} />
        </p>{/if}
      <p class="links meta">
        <a
          href={wikiHref(selected.wiki)}
          target="_blank"
          rel="noopener noreferrer">{selected.title} on the Wiki ↗</a
        >
        {#if selected.checked && selected.sources?.length}<CheckedSources
            checked={selected.checked}
            sources={selected.sources}
          />{/if}
      </p>
    </section>
    <TrainingEquipment {skill} {profile} method={selected} />
  </div>
{/if}

<style>
  .training-method-view {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  p {
    margin: 0;
    line-height: 1.6;
  }
  .lead {
    color: var(--muted);
    max-width: 760px;
  }
  .methods td {
    vertical-align: middle;
  }
  .methods .cell-art :global(img) {
    width: 32px;
    height: 32px;
    object-fit: contain;
  }
  .method-detail {
    max-width: 760px;
  }
  .method-detail strong {
    font-weight: 600;
  }
  .methods :is(th, td):first-child {
    padding-left: 12px;
    padding-right: 28px;
  }
  .methods :is(th, td):last-child {
    padding-right: 12px;
  }
  .methods td {
    transition:
      background-color var(--dur-fast) var(--ease-out),
      box-shadow var(--dur-fast) var(--ease-out);
  }
  .methods tbody tr:has(input):hover td {
    background: color-mix(in srgb, var(--raised) 50%, transparent);
  }
  .methods tr.selected td,
  .methods tr.selected:hover td {
    background: var(--raised);
  }
  .methods tr.selected td:first-child {
    box-shadow: inset 2px 0 0 var(--acc);
  }
  .method {
    display: flex;
    gap: 12px;
    align-items: center;
    cursor: pointer;
    color: var(--text);
    text-decoration: none;
  }
  .method:has(input:focus-visible) {
    outline: 2px solid var(--acc);
    outline-offset: 2px;
  }
  .method-copy {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .method-copy b {
    font-weight: 500;
  }
  .method-description {
    color: var(--muted);
    line-height: 1.5;
  }
  .needs {
    color: var(--muted);
    font-size: var(--font-caption);
  }
  .needs span {
    display: block;
  }
  .risk strong {
    font-weight: 600;
  }
  .note {
    color: var(--muted);
  }
  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
    overflow-wrap: anywhere;
  }
  @media (max-width: 760px) {
    .methods th:nth-child(3),
    .methods td.needs {
      display: none;
    }
  }
</style>
