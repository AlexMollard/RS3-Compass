<script lang="ts">
  import { Search } from "@lucide/svelte";
  import { skillByName, type Profile } from "../../data";
  import { SLAYER_BLOCKS, SLAYER_VERDICTS } from "../../slayerGuide";
  import {
    SLAYER_HELMET_IMAGE,
    SLAYER_TASK_EXTRAS,
    gearStyleFor,
    slayerGearMethod,
  } from "../../slayerGear";
  import {
    ALTERNATIVE_IDS,
    byLadder,
    canUseMaster,
    masterFor,
    mastersFor,
  } from "../../slayerMasters";
  import {
    ALTERNATIVE_TRADEOFFS,
    groupedTasks,
    masterGaps,
    slayerTaskCard,
    type RequirementChip,
    type VerdictGroup,
  } from "../../slayerTaskView";
  import type { SlayerMaster, SlayerTask } from "../../slayerTypes";
  import { wikiHref } from "../../wiki";
  import { getCompass } from "../compassContext";
  import { GUEST_ID } from "../guest";
  import CheckedSources from "./CheckedSources.svelte";
  import ChoiceStrip from "./ChoiceStrip.svelte";
  import FallbackArt from "./FallbackArt.svelte";
  import GameArt from "./GameArt.svelte";
  import GameText from "./GameText.svelte";
  import TrainingEquipment from "./TrainingEquipment.svelte";
  import TrainingMap from "./TrainingMap.svelte";

  let { profile }: { profile: Profile } = $props();
  const compass = getCompass();
  const slayer = skillByName("Slayer");
  const id = $props.id();

  const GROUP_LABEL: Record<VerdictGroup, string> = {
    prefer: "Prefer",
    do: "Do",
    skip: "Skip",
    block: "Block",
    none: "Not rated",
  };
  const STYLE_LABEL = {
    melee: "Melee",
    ranged: "Ranged",
    magic: "Magic",
    necromancy: "Necromancy",
    any: "Any style",
  } as const;
  const SUFFIX = {
    met: "",
    below: " · not met",
    unknown: " · unknown",
  } as const;

  const choice = $derived(masterFor(profile));
  const masters = $derived(mastersFor(profile));
  // The ladder first, then the Wilderness masters, which are never the default.
  const path = $derived([
    ...masters.filter((m) => !ALTERNATIVE_IDS.includes(m.id)).sort(byLadder),
    ...masters.filter((m) => ALTERNATIVE_IDS.includes(m.id)),
  ]);
  // The master being read: the one the player picked a task from, else their own master, else the first they can use.
  let looking = $state<{ profile: string; master: string }>();
  const viewed = $derived(
    masters.find(
      (m) =>
        m.id ===
        (looking?.profile === profile.id
          ? looking.master
          : (profile.slayerTask?.master ?? choice.master?.id)),
    ) ??
      choice.master ??
      masters[0],
  );
  const saved = $derived(
    viewed && profile.slayerTask?.master === viewed.id
      ? profile.slayerTask.task
      : "",
  );
  const groups = $derived(viewed ? groupedTasks(profile, viewed.id) : []);
  const allTasks = $derived(groups.flatMap((g) => g.tasks));
  const card = $derived(
    viewed && saved ? slayerTaskCard(profile, viewed, saved) : undefined,
  );
  const lists = $derived(viewed ? SLAYER_BLOCKS[viewed.id] : undefined);
  const gearMethod = $derived(
    viewed && card
      ? slayerGearMethod(viewed, card.task, card.verdict?.fastest.site)
      : undefined,
  );
  const nextMissing = $derived(
    choice.next ? masterGaps(profile, choice.next) : [],
  );
  // Reading a master that isn't the player's own: what they still lack for it.
  const viewedGaps = $derived(
    viewed && viewed.id !== choice.master?.id
      ? masterGaps(profile, viewed)
      : [],
  );
  const extras = $derived(
    card ? (SLAYER_TASK_EXTRAS[card.task.name] ?? []) : [],
  );

  // Task table: filter by verdict, and this master's own block / skip / prefer reasons over the general verdict.
  let filter = $state<VerdictGroup | "all">("all");
  const listReason = $derived(
    new Map(
      lists
        ? [...lists.prefer, ...lists.block, ...lists.skip].map((e) => [
            e.task,
            e.reason,
          ])
        : [],
    ),
  );
  const preferRank = $derived(
    new Map(lists ? lists.prefer.map((e, i) => [e.task, i + 1]) : []),
  );
  // Fastest first; tasks the Wiki gives no rate for follow in verdict order.
  const shownTasks = $derived(
    groups
      .filter((g) => filter === "all" || g.group === filter)
      .flatMap((g) => g.tasks.map((task) => ({ task, group: g.group })))
      .sort((a, b) => (xpOf(b.task) ?? -1) - (xpOf(a.task) ?? -1)),
  );
  const xpOf = (task: SlayerTask) => SLAYER_VERDICTS[task.name]?.xpHour;
  const compact = new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  });
  const reasonFor = (task: SlayerTask) =>
    listReason.get(task.name) ?? SLAYER_VERDICTS[task.name]?.reason ?? "";

  const req = (m: SlayerMaster) =>
    m.slayer > 1
      ? `Slayer ${m.slayer}`
      : m.combat > 0
        ? `Combat ${m.combat}`
        : "Start";
  const gapText = (chips: RequirementChip[]) =>
    chips.map((c) => c.label + SUFFIX[c.status]).join(", ");

  function pickMaster(masterId: string) {
    looking = { profile: profile.id, master: masterId };
  }
  function setTask(taskId: string) {
    if (viewed) compass.setSlayerTask({ master: viewed.id, task: taskId });
  }
  // Task search: matches show under the box while typing; names that start with the text come first.
  let query = $state("");
  let open = $state(false);
  let active = $state(0);
  const needle = $derived(query.trim().toLowerCase());
  const matches = $derived(
    needle
      ? shownAll()
          .filter(({ task }) => task.name.toLowerCase().includes(needle))
          .sort(
            (a, b) =>
              Number(!a.task.name.toLowerCase().startsWith(needle)) -
              Number(!b.task.name.toLowerCase().startsWith(needle)),
          )
          .slice(0, 8)
      : [],
  );
  function shownAll() {
    return groups.flatMap((g) =>
      g.tasks.map((task) => ({ task, group: g.group })),
    );
  }
  function choose(taskId: string, input?: HTMLInputElement) {
    setTask(taskId);
    query = "";
    open = false;
    input?.blur();
  }
  function onSearchKey(event: KeyboardEvent) {
    if (event.isComposing) return;
    const input = event.currentTarget as HTMLInputElement;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      open = true;
      const step = event.key === "ArrowDown" ? 1 : -1;
      active = (active + step + matches.length) % Math.max(matches.length, 1);
    } else if (event.key === "Enter" && matches[active]) {
      event.preventDefault();
      choose(matches[active].task.id, input);
    } else if (event.key === "Escape") {
      if (open && query) event.preventDefault();
      open = false;
    }
  }
</script>

{#snippet newTab()}<span aria-hidden="true">↗</span><span class="sr-only">
    (opens a new tab)</span
  >{/snippet}

{#snippet verdictBadge(group: VerdictGroup)}
  <span class="verdict v-{group}">{GROUP_LABEL[group]}</span>
{/snippet}

{#snippet chips(list: RequirementChip[])}
  {#each list as chip, i (chip.label)}{#if i}{", "}{/if}<span
      class="req s-{chip.status}"
      >{#if chip.wiki}<a
          href={wikiHref(chip.wiki)}
          target="_blank"
          rel="noopener noreferrer">{chip.label}</a
        >{:else}{chip.label}{/if}{SUFFIX[chip.status]}</span
    >{/each}
{/snippet}

{#if viewed}
  <div class="slayer-guide">
    <section class="masters" aria-labelledby="{id}-masters">
      <header>
        <h2 id="{id}-masters">Masters</h2>
        <span class="meta">
          {#if choice.master}yours: {choice.master.name}{/if}
          {#if choice.next}
            · next: {choice.next.name}{#if nextMissing.length}, needs {gapText(
                nextMissing,
              )}{/if}
          {/if}
        </span>
      </header>
      {#if choice.unrecorded}
        <p class="prompt" role="status">
          <a href="/levels">Record your {choice.unrecorded.join(", ")} level</a> to
          see your real master.
        </p>
      {/if}
      <div class="path" role="radiogroup" aria-label="Master to read">
        {#each path as m (m.id)}
          {@const usable = canUseMaster(profile, m)}
          <button
            type="button"
            role="radio"
            aria-checked={m.id === viewed.id}
            class:on={m.id === viewed.id}
            class:yours={m.id === choice.master?.id}
            class:locked={!usable}
            class:wild={ALTERNATIVE_IDS.includes(m.id)}
            title={(m.location ? m.name + " · " + m.location : m.name) +
              (ALTERNATIVE_IDS.includes(m.id) ? " · Wilderness" : "") +
              (usable ? "" : " · requirements not met")}
            onclick={() => pickMaster(m.id)}
            ><b>{m.name}</b><span>{req(m)}</span></button
          >
        {/each}
      </div>
      {#if viewedGaps.length}
        <p class="note">
          Not your master yet: {viewed.name} needs {gapText(viewedGaps)}.
        </p>
      {:else if ALTERNATIVE_TRADEOFFS[viewed.id]}
        <p class="note">Wilderness: {ALTERNATIVE_TRADEOFFS[viewed.id]}</p>
      {/if}
    </section>

    <section class="flat-section" aria-labelledby="{id}-task">
      <header>
        <h2 id="{id}-task">Your task from {viewed.name}</h2>
        {#if profile.id !== GUEST_ID}<span class="meta"
            >kept for this character</span
          >{/if}
      </header>
      <div class="find">
        <label class="search-field">
          <span class="sr-only">Find your task</span>
          <Search size={16} aria-hidden="true" />
          <input
            type="text"
            role="combobox"
            autocomplete="off"
            spellcheck="false"
            aria-expanded={open && matches.length > 0}
            aria-controls="{id}-matches"
            aria-activedescendant={open && matches.length
              ? `${id}-m-${active}`
              : undefined}
            placeholder={card
              ? `Change from ${card.task.name}`
              : "Type your current task"}
            bind:value={query}
            oninput={() => {
              open = true;
              active = 0;
            }}
            onfocus={() => (open = true)}
            onblur={() => (open = false)}
            onkeydown={onSearchKey}
          />
        </label>
        {#if open && needle}
          <ul
            class="matches"
            id="{id}-matches"
            role="listbox"
            aria-label="Matching tasks"
          >
            {#each matches as { task, group }, i (task.id)}
              {@const xp = xpOf(task)}
              <!-- svelte-ignore a11y_click_events_have_key_events (the combobox input handles the keys) -->
              <li
                id="{id}-m-{i}"
                role="option"
                aria-selected={i === active}
                class:active={i === active}
                onmousedown={(event) => event.preventDefault()}
                onclick={() => choose(task.id)}
                onmousemove={() => (active = i)}
              >
                <span class="cell-art"
                  ><FallbackArt
                    file={task.image}
                    size={24}
                    thumbnail={64}
                  /></span
                >
                <span class="m-name">{task.name}</span>
                {@render verdictBadge(group)}
                <span class="meta m-xp"
                  >{xp ? compact.format(xp) + "/hr" : ""}</span
                >
              </li>
            {:else}
              <li class="m-empty" role="presentation">
                No {viewed.name} task matches “{query.trim()}”.
              </li>
            {/each}
          </ul>
        {/if}
      </div>

      {#if card}
        {@const { task, verdict } = card}
        <article class="card" aria-label={task.name}>
          <header>
            <FallbackArt
              file={task.image}
              size={56}
              thumbnail={112}
              className="monster"
            />
            <div>
              <h3>
                <a
                  href={wikiHref(task.wiki)}
                  target="_blank"
                  rel="noopener noreferrer">{task.name}</a
                >
                {@render verdictBadge(verdict?.verdict ?? "none")}
              </h3>
              {#if verdict}<p class="reason">
                  <GameText text={reasonFor(task)} />
                </p>{/if}
            </div>
          </header>
          <dl class="facts">
            {#if verdict?.xpHour}<div>
                <dt>XP/hr</dt>
                <dd>{compact.format(verdict.xpHour)}</dd>
              </div>{/if}
            <div>
              <dt>Amount</dt>
              <dd>{task.amount ? task.amount.join("–") : "Not known"}</dd>
            </div>
            <div>
              <dt>Slayer</dt>
              <dd>{task.slayer}</dd>
            </div>
            {#if verdict}<div>
                <dt>Style</dt>
                <dd>
                  {STYLE_LABEL[verdict.fastest.style]}{verdict.fastest.aoe
                    ? " · area"
                    : ""}
                </dd>
              </div>
              <div class="wide">
                <dt>Best at</dt>
                <dd>{verdict.fastest.where}</dd>
              </div>{/if}
          </dl>
          {#if card.requirements.length}<p class="needs">
              Needs {@render chips(card.requirements)}
            </p>{/if}
        </article>

        {#if verdict}
          <section class="sub" aria-labelledby="{id}-how">
            <h3 id="{id}-how">How to do it fastest</h3>
            <p><GameText text={verdict.fastest.notes} /></p>
            {#if verdict.feeds.length}<p class="note">
                Also feeds {#each verdict.feeds as skill, i (skill)}{#if i}{", "}{/if}<a
                    href={"/skills/" + encodeURIComponent(skill)}>{skill}</a
                  >{/each}.
              </p>{/if}
            {#if card.showMainNote && verdict.mainNote}
              <p class="note">
                <b>On a regular account:</b>
                <GameText text={verdict.mainNote} />
              </p>
            {/if}
            {#if gearMethod?.sites.length}
              <div class="map">
                <TrainingMap method={gearMethod} {profile} />
              </div>
            {/if}
          </section>
        {:else}
          <p class="note">Compass hasn't rated this task yet.</p>
        {/if}

        {#if extras.length}
          <section class="sub" aria-labelledby="{id}-bring">
            <h3 id="{id}-bring">Bring for this task</h3>
            <ul class="bring">
              {#each extras as extra (extra.item)}
                <li>
                  <span class="cell-art"
                    ><GameArt file={extra.image} size={28} /></span
                  >
                  <span
                    ><a
                      href={wikiHref(extra.item)}
                      target="_blank"
                      rel="noopener noreferrer">{extra.item}</a
                    >
                    <span class="note"
                      >{extra.why}{#if extra.helmet}
                        <GameArt file={SLAYER_HELMET_IMAGE} size={14} /> A Slayer
                        helmet covers it.{/if}</span
                    ></span
                  >
                </li>
              {/each}
            </ul>
          </section>
        {/if}

        <p class="links meta">
          <a
            href={wikiHref(task.wiki)}
            target="_blank"
            rel="noopener noreferrer"
            >{task.name} on the Wiki {@render newTab()}</a
          >
          {#if verdict}<CheckedSources
              checked={verdict.checked}
              sources={verdict.sources}
            />{/if}
        </p>

        {#if verdict && gearMethod && slayer}
          {#key card.task.id}
            <TrainingEquipment
              skill={slayer}
              method={gearMethod}
              {profile}
              defaultStyle={gearStyleFor(verdict.fastest.style)}
              omitExtras={extras.map((extra) => extra.item)}
            />
          {/key}
        {/if}
      {:else}
        <p class="note">Pick it from the list below, or type its name.</p>
      {/if}
    </section>

    <section class="flat-section" aria-labelledby="{id}-all">
      <header>
        <h2 id="{id}-all">Every task {viewed.name} gives</h2>
        <span class="meta">{allTasks.length} tasks · fastest first</span>
      </header>
      {#if groups.length > 1}<ChoiceStrip
          label="Verdict"
          legend="hidden"
          name="{id}-verdict"
          value={filter}
          choices={[
            { value: "all", label: "All" },
            ...groups.map((g) => ({
              value: g.group,
              label: `${GROUP_LABEL[g.group]} · ${g.tasks.length}`,
            })),
          ]}
          onChange={(value) => (filter = value as VerdictGroup | "all")}
        />{/if}
      <table class="data-table tasks">
        <thead>
          <tr>
            <th scope="col">Task</th>
            <th scope="col">Verdict</th>
            <th scope="col" class="num">XP/hr</th>
            <th scope="col" class="num">Slayer</th>
            <th scope="col">Why</th>
          </tr>
        </thead>
        <tbody>
          {#each shownTasks as { task, group } (task.id)}
            {@const mine = task.id === saved}
            {@const xp = xpOf(task)}
            <tr class:mine>
              <th scope="row">
                <button
                  type="button"
                  class="task"
                  aria-pressed={mine}
                  title={mine ? "Your current task" : "Set as your task"}
                  onclick={() => setTask(task.id)}
                  ><span class="cell-art"
                    ><FallbackArt
                      file={task.image}
                      size={28}
                      thumbnail={64}
                    /></span
                  ><span>{task.name}</span>{#if mine}<span class="meta"
                      >your task</span
                    >{/if}</button
                >
              </th>
              <td>
                {@render verdictBadge(
                  group,
                )}{#if preferRank.get(task.name)}<span class="meta rank"
                    >#{preferRank.get(task.name)}</span
                  >{/if}
              </td>
              <td class="num">{xp ? compact.format(xp) : "–"}</td>
              <td class="num">{task.slayer}</td>
              <td class="why"><GameText text={reasonFor(task)} /></td>
            </tr>
          {/each}
        </tbody>
      </table>
      {#if lists}<p class="meta">
          <CheckedSources checked={lists.checked} sources={lists.sources} />
        </p>{/if}
    </section>
  </div>
{/if}

<style>
  .slayer-guide {
    display: flex;
    flex-direction: column;
    gap: 28px;
    min-width: 0;
  }
  p {
    margin: 0;
    line-height: 1.6;
    overflow-wrap: anywhere;
  }
  .note {
    color: var(--muted);
  }
  .masters {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .masters header,
  .sub h3 {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 12px;
  }
  .masters h2 {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
  }
  .prompt a,
  .note a,
  .needs a {
    color: var(--acct);
  }
  .path {
    display: flex;
    gap: 2px;
  }
  .path button {
    flex: 1 1 0;
    min-width: 0;
    height: 48px;
    padding: 6px 8px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 2px;
    overflow: hidden;
    text-align: left;
    font: inherit;
    color: var(--muted);
    background: transparent;
    border: 1px solid var(--line);
    border-radius: 2px;
    cursor: pointer;
  }
  .path button.locked {
    background: var(--card);
    color: var(--faint);
  }
  .path button.wild {
    border-style: dashed;
  }
  .path button.yours {
    box-shadow: inset 0 -2px 0 var(--acct);
  }
  .path button:hover {
    border-color: var(--faint);
    color: var(--text);
  }
  .path button.on {
    border-color: var(--acc);
    background: var(--raised);
    color: var(--text);
  }
  .path button:focus-visible {
    outline: 2px solid var(--acc);
    outline-offset: 2px;
  }
  .path b {
    font-size: 12px;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .path span {
    font: 11px var(--font-mono);
    color: var(--faint);
    white-space: nowrap;
  }
  .find {
    position: relative;
  }
  .find input {
    min-height: 44px;
    font-size: 15px;
  }
  .matches {
    position: absolute;
    z-index: 20;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    margin: 0;
    padding: 4px 0;
    list-style: none;
    background: var(--card);
    border: 1px solid var(--line-strong);
    border-radius: 3px;
  }
  .matches li[role="option"] {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 40px;
    padding: 4px 12px;
    cursor: pointer;
  }
  .matches li.active {
    background: var(--raised);
  }
  .m-name {
    flex: 1;
    min-width: 0;
  }
  .m-xp {
    width: 72px;
    text-align: right;
  }
  .m-empty {
    padding: 8px 12px;
    color: var(--muted);
  }
  .card {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .card header {
    display: flex;
    gap: 14px;
    align-items: flex-start;
  }
  .card :global(.monster) {
    flex: none;
    aspect-ratio: 1 / 1;
    object-fit: contain;
    padding: 4px;
    background: var(--raised);
    border-radius: 3px;
  }
  .card h3 {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
    margin: 0;
    font-size: 20px;
    font-weight: 600;
  }
  .card h3 a {
    color: var(--text);
    text-decoration: none;
  }
  .card h3 a:hover {
    color: var(--acct);
  }
  .reason {
    margin-top: 4px;
    color: var(--muted);
  }
  .facts {
    display: flex;
    flex-wrap: wrap;
    gap: 12px 36px;
    margin: 0;
  }
  .facts dt {
    font-size: var(--font-caption);
    color: var(--muted);
  }
  .facts dd {
    margin: 2px 0 0;
    font: 500 18px var(--font-mono);
  }
  .facts .wide dd {
    font: 500 15px var(--font-ui, inherit);
  }
  .needs {
    font-size: var(--font-caption);
    color: var(--muted);
  }
  .req.s-met {
    color: var(--good);
  }
  .req.s-below {
    color: var(--bad);
  }
  .req.s-unknown {
    color: var(--warn);
  }
  .sub {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .sub h3 {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
  }
  .map {
    min-width: 0;
  }
  .bring {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .bring li {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    padding: 8px 0;
    border-bottom: 1px solid var(--line);
  }
  .bring a {
    color: var(--text);
    font-weight: 500;
  }
  .bring .note {
    display: block;
    font-size: var(--font-caption);
  }
  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
  }
  .verdict {
    display: inline-block;
    padding: 0 7px;
    border: 1px solid currentColor;
    border-radius: 2px;
    font: 500 12px/1.6 var(--font-mono);
    white-space: nowrap;
  }
  .v-prefer {
    color: var(--good);
  }
  .v-do {
    color: var(--text);
    border-color: var(--line-strong);
  }
  .v-skip {
    color: var(--warn);
  }
  .v-block {
    color: var(--bad);
  }
  .v-none {
    color: var(--muted);
    border-color: var(--line);
  }
  .tasks tbody th {
    padding: 4px 16px 4px 0;
    font-weight: 400;
  }
  .tasks td {
    vertical-align: middle;
    white-space: nowrap;
  }
  .tasks td.why {
    white-space: normal;
  }
  .tasks tr.mine th,
  .tasks tr.mine td {
    background: var(--raised);
  }
  .task {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    color: var(--text);
    text-align: left;
    cursor: pointer;
  }
  .task:hover span:nth-child(2) {
    color: var(--acct);
  }
  .task:focus-visible {
    outline: 2px solid var(--acc);
    outline-offset: 2px;
  }
  .rank {
    margin-left: 6px;
  }
  .why {
    color: var(--muted);
    font-size: var(--font-caption);
  }
  @media (max-width: 760px) {
    .path {
      overflow-x: auto;
      padding-bottom: 4px;
    }
    .path button {
      flex: 0 0 96px;
    }
    .tasks th:nth-child(5),
    .tasks td.why {
      display: none;
    }
  }
</style>
