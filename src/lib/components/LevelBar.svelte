<script lang="ts">
  let { value, max = 120 }: { value: number; max?: number } = $props();
  let pct = $derived(Math.max(0, Math.min(100, (value / max) * 100)));
</script>

<!-- Decorative: the number beside it carries the meaning. -->
<span class="level-bar" class:maxed={value >= max} aria-hidden="true"
  ><i style:width="{pct}%"></i></span
>
