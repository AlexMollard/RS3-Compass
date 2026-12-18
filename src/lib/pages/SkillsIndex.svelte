<script lang="ts">
  import { goto } from "$app/navigation";
  import {
    SKILLS,
    availableStages,
    skillNeedsMembership,
    trainingMethod,
    trainingRangeLabel,
    trainingStage,
    trainingSupplies,
    type SkillRecord,
  } from "../../data";
  import { activeProfile, getCompass } from "../compassContext";
  import { skillPath } from "../navigation";
  import { xpForLevel } from "../xpLevels";
  import ChoiceStrip from "../components/ChoiceStrip.svelte";
  import GameArt from "../components/GameArt.svelte";
  import GameText from "../components/GameText.svelte";
  import PageHeading from "../components/PageHeading.svelte";
  import TrainingPath from "../components/TrainingPath.svelte";

  const GROUPS = ["Combat", "Gathering", "Artisan", "Support", "Elite"];
  const controller = getCompass();
  const saved = controller.state;
  let profile = $derived(activeProfile($saved));
  let filter = $state("all");
  let picked = $state<string>();
  const short = new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 2,
  });

  function row(skill: SkillRecord) {
    const level = profile.levels[skill.name];
    const cap =
      profile.mode === "f2p"
        ? (skill.freeToPlayCap ?? skill.maxLevel)
        : skill.maxLevel;
    const xp = profile.statistics?.skills[skill.name]?.xp;
    const capped = level != null && level >= cap;
    // Share of the way to the next level, from Hiscores XP; without it the bar shows the way to the cap.
    const progress = capped
      ? 1
      : level == null
        ? 0
        : xp != null
          ? Math.min(
              1,
              Math.max(
                0,
                (xp - xpForLevel(level)) /
                  (xpForLevel(level + 1) - xpForLevel(level)),
              ),
            )
          : level / cap;
    const left = capped
      ? "at cap"
      : level == null
        ? "not recorded"
        : xp != null
          ? short
              .format(Math.max(0, xpForLevel(level + 1) - xp))
              .toLowerCase() + " XP"
          : `${cap - level} to cap`;
    const locked = skillNeedsMembership(skill, profile);
    // The overview follows the level, not a lower stretch picked earlier on the skill page.
    const stage = locked
      ? undefined
      : trainingStage(skill, { ...profile, trainingRanges: undefined });
    const method = stage ? trainingMethod(skill, profile, stage) : undefined;
    return { skill, level, cap, capped, progress, left, locked, stage, method };
  }

  let rows = $derived(SKILLS.map(row));
  let total = $derived(rows.reduce((sum, r) => sum + (r.level ?? 0), 0));
  let cappedCount = $derived(rows.filter((r) => r.capped).length);
  let shown = $derived(filter === "all" ? rows : rows.filter((r) => !r.capped));
  let groups = $derived(
    GROUPS.map((name) => ({
      name,
      rows: shown.filter((r) => r.skill.category === name),
    })).filter((g) => g.rows.length),
  );
  // Phones have no room for the preview panel, so a tap opens the skill itself.
  const phone = () => matchMedia("(max-width: 760px)").matches;
  let selected = $derived(
    rows.find((r) => r.skill.name === picked) ??
      shown.find((r) => !r.capped && r.method) ??
      rows[0],
  );
  let supplies = $derived(
    selected.stage && selected.method
      ? trainingSupplies(selected.stage, selected.method)
      : [],
  );
</script>

<div class="skills-index page-enter">
  <PageHeading
    title="Skills"
    subtitle={`Total level ${total.toLocaleString()} · ${cappedCount} of ${SKILLS.length} at their cap`}
  >
    {#snippet trailing()}<ChoiceStrip
        label="Show"
        legend="hidden"
        name="skills-filter"
        value={filter}
        choices={[
          { value: "all", label: "All" },
          { value: "open", label: "Not at cap" },
        ]}
        onChange={(value) => (filter = value)}
      />{/snippet}
  </PageHeading>

  <div class="layout">
    <table class="data-table skills">
      <thead>
        <tr>
          <th scope="col">Skill</th>
          <th scope="col" class="num">Level</th>
          <th scope="col">To next level</th>
          <th scope="col">Train next</th>
        </tr>
      </thead>
      {#each groups as group (group.name)}
        <tbody>
          <tr class="group"
            ><th scope="rowgroup" colspan="4">{group.name}</th></tr
          >
          {#each group.rows as r (r.skill.name)}
            <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
            <!-- The skill link in the row is the keyboard path; the row click is a mouse shortcut. -->
            <tr
              class:on={r === selected}
              onclick={() =>
                phone()
                  ? void goto(skillPath(r.skill.name))
                  : (picked = r.skill.name)}
              ondblclick={() => void goto(skillPath(r.skill.name))}
            >
              <th scope="row">
                <a
                  class="name"
                  href={skillPath(r.skill.name)}
                  onclick={(e) => {
                    // A plain click previews the plan here; the link still opens the skill page.
                    if (
                      !phone() &&
                      !e.metaKey &&
                      !e.ctrlKey &&
                      !e.shiftKey &&
                      r !== selected
                    ) {
                      e.preventDefault();
                      picked = r.skill.name;
                    }
                  }}
                  ><span class="cell-art"
                    ><GameArt file={r.skill.icon} size={24} /></span
                  >{r.skill.name}</a
                >
              </th>
              <td class="num">{r.level ?? "?"}</td>
              <td>
                <span class="progress">
                  <span class="bar" class:capped={r.capped}
                    ><i style:width={`${r.progress * 100}%`}></i></span
                  >
                  <span class="meta">{r.left}</span>
                </span>
              </td>
              <td class="next">
                {#if r.capped}—{:else if r.locked}Members only{:else}{r.method
                    ?.title ??
                    r.stage?.title ??
                    "—"}{/if}
              </td>
            </tr>
          {/each}
        </tbody>
      {/each}
    </table>

    <aside class="plan" aria-labelledby="plan-title">
      <header>
        <span class="cell-art"
          ><GameArt file={selected.skill.icon} size={32} /></span
        >
        <div>
          <h2 id="plan-title">{selected.skill.name}</h2>
          <p class="meta">
            Level {selected.level ?? "?"} · {selected.left}{selected.capped ||
            selected.level == null
              ? ""
              : " to " + ((selected.level ?? 0) + 1)}
          </p>
        </div>
      </header>
      {#if selected.stage}
        <TrainingPath
          stages={availableStages(selected.skill, profile.mode)}
          level={selected.level}
          selected={selected.stage.from}
          label={(s) => trainingRangeLabel(selected.skill, s, profile.mode)}
        />
      {/if}
      {#if selected.method && selected.stage}
        <div>
          <p class="meta">
            {trainingRangeLabel(selected.skill, selected.stage, profile.mode)}
          </p>
          <h3>{selected.method.title}</h3>
          <p class="why"><GameText text={selected.method.benefit} /></p>
        </div>
        {#if supplies.length}<div>
            <p class="meta">Bring</p>
            <ul class="bring">
              {#each supplies as item (item)}<li>
                  <GameText text={item} />
                </li>{/each}
            </ul>
          </div>{/if}
      {:else if selected.locked}
        <p class="why">
          Training past level {selected.skill.freeToPlayCap} needs membership.
        </p>
      {/if}
      <a class="open" href={skillPath(selected.skill.name)}
        >Open the {selected.skill.name} plan →</a
      >
    </aside>
  </div>
</div>

<style>
  .layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 28px 40px;
    align-items: start;
  }
  @media (min-width: 1100px) {
    .layout {
      grid-template-columns: minmax(0, 1fr) 380px;
    }
  }
  .skills {
    width: 100%;
  }
  .skills tbody tr:not(.group) {
    cursor: pointer;
  }
  /* Row headers otherwise take the column headers' bottom-only padding. */
  .skills tbody tr:not(.group) th {
    padding: 4px 16px 4px 0;
  }
  .skills tbody tr:not(.group):hover td,
  .skills tbody tr:not(.group):hover th {
    background: color-mix(in srgb, var(--raised) 50%, transparent);
  }
  .skills tr.on td,
  .skills tr.on th {
    background: var(--raised);
  }
  .group th {
    padding-top: 18px;
    font-size: var(--font-caption);
    font-weight: 600;
    color: var(--muted);
  }
  .name {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    color: var(--text);
    text-decoration: none;
    font-weight: 500;
  }
  .progress {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .progress .meta {
    flex: none;
    width: 84px;
    text-align: right;
  }
  .bar {
    flex: 1;
    height: 6px;
    min-width: 60px;
    border-radius: 1px;
    background: var(--raised);
    overflow: hidden;
  }
  .bar i {
    display: block;
    height: 100%;
    background: var(--acc);
  }
  .bar.capped i {
    background: var(--good);
  }
  .next {
    color: var(--muted);
  }
  .plan {
    position: sticky;
    top: calc(var(--sticky-top, 64px) + 20px);
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding-left: 28px;
    border-left: 1px solid var(--line);
  }
  .plan header {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .plan h2 {
    margin: 0;
    font-family: var(--font-title, inherit);
    font-size: 22px;
    font-weight: 600;
  }
  .plan h3 {
    margin: 4px 0 0;
    font-size: 15px;
    font-weight: 600;
  }
  .plan p {
    margin: 0;
  }
  .why {
    margin-top: 6px !important;
    color: var(--muted);
    line-height: 1.6;
  }
  .bring {
    list-style: none;
    margin: 6px 0 0;
    padding: 0;
  }
  .bring li {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 4px;
    padding: 7px 0;
    border-bottom: 1px solid var(--line);
  }
  .open {
    color: var(--acct);
  }
  @media (max-width: 1099px) {
    .plan {
      position: static;
      padding-left: 0;
      border-left: 0;
      border-top: 1px solid var(--line);
      padding-top: 20px;
      order: -1;
    }
  }
  @media (max-width: 760px) {
    .plan {
      display: none;
    }
    .skills th:nth-child(4),
    .skills td.next {
      display: none;
    }
  }
</style>
