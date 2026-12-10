<script lang="ts">
  import { CheckIcon, FunnelIcon, SearchIcon, XIcon } from "@lucide/svelte";
  import { Button } from "@ui-sdk/svelte/button";
  import { Field } from "@ui-sdk/svelte/field";
  import { Input, InputClear, InputGroup } from "@ui-sdk/svelte/input";
  import {
    Menu,
    MenuContent,
    MenuGroup,
    MenuGroupLabel,
    MenuItem,
    MenuItemIndicator,
    MenuRadioGroup,
    MenuRadioItem,
    MenuSeparator,
    MenuTrigger,
  } from "@ui-sdk/svelte/menu";
  import type { ReviewType, SortOrder, SourceFilter } from "../lib/reviews";
  import { sourceLabels } from "../lib/types";
  import ReviewSelect from "./ReviewSelect.svelte";

  let {
    filter,
    type = $bindable(),
    minimumScore = $bindable(),
    sort = $bindable(),
    query = $bindable(),
    onSourceChange,
    onClear,
  }: {
    filter: SourceFilter;
    type: ReviewType;
    minimumScore: number;
    sort: SortOrder;
    query: string;
    onSourceChange: (source: SourceFilter) => void;
    onClear: () => void;
  } = $props();

  const typeItems = [
    { value: "all" as const, label: "All types" },
    { value: "album" as const, label: "Albums" },
    { value: "track" as const, label: "Tracks" },
  ];
  const scoreItems = [
    { value: "0", label: "Any score" },
    { value: "5", label: "5+" },
    { value: "6", label: "6+" },
    { value: "7", label: "7+" },
    { value: "8", label: "8+" },
    { value: "9", label: "9+" },
  ];
  const sortItems = [
    { value: "newest" as const, label: "Newest first" },
    { value: "oldest" as const, label: "Oldest first" },
    { value: "score" as const, label: "Highest score" },
    { value: "artist" as const, label: "Artist A–Z" },
  ];
  let sourceFilter = $derived.by(() => ({
    get value() {
      // Menu item keys must be unique across radio groups. "all" is also a
      // type value, so scope the source-only value and map it back on select.
      return filter === "all" ? "source-all" : filter;
    },
    set value(value: string) {
      onSourceChange(value === "source-all" ? "all" : (value as SourceFilter));
    },
  }));
  let scoreFilter = $derived.by(() => ({
    get value() {
      return String(minimumScore);
    },
    set value(value: string) {
      minimumScore = Number(value);
    },
  }));
</script>

<section class="controls" aria-label="Review filters">
  <div class="filters" role="group" aria-label="Filter by source">
    {#each ["all", "pitchfork", "theneedledrop"] as const as source (source)}
      <Button
        class={filter === source ? "active" : ""}
        aria-pressed={filter === source}
        onclick={() => onSourceChange(source)}
      >
        {source === "all" ? "All reviews" : sourceLabels[source]}
      </Button>
    {/each}
  </div>
  <div class="search-controls">
    <Field class="search">
      <InputGroup>
        <SearchIcon size={14} aria-hidden="true" />
        <Input
          bind:value={query}
          type="search"
          aria-label="Search reviews"
          placeholder="Search artist or album"
        />
        <InputClear aria-label="Clear search"><XIcon size={14} aria-hidden="true" /></InputClear>
      </InputGroup>
    </Field>
    <div class="mobile-filters">
      <Menu>
        <MenuTrigger class="filter-menu-trigger" aria-label="Open filters" title="Filters">
          <FunnelIcon size={16} aria-hidden="true" />
        </MenuTrigger>
        <MenuContent class="review-menu filter-menu" align="end" sideOffset={8} collisionPadding={16}>
          <MenuGroup>
            <MenuGroupLabel>Source</MenuGroupLabel>
            <MenuRadioGroup name="source" bind:value={sourceFilter.value}>
              {#each ["all", "pitchfork", "theneedledrop"] as const as source (source)}
                <MenuRadioItem
                  id={`source-${source}`}
                  value={source === "all" ? "source-all" : source}
                  closeOnSelect
                >
                  <MenuItemIndicator keepMounted>
                    <CheckIcon size={14} aria-hidden="true" />
                  </MenuItemIndicator>
                  {source === "all" ? "All reviews" : sourceLabels[source]}
                </MenuRadioItem>
              {/each}
            </MenuRadioGroup>
          </MenuGroup>
          <MenuSeparator />
          <MenuGroup>
            <MenuGroupLabel>Type</MenuGroupLabel>
            <MenuRadioGroup name="type" bind:value={type}>
              {#each typeItems as item (item.value)}
                <MenuRadioItem id={`type-${item.value}`} value={item.value} closeOnSelect>
                  <MenuItemIndicator keepMounted>
                    <CheckIcon size={14} aria-hidden="true" />
                  </MenuItemIndicator>
                  {item.label}
                </MenuRadioItem>
              {/each}
            </MenuRadioGroup>
          </MenuGroup>
          <MenuSeparator />
          <MenuGroup>
            <MenuGroupLabel>Minimum score</MenuGroupLabel>
            <MenuRadioGroup name="minimum-score" bind:value={scoreFilter.value}>
              {#each scoreItems as item (item.value)}
                <MenuRadioItem id={`score-${item.value}`} value={item.value} closeOnSelect>
                  <MenuItemIndicator keepMounted>
                    <CheckIcon size={14} aria-hidden="true" />
                  </MenuItemIndicator>
                  {item.label}
                </MenuRadioItem>
              {/each}
            </MenuRadioGroup>
          </MenuGroup>
          <MenuSeparator />
          <MenuGroup>
            <MenuGroupLabel>Sort by</MenuGroupLabel>
            <MenuRadioGroup name="sort" bind:value={sort}>
              {#each sortItems as item (item.value)}
                <MenuRadioItem id={`sort-${item.value}`} value={item.value} closeOnSelect>
                  <MenuItemIndicator keepMounted>
                    <CheckIcon size={14} aria-hidden="true" />
                  </MenuItemIndicator>
                  {item.label}
                </MenuRadioItem>
              {/each}
            </MenuRadioGroup>
          </MenuGroup>
          <MenuSeparator />
          <MenuItem value="clear" onSelect={onClear}>
            <XIcon size={14} aria-hidden="true" /> Clear filters
          </MenuItem>
        </MenuContent>
      </Menu>
    </div>
  </div>
</section>

<section class="refinements" aria-label="Sort and refine reviews">
  <Button class="clear" onclick={onClear}>
    <XIcon size={13} aria-hidden="true" /> Clear filters
  </Button>
  <div class="select-controls">
    <ReviewSelect label="Type" items={typeItems} bind:value={type} />
    <ReviewSelect label="Minimum score" items={scoreItems} bind:value={scoreFilter.value} />
    <ReviewSelect label="Sort by" items={sortItems} bind:value={sort} />
  </div>
</section>

<style>
  .controls {
    display: flex;
    font-family: var(--font-ui);
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 1rem 0;
    border-top: 1px solid var(--fg);
    border-bottom: 1px solid var(--line);
  }

  .filters {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .filters :global([data-slot="button"]) {
    padding: 0.55rem 0.8rem;
    border: 0;
    border-radius: 2rem;
    color: var(--muted);
    background: transparent;
    cursor: pointer;
    font-size: 0.72rem;
  }

  .filters :global([data-slot="button"]:hover) {
    color: var(--fg);
  }

  .filters :global([data-slot="button"].active) {
    color: var(--bg);
    background: var(--fg);
  }

  .search-controls {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .mobile-filters {
    display: none;
  }

  :global(.search [data-slot="input-group"]) {
    display: flex;
    width: 15rem;
    align-items: center;
    gap: 0.5rem;
    padding: 0.4rem 0;
    border: 0;
    border-bottom: 1px solid var(--line);
    border-radius: 0;
    color: var(--muted);
    background: transparent;
  }

  :global(.search [data-slot="input-group"]:focus-within) {
    border-color: var(--accent);
    box-shadow: none;
    outline: none;
  }

  :global(.search [data-slot="input"]) {
    min-width: 0;
    padding: 0;
    border: 0;
    color: var(--fg);
    background: transparent;
    font-size: 0.75rem;
  }

  :global(.search [data-slot="input"]:focus),
  :global(.search [data-slot="input"]:focus-visible) {
    outline: none;
  }

  :global(.search [data-slot="input-clear"]) {
    padding: 0;
    color: var(--muted);
    background: transparent;
  }

  .refinements {
    display: flex;
    font-family: var(--font-ui);
    align-items: end;
    justify-content: flex-end;
    gap: 3rem;
    padding: 1rem 0;
    border-bottom: 1px solid var(--line);
  }

  .select-controls {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;
  }

  .refinements :global(.clear) {
    display: flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.25rem 0;
    border: 0;
    border-radius: 0;
    color: var(--muted);
    background: transparent;
    font-size: 0.65rem;
    text-decoration: underline;
    text-underline-offset: 0.2rem;
  }

  :global(.filter-menu-trigger) {
    display: grid;
    width: 2.5rem;
    height: 2.5rem;
    flex-shrink: 0;
    place-items: center;
    padding: 0;
    border: 1px solid var(--line);
    border-radius: 0;
    color: var(--fg);
    background: transparent;
  }

  :global(.filter-menu-trigger[data-open]) {
    color: var(--bg);
    background: var(--fg);
  }

  :global(.filter-menu) {
    width: min(20rem, calc(100vw - 2rem));
    padding: 0.4rem;
    font-size: 0.75rem;
  }

  :global(.filter-menu [data-slot="menu-group-label"]) {
    padding: 0.65rem 0.5rem 0.35rem;
    color: var(--muted);
    font-size: 0.6rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  :global(.filter-menu [data-slot="menu-separator"]) {
    height: 1px;
    margin: 0.35rem 0;
    background: var(--line);
  }

  @media (max-width: 44rem) {
    .controls {
      align-items: stretch;
      flex-direction: column;
    }

    .filters,
    .refinements {
      display: none;
    }

    .search-controls :global(.search) {
      flex: 1;
      min-width: 0;
    }

    :global(.search [data-slot="input-group"]) {
      width: 100%;
    }

    .mobile-filters {
      display: block;
    }
  }
</style>
