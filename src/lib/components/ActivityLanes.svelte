<script lang="ts">
  import { shortXp } from "../activityDigest";
  import { groupActivity, type ActivityRow, type FeedItem } from "../activityFeed";
  import { activitySubject } from "../activityPresentation";

  let {
    rows,
    players,
    now,
  }: {
    rows: ActivityRow[];
    players: { id: string; name: string }[];
    now: number;
  } = $props();
  const instance = $props.id();
  type Chip = { kind: "xp" | "boss" | "drop" | "quest" | "level" | "other"; text: string };
  const MAX = 4;

  function chips(item: FeedItem): Chip[] {
    if (item.kind === "xp")
      return item.runs.map((r) => ({ kind: "xp", text: `${r.skill} ${shortXp(r.to)}` }));
    if (item.kind === "kills")
      return item.kills.map((k) => ({ kind: "boss", text: `${k.name.split(/,| &/)[0]} ×${k.count}` }));
    if (item.kind === "levels")
      return item.skills.map((s) => ({ kind: "level", text: `${s.skill}${s.to ? " " + s.to : ""}` }));
    const { event, category } = item.row;
    const subject = activitySubject(event);
    if (category === "Quest completed") return [{ kind: "quest", text: subject?.name ?? "Quest" }];
    if (subject) return [{ kind: "drop", text: capital(subject.name) }];
    if (category === "Level gained") return [{ kind: "level", text: event.text.replace(/^Levell?ed up /i, "").replace(/\.$/, "") }];
    // Uncategorised events ("Caught 100 slithtils charm sprites.") say more than the word "Activity".
    return [{ kind: "other", text: category === "Activity" ? event.text.replace(/^I /, "").replace(/\.$/, "") : category }];
  }
  const capital = (s: string) => s.charAt(0).toLocaleUpperCase("en") + s.slice(1);
  // The latest seven days anyone played, oldest first.
  let days = $derived(
    groupActivity(rows, now)
      .filter((d) => d.key !== "unknown")
      .slice(0, 7)
      .reverse(),
  );
  const dayName = (key: string) => {
    const [y, m, d] = key.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    return `${date.toLocaleDateString(undefined, { weekday: "short" })} ${d}`;
  };
  const KINDS: [Chip["kind"], string][] = [["xp", "Skills"], ["level", "Levels"], ["boss", "Bosses"], ["drop", "Drops"], ["quest", "Quests"]];
</script>

{#if days.length}<section class="flat-section lanes" aria-labelledby={instance + "-title"}>
    <header>
      <h2 id={instance + "-title"}>Who played when</h2>
      <ul class="key" aria-label="Key">
        {#each KINDS as [kind, label] (kind)}<li><i class="k-{kind}"></i>{label}</li>{/each}
      </ul>
    </header>
    <div class="scroll">
      <table style:--days={days.length}>
        <thead>
          <tr>
            <th scope="col"><span class="sr-only">Player</span></th>
            {#each days as day (day.key)}<th scope="col" class="meta">{dayName(day.key)}</th>{/each}
          </tr>
        </thead>
        <tbody>
          {#each players as player (player.id)}
            <tr>
              <th scope="row">{player.name}</th>
              {#each days as day (day.key)}
                {@const list = day.items.filter((i) => i.kind === "event" ? i.row.playerId === player.id : i.playerId === player.id).flatMap(chips)}
                <td>
                  {#each list.slice(0, MAX) as chip, i (i)}<span class="chip" title={chip.text}><i class="k-{chip.kind}"></i>{chip.text}</span>{/each}
                  {#if list.length > MAX}<span class="meta" title={list.slice(MAX).map((c) => c.text).join("\n")}>+{list.length - MAX} more</span>{/if}
                </td>
              {/each}
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </section>{/if}

<style>
  .lanes {
    margin-bottom: 28px;
  }
  .key {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 14px;
    list-style: none;
    margin: 0;
    padding: 0;
    font-size: var(--font-caption);
    color: var(--muted);
  }
  .key li {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .scroll {
    overflow-x: auto;
  }
  table {
    width: 100%;
    min-width: calc(160px + var(--days) * 120px);
    border-collapse: collapse;
    table-layout: fixed;
  }
  th:first-child {
    width: 160px;
  }
  thead th {
    text-align: left;
    font-weight: 400;
    padding: 0 8px 6px;
  }
  tbody th {
    text-align: left;
    font-weight: 500;
    padding: 10px 12px 10px 0;
    vertical-align: top;
    overflow-wrap: anywhere;
  }
  tbody tr {
    border-top: 1px solid var(--line);
  }
  td {
    border-left: 1px solid var(--line);
    padding: 8px;
    vertical-align: top;
    height: 72px;
  }
  .chip {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 4px;
    padding: 2px 6px;
    border-radius: 2px;
    background: var(--card);
    font-size: 12px;
    line-height: 1.4;
    color: var(--muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  i {
    flex: none;
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 2px;
    background: var(--faint);
  }
  .k-xp {
    background: var(--hue-blue);
  }
  .k-level {
    background: var(--hue-violet);
  }
  .k-boss {
    background: var(--hue-red);
  }
  .k-drop {
    background: var(--hue-amber);
  }
  .k-quest {
    background: var(--hue-green);
  }
</style>
