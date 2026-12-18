<script lang="ts">
  let {
    value,
    onChange,
  }: { value: string; onChange: (value: string) => void } = $props();
  const id = $props.id();
</script>

<section class="flat-section notes-card">
  <h2><label for={id}>Notes</label></h2>
  <textarea
    {id}
    placeholder="Where you stopped, what to gather next…"
    {value}
    maxlength="4000"
    oninput={(event) => onChange(event.currentTarget.value)}></textarea>
  {#if value.length > 3600}<span class="note-count">{value.length}/4,000</span
    >{/if}
</section>

<style>
  .notes-card {
    padding: 20px 0 0;
  }
  h2 {
    margin: 0;
  }
</style>
