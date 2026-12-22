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
  import { QUESTS, accountBadge, skillByName, toggleItem } from "../../data";
  import { ITEM_SOURCES, SHOP_PLACES } from "../../itemSourcesImported";
  import { GROUP_SECTIONS } from "../../questPlan";
  import { nearestShop, supplyNeeds } from "../itemNeeds";
  import { bossesUnlockedBy } from "../../bosses";
  import { QUEST_COMBAT } from "../../combatData";
  import {
    QUEST_MUSIC,
    QUICK_GUIDES,
    REWARD_LINKS,
    REWARD_REFERENCES,
    SUPPLY_LINKS,
  } from "../../questDetailsImported";
  import { wikiHref } from "../../wiki";
  import { activeProfile, getCompass } from "../compassContext";
  import { GUEST_ID } from "../guest";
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
  import { questStartStatus } from "../questReadiness";
  import { firstToDo } from "../questTree";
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
  import QuestTree from "../components/QuestTree.svelte";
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
  // Nothing is known about a guest, so nothing is reported as left to do.
  let guest = $derived(profile.id === GUEST_ID);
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
  // The part of the group's plan that saves this quest for everyone, if any.
  let groupSection = $derived(
    GROUP_SECTIONS.find((s) => s.quests.some((q) => q.id === quest.id)),
  );
  let wikiKey = $derived(quest.wiki.replaceAll(" ", "_"));
  let quickGuide = $derived(QUICK_GUIDES.has(wikiKey));
  let guidePage = $derived(
    quickGuide ? quest.wiki + "/Quick_guide" : quest.wiki,
  );
  let start = $derived(quest.start);
  let startLocation = $derived(LOCATIONS[start.location]);
  let line = $derived(questLine(quest, QUESTS));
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
      line
        ? `Part ${line.quests.findIndex((q) => q.id === quest.id) + 1} of ${line.name}`
        : "",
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
  // Per supply line, the shop nearest the quest start for each item in it, one entry per shop.
  // `items` names them (lower-cased Wiki names), left empty when the line has just the one item.
  let lineShops = $derived(
    new Map(
      [...supplyLinks].map(([line, refs]) => {
        const items = refs.filter(
          (ref, i) =>
            ref.kind === "item" &&
            refs.findIndex((r) => r.wiki === ref.wiki) === i,
        );
        const byShop = new Map<string, string[]>();
        for (const ref of items) {
          const shop = nearestShop(
            ref.wiki,
            quest.start.map,
            ITEM_SOURCES,
            SHOP_PLACES,
            profile.mode === "members",
          );
          const name = ref.wiki.charAt(0).toLowerCase() + ref.wiki.slice(1);
          if (shop) byShop.set(shop, [...(byShop.get(shop) ?? []), name]);
        }
        const named = items.length > 1;
        return [
          line,
          [...byShop].map(([shop, names]) => ({
            shop,
            location: SHOP_PLACES[shop]?.location,
            items: named
              ? names.length > 1
                ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`
                : names[0]
              : "",
          })),
        ] as const;
      }),
    ),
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
  const questById = new Map(QUESTS.map((q) => [q.id, q]));
  let completedSet = $derived(new Set(profile.completedQuests));
  let earlier = $derived(earlierQuests(quest.id, QUESTS));
  let earlierLeft = $derived(
    [...earlier].filter((id) => !completedSet.has(id)).length,
  );
  // The earlier quest to do next, preferring one whose levels are met too.
  let startWith = $derived(
    firstToDo(
      quest.id,
      QUESTS,
      completedSet,
      (id) =>
        questStartStatus(questById.get(id)!, profile, completedSet) === "ready",
    ),
  );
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
    return rows;
  });
  // Ironman: levels to make or gather the supplies yourself, past what the quest already asks for.
  let ironman = $derived(profile.kind !== "Regular account");
  let supplyRows = $derived.by((): Need[] => {
    if (!ironman) return [];
    const items = [...supplyLinks.values()]
      .flat()
      .filter((ref) => ref.kind === "item")
      .map((ref) => ref.wiki);
    return supplyNeeds(items, ITEM_SOURCES, profile.mode === "members")
      .filter(
        (n) =>
          !quest.requirements.some(
            (r) => r.skill === n.skill && !r.recommended && r.level >= n.level,
          ),
      )
      .map((n) => {
        const have = profile.levels[n.skill];
        const status = levelStatus(have, n.level);
        return {
          kind: "skill",
          label: n.skill,
          href: skillByName(n.skill) ? skillPath(n.skill) : undefined,
          art: skillByName(n.skill)?.icon ?? n.skill + "-icon.png",
          note: n.via === n.item ? `for ${n.item}` : `${n.via}, for ${n.item}`,
          needed: String(n.level),
          you: have == null ? "—" : String(have),
          verdict:
            status === "met"
              ? "Met"
              : status === "unknown"
                ? "Not recorded"
                : `${n.level - have!} short`,
          tone: status === "met" ? "ok" : status === "unknown" ? "info" : "gap",
        };
      });
  });
  let supplyGaps = $derived(supplyRows.filter((n) => n.tone === "gap").length);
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
        ? `${gaps} ${gaps === 1 ? "level" : "levels"} short`
        : unrecorded
          ? `${unrecorded} not recorded`
          : "All met",
  );
  // The one-line answer under the heading: what stands between you and this quest.
  let levelGaps = $derived(
    quest.requirements.filter(
      (r) =>
        !r.recommended &&
        levelStatus(profile.levels[r.skill], r.level) === "below",
    ),
  );
  let summary = $derived.by(() => {
    if (locked)
      return {
        tone: "gap",
        label: "Members only",
        text: "Switch to Members planning to play it.",
      };
    const train = levelGaps.length
      ? levelGaps.length > 2
        ? `train ${levelGaps.length} skills`
        : "train " +
          levelGaps
            .map((r) => `${r.skill} ${profile.levels[r.skill]} → ${r.level}`)
            .join(" and ")
      : "";
    const finish = earlierLeft
      ? `finish ${earlierLeft} earlier ${earlierLeft === 1 ? "quest" : "quests"}`
      : "";
    const todo = [train, finish].filter(Boolean).join(" and ");
    if (todo)
      return {
        tone: "gap",
        label: "Not ready yet",
        text: todo[0].toUpperCase() + todo.slice(1) + ".",
      };
    return unrecorded
      ? {
          tone: "info",
          label: "Check your levels",
          text: `Every earlier quest is done, but ${unrecorded} ${unrecorded === 1 ? "level isn't" : "levels aren't"} recorded.`,
        }
      : {
          tone: "ok",
          label: "Ready",
          text: "Every level and earlier quest is done. Follow the walkthrough.",
        };
  });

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
  // XP lines that are really items (a book, a skilling set) sit with the items.
  let rewardItems = $derived([...otherXpLines, ...groups.items]);
  let rewardUnlocks = $derived(groups.unlocks);
  let rewardCount = $derived(
    groups.questPoints.length +
      experience.fixed.size +
      experience.lamps.length +
      rewardItems.length +
      rewardUnlocks.length +
      unlockedBosses.length +
      music.length,
  );
  /** Wiki reward lines longer than this start clamped to three lines. */
  const LONG_REWARD = 140;
  let openRewards = $state<string[]>([]);
  $effect.pre(() => {
    void quest.id;
    openRewards = [];
  });
  const toggleReward = (entry: string) =>
    (openRewards = openRewards.includes(entry)
      ? openRewards.filter((e) => e !== entry)
      : [...openRewards, entry]);
  let unlockedQuests = $derived(
    QUESTS.filter((q) => q.questRequirements.includes(quest.id)),
  );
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

{#snippet shopLine(line: string)}
  {@const shops = lineShops.get(line) ?? []}
  {#if shops.length}<small class="shop-line"
      >{#each shops as s, index (s.shop)}{#if index}{"; "}{/if}{`${index ? "buy" : "Buy"} ${s.items ? s.items + " " : ""}at `}<a
          href={wikiHref(s.shop)}
          target="_blank"
          rel="noopener noreferrer">{s.shop}</a
        >{#if s.location}{`, ${s.location}`}{/if}{/each}</small
    >{/if}
{/snippet}

{#snippet packList()}
  {#if quest.supplies.length}
    <ItemList
      items={quest.supplies}
      checked={packedItems}
      onToggle={toggleSupply}
      references={supplyLinks}
      detail={shopLine}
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
    {#snippet leading()}<span class="quest-icon"
        ><GameArt file={quest.icon} size={40} /></span
      >{/snippet}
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
  {#if groupSection}<p class="group-banner">
      <GameArt file="Group_Ironman_badge.png" size={18} /><span
        ><strong>Group quest</strong>{complete
          ? ""
          : " · Wait for the whole group before starting."}
        <a href="/group-quests">{groupSection.title} ›</a></span
      >
    </p>{/if}
  <p class="quest-why"><GameText text={quest.why} /></p>
  {#if !complete && !guest}<div class="summary tone-{summary.tone}">
      <span class="summary-label">{summary.label}</span>
      <span class="summary-text">{summary.text}</span>
      {#if startWith && earlierLeft}{@const first = questById.get(startWith)!}<a
          class="summary-start"
          href={questPath(first.id)}
          ><GameArt file={first.icon} size={22} />Start with {first.name} ›</a
        >{/if}
    </div>{/if}
  {#if start.access || quest.preparationNotes?.length}<ul class="notes">
      {#if start.access}<li>{start.access}</li>{/if}
      {#each quest.preparationNotes ?? [] as note (note)}<li>
          <GameText text={note} />
        </li>{/each}
    </ul>{/if}

  <div class="quest-layout">
    <div class="quest-main">
      {#if earlier.size}<QuestTree
          goal={quest}
          quests={QUESTS}
          {profile}
          {startWith}
        />{/if}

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
      <section class="flat-section" aria-labelledby="needs-title">
        <header>
          <h2 id="needs-title">Your levels</h2>
          {#if needs.length}<span class="verdict" class:gap={gaps > 0}
              >{verdict}</span
            >{/if}
        </header>
        {#if needs.length}<table class="data-table levels">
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
          </table>{:else}<p class="cap">No skill levels needed.</p>{/if}
        {#if supplyRows.length}<div class="own-supplies">
            <h3>
              <GameArt file={accountBadge(profile.kind)} size={16} />To make
              your own supplies
              <span class="verdict" class:gap={supplyGaps > 0}
                >{supplyGaps
                  ? `${supplyGaps} ${supplyGaps === 1 ? "level" : "levels"} short`
                  : "All met"}</span
              >
            </h3>
            <p class="cap">
              The easiest way to make or gather what you bring, ingredients
              included. Anything a shop sells needs nothing.
            </p>
            <table class="data-table levels">
              <thead>
                <tr>
                  <th scope="col">Needs</th>
                  <th scope="col" class="num">Needed</th>
                  <th scope="col" class="num">You</th>
                  <th scope="col">For you</th>
                </tr>
              </thead>
              <tbody>
                {#each supplyRows as need (need.label)}
                  <tr>
                    <td>{@render needCell(need)}</td>
                    <td class="num">{need.needed}</td>
                    <td class="num">{need.you}</td>
                    <td class="tone-{need.tone}">{need.verdict}</td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>{/if}
      </section>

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
                {#if !guest}<span class="gain-side" class:ready={!done && !left}
                    >{done
                      ? "Done"
                      : left
                        ? `${left} more ${left === 1 ? "quest" : "quests"} first`
                        : "Can start"}</span
                  >{/if}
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

  {#snippet rewardRow(entry: string, group: "items" | "unlocks")}
    {@const links = rewardLinks.get(entry)}
    {@const art = rewardTileArt(entry, group, links, REWARD_REFERENCES)}
    {@const long = entry.length > LONG_REWARD}
    {@const open = openRewards.includes(entry)}
    <li class="reward-row">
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
        ><span
          ><span class="reward-copy" class:clamped={long && !open}
            >{#if links}<GameText
                text={entry}
                references={rewardLineReferences(links, REWARD_REFERENCES)}
                images={false}
              />{:else}<GameText text={entry} />{/if}</span
          ></span
        >{#if long}<button
            type="button"
            class="read-more"
            aria-expanded={open}
            onclick={() => toggleReward(entry)}
            >{open ? "Show less" : "Read more"}</button
          >{/if}</span
      >
    </li>
  {/snippet}
  {#if rewardCount}<section
      class="flat-section rewards"
      aria-labelledby="rewards-title"
    >
      <header>
        <h2 id="rewards-title">What you get</h2>
        <span class="meta"
          >{rewardCount} {rewardCount === 1 ? "reward" : "rewards"}</span
        >
      </header>
      {#if groups.questPoints.length || experience.fixed.size || experience.lamps.length}<ul
          class="reward-totals"
        >
          {#each groups.questPoints as qp (qp)}<li>
              <span class="tile"><GameArt file="Quest.png" size={24} /></span>
              <span class="gain-text"
                ><small>Quest points</small><span class="total-value"
                  ><GameText text={qp} /></span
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
                ><small>{skill} XP{gain ? ` · ${gain}` : ""}</small><span
                  class="total-value num-text"
                  >+{amount.toLocaleString("en")}</span
                ></span
              >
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
                ><span class="total-value">{label.detail ?? label.title}</span
                ></span
              >
            </li>
          {/each}
        </ul>{/if}
      {#if rewardItems.length || rewardUnlocks.length || unlockedBosses.length || music.length}<div
          class="reward-groups"
        >
          {#if rewardItems.length}<div class="reward-group">
              <h3>Items <span>{rewardItems.length}</span></h3>
              <ul class="gains">
                {#each rewardItems as entry (entry)}{@render rewardRow(
                    entry,
                    "items",
                  )}{/each}
              </ul>
            </div>{/if}
          {#if rewardUnlocks.length || unlockedBosses.length}<div
              class="reward-group"
            >
              <h3>
                Unlocks <span
                  >{rewardUnlocks.length + unlockedBosses.length}</span
                >
              </h3>
              <ul class="gains">
                {#each rewardUnlocks as entry (entry)}{@render rewardRow(
                    entry,
                    "unlocks",
                  )}{/each}
                {#each unlockedBosses as boss (boss.id)}<li>
                    <span class="tile"
                      ><LockOpen size={18} aria-hidden="true" /></span
                    >
                    <span class="gain-text"
                      ><small>Boss</small><a href={bossPath(boss.id)}
                        >{boss.name}</a
                      ></span
                    >
                  </li>{/each}
              </ul>
            </div>{/if}
          {#if music.length}<div class="reward-group">
              <h3>Music <span>{music.length}</span></h3>
              <ul class="gains">
                {#each music as track (track)}<li>
                    <span class="tile"
                      ><EighthNotes size={18} aria-hidden="true" /></span
                    >
                    <span class="gain-text"
                      ><a
                        href={wikiHref(track)}
                        target="_blank"
                        rel="noopener noreferrer">{musicTrackName(track)}</a
                      ></span
                    >
                  </li>{/each}
              </ul>
            </div>{/if}
        </div>{/if}
    </section>{/if}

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
    align-items: center;
    margin-bottom: 0;
  }
  .quest-page :global(.utility-heading-text) {
    flex: 1;
  }
  .quest-icon {
    display: grid;
    flex: none;
    place-items: center;
    width: 60px;
    height: 60px;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: var(--card);
  }
  .quest-icon :global(img) {
    width: 40px;
    height: 40px;
    object-fit: contain;
  }
  .summary {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px 20px;
    padding: 16px 20px;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: var(--card);
  }
  .summary-label {
    padding: 3px 8px;
    border-radius: 2px;
    font: 500 12px / 1.4 var(--font-mono);
    text-transform: uppercase;
    color: var(--warn);
    background: color-mix(in srgb, var(--warn) 14%, transparent);
  }
  .summary.tone-ok .summary-label {
    color: var(--good);
    background: color-mix(in srgb, var(--good) 14%, transparent);
  }
  .summary.tone-info .summary-label {
    color: var(--info);
    background: color-mix(in srgb, var(--info) 14%, transparent);
  }
  .summary-text {
    font-size: 15px;
  }
  .summary-start {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    margin-left: auto;
    color: var(--acct);
  }
  .summary-start :global(img) {
    width: 22px;
    height: 22px;
    object-fit: contain;
  }
  .summary-start:hover {
    color: var(--text);
  }
  .cap {
    margin: 0;
    font-size: var(--font-caption);
    color: var(--muted);
  }
  .done-banner,
  .group-banner {
    --tone: var(--good);
    display: flex;
    align-items: center;
    gap: 10px;
    margin: -12px 0 0;
    padding: 10px 14px;
    border: 1px solid color-mix(in srgb, var(--tone) 40%, transparent);
    border-radius: 6px;
    background: color-mix(in srgb, var(--tone) 15%, transparent);
    color: var(--tone);
  }
  .group-banner {
    --tone: var(--info);
  }
  .group-banner a {
    margin-left: 8px;
  }
  .done-banner + .quest-why,
  .group-banner + .quest-why {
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
    gap: 72px;
    align-items: start;
    margin-top: 24px;
  }
  .quest-main,
  .quest-side {
    display: flex;
    flex-direction: column;
    gap: 48px;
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
  .shop-line {
    display: block;
    margin-top: 2px;
    font-size: var(--font-caption);
    color: var(--faint);
  }
  .shop-line a {
    color: var(--muted);
  }
  .shop-line a:hover {
    color: var(--acct);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .own-supplies {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 20px;
    padding-top: 16px;
    border-top: 1px solid var(--line);
  }
  .own-supplies h3 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    font-size: 14px;
    font-weight: 600;
  }
  .own-supplies h3 .verdict {
    margin-left: auto;
    font-weight: 400;
  }
  .cell-art :global(img) {
    width: 20px;
    height: 20px;
    object-fit: contain;
  }
  .cell-art small {
    margin-left: 2px;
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
  .rewards {
    gap: 20px;
    margin-top: 0;
    padding-top: 32px;
    border-top: 1px solid var(--line);
  }
  .reward-totals {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr));
    gap: 12px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .reward-totals li {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 16px;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: var(--card);
  }
  .total-value {
    font-size: 15px;
    line-height: 1.35;
    font-weight: 500;
  }
  .reward-groups {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 12px;
    align-items: start;
  }
  .reward-group {
    border: 1px solid var(--line);
    border-radius: 4px;
  }
  .reward-group h3 {
    display: flex;
    justify-content: space-between;
    margin: 0;
    padding: 12px 16px;
    border-bottom: 1px solid var(--line);
    font: 500 11px / 1.4 var(--font-mono);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--faint);
  }
  .reward-group .gains li {
    align-items: flex-start;
    padding: 12px 16px;
  }
  .reward-copy {
    line-height: 1.5;
  }
  /* Its parent is a flex item, so the clamp box sits one level down to keep -webkit-box. */
  .reward-copy.clamped {
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    line-clamp: 3;
  }
  .read-more {
    align-self: flex-start;
    min-height: 28px;
    padding: 0;
    font-size: var(--font-caption);
    color: var(--acct);
  }
  .read-more:hover {
    color: var(--text);
  }
  @container quest (max-width: 900px) {
    .quest-layout {
      grid-template-columns: minmax(0, 1fr);
      gap: 40px;
    }
    .summary-start {
      margin-left: 0;
    }
  }
  @media (max-width: 760px) {
    .data-table th:nth-child(4),
    .data-table td:nth-child(4) {
      display: none;
    }
  }
</style>
