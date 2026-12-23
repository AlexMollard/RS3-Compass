<script lang="ts">
  import { page } from "$app/state";
  import { SKILLS } from "../../data";
  import {
    artisanProducts,
    matchesQuery,
    productMakers,
  } from "../artisanMakers";
  import type { ComparedPlayer } from "../groupProgress";
  import { playerColour } from "../playerColours";
  import GameArt from "./GameArt.svelte";
  import SearchField from "./SearchField.svelte";

  let { players }: { players: readonly ComparedPlayer[] } = $props();
  // Search's item results open this view with the product filled in.
  let query = $derived(page.url.searchParams.get("product") ?? "");
  const products = artisanProducts(SKILLS);
  const skills = [...new Set(products.map((p) => p.skill))];
  let rows = $derived(
    products
      .filter((p) => matchesQuery(p, query))
      .map((p) => productMakers(p, players)),
  );
  const colour = (name: string) =>
    playerColour(players.findIndex((p) => p.member.name === name));
</script>

<div class="who">
  <SearchField
    label="Products"
    placeholder="Search potions, bolts, food…"
    value={query}
    onChange={(v) => (query = v)}
  />
  {#each skills as skill (skill)}
    {@const list = rows.filter((r) => r.product.skill === skill)}
    {#if list.length}
      <section class="flat-section" aria-label={skill}>
        <h2>{skill}</h2>
        <ul>
          {#each list as row (row.product.id)}
            <li>
              <div class="item">
                <GameArt file={row.product.image} size={24} />
                <a
                  href={"https://runescape.wiki/w/" +
                    row.product.wiki.replaceAll(" ", "_")}
                  target="_blank"
                  rel="noopener noreferrer">{row.product.title}</a
                ><span class="lvl">{row.product.level}</span>
              </div>
              <ul class="makers">
                {#each row.makers as m (m.name)}
                  <li
                    class:best={row.best.includes(m.name)}
                    class:able={m.short === 0}
                  >
                    <span
                      class="sq"
                      style:background={colour(m.name)}
                      aria-hidden="true"
                    ></span>{m.name}
                    <span class="gap"
                      >{m.short === undefined
                        ? "?"
                        : m.short === 0
                          ? m.level
                          : `${m.level} · ${m.short} short`}</span
                    >
                  </li>
                {/each}
              </ul>
            </li>
          {/each}
        </ul>
      </section>
    {/if}
  {/each}
  {#if !rows.length}<p class="none">No products match.</p>{/if}
</div>

<style>
  .who {
    display: grid;
    gap: 20px;
    min-width: 0;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .who > section > ul > li {
    display: grid;
    grid-template-columns: minmax(150px, 220px) minmax(0, 1fr);
    gap: 6px 16px;
    padding: 8px 0;
    border-top: 1px solid var(--line);
  }
  .item {
    display: flex;
    gap: 8px;
    align-items: center;
    min-width: 0;
  }
  .item :global(.game-art) {
    flex: none;
  }
  .item a {
    color: var(--text);
    text-underline-offset: 4px;
  }
  .lvl {
    color: var(--muted);
    font-size: var(--font-caption);
    font-variant-numeric: tabular-nums;
  }
  .makers {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
    min-width: 0;
  }
  .makers li {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--muted);
    font-size: var(--font-ui);
  }
  .makers li.able {
    color: var(--text);
  }
  .makers li.best {
    color: var(--acc);
    font-weight: 500;
  }
  .sq {
    width: 8px;
    height: 8px;
    border-radius: 1px;
    flex: none;
  }
  .gap {
    font-variant-numeric: tabular-nums;
    font-size: var(--font-caption);
  }
  .none {
    color: var(--muted);
    margin: 0;
  }
  @media (max-width: 640px) {
    .who > section > ul > li {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
