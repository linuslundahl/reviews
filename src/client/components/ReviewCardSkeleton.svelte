<script lang="ts">
  let {
    layout = "tiles",
    artwork = true,
  }: {
    layout?: "tiles" | "list";
    artwork?: boolean;
  } = $props();
</script>

<div class:list={layout === "list"} class="review-card" aria-hidden="true">
  <div class="primary">
    {#if artwork}
      <div class="artwork skeleton-block"></div>
    {/if}
    <div class="heading">
      <div class="skeleton-block artist" style:width="42%"></div>
      <div class="skeleton-block title" style:width="78%"></div>
    </div>
  </div>
  <div class="content">
    <div class="details">
      <div class="meta">
        <div class="skeleton-block date"></div>
        <div class="skeleton-block genre"></div>
      </div>
      <div class="listen">
        <div class="skeleton-block streaming-link"></div>
        <div class="skeleton-block streaming-link apple"></div>
      </div>
    </div>
    <div class="score">
      <div class="score-details">
        <div class="skeleton-block source"></div>
        <div class="skeleton-block reviewer"></div>
      </div>
      <div class="skeleton-block score-value"></div>
    </div>
  </div>
</div>

<style>
  .review-card {
    min-width: 0;
    padding-top: 0.75rem;
    border-top: 1px solid var(--line);
  }

  .skeleton-block {
    position: relative;
    overflow: hidden;
    background: color-mix(in srgb, var(--fg) 10%, transparent);
  }

  .skeleton-block::after {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      90deg,
      transparent,
      color-mix(in srgb, var(--card) 65%, transparent),
      transparent
    );
    content: "";
    transform: translateX(-100%);
    animation: shimmer 1.5s infinite;
  }

  .artwork {
    aspect-ratio: 1;
  }

  .primary,
  .content,
  .details {
    min-width: 0;
  }

  .content {
    display: flex;
    flex-direction: column;
    padding-top: 1rem;
  }

  .details {
    display: flex;
    flex-direction: column;
  }

  .artist {
    height: 0.78rem;
    margin-bottom: 0.65rem;
  }

  .title {
    height: 1.2rem;
  }

  .meta {
    display: flex;
    gap: 0.75rem;
    margin-top: 1.25rem;
  }

  .date {
    width: 4.5rem;
    height: 0.65rem;
  }

  .genre {
    width: 5.5rem;
    height: 0.65rem;
  }

  .listen {
    display: flex;
    gap: 0.85rem;
    margin-top: 1rem;
    padding-top: 0.75rem;
    border-top: 1px solid var(--line);
  }

  .streaming-link {
    width: 3.25rem;
    height: 0.65rem;
  }

  .streaming-link.apple {
    width: 4.5rem;
  }

  .score {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    margin-top: 1.25rem;
  }

  .score-details {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .source {
    width: 4.5rem;
    height: 0.7rem;
  }

  .reviewer {
    width: 6.5rem;
    height: 0.65rem;
  }

  .score-value {
    width: 2rem;
    height: 2rem;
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
    align-items: center;
    gap: 1rem;
  }

  .list .meta,
  .list .listen,
  .list .score {
    margin-top: 0;
  }

  .list .listen {
    padding-top: 0;
    border-top: 0;
  }

  @media (min-width: 64.001rem) {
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

    .list .details {
      gap: 0.75rem;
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

    .list .details {
      flex-wrap: wrap;
      gap: 0.75rem;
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
  }

  @keyframes shimmer {
    to {
      transform: translateX(100%);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .skeleton-block::after {
      animation: none;
    }
  }
</style>
