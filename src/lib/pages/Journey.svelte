<script lang="ts">
  import {
    progressionQuests,
    nextQuest,
    skillByName,
    SKILLS,
  } from "../../data";
  import type { QuestRecord } from "../../data";
  import { LOCATIONS } from "../../locations";
  import { wikiHref } from "../../wiki";
  import { activeProfile, getCompass } from "../compassContext";
  import { bossPath, questPath, skillPath } from "../navigation";
  import { BOSSES, bossUniques } from "../../bosses";
  import { QUESTS } from "../../data";
  import { groupPlayers } from "../groupProgress";
  import {
    bossesTogether,
    questsTogether,
    tonightPicks,
    type TogetherMember,
  } from "../groupTogether";
  import { closeToUnlocking, questReadiness } from "../questReadiness";
  import Button from "../components/Button.svelte";
  import SkillGrid from "../components/SkillGrid.svelte";
  import GameText from "../components/GameText.svelte";
  import GameArt from "../components/GameArt.svelte";
  import NextUp from "../components/NextUp.svelte";
  import GameStat from "../components/GameStat.svelte";
  import PageHeading from "../components/PageHeading.svelte";
  import WikiAction from "../components/WikiAction.svelte";
  import PlayerStatistics from "../components/PlayerStatistics.svelte";
  import RecapCard from "../components/RecapCard.svelte";
  import RecentActivity from "../components/RecentActivity.svelte";
  import ReadinessTiles from "../components/ReadinessTiles.svelte";
  import "../../Journey.css";
  const controller = getCompass();
  const saved = controller.state;
  const kindLabel = { quest: "Quest", miniquest: "Miniquest", saga: "Saga" };
  let profile = $derived(activeProfile($saved));
  let quests = $derived(progressionQuests(profile));
  let next = $derived(nextQuest(profile));
  let done = (quest: QuestRecord) => profile.completedQuests.includes(quest.id);
  let complete = $derived(quests.filter(done).length);
  let nextIndex = $derived(next ? quests.indexOf(next) : -1);
  let route = $derived.by(() => {
    if (!next) return [];
    const previous = quests.slice(0, nextIndex).findLast(done);
    const following = quests
      .slice(nextIndex + 1)
      .filter((q) => !done(q))
      .slice(0, 2);
    return [previous, next, ...following].filter(
      (q): q is QuestRecord => q !== undefined,
    );
  });
  let readiness = $derived(next ? questReadiness(next, profile) : null);
  let unlocking = $derived(closeToUnlocking(quests, profile));
  let recorded = $derived(
    SKILLS.filter((s) => profile.levels[s.name] !== undefined).length,
  );
  let totalLevel = $derived(
    SKILLS.reduce((sum, s) => sum + (profile.levels[s.name] ?? 0), 0),
  );
  // The same players /groups shows by default, so the picks match where the link goes.
  let tonight = $derived.by(() => {
    const players = $saved.profiles.filter((p) => p.source === "hiscores");
    if (players.length < 2) return [];
    const group = $saved.groups?.[0];
    const members: TogetherMember[] = group
      ? groupPlayers(group, $saved.profiles).map((m) => ({
          name: m.member.name,
          profile: m.profile,
        }))
      : players.slice(0, 5).map((p) => ({ name: p.name, profile: p }));
    return tonightPicks(
      questsTogether(members, QUESTS),
      bossesTogether(members, BOSSES, (b) => bossUniques(b).length > 0),
    );
  });
  let membershipHint = $derived(
    profile.jagexMembership &&
      profile.jagexMembership !== profile.mode &&
      profile.jagexMembershipDismissed !== profile.jagexMembership
      ? profile.jagexMembership
      : undefined,
  );
  const kindOf = (q: QuestRecord) => kindLabel[q.kind ?? "quest"];
  const skillIcon = (name: string) => skillByName(name)?.icon;
</script>

<div class="progression-page page-enter">
  <div class="home-main">
    <PageHeading
      title={next ? "Your route" : "Your route is complete"}
      subtitle={`${profile.mode === "f2p" ? "F2P" : "Members"} route · ${complete} / ${quests.length}`}
    />

    {#if membershipHint}
      <div class="notice storage-alert">
        <p>
          Jagex shows {profile.name} as {membershipHint === "members"
            ? "a member"
            : "free-to-play"}.
        </p>
        <Button
          onclick={() =>
            controller.updateProfile((p) => ({ ...p, mode: membershipHint }))}
          >Switch to {membershipHint === "members" ? "members" : "F2P"} route</Button
        ><Button
          onclick={() =>
            controller.updateProfile((p) => ({
              ...p,
              jagexMembershipDismissed: membershipHint,
            }))}>Dismiss</Button
        >
      </div>
    {/if}

    {#if next && readiness}
      {@const start = next.start}
      {@const location = LOCATIONS[start.location]}
      <NextUp
        className="home-next"
        title={(next.id === profile.activeTask ? "Current: " : "Next: ") +
          next.name}
      >
        {#snippet picture()}<GameArt
            file={next.artwork}
            alt=""
            size={72}
            thumbnail
            className="next-quest-art"
          />{/snippet}
        <p class="meta">
          {next.members ? "Members" : "Free-to-play"} · {kindOf(next)} · Route step
          {nextIndex + 1}
        </p>
        <p class="next-quest-why"><GameText text={next.why} /></p>
        <ReadinessTiles {readiness} />
        <p class="next-quest-start">
          <GameArt file={start.image} alt="" size={24} thumbnail />
          <span
            >Speak to <a
              href={wikiHref(start.npcWiki)}
              target="_blank"
              rel="noopener noreferrer"><strong>{start.npc}</strong></a
            >, {location?.name ?? start.location}</span
          >
        </p>
        {#snippet actions()}
          <a class="btn btn-primary" href={questPath(next.id)}>Prepare quest</a>
          <a class="btn btn-secondary" href="/skills">Skills</a>
          <WikiAction page={next.wiki} label="Quest Wiki" />
        {/snippet}
      </NextUp>
    {:else}
      <NextUp
        className="home-next"
        title="Next: pick a goal"
        detail="Browse quests or choose a skill to train."
      >
        {#snippet actions()}
          <a class="btn btn-primary" href="/quests">Pick a goal</a>
          <a class="btn btn-secondary" href="/skills">Skills</a>
        {/snippet}
      </NextUp>
    {/if}

    {#if tonight.length}
      <section class="flat-section" aria-label="Tonight together">
        <h2>Tonight together</h2>
        <ul class="plain-list">
          {#each tonight as pick (pick.kind + pick.id)}
            <li>
              <span class="side-text">
                <a
                  href={pick.kind === "boss"
                    ? bossPath(pick.id)
                    : questPath(pick.id)}>{pick.name}</a
                >
                <span class="meta">{pick.label}</span>
              </span>
            </li>
          {/each}
        </ul>
        <a href="/groups?view=together#views">See everything for tonight</a>
      </section>
    {/if}

    <section class="home-skills" aria-label="Skills">
      {#if profile.source === "hiscores"}
        <PlayerStatistics {profile} row />
      {:else if recorded}
        <div class="stat-row">
          {#if recorded === SKILLS.length}
            <GameStat label="Total level" value={totalLevel.toLocaleString()} />
          {:else}
            <GameStat
              label="Skills recorded"
              value={`${recorded} of ${SKILLS.length}`}
            />
          {/if}
        </div>
      {/if}
      <SkillGrid
        table
        skills={SKILLS}
        levels={profile.levels}
        label="Skill levels"
      />
    </section>
  </div>

  <aside class="home-side">
    <RecapCard />
    <section class="flat-section home-unlocks">
      <h2>Close to unlocking</h2>
      {#if unlocking.length}
        <ul class="plain-list">
          {#each unlocking as row (row.quest.id + row.skill)}
            {@const icon = skillIcon(row.skill)}
            <li>
              {#if icon}<GameArt file={icon} size={20} />{/if}
              <span class="side-text">
                <a href={questPath(row.quest.id)}>{row.quest.name}</a>
                <a class="meta" href={skillPath(row.skill)}
                  >{row.skill} {row.have} / {row.need}</a
                >
              </span>
            </li>
          {/each}
        </ul>
      {:else}<p class="side-empty">Nothing within 5 levels</p>{/if}
    </section>

    <section class="flat-section home-route">
      <h2>Route</h2>
      {#if route.length}
        <ol class="plain-list">
          {#each route as quest (quest.id)}
            {@const state = done(quest)
              ? "done"
              : quest.id === next?.id
                ? "now"
                : "later"}
            <li class="route-{state}">
              <GameArt
                file={quest.artwork}
                size={20}
                thumbnail
                className="route-art"
              />
              <span class="side-text">
                <a href={questPath(quest.id)}>{quest.name}</a>
                <span class="meta"
                  >{state === "done"
                    ? "Complete"
                    : kindOf(quest) +
                      " · " +
                      (state === "now" ? "next" : quest.difficulty)}</span
                >
              </span>
            </li>
          {/each}
        </ol>
      {:else}<p class="side-empty">
          All {quests.length}
          {profile.mode === "f2p" ? "F2P " : ""}activities done
        </p>{/if}
      <a href="/quests">See all {quests.length} activities</a>
    </section>

    <section class="flat-section home-activity">
      <h2>Recent activity</h2>
      {#if profile.source !== "hiscores"}
        <p class="side-empty">
          {profile.name} has no linked public player, so there is no Adventurer's
          Log to show.
        </p>
        <a class="btn btn-secondary home-add" href="/players"
          >Add your own player</a
        >
      {:else}
        <RecentActivity
          playerName={profile.name}
          events={profile.eventLog?.events}
          fetchedAt={profile.eventLog?.fetchedAt}
          status={profile.eventImportStatus}
          active
          help={false}
          compact
        />
      {/if}
    </section>
  </aside>
</div>
