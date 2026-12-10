<script lang="ts">
  import type { ReviewSource } from "../lib/types";

  let {
    label,
    score,
    reviewer,
    url,
    bestNew = false,
    aggregate = false,
  }: {
    label: string;
    score: ReviewSource["score"];
    reviewer: string;
    url?: string;
    bestNew?: boolean;
    aggregate?: boolean;
  } = $props();
</script>

{#snippet contents()}
  <span class="score-details">
    <span class="score-source truncate">{label}</span>
    <span class="reviewer truncate">{reviewer}</span>
    {#if bestNew}<span class="best-new">Best new</span>{/if}
  </span>
  <span class="score-value">{score ?? "—"}</span>
{/snippet}

{#if url}
  <a class="score linked" class:aggregate href={url} target="_blank" rel="noopener noreferrer">
    {@render contents()}
  </a>
{:else}
  <div class="score" class:aggregate aria-label={`${label}: ${score ?? "unscored"} out of 10`}>
    {@render contents()}
  </div>
{/if}

<style>
  .score {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    text-decoration: none;
  }

  .score-details {
    display: flex;
    min-width: 0;
    flex-direction: column;
    gap: 0.15rem;
  }

  .score-value {
    flex-shrink: 0;
    font-family: "Exposure VAR", serif;
    font-size: 2rem;
    font-weight: 400;
    letter-spacing: -0.04em;
    line-height: 1;
    text-align: right;
  }

  .score-source {
    font-size: 0.7rem;
    font-weight: 600;
  }

  .reviewer {
    max-width: 9rem;
    overflow: hidden;
    color: var(--muted);
    font-size: 0.65rem;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .score.linked:hover .score-source {
    color: var(--accent);
    text-decoration: underline;
  }

  .score.linked:hover .score-source::after {
    text-decoration: none;
  }

  .aggregate .score-source {
    color: var(--accent);
  }

  .best-new {
    color: var(--accent);
    font-size: 0.6rem;
    font-weight: 600;
    text-transform: uppercase;
  }

</style>
