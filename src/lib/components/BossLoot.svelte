<script lang="ts">
  import { Package } from "@lucide/svelte";
  import { bossUniques, itemImage } from "../../bosses";
  import type { BossRecord } from "../../bossTypes";
  import type { Profile } from "../../data";
  import { wikiHref } from "../../wiki";
  import type { LootRow, Prices } from "../bossLoot";
  import { displayRarity, firstRarity } from "../bossPage";
  import { isAutoCollected, isCollected, logKey } from "../collectionLog";
  import ChoiceStrip from "./ChoiceStrip.svelte";
  import FallbackArt from "./FallbackArt.svelte";
  import GameStat from "./GameStat.svelte";

  let {
    boss,
    profile,
    version,
    onVersion,
    rows,
    summary,
    prices,
    priceState,
    onToggle,
  }: {
    boss: BossRecord;
    profile: Profile;
    version: string | undefined;
    onVersion: (version: string) => void;
    rows: LootRow[];
    summary: {
      average: number;
      unpriced: number;
      unrated: number;
      top: LootRow[];
    };
    prices: Prices | undefined;
    priceState: "loading" | "failed" | "ready";
    onToggle: (key: string) => void;
  } = $props();

  const SHOWN = 16;
  const KILLS_PER_HOUR = 40;
  const grouped = new Intl.NumberFormat("en");
  const compact = new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  });
  const gp = (n: number) =>
    n >= 10_000
      ? compact.format(n).toLowerCase()
      : grouped.format(Math.round(n));

  let versions = $derived(Object.keys(boss.drops));
  let tiles = $derived(
    bossUniques(boss).map((item) => ({
      item,
      key: logKey(boss.id, item),
      rarity: firstRarity(boss, item) ?? "—",
      price: prices?.[item],
    })),
  );
  let got = $derived(tiles.filter((t) => isCollected(profile, t.key)).length);
  let auto = $derived(
    tiles.filter((t) => isAutoCollected(profile, t.key)).length,
  );
  // "Show all" belongs to one boss and version; another boss starts collapsed.
  let allFor = $state<string>();
  let showAll = $derived(allFor === `${boss.id}|${version}`);
  let shown = $derived(showAll ? rows : rows.slice(0, SHOWN));
  let averageKnown = $derived(priceState === "ready" && rows.length > 0);
  // While loading, and for untradeables, a price reads "—".
  const priceText = (row: LootRow) =>
    row.price !== undefined ? gp(row.price) : "—";
</script>

<div class="loot-grid">
  <section class="flat-section" aria-labelledby="log-title">
    <header>
      <h2 id="log-title">Collection log</h2>
      <span class="meta"
        >{got} of {tiles.length}{auto
          ? ` · ${auto} ticked from your activity`
          : ""}</span
      >
    </header>
    {#if tiles.length}<ul class="log-grid">
        {#each tiles as tile (tile.key)}<li>
            <label class="log-tile" class:got={isCollected(profile, tile.key)}
              ><input
                type="checkbox"
                aria-label={tile.item}
                checked={isCollected(profile, tile.key)}
                onchange={() => onToggle(tile.key)}
              /><FallbackArt
                file={itemImage(tile.item)}
                size={24}
                icon={Package}
                className="tile-art"
              /><span class="tile-text"
                ><strong>{tile.item}</strong><span class="meta"
                  >{tile.rarity}{#if tile.price !== undefined}{" · "}{gp(
                      tile.price,
                    )}{/if}{#if isAutoCollected(profile, tile.key)}{" · auto from activity"}{/if}</span
                ></span
              ></label
            >
          </li>{/each}
      </ul>{:else}<p class="note">
        No collection log items are recorded for this boss.
      </p>{/if}
    <p class="note">
      Tick drops yourself. Drops in your RuneMetrics activity ("I found a…")
      tick themselves.
    </p>
  </section>

  <section class="flat-section" aria-labelledby="drop-table-title">
    <header>
      <h2 id="drop-table-title">Drop table</h2>
      {#if versions.length > 1 && version}<div class="versions">
          <ChoiceStrip
            variant="joined"
            label="Version"
            name="boss-drop-version"
            value={version}
            choices={versions.map((v) => ({ value: v, label: v }))}
            onChange={onVersion}
          />
        </div>{/if}
    </header>
    {#if !rows.length}<p class="note">
        <a
          href={wikiHref(boss.wiki) + "#Drops"}
          target="_blank"
          rel="noopener noreferrer">Drop table on the Wiki ↗</a
        >
      </p>{:else}
      <div class="stat-row">
        <GameStat
          label="Average per kill"
          value={averageKnown ? gp(summary.average) : "—"}
        />
        <GameStat
          label="Per hour at {KILLS_PER_HOUR} kills"
          value={averageKnown ? gp(summary.average * KILLS_PER_HOUR) : "—"}
        />
      </div>
      {#if averageKnown && summary.top.length}<p class="top">
          Top contributors: {#each summary.top as row, i (row.item + i)}{#if i}{", "}{/if}{row.item}
            <span class="num">{gp(row.perKill ?? 0)}</span>{/each}
        </p>{/if}
      {#if priceState === "failed"}<p class="note warn">
          Prices unavailable
        </p>{:else if priceState === "ready"}{#if summary.unpriced > 0}<p
            class="note"
          >
            {summary.unpriced}
            {summary.unpriced === 1 ? "drop" : "drops"} unpriced
          </p>{/if}{#if summary.unrated > 0}<p class="note">
            {summary.unrated === 1
              ? "1 drop has no exact drop rate, so the average leaves it out"
              : `${summary.unrated} drops have no exact drop rate, so the average leaves them out`}
          </p>{/if}{/if}
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th scope="col">Item</th><th scope="col" class="num">Qty</th><th
                scope="col">Rarity</th
              ><th scope="col" class="num">Price</th><th scope="col" class="num"
                >Value per kill</th
              >
            </tr>
          </thead>
          <tbody>
            {#each shown as row, i (row.item + "|" + row.quantity + "|" + i)}<tr
              >
                <td>
                  <div class="cell-art">
                    <FallbackArt
                      file={itemImage(row.item)}
                      size={20}
                      icon={Package}
                      className="row-art"
                    /><span class="item-text"
                      ><span
                        ><a
                          class="wiki-ref"
                          href={wikiHref(row.item)}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="{row.item} on RuneScape Wiki">{row.item}</a
                        >{#if isCollected(profile, logKey(boss.id, row.item))}<span
                            class="have"
                            ><span aria-hidden="true">✓</span><span
                              class="sr-only"
                            >
                              (in your collection log)</span
                            ></span
                          >{/if}</span
                      >{#if row.note}<small>{row.note}</small>{/if}</span
                    >
                  </div>
                </td>
                <td class="num">{row.quantity}</td>
                <td>{displayRarity(row.rarity)}</td>
                <td class="num">{priceText(row)}</td>
                <td class="num"
                  >{row.perKill !== undefined ? gp(row.perKill) : "—"}</td
                >
              </tr>{/each}
          </tbody>
        </table>
      </div>
      {#if rows.length > SHOWN && !showAll}<button
          type="button"
          class="text-link show-all"
          onclick={() => (allFor = `${boss.id}|${version}`)}
          >Show all {rows.length} drops ›</button
        >{/if}
    {/if}
  </section>
</div>

<style>
  .loot-grid {
    display: flex;
    flex-direction: column;
    gap: 32px;
  }
  .note {
    margin: 0;
    font-size: var(--font-caption);
    color: var(--faint);
  }
  .note.warn {
    color: var(--warn);
  }
  .note a {
    color: var(--acct);
  }
  .top {
    margin: 0;
    color: var(--muted);
  }
  .top .num {
    color: var(--faint);
  }
  .log-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 4px 24px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .log-tile {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 40px;
    color: var(--muted);
    cursor: pointer;
  }
  .log-tile:has(input:focus-visible) {
    outline: 2px solid var(--acc);
    outline-offset: 2px;
  }
  .log-tile.got strong {
    color: var(--text);
  }
  .log-tile input {
    margin: 0;
    accent-color: var(--acc);
  }
  .log-tile :global(.tile-art),
  .data-table :global(.row-art) {
    border-radius: 2px;
  }
  .log-tile :global(.tile-art) {
    width: 24px;
    height: 24px;
  }
  .data-table :global(.row-art) {
    width: 20px;
    height: 20px;
  }
  .tile-text,
  .item-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .tile-text strong {
    font-weight: 400;
    overflow-wrap: anywhere;
    color: var(--muted);
  }
  header .versions {
    flex: none;
  }
  .versions :global(.choice-strip) {
    overflow: visible;
  }
  .versions :global(.choice-fieldset) {
    margin: 0;
  }
  .versions :global(legend) {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
  .versions :global(.choice-option) {
    min-height: 32px;
  }
  .table-wrap {
    overflow-x: auto;
  }
  .data-table td {
    white-space: nowrap;
  }
  .item-text small {
    font-size: 11px;
    color: var(--faint);
  }
  .have {
    margin-left: 6px;
    color: var(--acct);
  }
  .show-all {
    align-self: flex-start;
  }
</style>
