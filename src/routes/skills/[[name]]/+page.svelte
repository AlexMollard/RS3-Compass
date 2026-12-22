<script lang="ts">
  import { page } from "$app/state";
  import SkillPage from "../../../lib/pages/SkillPage.svelte";
  import SkillsIndex from "../../../lib/pages/SkillsIndex.svelte";
</script>

{#if page.params.name}<SkillPage
    selectedSkill={page.params.name}
    guide={page.data.guide}
  />{:else}<SkillsIndex />{/if}
