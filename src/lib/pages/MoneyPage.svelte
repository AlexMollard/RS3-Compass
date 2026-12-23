<script lang="ts">
  import { QUESTS } from "../../data";
  import {
    MONEY_CHECKED,
    MONEY_SOURCES,
    coinsPerHour,
    moneyStages,
    moneyStatus,
    needsText,
  } from "../../moneyMaking";
  import { wikiHref } from "../../wiki";
  import { activeProfile, getCompass } from "../compassContext";
  import { questPath } from "../navigation";
  import CheckedSources from "../components/CheckedSources.svelte";
  import GameArt from "../components/GameArt.svelte";
  import PageHeading from "../components/PageHeading.svelte";
  import StatusChip from "../components/StatusChip.svelte";

  const saved = getCompass().state;
  let profile = $derived(activeProfile($saved));
  let stages = $derived(
    moneyStages(profile.mode).map(({ stage, methods }) => ({
      stage,
      rows: methods.map((method) => ({
        method,
        rate: coinsPerHour(method),
        needs: needsText(method.levels),
        status: moneyStatus(profile, method),
        quest: QUESTS.find((q) => q.id === method.quest),
      })),
    })),
  );
  let rows = $derived(stages.flatMap((s) => s.rows));
  let ready = $derived(rows.filter((r) => r.status.kind === "ready").length);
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
        {#each rows as { method, rate, needs, status, quest } (method.id)}
          <tr>
            <td>
              <div class="cell-art">
                <GameArt file={method.image} size={24} />
                <span class="title">
                  <a
                    href={wikiHref(method.wiki)}
                    target="_blank"
                    rel="noopener noreferrer"
                    >{method.title}<span class="sr-only">
                      on RuneScape Wiki (opens a new tab)</span
                    ></a
                  >
                  {#if status.kind !== "ready"}<StatusChip
                      tone={status.kind === "blocked" ? "warn" : "neutral"}
                      label={status.text}
                    />{/if}
                </span>
              </div>
              <p>{method.how}</p>
              <!-- Left out when the badge already says exactly this. -->
              {#if quest || (needs && status.text !== needs)}<p class="needs">
                  {needs || "Needs"}{needs && quest ? ", " : " "}{#if quest}<a
                      href={questPath(quest.id)}>{quest.name}</a
                    >{/if}
                </p>{/if}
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
    not taken off. Boss figures take off gear repairs.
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
  .title {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
  }
  td p {
    max-width: 70ch;
    margin: 4px 0 0 32px;
    line-height: 1.5;
  }
  .needs {
    font-size: var(--font-caption);
    color: var(--faint);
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
    td p {
      margin-left: 0;
    }
  }
</style>
