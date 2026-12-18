<script lang="ts">
  import { keyOf } from "../playerName";
  import { playerColour } from "../playerColours";
  import { shortXp } from "../activityDigest";
  import { xpHistory } from "../xpHistoryStore";
  import { DAY, gainSince, overtakes, trend } from "../xpProgress";
  import ChoiceStrip from "./ChoiceStrip.svelte";

  let {
    players,
    now,
  }: { players: { id: string; name: string }[]; now: number } = $props();

  let span = $state<"7" | "30">("7");
  let open = $state<string>();
  let days = $derived(Number(span));

  let rows = $derived(
    players
      .map((p, i) => {
        const history = $xpHistory[keyOf(p.name)] ?? [];
        return {
          ...p,
          colour: playerColour(i),
          history,
          gain: gainSince(history, now - days * DAY),
          line: trend(history, now, days),
        };
      })
      .sort((a, b) => (b.gain?.total ?? -1) - (a.gain?.total ?? -1)),
  );
  let top = $derived(Math.max(1, ...rows.map((r) => r.gain?.total ?? 0)));
  let ahead = $derived(
    overtakes(
      players.map((p) => ({
        name: p.name,
        history: $xpHistory[keyOf(p.name)] ?? [],
      })),
      now,
    ).slice(0, 6),
  );
  const tracked = $derived(rows.filter((r) => r.gain).length);

  const W = 160;
  const H = 36;
  /** Cumulative XP across the whole window, held flat from the last snapshot to now. */
  function path(line: { t: number; v: number }[]) {
    const t0 = now - days * DAY;
    const full = [...line, { t: now, v: line[line.length - 1].v }];
    const max = Math.max(1, ...full.map((p) => p.v));
    return full
      .map(
        (p) =>
          `${(((p.t - t0) / (days * DAY)) * W).toFixed(1)},${(H - 2 - (p.v / max) * (H - 6)).toFixed(1)}`,
      )
      .join(" ");
  }
  const since = (t: number) =>
    new Date(t).toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
    });
  const pastLabel = (d: number) => (d === 1 ? "~1 day" : `~${d} days`);
</script>

<section class="progress" aria-label="Progress">
  <div class="head">
    <ChoiceStrip
      label="Period"
      legend="hidden"
      variant="joined"
      name="xp-period"
      value={span}
      choices={[
        { value: "7", label: "This week" },
        { value: "30", label: "This month" },
      ]}
      onChange={(v) => (span = v as "7" | "30")}
    />
    <span class="meta">XP gained · from snapshots saved in this browser</span>
  </div>

  {#if !tracked}
    <p class="meta">
      No gains yet. Jagex publishes no XP history, so snapshots start with your
      first refresh; gains show from the next one.
    </p>
  {/if}

  <ul class="board">
    {#each rows as row, i (row.id)}
      {@const gain = row.gain}
      <li>
        <button
          type="button"
          class="row"
          aria-expanded={open === row.id}
          disabled={!gain}
          onclick={() => (open = open === row.id ? undefined : row.id)}
        >
          <span class="name"
            ><i class="sq" style:background={row.colour}></i>{row.name}</span
          >
          <svg
            class="spark"
            viewBox="0 0 {W} {H}"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <line class="base" x1="0" y1={H - 1} x2={W} y2={H - 1} />
            {#if row.line.length > 1}{@const pts = path(row.line)}<polygon
                class="area"
                points="0,{H - 1} {pts} {W},{H - 1}"
              /><polyline points={pts} />{/if}
          </svg>
          <span class="bar"
            >{#if gain?.total}<i
                class:lead={i === 0}
                style:width="{(gain.total / top) * 100}%"
              ></i>{/if}</span
          >
          <span class="num">{gain ? "+" + shortXp(gain.total) : "–"}</span>
        </button>
        {#if gain && !gain.covers}<p class="meta note">
            Tracked since {since(gain.from)}.
          </p>{/if}
        {#if gain && open === row.id}
          {@const skills = Object.entries(gain.skills).sort(
            (a, b) => b[1] - a[1],
          )}
          <ul class="skills">
            {#each skills as [skill, xp] (skill)}
              <li>
                <span>{skill}</span><span class="num">+{shortXp(xp)}</span>
              </li>
            {:else}
              <li class="meta">No skill gains.</li>
            {/each}
          </ul>
        {/if}
      </li>
    {/each}
  </ul>

  {#if ahead.length}
    <div class="pace">
      <h2>On pace</h2>
      <ul>
        {#each ahead as o (o.chaser + o.leader + o.skill)}
          <li>
            <span><b>{o.chaser}</b> passes <b>{o.leader}</b> in {o.skill}</span>
            <span class="num">{pastLabel(o.days)}</span>
          </li>
        {/each}
      </ul>
      <p class="meta">From each player's last 14 days.</p>
    </div>
  {/if}
</section>

<style>
  .progress {
    display: grid;
    gap: 20px;
    margin-bottom: 20px;
  }
  .head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 16px;
  }
  .meta {
    margin: 0;
    font-size: var(--font-caption);
    color: var(--muted);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .board > li {
    border-bottom: 1px solid var(--line);
  }
  .row {
    display: grid;
    grid-template-columns: minmax(90px, 1fr) minmax(120px, 1.2fr) minmax(
        60px,
        1.6fr
      ) 64px;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-height: 44px;
    padding: 6px 0;
    background: none;
    border: 0;
    color: var(--text);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .row:disabled {
    cursor: default;
    color: var(--muted);
  }
  .name {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .sq {
    flex: none;
    width: 8px;
    height: 8px;
  }
  .spark {
    width: 100%;
    height: 36px;
    color: var(--muted);
  }
  .spark polyline,
  .spark .base {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linejoin: round;
    vector-effect: non-scaling-stroke;
  }
  .spark .base {
    stroke: var(--line);
    stroke-width: 1;
  }
  .spark .area {
    fill: currentColor;
    opacity: 0.14;
  }
  .bar {
    height: 6px;
    border-radius: 1px;
    background: var(--raised);
    overflow: hidden;
  }
  .bar i {
    display: block;
    height: 100%;
    background: var(--hue-blue);
  }
  .bar i.lead {
    background: var(--acc);
  }
  .num {
    margin-left: auto;
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    text-align: right;
  }
  .note {
    margin: -4px 0 8px;
  }
  .skills {
    padding: 0 0 10px 16px;
  }
  .skills li {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 4px 0;
  }
  h2 {
    margin: 0 0 4px;
    font-size: 15px;
    font-weight: 600;
  }
  .pace li {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 0;
    border-bottom: 1px solid var(--line);
  }
  .pace li:last-of-type {
    border-bottom: 0;
  }
  .pace .meta {
    margin-top: 4px;
  }
  @media (max-width: 560px) {
    .row {
      grid-template-columns: minmax(0, 1fr) 96px 60px;
    }
    .bar {
      display: none;
    }
  }
</style>
