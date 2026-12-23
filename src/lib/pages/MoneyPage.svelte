<script lang="ts">
  import { Check } from "@lucide/svelte";
  import { QUESTS, skillByName } from "../../data";
  import {
    MONEY_CHECKED,
    MONEY_SOURCES,
    coinsPerHour,
    moneyLevels,
    moneyReady,
    moneyStages,
  } from "../../moneyMaking";
  import { wikiHref } from "../../wiki";
  import { activeProfile, getCompass } from "../compassContext";
  import { questPath } from "../navigation";
  import CheckedSources from "../components/CheckedSources.svelte";
  import GameArt from "../components/GameArt.svelte";
  import PageHeading from "../components/PageHeading.svelte";

  const saved = getCompass().state;
  let profile = $derived(activeProfile($saved));
  let stages = $derived(
    moneyStages(profile.mode).map(({ stage, methods }) => ({
      stage,
      rows: methods.map((method) => ({
        method,
        rate: coinsPerHour(method),
        levels: moneyLevels(profile, method),
        ready: moneyReady(profile, method),
        quests: QUESTS.filter((q) => method.quests?.includes(q.id)),
      })),
    })),
  );
  let rows = $derived(stages.flatMap((s) => s.rows));
  let ready = $derived(rows.filter((r) => r.ready).length);
  const short = new Intl.NumberFormat("en", {
    notation: "compact",
    maximumSignificantDigits: 2,
  });
</script>

<div class="page-enter">
  <PageHeading
    title="Ironman money"
    subtitle={`${profile.mode === "f2p" ? "F2P · " : ""}${ready} of ${rows.length} methods ready`}
  />

  <table class="data-table money">
    <thead>
      <tr>
        <th scope="col">Method</th>
        <th scope="col" class="num">Coins an hour</th>
      </tr>
    </thead>
    {#each stages as { stage, rows } (stage)}
      <tbody>
        <tr class="group"><th scope="rowgroup" colspan="2">{stage}</th></tr>
        {#each rows as { method, rate, levels, quests } (method.id)}
          <tr>
            <td>
              <div class="cell-art">
                <GameArt file={method.image} size={24} />
                <a
                  href={wikiHref(method.wiki)}
                  target="_blank"
                  rel="noopener noreferrer"
                  >{method.title}<span class="sr-only">
                    on RuneScape Wiki (opens a new tab)</span
                  ></a
                >
              </div>
              <p>{method.how}</p>
              {#if levels.length || quests.length}<ul class="reqs">
                  {#each levels as { skill, need, have, status } (skill)}
                    {@const icon = skillByName(skill)?.icon}
                    <li
                      class="req {status}"
                      title={`${skill}: ${have ?? "not recorded"} of ${need}`}
                    >
                      {#if icon}<GameArt file={icon} size={18} /><span
                          class="sr-only">{skill}</span
                        >{:else}{skill}{/if}
                      <span class="num"
                        ><span class="have">{have ?? "?"}</span>/{need}</span
                      >
                    </li>
                  {/each}
                  {#each quests as quest (quest.id)}
                    {@const done = profile.completedQuests.includes(quest.id)}
                    <li class="req" class:met={done}>
                      <GameArt file={quest.icon ?? "Quest.png"} size={18} />
                      <a href={questPath(quest.id)}>{quest.name}</a>
                      {#if done}<Check size={14} aria-label="done" />{/if}
                    </li>
                  {/each}
                </ul>{/if}
            </td>
            <td class="num">
              {#if rate !== undefined}<strong
                  >{short.format(rate).toLowerCase()}</strong
                >{/if}
              <small>{method.basis}</small>
            </td>
          </tr>
        {/each}
      </tbody>
    {/each}
  </table>

  <p class="note">
    Hourly figures are estimates: coins dropped, plus loot worth 1,000 coins or
    more each at High Level Alchemy. Time spent alching, food and potions are
    not taken off. Boss figures take off gear repairs and instance fees.
  </p>
  <p class="note">
    <CheckedSources checked={MONEY_CHECKED} sources={MONEY_SOURCES} />
  </p>
</div>

<style>
  .money td {
    padding: 12px 16px 12px 0;
    vertical-align: top;
  }
  .money td.num {
    width: 170px;
    padding-right: 0;
  }
  .money th.num {
    padding-right: 0;
  }
  .group th {
    padding-top: 22px;
    font-weight: 600;
    color: var(--muted);
  }
  .cell-art {
    font-weight: 500;
  }
  .cell-art :global(img) {
    flex: none;
    width: 24px;
    height: 24px;
    object-fit: contain;
  }
  td p {
    max-width: 70ch;
    margin: 4px 0 0 32px;
    line-height: 1.5;
  }
  /* The level and quest cards from the quest planner. */
  .reqs {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin: 8px 0 0 32px;
    padding: 0;
    list-style: none;
  }
  .req {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: 26px;
    padding: 2px 8px 2px 4px;
    border-radius: 3px;
    background: var(--raised);
    font-size: var(--font-caption);
  }
  .req .num {
    font-family: var(--font-mono);
    color: var(--muted);
  }
  .below .have {
    color: var(--warn);
  }
  .met .have,
  .met :global(svg) {
    color: var(--good);
  }
  strong {
    display: block;
    font-size: 16px;
    font-weight: 600;
  }
  small {
    font-size: var(--font-caption);
    color: var(--faint);
  }
  .note {
    max-width: 80ch;
    margin: 16px 0 0;
    font-size: var(--font-caption);
    color: var(--muted);
  }
  @media (max-width: 760px) {
    .money td.num {
      width: 104px;
    }
    td p,
    .reqs {
      margin-left: 0;
    }
  }
</style>
