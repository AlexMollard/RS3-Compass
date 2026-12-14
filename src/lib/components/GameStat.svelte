<script lang="ts">
  let {
    label,
    value,
    detail,
  }: { label: string; value: string | number; detail?: string } = $props();
</script>

<dl class="game-stat game-surface">
  <dt>{label}</dt>
  <dd>
    {value}{#if detail}<span class="detail">{detail}</span>{/if}
  </dd>
</dl>

<style>
  .game-stat {
    margin: 0;
    padding: 12px 16px;
    min-width: 0;
  }
  dt {
    color: var(--muted);
    font-size: var(--font-caption);
  }
  dd {
    margin: 2px 0 0;
    color: var(--text);
    font: 500 28px/34px var(--font-mono);
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }
  .detail {
    display: block;
    color: var(--muted);
    font: 400 var(--font-caption) var(--font-sans);
    margin-top: 2px;
  }
</style>
