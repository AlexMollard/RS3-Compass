<script lang="ts">
  import {
    Award,
    BookOpen,
    Check,
    ExternalLink,
    EighthNotes,
    LockOpen,
    MapPin,
    Package,
    User,
  } from "@lucide/svelte";
  import { QUESTS, skillByName, toggleItem } from "../../data";
  import { bossesUnlockedBy } from "../../bosses";
  import { QUEST_COMBAT } from "../../combatData";
  import {
    QUEST_MUSIC,
    QUICK_GUIDES,
    REWARD_LINKS,
    REWARD_REFERENCES,
    SUPPLY_LINKS,
  } from "../../questsImported";
  import { wikiHref } from "../../wiki";
  import { activeProfile, getCompass } from "../compassContext";
  import {
    INVENTORY_SIZE,
    inventorySlots,
    supplyReferences,
  } from "../inventorySlots";
  import { bossPath, questPath, skillPath } from "../navigation";
  import { packKey } from "../packing";
  import { questLine } from "../questLine";
  import { findPlayerQuest } from "../playerProgress";
  import { earlierQuests } from "../questMap";
  import { levelStatus } from "../levelStatus";
  import {
    experienceRewards,
    groupRewards,
    lampLabel,
    musicTrackName,
    rewardLineReferences,
    rewardTileArt,
  } from "../questRewards";
  import { levelForXp } from "../xpLevels";
  import { combatLevel } from "../combatLevel";
  import { LOCATIONS } from "../../locations";
  import Button from "../components/Button.svelte";
  import GameArt from "../components/GameArt.svelte";
  import GameText from "../components/GameText.svelte";
  import ItemList from "../components/ItemList.svelte";
  import PageHeading from "../components/PageHeading.svelte";
  import PlayerPortrait from "../components/PlayerPortrait.svelte";
  import QuestLine from "../components/QuestLine.svelte";
  import WorldMap from "../components/WorldMap.svelte";

  let { selectedId = "" }: { selectedId?: string } = $props();
  const controller = getCompass();
  const saved = controller.state;
  const kindLabel = { quest: "Quest", miniquest: "Miniquest", saga: "Saga" };
  // Item and unlock lines without a sprite: an icon for what the line links to.
  const REWARD_ICON = {
    place: MapPin,
    spell: BookOpen,
    music: EighthNotes,
    npc: User,
    title: Award,
    unlock: LockOpen,
    item: Package,
  };

  let profile = $derived(activeProfile($saved));
  let quest = $derived(QUESTS.find((q) => q.id === selectedId) ?? QUESTS[1]);
  let locked = $derived(quest.members && profile.mode === "f2p");
  let complete = $derived(profile.completedQuests.includes(quest.id));
  // Saved players who finished or started this quest; started is only known from Jagex's quest log.
  let playersOnQuest = $derived(
    $saved.profiles.flatMap((p) => {
      const status = findPlayerQuest(p, quest)?.status;
      if (status === "COMPLETED" || p.completedQuests.includes(quest.id))
        return [{ profile: p, done: true }];
      return status === "STARTED" ? [{ profile: p, done: false }] : [];
    }),
  );
  let wikiKey = $derived(quest.wiki.replaceAll(" ", "_"));
  let quickGuide = $derived(QUICK_GUIDES.has(wikiKey));
  let guidePage = $derived(
    quickGuide ? quest.wiki + "/Quick_guide" : quest.wiki,
  );
  let start = $derived(quest.start);
  let startLocation = $derived(LOCATIONS[start.location]);
  let subtitle = $derived(
    [
      quest.members ? "Members" : "F2P",
      kindLabel[quest.kind ?? "quest"],
      quest.availability
        ? { seasonal: "Seasonal", removed: "Removed", tutorial: "Tutorial" }[
            quest.availability
          ]
        : "",
      quest.difficulty,
      quest.length !== "None" && quest.length !== "Unknown" ? quest.length : "",
      complete ? "Completed" : "",
    ]
      .filter(Boolean)
      .join(" · "),
  );

  // Packing
  let packedItems = $derived(
    quest.supplies.filter((item) =>
      profile.packed.includes(packKey(quest.id, item)),
    ),
  );
  let supplyLinks = $derived(
    supplyReferences(quest, SUPPLY_LINKS, REWARD_REFERENCES),
  );
  let slots = $derived(
    inventorySlots(quest, profile.packed, supplyLinks).slots.length,
  );
  let copied = $state(false);

  // Can you do it? One row per need, with the player's side and what it means for them.
  type Need = {
    kind: "skill" | "quest" | "access";
    label: string;
    href?: string;
    external?: boolean;
    art?: string;
    note?: string;
    needed: string;
    you: string;
    verdict: string;
    tone: "ok" | "gap" | "info";
  };
  let combat = $derived(QUEST_COMBAT[quest.id]);
  let prerequisites = $derived(
    quest.questRequirements.map((id) =>
      QUESTS.find((entry) => entry.id === id)!,
    ),
  );
  let allEarlier = $derived(earlierQuests(quest.id, QUESTS).size);
  // The highest-level required fight, the one worth preparing food and gear for.
  let toughest = $derived(
    (combat?.required ?? []).reduce<
      { name: string; level: number } | undefined
    >(
      (top, e) =>
        typeof e.level === "number" && e.level > (top?.level ?? -1)
          ? { name: e.name, level: e.level }
          : top,
      undefined,
    )?.name,
  );
  let needs = $derived.by((): Need[] => {
    const rows: Need[] = [];
    if (locked)
      rows.push({
        kind: "access",
        label: "Membership",
        needed: "Members",
        you: "F2P",
        verdict: "Switch to Members planning to play it",
        tone: "gap",
      });
    for (const r of quest.requirements) {
      const have = profile.levels[r.skill];
      const status = levelStatus(have, r.level);
      rows.push({
        kind: "skill",
        label: r.skill,
        href: skillByName(r.skill) ? skillPath(r.skill) : undefined,
        art: skillByName(r.skill)?.icon ?? r.skill + "-icon.png",
        note: r.recommended ? (r.purpose ?? "optional") : undefined,
        needed: String(r.level),
        you: have == null ? "—" : String(have),
        verdict:
          status === "met"
            ? "Met"
            : status === "unknown"
              ? "Not recorded"
              : `${r.level - have!} short${r.recommended ? " · optional" : ""}`,
        tone:
          status === "met"
            ? "ok"
            : status === "unknown" || r.recommended
              ? "info"
              : "gap",
      });
    }
    for (const q of prerequisites) {
      const done = profile.completedQuests.includes(q.id);
      rows.push({
        kind: "quest",
        label: q.name,
        href: questPath(q.id),
        art: q.icon,
        needed: "Done",
        you: done ? "Done" : "Not done",
        verdict: done ? "Met" : "Finish it first",
        tone: done ? "ok" : "gap",
      });
    }
    return rows;
  });
  let myCombat = $derived(combatLevel(profile.levels));
  let fights = $derived(
    (
      [
        [combat?.required ?? [], false],
        [combat?.hazards ?? [], true],
      ] as const
    ).flatMap(([list, optional]) =>
      list.map((enemy) => ({
        // Tag says optional, so drop the Wiki suffix that repeats it.
        name: enemy.name.replace(/\s*[-·]\s*optional fight$/i, ""),
        href: wikiHref(enemy.wiki),
        art: enemy.image,
        level: enemy.level,
        // Only worth calling out when there is more than one fight to compare.
        tag: optional
          ? "Optional"
          : (combat?.required.length ?? 0) > 1 && enemy.name === toughest
            ? "Toughest"
            : "",
        // At or above your combat level is the one to prepare for.
        tough:
          typeof enemy.level === "number" &&
          myCombat !== undefined &&
          enemy.level >= myCombat,
      })),
    ),
  );
  let gaps = $derived(needs.filter((n) => n.tone === "gap").length);
  let unrecorded = $derived(
    needs.filter((n) => n.verdict === "Not recorded").length,
  );
  let verdict = $derived(
    complete
      ? "Already done"
      : gaps
        ? `${gaps} ${gaps === 1 ? "gap" : "gaps"} to close first`
        : unrecorded
          ? `${unrecorded} ${unrecorded === 1 ? "level" : "levels"} not recorded`
          : "Yes",
  );

  // What you get
  let groups = $derived(groupRewards(quest.rewards));
  let rewardLinks = $derived(
    new Map(
      Object.entries(REWARD_LINKS[quest.id] ?? {}).map(([index, links]) => [
        quest.rewards[Number(index)],
        links,
      ]),
    ),
  );
  let experience = $derived(experienceRewards(groups.experience));
  let otherXpLines = $derived(
    groups.experience.filter(
      (entry) =>
        !experience.lamps.some((lamp) => lamp.text === entry) &&
        !experienceRewards([entry]).fixed.size,
    ),
  );
  let music = $derived(QUEST_MUSIC[quest.id] ?? []);
  let unlockedBosses = $derived(bossesUnlockedBy(quest.id));
  let unlockedQuests = $derived(
    QUESTS.filter((q) => q.questRequirements.includes(quest.id)),
  );
  let line = $derived(questLine(quest, QUESTS));
  const skillIcon = (name: string) =>
    skillByName(name)?.icon ?? "Skills_icon.png";
  /** "61 → 64" when the player's XP is known (Hiscores), so the reward reads in their levels. */
  function levelGain(skill: string, amount: number): string | undefined {
    const xp = profile.statistics?.skills?.[skill]?.xp;
    if (xp === undefined) return undefined;
    const cap = skillByName(skill)?.maxLevel ?? 99;
    const from = levelForXp(xp, cap);
    const to = levelForXp(xp + amount, cap);
    return to > from ? `${from} → ${to}` : undefined;
  }

  $effect(() => {
    const id = quest.id;
    controller.updateProfile((p) =>
      p.activeTask === id ? p : { ...p, activeTask: id },
    );
  });
  function toggleSupply(item: string) {
    controller.updateProfile((p) => ({
      ...p,
      packed: toggleItem(p.packed, packKey(quest.id, item)),
    }));
  }
  function toggleComplete() {
    controller.updateProfile((p) => ({
      ...p,
      completedQuests: toggleItem(p.completedQuests, quest.id),
    }));
  }
  async function copyList() {
    await navigator.clipboard.writeText(quest.supplies.join("\n"));
    copied = true;
    setTimeout(() => (copied = false), 2000);
  }
</script>

{#snippet needCell(need: Need)}
  <span class="cell-art"
    >{#if need.art}<GameArt file={need.art} size={20} />{/if}{#if need.href}<a
        href={need.href}
        target={need.external ? "_blank" : undefined}
        rel={need.external ? "noopener noreferrer" : undefined}>{need.label}</a
      >{:else}<span>{need.label}</span>{/if}{#if need.note}<small class="cap"
        >{need.note}</small
      >{/if}</span
  >
{/snippet}

{#snippet fightTable()}
  <ul class="fights">
    {#each fights as fight, index (index)}
      <li class:tough={fight.tough}>
        <span class="tile"
          >{#if fight.art}<GameArt file={fight.art} size={28} />{/if}</span
        >
        <span class="gain-text">
          <a href={fight.href} target="_blank" rel="noopener noreferrer"
            >{fight.name}</a
          >
          <small
            >{typeof fight.level === "number"
              ? "Level " + fight.level
              : fight.level}{#if myCombat !== undefined && typeof fight.level === "number"}{` · you're ${myCombat}`}{/if}</small
          >
        </span>
        {#if fight.tag}<span class="fight-tag">{fight.tag}</span>{/if}
      </li>
    {/each}
  </ul>
{/snippet}

{#snippet packList()}
  {#if quest.supplies.length}
    <ItemList
      items={quest.supplies}
      checked={packedItems}
      onToggle={toggleSupply}
      references={supplyLinks}
    />
  {:else}
    <p class="cap">Nothing to pack. The Wiki lists no items for this quest.</p>
  {/if}
{/snippet}

{#snippet completeButton()}
  <Button
    variant={complete ? "success" : "secondary"}
    aria-pressed={complete}
    onclick={toggleComplete}
    >{#if complete}<Check size={15} aria-hidden="true" />{/if}{complete
      ? "Completed"
      : "Mark complete"}</Button
  >
{/snippet}

<div class="quest-page page-enter">
  <PageHeading id="quest-title" title={quest.name} {subtitle}>
    {#snippet trailing()}
      <div class="quest-actions">
        <a
          class="btn btn-primary"
          href={wikiHref(guidePage)}
          target="_blank"
          rel="noopener noreferrer"
          >{quickGuide
            ? "Quick guide on the Wiki"
            : "Walkthrough on the Wiki"}<ExternalLink
            size={15}
            aria-hidden="true"
          /></a
        >
        {#if quickGuide}<a
            class="btn btn-secondary"
            href={wikiHref(quest.wiki)}
            target="_blank"
            rel="noopener noreferrer"
            >Full Wiki page<ExternalLink size={15} aria-hidden="true" /></a
          >{/if}
        {@render completeButton()}
      </div>
    {/snippet}
  </PageHeading>
  {#if complete}<p class="done-banner">
      <Check size={18} aria-hidden="true" /><span
        ><strong>Done</strong> · {profile.name} has finished this quest.</span
      >
    </p>{/if}
  <p class="quest-why"><GameText text={quest.why} /></p>

  <div class="quest-layout">
    <div class="quest-main">
      <section class="flat-section" aria-labelledby="needs-title">
        <header>
          <h2 id="needs-title">Can you do it?</h2>
          <span class="verdict" class:gap={gaps > 0}>{verdict}</span>
        </header>
        {#if needs.length}<table class="data-table">
            <thead>
              <tr>
                <th scope="col">Needs</th>
                <th scope="col" class="num">Needed</th>
                <th scope="col" class="num">You</th>
                <th scope="col">For you</th>
              </tr>
            </thead>
            <tbody>
              {#each needs as need (need.kind + need.label + need.note)}
                <tr>
                  <td>{@render needCell(need)}</td>
                  <td class="num">{need.needed}</td>
                  <td class="num">{need.you}</td>
                  <td class="tone-{need.tone}">{need.verdict}</td>
                </tr>
              {/each}
            </tbody>
          </table>{:else}<p class="cap">
            No skill levels or earlier quests needed.
          </p>{/if}
        {#if start.access}<p class="cap">{start.access}</p>{/if}
        {#if allEarlier > prerequisites.length}<a
            class="cap-link"
            href="/quests?goal={encodeURIComponent(quest.id)}&view=path"
            >All {allEarlier} earlier quests on the quest map ›</a
          >{/if}
        {#if quest.preparationNotes?.length}<ul class="notes">
            {#each quest.preparationNotes as note (note)}<li>
                <GameText text={note} />
              </li>{/each}
          </ul>{/if}
      </section>

      {#if fights.length || combat?.notes.length}<section
          class="flat-section"
          aria-labelledby="fights-title"
        >
          <header>
            <h2 id="fights-title">Fights</h2>
            {#if fights.length}<span class="meta">{fights.length}</span>{/if}
          </header>
          {#if fights.length}{@render fightTable()}{/if}
          {#if combat?.notes.length}<ul class="notes">
              {#each combat.notes as note (note)}<li>
                  <GameText text={note} />
                </li>{/each}
            </ul>{/if}
        </section>{/if}

      <section class="flat-section" aria-labelledby="pack-title">
        <header>
          <h2 id="pack-title">Pack</h2>
          {#if quest.supplies.length}<span class="meta"
              >{packedItems.length} of {quest.supplies.length} packed · {slots} of
              {INVENTORY_SIZE} slots</span
            ><button type="button" class="copy" onclick={copyList}
              >{copied ? "Copied" : "Copy as list"}</button
            >{/if}
        </header>
        {@render packList()}
        {#if slots > INVENTORY_SIZE}<p class="cap tone-gap">
            Needs {slots} slots, more than one inventory holds. Plan a bank trip.
          </p>{/if}
      </section>
    </div>

    <aside class="quest-side">
      <section class="flat-section" aria-labelledby="start-title">
        <header><h2 id="start-title">Start</h2></header>
        <div class="start-who">
          <GameArt file={start.image} alt="" size={40} />
          <div>
            <a
              href={wikiHref(start.npcWiki)}
              target="_blank"
              rel="noopener noreferrer"><strong>{start.npc}</strong></a
            >
            <span class="cap"
              >{#if startLocation}<a
                  href={wikiHref(startLocation.wiki)}
                  target="_blank"
                  rel="noopener noreferrer">{startLocation.name}</a
                > ·
              {/if}{start.meetingPoint}</span
            >
          </div>
        </div>
        <div class="start-map">
          <WorldMap point={start.map} label={start.npc} />
        </div>
      </section>

      <section class="flat-section" aria-labelledby="rewards-title">
        <header><h2 id="rewards-title">What you get</h2></header>
        <ul class="gains">
          {#each groups.questPoints as qp (qp)}<li>
              <span class="tile"><GameArt file="Quest.png" size={24} /></span>
              <span class="gain-text"
                ><small>Quest points</small><span><GameText text={qp} /></span
                ></span
              >
            </li>{/each}
          {#each [...experience.fixed] as [skill, amount] (skill)}
            {@const gain = levelGain(skill, amount)}
            <li>
              <span class="tile"
                ><GameArt file={skillIcon(skill)} size={24} /></span
              >
              <span class="gain-text"
                ><small>{skill} XP</small><span class="num-text"
                  >+{amount.toLocaleString("en")}</span
                ></span
              >
              {#if gain}<span class="gain-side">{gain}</span>{/if}
            </li>
          {/each}
          {#each experience.lamps as lamp, index (index)}
            {@const label = lampLabel(lamp)}
            <li>
              <span class="tile"
                ><GameArt
                  file={lamp.skill ? skillIcon(lamp.skill) : "Antique_lamp.png"}
                  size={24}
                /></span
              >
              <span class="gain-text"
                ><small
                  >{lamp.count > 1 ? lamp.count + " XP lamps" : "XP lamp"} · claim
                  it yourself</small
                ><span>{label.detail ?? label.title}</span></span
              >
            </li>
          {/each}
          {#each otherXpLines as entry (entry)}<li>
              <span class="tile"
                ><GameArt file="Antique_lamp.png" size={24} /></span
              >
              <span class="gain-text"
                ><small>Experience</small><span><GameText text={entry} /></span
                ></span
              >
            </li>{/each}
          {#each [...groups.items.map((l) => [l, "items"] as const), ...groups.unlocks.map((l) => [l, "unlocks"] as const)] as [entry, group] (entry)}
            {@const links = rewardLinks.get(entry)}
            {@const art = rewardTileArt(entry, group, links, REWARD_REFERENCES)}
            <li>
              <span class="tile"
                >{#if "image" in art}<GameArt
                    file={art.image}
                    size={24}
                  />{:else}{@const Icon = REWARD_ICON[art.icon]}<Icon
                    size={18}
                    aria-hidden="true"
                  />{/if}</span
              >
              <span class="gain-text"
                ><small>{group === "items" ? "Item" : "Unlock"}</small><span
                  >{#if links}<GameText
                      text={entry}
                      references={rewardLineReferences(
                        links,
                        REWARD_REFERENCES,
                      )}
                      images={false}
                    />{:else}<GameText text={entry} />{/if}</span
                ></span
              >
            </li>
          {/each}
          {#each unlockedBosses as boss (boss.id)}<li>
              <span class="tile"><LockOpen size={18} aria-hidden="true" /></span
              >
              <span class="gain-text"
                ><small>Boss</small><a href={bossPath(boss.id)}>{boss.name}</a
                ></span
              >
            </li>{/each}
          {#if music.length}<li>
              <span class="tile"
                ><EighthNotes size={18} aria-hidden="true" /></span
              >
              <span class="gain-text"
                ><small
                  >Music · {music.length}
                  {music.length === 1 ? "track" : "tracks"}</small
                ><span
                  >{#each music as track, index (track)}{#if index}{", "}{/if}<a
                      href={wikiHref(track)}
                      target="_blank"
                      rel="noopener noreferrer">{musicTrackName(track)}</a
                    >{/each}</span
                ></span
              >
            </li>{/if}
        </ul>
      </section>

      {#if unlockedQuests.length}<section
          class="flat-section"
          aria-labelledby="opens-title"
        >
          <header>
            <h2 id="opens-title">Opens up</h2>
            <span class="meta"
              >{unlockedQuests.length}
              {unlockedQuests.length === 1 ? "quest" : "quests"}</span
            >
          </header>
          <ul class="gains">
            {#each unlockedQuests as q (q.id)}
              {@const left = q.questRequirements.filter(
                (id) => !profile.completedQuests.includes(id),
              ).length}
              {@const done = profile.completedQuests.includes(q.id)}
              <li>
                <span class="tile"><GameArt file={q.icon} size={24} /></span>
                <span class="gain-text"
                  ><small
                    >{q.members ? "Members" : "F2P"} · {q.difficulty}</small
                  ><a href={questPath(q.id)}>{q.name}</a></span
                >
                <span class="gain-side" class:ready={!done && !left}
                  >{done
                    ? "Done"
                    : left
                      ? `${left} more ${left === 1 ? "quest" : "quests"} first`
                      : "Can start"}</span
                >
              </li>
            {/each}
          </ul>
        </section>{/if}

      {#if playersOnQuest.length}<section
          class="flat-section"
          aria-labelledby="players-title"
        >
          <header>
            <h2 id="players-title">Saved players</h2>
            <span class="meta"
              >{playersOnQuest.filter((p) => p.done).length} done · {playersOnQuest.filter(
                (p) => !p.done,
              ).length} started</span
            >
          </header>
          <ul class="gains">
            {#each playersOnQuest as { profile: p, done } (p.id)}
              <li>
                <span class="tile"
                  >{#if p.source === "hiscores"}<PlayerPortrait
                      name={p.name}
                      size={32}
                    />{:else}<GameArt
                      file="Group_Ironman_helm.png"
                      size={24}
                    />{/if}</span
                >
                <span class="gain-text"><span>{p.name}</span></span>
                <span class="gain-side" class:ready={done}
                  >{done ? "Done" : "Started"}</span
                >
              </li>
            {/each}
          </ul>
        </section>{/if}
    </aside>
  </div>

  {#if line}<QuestLine
      name={line.name}
      quests={line.quests}
      current={quest}
      completed={profile.completedQuests}
    />{/if}
</div>

<style>
  .quest-page {
    container: quest / inline-size;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  .quest-page :global(.utility-heading) {
    margin-bottom: 0;
  }
  .cap {
    margin: 0;
    font-size: var(--font-caption);
    color: var(--muted);
  }
  .done-banner {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: -12px 0 0;
    padding: 10px 14px;
    border: 1px solid color-mix(in srgb, var(--good) 40%, transparent);
    border-radius: 6px;
    background: color-mix(in srgb, var(--good) 15%, transparent);
    color: var(--good);
  }
  .done-banner + .quest-why {
    margin-top: 0;
  }
  .quest-why {
    margin: -12px 0 0;
    max-width: 72ch;
    color: var(--muted);
  }
  .quest-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }
  .quest-actions :global(.btn) {
    min-height: 40px;
  }

  .quest-layout {
    display: grid;
    grid-template-columns: minmax(0, 3fr) minmax(300px, 2fr);
    gap: 48px;
    align-items: start;
  }
  .quest-main,
  .quest-side {
    display: flex;
    flex-direction: column;
    gap: 32px;
    min-width: 0;
  }
  .flat-section {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .flat-section > header {
    display: flex;
    align-items: baseline;
    gap: 12px;
    flex-wrap: wrap;
  }
  .flat-section h2 {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
  }
  .verdict {
    margin: 0;
    font-size: var(--font-caption);
    color: var(--good);
  }
  .verdict.gap,
  .tone-gap {
    color: var(--warn);
  }
  .tone-ok {
    color: var(--good);
  }
  .cell-art :global(img) {
    width: 20px;
    height: 20px;
    object-fit: contain;
  }
  .cell-art small {
    margin-left: 2px;
  }
  .cap-link {
    font-size: var(--font-caption);
    color: var(--acct);
  }
  .notes {
    margin: 0;
    padding-left: 18px;
    font-size: var(--font-caption);
    color: var(--muted);
  }
  .copy {
    margin-left: auto;
    color: var(--acct);
    font-size: var(--font-caption);
  }
  .copy:hover {
    color: var(--text);
  }

  .start-who {
    display: flex;
    gap: 12px;
    align-items: center;
  }
  .start-who > div {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  .start-who a {
    color: var(--text);
  }
  .start-map {
    border: 1px solid var(--line);
    border-radius: 4px;
    overflow: hidden;
  }
  .start-map :global(.world-map) {
    border: 0;
    border-radius: 0;
  }
  .start-map :global(.world-map-canvas) {
    height: 200px;
  }
  .fights {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 0 24px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .fights li {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 0;
    border-bottom: 1px solid var(--line);
  }
  .fights .tile {
    width: 40px;
    height: 40px;
  }
  .fights .tile :global(img) {
    width: 30px;
    height: 30px;
  }
  .fights small {
    white-space: nowrap;
    font: 400 var(--font-caption) / 1.4 var(--font-mono);
    color: var(--muted);
  }
  .fights .tough small {
    color: var(--warn);
  }
  .fight-tag {
    flex: none;
    padding: 1px 6px;
    border: 1px solid var(--line-strong);
    border-radius: 2px;
    font: 400 11px / 1.5 var(--font-mono);
    color: var(--muted);
  }
  .gains {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .gains li {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 0;
    border-bottom: 1px solid var(--line);
  }
  .gains li:last-child {
    border-bottom: 0;
  }
  .tile {
    display: grid;
    flex: none;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 3px;
    background: var(--raised);
    color: var(--muted);
  }
  .tile :global(img) {
    width: 24px;
    height: 24px;
    object-fit: contain;
  }
  .gain-text {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
    color: var(--text);
  }
  .gain-text > small {
    font: 400 var(--font-caption) / 1.4 var(--font-mono);
    color: var(--faint);
  }
  .gain-text a {
    color: var(--text);
  }
  .gain-text a:hover {
    color: var(--acct);
  }
  .num-text {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
  }
  .gain-side {
    flex: none;
    font: 400 var(--font-caption) var(--font-mono);
    color: var(--muted);
  }
  .gain-side.ready {
    color: var(--good);
  }

  @container quest (max-width: 900px) {
    .quest-layout {
      grid-template-columns: minmax(0, 1fr);
      gap: 32px;
    }
  }
  @media (max-width: 760px) {
    .data-table th:nth-child(4),
    .data-table td:nth-child(4) {
      display: none;
    }
  }
</style>
