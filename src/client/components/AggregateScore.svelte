<script lang="ts">
  import type { Review, SourceName } from "../lib/types";
  import { sourceLabels } from "../lib/types";
  import ReviewScore from "./ReviewScore.svelte";

  let {
    score,
    sources,
  }: {
    score: number;
    sources: Review["sources"];
  } = $props();

  const entries = $derived(
    Object.entries(sources) as [SourceName, Review["sources"][SourceName]][],
  );
  const panelId = `source-scores-${crypto.randomUUID()}`;
  let open = $state(false);
  let root: HTMLDivElement;
  let panel: HTMLDivElement;
  let panelLeft = $state(0);
  let panelTop = $state(0);

  function positionPanel() {
    if (!open || !panel) return;
    const margin = 12;
    const gap = 8;
    const trigger = root.getBoundingClientRect();
    const width = Math.min(panel.offsetWidth, window.innerWidth - margin * 2);
    const height = panel.offsetHeight;
    panelLeft = Math.min(
      Math.max(margin, trigger.left),
      Math.max(margin, window.innerWidth - width - margin),
    );
    const above = trigger.top - height - gap;
    const below = trigger.bottom + gap;
    panelTop =
      above >= margin
        ? above
        : below + height <= window.innerHeight - margin
          ? below
          : Math.max(margin, window.innerHeight - height - margin);
  }

  $effect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(positionPanel);

    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !root.contains(event.target)) open = false;
    }

    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") open = false;
    }

    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", dismissOnEscape);
    window.addEventListener("resize", positionPanel);
    window.addEventListener("scroll", positionPanel, true);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", dismissOnEscape);
      window.removeEventListener("resize", positionPanel);
      window.removeEventListener("scroll", positionPanel, true);
    };
  });
</script>

<div
  bind:this={root}
  class="aggregate-score"
  class:open
  role="group"
  aria-label="Aggregated review score"
  onpointerenter={(event) => {
    if (event.pointerType === "mouse") open = true;
  }}
  onpointerleave={(event) => {
    if (event.pointerType === "mouse") open = false;
  }}
  onfocusin={() => (open = true)}
  onfocusout={(event) => {
    if (!(event.relatedTarget instanceof Node && root.contains(event.relatedTarget))) open = false;
  }}
>
  <div
    bind:this={panel}
    class="source-panel"
    id={panelId}
    aria-hidden={!open}
    inert={!open}
    style:left={`${panelLeft}px`}
    style:top={`${panelTop}px`}
  >
    <div class="source-scores">
      {#each entries as [source, sourceScore] (source)}
        {#if sourceScore}
          <ReviewScore
            label={sourceLabels[source]}
            score={sourceScore.score}
            reviewer={sourceScore.reviewer}
            url={sourceScore.url}
            bestNew={sourceScore.bestNew}
          />
        {/if}
      {/each}
    </div>
  </div>
  <button
    class="aggregate-trigger"
    type="button"
    aria-expanded={open}
    aria-controls={panelId}
    aria-label={`Average score: ${score} out of 10. Show individual source scores.`}
    onclick={() => (open = !open)}
  >
    <ReviewScore label="Average" {score} reviewer="All sources" aggregate />
  </button>
</div>

<style>
  .aggregate-score {
    position: relative;
    z-index: 1;
  }

  .aggregate-score.open {
    z-index: 20;
  }

  .aggregate-trigger {
    display: block;
    padding: 0;
    border: 0;
    color: inherit;
    background: transparent;
    cursor: pointer;
    text-align: left;
  }

  .source-panel {
    position: fixed;
    z-index: 100;
    width: max-content;
    max-width: calc(100vw - 1.5rem);
    padding: 0.75rem;
    border: 1px solid var(--line);
    background: var(--card);
    box-shadow: 0 0.75rem 2rem #0002;
    opacity: 0;
    pointer-events: none;
    transform: translateY(0.75rem);
    transition:
      opacity 180ms ease,
      transform 220ms ease;
  }

  .open .source-panel,
  .aggregate-score:hover .source-panel {
    opacity: 1;
    pointer-events: auto;
    transform: translateY(0);
  }

  .source-scores {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  @media (prefers-reduced-motion: reduce) {
    .source-panel {
      transition: none;
    }
  }
</style>
