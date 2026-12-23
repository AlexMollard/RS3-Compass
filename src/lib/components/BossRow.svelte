<script lang="ts">
  import { Package } from "@lucide/svelte";
  import { bossUniques, itemImage } from "../../bosses";
  import type { BossRecord } from "../../bossTypes";
  import type { BossStatus } from "../bossLadder";
  import { bossPath, questPath } from "../navigation";
  import FallbackArt from "./FallbackArt.svelte";
  import StatusChip from "./StatusChip.svelte";

  let {
    boss,
    rank,
    status,
    got,
    total,
  }: {
    boss: BossRecord;
    rank: number;
    status: BossStatus;
    got: number;
    total: number;
  } = $props();

  // Badges are for exceptions only: a missing requirement or a members-only boss on an F2P profile.
  const BLOCKED = { quest: "warn", skill: "warn", members: "neutral" } as const;
  let blocked = $derived(
    status.kind === "quest" ||
      status.kind === "skill" ||
      status.kind === "members"
      ? BLOCKED[status.kind]
      : undefined,
  );
  let best = $derived(bossUniques(boss)[0]);
</script>

<tr>
  <td class="num rank">{rank}</td>
  <td>
    <div class="cell-art">
      <FallbackArt
        file={boss.image}
        size={24}
        thumbnail={64}
        className="row-art"
      />
      <a href={bossPath(boss.id)}>{boss.name}</a>
      {#if blocked}{#if status.kind === "quest" && status.quest}<a
            class="status-link"
            href={questPath(status.quest)}
            ><StatusChip tone={blocked} label={status.text} /></a
          >{:else}<StatusChip tone={blocked} label={status.text} />{/if}{/if}
    </div>
  </td>
  <td class="num">{boss.level}</td>
  <td>
    {#if best}<div class="cell-art">
        <FallbackArt
          file={itemImage(best)}
          size={20}
          icon={Package}
          className="item-art"
        />{best}
      </div>{:else}—{/if}
  </td>
  <td class="num" class:complete={total > 0 && got === total}
    >{got} / {total}</td
  >
</tr>

<style>
  .rank {
    color: var(--faint);
    text-align: left;
    padding-right: 12px;
  }
  tr :global(.row-art) {
    width: 24px;
    height: 24px;
    border-radius: 2px;
  }
  tr :global(.item-art) {
    width: 20px;
    height: 20px;
    border-radius: 2px;
  }
  .cell-art {
    flex-wrap: wrap;
  }
  .status-link {
    text-decoration: none;
  }
  .status-link:hover :global(.status-chip) {
    text-decoration: underline;
  }
  td.complete {
    color: var(--acct);
  }
</style>
