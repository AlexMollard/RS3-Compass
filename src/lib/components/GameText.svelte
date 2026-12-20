<script lang="ts">
  import { tokenizeGameText, type GameTextReference } from "../gameText";
  import { wikiHref, wikiImage } from "../../wiki";
  import { questPath } from "../navigation";
  let {
    text,
    references,
    catalogue = true,
    images = true,
  }: {
    text: string;
    references?: readonly GameTextReference[];
    catalogue?: boolean;
    /** false: links only, when the surrounding tile already shows the art. */
    images?: boolean;
  } = $props();
  let segments = $derived(tokenizeGameText(text, references, catalogue));
</script>

<span class="game-text"
  >{#each segments as segment}{#if segment.reference?.questId}<a
        class="wiki-ref"
        data-reference-kind="quest"
        href={questPath(segment.reference.questId)}
        >{#if images && segment.reference.image}<img
            src={wikiImage(segment.reference.image)}
            alt=""
            loading="lazy"
            decoding="async"
          />{/if}<span>{segment.text}</span></a
      >{:else if segment.reference}<a
        class="wiki-ref"
        data-reference-kind={segment.reference.kind}
        href={segment.reference.search
          ? "https://runescape.wiki/w/Special:Search?search=" +
            encodeURIComponent(segment.reference.wiki)
          : wikiHref(segment.reference.wiki)}
        target="_blank"
        rel="noopener noreferrer"
        title={segment.reference.search
          ? "Exact Wiki artwork unavailable; search for " +
            segment.reference.name
          : segment.reference.name + " on RuneScape Wiki"}
        >{#if images && (segment.reference.imageUrl || segment.reference.image)}<img
            src={segment.reference.imageUrl ??
              wikiImage(segment.reference.image!)}
            alt=""
            loading="lazy"
            decoding="async"
          />{/if}<span>{segment.text}</span></a
      >{:else}{segment.text}{/if}{/each}</span
>
