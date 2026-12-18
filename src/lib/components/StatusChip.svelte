<script lang="ts">
  import {
    Check,
    CircleAlert,
    Info,
    Minus,
    TriangleAlert,
  } from "@lucide/svelte";
  import GameArt from "./GameArt.svelte";
  let {
    tone = "neutral",
    label,
    image,
  }: {
    tone?: "ok" | "warn" | "bad" | "info" | "neutral";
    label: string;
    /** A decorative Wiki icon shown before the label (a skill or quest icon). */
    image?: string;
  } = $props();
  const icons = {
    ok: Check,
    warn: TriangleAlert,
    bad: CircleAlert,
    info: Info,
    neutral: Minus,
  };
  const Icon = $derived(icons[tone]);
</script>

<span class="status-chip status-{tone}"
  ><Icon size={14} aria-hidden="true" />{#if image}<GameArt
      file={image}
      size={16}
    />{/if}{label}</span
>

<style>
  .status-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 22px;
    padding: 1px 6px;
    border: 1px solid color-mix(in srgb, currentColor 40%, transparent);
    border-radius: 2px;
    font-size: var(--font-caption);
    font-weight: 500;
    line-height: 1.3;
    white-space: nowrap;
  }
  .status-ok {
    color: var(--green);
  }
  .status-warn {
    color: var(--warn);
  }
  .status-bad {
    color: var(--bad);
  }
  .status-info {
    color: var(--blue);
  }
  .status-neutral {
    color: var(--muted);
  }
</style>
