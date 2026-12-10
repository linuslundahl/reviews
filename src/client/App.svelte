<script lang="ts">
  import {
      ChevronLeftIcon,
      ChevronRightIcon,
      ImageIcon,
      LayoutGridIcon,
      ListIcon,
  } from "@lucide/svelte";
  import { Button } from "@ui-sdk/svelte/button";
  import { onMount } from "svelte";
  import ReviewCard from "./components/ReviewCard.svelte";
  import ReviewCardSkeleton from "./components/ReviewCardSkeleton.svelte";
  import ReviewFilters from "./components/ReviewFilters.svelte";
  import ThemeToggle from "./components/ThemeToggle.svelte";
  import { applyTheme } from "./lib/theme";
  import {
      filterAndSortReviews,
      type ReviewType,
      type SortOrder,
      type SourceFilter,
  } from "./lib/reviews";
  import {
      defaultPreferences,
      loadPreferences,
      PAGE_SIZE,
      parseRoute,
      routeFor,
      savePreferences,
      type ThemeMode,
  } from "./lib/state";
  import type { Review } from "./lib/types";

  type Filter = SourceFilter;

  let reviews = $state<Review[]>([]);
  let loading = $state(true);
  let error = $state("");
  let filter = $state<Filter>(defaultPreferences.source);
  let type = $state<ReviewType>(defaultPreferences.type);
  let minimumScore = $state(defaultPreferences.minimumScore);
  let sort = $state<SortOrder>(defaultPreferences.sort);
  let query = $state(defaultPreferences.query);
  let view = $state<"tiles" | "list">(defaultPreferences.view);
  let showArtwork = $state(defaultPreferences.showArtwork);
  let theme = $state<ThemeMode>(defaultPreferences.theme);
  let currentPage = $state(1);
  let preferencesReady = $state(false);
  let skipFilterReset = false;

  const filtered = $derived(
    filterAndSortReviews(reviews, {
      source: filter,
      type,
      minimumScore,
      query,
      sort,
    }),
  );

  const pageCount = $derived(Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)));
  const visibleReviews = $derived(
    filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
  );
  const pageNumbers = $derived(
    Array.from({ length: pageCount }, (_, index) => index + 1).filter(
      (page) =>
        pageCount <= 7 ||
        page === 1 ||
        page === pageCount ||
        Math.abs(page - currentPage) <= 1,
    ),
  );

  function navigate(source: Filter, page: number, replace = false) {
    const path = routeFor(source, page);
    if (window.location.pathname !== path) {
      window.history[replace ? "replaceState" : "pushState"]({}, "", path);
    }
    skipFilterReset = true;
    filter = source;
    currentPage = page;
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function applyRoute() {
    const route = parseRoute(window.location.pathname);
    skipFilterReset = true;
    filter = route.source;
    currentPage = route.page;
    if (window.location.pathname !== routeFor(route.source, route.page)) {
      window.history.replaceState({}, "", routeFor(route.source, route.page));
    }
  }

  function clearFilters() {
    filter = "all";
    type = "all";
    minimumScore = 0;
    sort = "newest";
    query = "";
    currentPage = 1;
    navigate("all", 1);
  }

  $effect(() => {
    if (!preferencesReady) return;
    savePreferences({ source: filter, type, minimumScore, sort, query, view, showArtwork, theme });
  });

  $effect(() => {
    if (!preferencesReady) return;
    void [filter, type, minimumScore, sort, query];
    if (skipFilterReset) {
      skipFilterReset = false;
      return;
    }
    if (currentPage !== 1) navigate(filter, 1);
  });

  $effect(() => {
    if (preferencesReady && currentPage > pageCount) navigate(filter, pageCount, true);
  });

  $effect(() => {
    if (!preferencesReady) return;
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");

    function syncTheme() {
      applyTheme(theme, systemTheme.matches);
    }

    syncTheme();
    systemTheme.addEventListener("change", syncTheme);
    return () => systemTheme.removeEventListener("change", syncTheme);
  });

  onMount(() => {
    const saved = loadPreferences();
    type = saved.type;
    minimumScore = saved.minimumScore;
    sort = saved.sort;
    query = saved.query;
    view = saved.view;
    showArtwork = saved.showArtwork;
    theme = saved.theme;
    applyRoute();
    preferencesReady = true;
    window.addEventListener("popstate", applyRoute);
    return () => window.removeEventListener("popstate", applyRoute);
  });

  onMount(async () => {
    try {
      const response = await fetch("/api/reviews");
      if (!response.ok) throw new Error(`The server responded with ${response.status}`);
      reviews = (await response.json()) as Review[];
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to load reviews";
    } finally {
      loading = false;
    }
  });
</script>

<svelte:head>
  <title>Reviews — Music scores</title>
</svelte:head>

<main>
  <header>
    <h1>Reviews<span class="period">.</span></h1>
    <ThemeToggle bind:theme />
  </header>

  <ReviewFilters
    {filter}
    bind:type
    bind:minimumScore
    bind:sort
    bind:query
    onSourceChange={(source) => navigate(source, 1)}
    onClear={clearFilters}
  />

  {#if loading}
    <section class={view === "tiles" ? "grid" : "list"} aria-label="Loading music reviews">
      {#each Array.from({ length: view === "tiles" ? 8 : 5 }, (_, index) => index) as index (index)}
        <ReviewCardSkeleton layout={view} artwork={view === "tiles" || showArtwork} />
      {/each}
    </section>
  {:else if error}
    <div class="status" role="alert">
      <p>Reviews could not be loaded.</p>
      <small>{error}</small>
    </div>
  {:else}
    <div class="results-bar">
      <div class="result-count" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "review" : "reviews"}
      </div>
      <div class="view-controls">
        {#if view === "list"}
          <Button
            class="artwork-toggle"
            aria-pressed={showArtwork}
            onclick={() => (showArtwork = !showArtwork)}
          >
            <ImageIcon size={14} aria-hidden="true" /> Artwork
            <span class="toggle-state">{showArtwork ? "On" : "Off"}</span>
          </Button>
        {/if}
        <div class="view-toggle" role="group" aria-label="Review layout">
          <Button
            class={view === "tiles" ? "active" : ""}
            aria-label="Tiles view"
            aria-pressed={view === "tiles"}
            title="Tiles view"
            onclick={() => (view = "tiles")}
          >
            <LayoutGridIcon size={15} aria-hidden="true" />
          </Button>
          <Button
            class={view === "list" ? "active" : ""}
            aria-label="List view"
            aria-pressed={view === "list"}
            title="List view"
            onclick={() => (view = "list")}
          >
            <ListIcon size={15} aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
    {#if filtered.length}
      <section class={view === "tiles" ? "grid" : "list"} aria-label="Music reviews">
        {#each visibleReviews as review (`${review.artist}-${review.title}-${review.timestamp}`)}
          <ReviewCard
            {review}
            source={filter}
            layout={view}
            artwork={view === "tiles" || showArtwork}
          />
        {/each}
      </section>
    {:else}
      <p class="status">No reviews match your filters.</p>
    {/if}
    {#if pageCount > 1}
      <nav class="pagination" aria-label="Review pages">
        <Button
          class="page-direction"
          disabled={currentPage === 1}
          aria-label="Previous page"
          onclick={() => navigate(filter, currentPage - 1)}
        >
          <ChevronLeftIcon size={15} aria-hidden="true" />
        </Button>
        <div class="page-numbers">
          {#each pageNumbers as page, index (page)}
            {#if index > 0 && page - pageNumbers[index - 1]! > 1}
              <span class="page-gap" aria-hidden="true">…</span>
            {/if}
            <Button
              class={page === currentPage ? "page-number active" : "page-number"}
              aria-label={`Page ${page}`}
              aria-current={page === currentPage ? "page" : undefined}
              onclick={() => navigate(filter, page)}
            >
              {page}
            </Button>
          {/each}
        </div>
        <Button
          class="page-direction"
          disabled={currentPage === pageCount}
          aria-label="Next page"
          onclick={() => navigate(filter, currentPage + 1)}
        >
          <ChevronRightIcon size={15} aria-hidden="true" />
        </Button>
      </nav>
    {/if}
  {/if}

  <footer>
    Brought to you by <a href="https://unwi.se">unwi.se</a>
  </footer>
</main>

<style>
  main {
    width: min(100% - 2.5rem, 90rem);
    margin: 0 auto;
    padding: 3rem 0 2rem;
  }

  header {
    padding-bottom: 3rem;
  }

  h1 {
    margin: 0;
    font-size: clamp(4rem, 11vw, 9rem);
    font-weight: 400;
    letter-spacing: -0.04em;
    line-height: 0.9;
  }

  .period {
    color: var(--accent);
  }

  .results-bar {
    display: flex;
    min-height: 3.5rem;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin: 1rem 0;
  }

  .result-count {
    color: var(--muted);
    font-size: 0.65rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .view-controls,
  .view-toggle {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .view-toggle {
    gap: 0;
    border: 1px solid var(--line);
  }

  .view-toggle :global([data-slot="button"]) {
    display: grid;
    width: 2.25rem;
    height: 2.25rem;
    place-items: center;
    padding: 0;
    border: 0;
    border-radius: 0;
    color: var(--muted);
    background: transparent;
  }

  .view-toggle :global([data-slot="button"].active) {
    color: var(--bg);
    background: var(--fg);
  }

  .view-controls :global(.artwork-toggle) {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.5rem;
    border: 0;
    color: var(--muted);
    background: transparent;
    font-size: 0.65rem;
  }

  .toggle-state {
    min-width: 1.5rem;
    color: var(--fg);
    text-transform: uppercase;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 3.5rem 1.5rem;
  }

  .list {
    display: grid;
  }

  .status {
    padding: 5rem 0;
    color: var(--muted);
    text-align: center;
  }

  .status p {
    margin: 0 0 0.5rem;
    color: var(--fg);
  }

  .pagination {
    display: flex;
    font-family: var(--font-ui);
    align-items: center;
    justify-content: center;
    gap: 1rem;
    margin-top: 4rem;
    padding: 1rem;
    border-top: 1px solid var(--line);
    border-bottom: 1px solid var(--line);
  }

  .page-numbers {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
  }

  .pagination :global([data-slot="button"]) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.3rem;
    padding: 0.45rem 0.6rem;
    border: 0;
    border-radius: 0;
    color: var(--muted);
    background: transparent;
    font-size: 0.7rem;
  }

  .pagination :global([data-slot="button"]:hover:not(:disabled)) {
    color: var(--fg);
  }

  .pagination :global([data-slot="button"]:disabled) {
    opacity: 0.35;
  }

  .pagination :global(.page-number) {
    min-width: 2rem;
  }

  .pagination :global(.page-number.active) {
    color: var(--bg);
    background: var(--fg);
  }

  .page-gap {
    padding: 0 0.25rem;
    color: var(--muted);
  }

  footer {
    font-family: var(--font-ui);
    display: flex;
    justify-content: flex-end;
    gap: 5px;
    padding: 2rem 0 1rem;
    color: var(--muted);
    font-size: 0.65rem;
  }

  footer a:hover {
    color: var(--fg);
  }

  @media (min-width: 90rem) {
    .grid {
      grid-template-columns: repeat(5, minmax(0, 1fr));
    }
  }

  @media (max-width: 64rem) {
    .grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @media (max-width: 44rem) {
    main {
      width: min(100% - 2rem, 36rem);
      padding-top: 2rem;
    }

    header {
      padding-bottom: 2rem;
    }

    .grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 2.5rem 1rem;
    }

    .pagination {
      gap: 0.25rem;
    }

    .pagination :global(.page-direction) {
      padding-right: 0.35rem;
      padding-left: 0.35rem;
    }
  }

  @media (max-width: 25rem) {
    .grid {
      grid-template-columns: 1fr;
    }
  }
</style>
