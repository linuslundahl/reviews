<script lang="ts">
  import { aggregateReviewScore, type SourceFilter } from "../lib/reviews";
  import { formatDate, sourceLabels, type Review, type SourceName } from "../lib/types";
  import AggregateScore from "./AggregateScore.svelte";
  import ReviewScore from "./ReviewScore.svelte";
  import StreamingLinks from "./StreamingLinks.svelte";

  let {
    review,
    layout = "tiles",
    artwork = true,
    source = "all",
  }: {
    review: Review;
    layout?: "tiles" | "list";
    artwork?: boolean;
    source?: SourceFilter;
  } = $props();
  const entries = $derived(
    (source === "all" ? Object.entries(review.sources) : [[source, review.sources[source]]]) as [
      SourceName,
      Review["sources"][SourceName],
    ][],
  );
  const aggregateScore = $derived(source === "all" ? aggregateReviewScore(review) : null);
</script>

<article class:list={layout === "list"} class="review-card">
  <div class="primary">
    {#if artwork}
      <div class="artwork">
        {#if review.image}
          <img src={review.image} alt="" loading="lazy" decoding="async" width="600" height="600" />
        {:else}
          <span class="artwork-fallback" aria-hidden="true">No artwork</span>
        {/if}
        <span class="type">{review.type}</span>
      </div>
    {/if}
    <div class="heading">
      <p class="artist truncate truncate-expand">
        <span class="truncate-text">{review.artist || "Various artists"}</span>
        <span class="truncate-expanded" aria-hidden="true">{review.artist || "Various artists"}</span>
      </p>
      <h2 class="truncate truncate-expand">
        <span class="truncate-text">{review.title}</span>
        <span class="truncate-expanded" aria-hidden="true">{review.title}</span>
      </h2>
    </div>
  </div>
  <div class="content">
    <div class="details">
      <div class="meta">
        <span class="meta-item">{formatDate(review.date)}</span>
        {#if review.genre}
          <span class="meta-item truncate">{review.genre}</span>
        {/if}
        {#if !artwork}<span class="meta-item inline-type">{review.type}</span>{/if}
      </div>
      <StreamingLinks artist={review.artist} title={review.title} />
    </div>
    <div class="scores">
      {#if aggregateScore !== null}
        <AggregateScore score={Number(aggregateScore.toFixed(1))} sources={review.sources} />
      {:else}
        {#each entries as [source, score] (source)}
          {#if score}
            <ReviewScore
              label={sourceLabels[source]}
              score={score.score}
              reviewer={score.reviewer}
              url={score.url}
              bestNew={score.bestNew}
            />
          {/if}
        {/each}
      {/if}
    </div>
  </div>
</article>

<style>
  .review-card {
    position: relative;
    min-width: 0;
    border-top: 1px solid var(--line);
    padding-top: 0.75rem;
  }

  .review-card:has(.truncate-expand:hover) {
    z-index: 40;
  }

  .artwork {
    position: relative;
    aspect-ratio: 1;
    overflow: hidden;
    background: #dfded7;
  }

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 350ms ease;
  }

  .review-card:hover img {
    transform: scale(1.025);
  }

  .artwork-fallback {
    display: grid;
    height: 100%;
    place-items: center;
    color: var(--muted);
    font-size: 0.75rem;
    text-transform: uppercase;
  }

  .type {
    position: absolute;
    right: 0.5rem;
    bottom: 0.5rem;
    padding: 0.25rem 0.4rem;
    color: #fff;
    background: rgb(0 0 0 / 75%);
    font-size: 0.6rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .primary {
    min-width: 0;
  }

  .content {
    display: flex;
    min-width: 0;
    flex-direction: column;
    padding-top: 1rem;
  }

  .details {
    display: flex;
    min-width: 0;
    flex-direction: column;
  }

  .artist {
    margin: 0 0 0.25rem;
    color: var(--muted);
    font-size: 0.78rem;
    line-height: 1.4;
  }

  h2 {
    margin: 0;
    font-size: 1.2rem;
    font-weight: 400;
    line-height: 1.3;
  }

  .review-card:not(.list) .content,
  .review-card:not(.list) .heading,
  .review-card:not(.list) .details {
    min-width: 0;
  }

  .review-card:not(.list) .scores {
    flex-wrap: nowrap;
  }

  .review-card:not(.list) .meta {
    flex-wrap: nowrap;
  }

  .review-card:not(.list) .meta-item {
    flex-shrink: 0;
  }

  .review-card:not(.list) .meta-item.truncate {
    flex: 1;
    min-width: 0;
  }

  .scores {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;
    margin-top: 1.25rem;
  }

  .meta {
    display: flex;
    font-family: var(--font-ui);
    flex-wrap: wrap;
    gap: 0.35rem 0.75rem;
    margin-top: 1.25rem;
    color: var(--muted);
    font-size: 0.65rem;
    line-height: 1.5;
    text-transform: uppercase;
  }

  .meta .meta-item + .meta-item::before {
    content: "·";
    margin-right: 0.75rem;
  }

  .review-card.list {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem;
    padding: 1.25rem 0;
  }

  .list .primary {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-items: center;
    gap: 1.25rem;
  }

  .list .primary:has(.artwork) {
    grid-template-columns: 7rem minmax(0, 1fr);
  }

  .list .content {
    display: flex;
    grid-column: 1 / -1;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 1.5rem;
    width: 100%;
    padding: 0;
  }

  .list .details {
    flex: 1;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem;
  }

  .list .meta {
    flex-wrap: nowrap;
    margin-top: 0;
  }

  .list .meta-item {
    flex-shrink: 0;
  }

  .list .meta-item.truncate {
    flex: 1;
    min-width: 0;
  }

  .list .scores {
    flex-shrink: 0;
    justify-content: flex-end;
    margin-top: 0;
  }

  .inline-type {
    text-transform: capitalize;
  }

  @media (min-width: 64.001rem) {
    .review-card.list {
      grid-template-columns: minmax(0, 1fr);
    }

    .review-card.list:has(.artwork) {
      grid-template-columns: 7rem minmax(0, 1fr);
      column-gap: 1.25rem;
    }

    .list .primary {
      display: contents;
    }

    .list .artwork {
      grid-column: 1;
      grid-row: 1 / span 2;
    }

    .list .heading {
      grid-column: 2;
      grid-row: 1;
      align-self: end;
    }

    .list .content {
      grid-column: 2;
      grid-row: 2;
      align-self: start;
    }

    .review-card.list:not(:has(.artwork)) .heading,
    .review-card.list:not(:has(.artwork)) .content {
      grid-column: 1;
    }
  }

  @media (max-width: 64rem) {
    .list .content {
      gap: 1rem;
    }
  }

  @media (max-width: 44rem) {
    .list .primary:has(.artwork) {
      grid-template-columns: 4.5rem minmax(0, 1fr);
      gap: 1rem;
    }

    .list .content {
      gap: 0.75rem;
    }

    .list .scores {
      flex-wrap: nowrap;
    }
  }

  @media (max-width: 30rem) {
    .list .content {
      align-items: flex-end;
    }

    .list .details {
      flex-direction: column;
      align-items: flex-start;
    }

    .list .meta {
      max-width: 100%;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    img {
      transition: none;
    }
  }
</style>
