<script lang="ts">
  import { ChevronRight } from "@lucide/svelte";
  import { accountBadge, type Profile } from "../../data";
  import GameArt from "./GameArt.svelte";

  let {
    samples,
    canEnterByHand,
    onLookup,
    onSample,
    onManual,
  }: {
    samples: Profile[];
    canEnterByHand: boolean;
    onLookup: (
      name: string,
      mode: Profile["mode"] | undefined,
      kind: Profile["kind"],
    ) => void;
    onSample: (id: string) => void;
    onManual: () => void;
  } = $props();
  let name = $state(""),
    mode = $state<Profile["mode"]>("f2p"),
    // Untouched, the lookup follows the membership Jagex reports.
    chose = $state(false),
    // "Regular account" is the detect option: a lookup turns it into Ironman when the Hiscores say so.
    kind = $state<Profile["kind"]>("Regular account");
</script>

<div class="first-visit page-enter">
  <div class="first-visit-intro">
    <h1>Who are you planning for?</h1>
    <p>Look up your character to start with your own quests and levels.</p>
  </div>

  <form
    class="first-visit-form"
    aria-labelledby="fv-lookup"
    onsubmit={(event) => {
      event.preventDefault();
      if (name.trim()) onLookup(name.trim(), chose ? mode : undefined, kind);
    }}
  >
    <h2 id="fv-lookup">Look up your character</h2>
    <label for="fv-name">RuneScape name</label>
    <input
      id="fv-name"
      class="first-visit-field"
      placeholder="Your display name"
      maxlength="12"
      autocomplete="off"
      required
      bind:value={name}
    />
    <label for="fv-kind">Account type</label>
    <select id="fv-kind" class="first-visit-field" bind:value={kind}>
      <option value="Regular account">Detect from Hiscores</option>
      <option value="Group Ironman">Group Ironman (can't be detected)</option>
    </select>
    <div class="first-visit-plan">
      <span class="cap">Plan as</span>
      <div class="first-visit-seg" role="group" aria-label="Planning view">
        <button
          type="button"
          aria-pressed={mode === "f2p"}
          onclick={() => ((mode = "f2p"), (chose = true))}>F2P</button
        ><button
          type="button"
          aria-pressed={mode === "members"}
          onclick={() => ((mode = "members"), (chose = true))}>Members</button
        >
      </div>
    </div>
    <button type="submit" class="btn btn-primary first-visit-go"
      >Look up and start</button
    >
    <p class="cap">Public profiles only</p>
  </form>

  {#if samples.length || canEnterByHand}
    <section class="flat-section" aria-labelledby="fv-samples">
      <h2 id="fv-samples">
        {samples.length ? "Or try a sample player" : "Or plan by hand"}
      </h2>
      {#each samples as sample (sample.id)}
        <button
          type="button"
          class="first-visit-sample"
          onclick={() => onSample(sample.id)}
          ><GameArt file={accountBadge(sample.kind)} size={36} /><span
            class="first-visit-sample-text"
            ><b>{sample.name}</b><span class="cap"
              >Fictional · {sample.mode === "f2p" ? "free-to-play" : "members"} planning
              · {Object.keys(sample.levels).length} levels recorded</span
            ></span
          ><ChevronRight size={16} aria-hidden="true" /></button
        >
      {/each}
      {#if samples.length}<p class="cap">
          Samples never mix into a real character's progress. Remove them any
          time.
        </p>{/if}
      {#if canEnterByHand}<a
          class="first-visit-manual"
          href="/levels"
          onclick={onManual}>Or enter your levels by hand</a
        >{/if}
    </section>
  {/if}
</div>

<style>
  .first-visit {
    width: min(560px, 100%);
    margin: 0 auto;
    padding: 24px 0 32px;
    display: flex;
    flex-direction: column;
    gap: 32px;
  }
  .first-visit-intro h1 {
    margin: 0;
    font: 600 30px/36px var(--font-title);
    color: var(--heading);
  }
  .first-visit-intro p {
    margin: 8px 0 0;
    color: var(--muted);
  }
  .first-visit-form {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .first-visit-form h2 {
    margin: 0;
    font: 500 18px var(--font-sans);
  }
  .cap {
    margin: 0;
    font-size: var(--font-caption);
    color: var(--muted);
  }
  .first-visit-field {
    height: 44px;
    padding: 0 12px;
    border: 1px solid var(--line-strong);
    border-radius: 3px;
    background: var(--deep);
    color: var(--text);
    font: inherit;
  }
  .first-visit-plan {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
  }
  .first-visit-seg {
    display: inline-flex;
    border: 1px solid var(--line-strong);
    border-radius: 3px;
    overflow: hidden;
  }
  .first-visit-seg button {
    min-height: var(--control-size);
    padding: 0 16px;
    border: 0;
    background: transparent;
    color: var(--muted);
    font-weight: 500;
  }
  .first-visit-seg button[aria-pressed="true"] {
    background: var(--raised);
    color: var(--text);
  }
  .first-visit-go {
    min-height: 44px;
    align-self: flex-start;
  }
  .first-visit-sample {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 0;
    border: 0;
    border-top: 1px solid var(--line);
    background: transparent;
    color: var(--text);
    text-align: left;
  }
  .first-visit-sample:hover b {
    color: var(--acct);
  }
  .first-visit-sample-text {
    flex-grow: 1;
    display: flex;
    flex-direction: column;
  }
  .first-visit-manual {
    align-self: flex-start;
    min-height: var(--control-size);
    display: inline-flex;
    align-items: center;
    color: var(--acct);
    text-decoration: underline;
  }
  @media (max-width: 760px) {
    .first-visit-field {
      font-size: 16px;
    }
    .first-visit-intro h1 {
      font-size: 28px;
      line-height: 34px;
    }
  }
</style>
