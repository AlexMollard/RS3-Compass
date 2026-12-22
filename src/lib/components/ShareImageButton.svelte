<script lang="ts">
  import { getCompass } from "../compassContext";
  import { deliverCard, renderCard, type CardModel } from "../shareImage";
  import Button from "./Button.svelte";

  let {
    card,
    filename,
  }: { card: () => CardModel | Promise<CardModel>; filename: string } =
    $props();
  const controller = getCompass();
  let busy = $state(false);

  async function share() {
    busy = true;
    try {
      const result = await deliverCard(
        await renderCard(await card()),
        filename,
      );
      controller.notify(result === "copied" ? "Image copied" : "Image saved");
    } catch {
      controller.notify("Could not make the image");
    } finally {
      busy = false;
    }
  }
</script>

<Button onclick={share} disabled={busy}>Share image</Button>
