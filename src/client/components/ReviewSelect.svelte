<script lang="ts" generics="T extends string">
  import { CheckIcon, ChevronDownIcon } from "@lucide/svelte";
  import { Field, FieldLabel } from "@ui-sdk/svelte/field";
  import {
    Menu,
    MenuContent,
    MenuItemIndicator,
    MenuRadioGroup,
    MenuRadioItem,
    MenuTrigger,
  } from "@ui-sdk/svelte/menu";

  let {
    label,
    items,
    value = $bindable(),
  }: {
    label: string;
    items: { value: T; label: string }[];
    value: T;
  } = $props();

  let selectedLabel = $derived(items.find((item) => item.value === value)?.label ?? label);
</script>

<Field class="review-select">
  <FieldLabel>{label}</FieldLabel>
  <Menu>
    <MenuTrigger class="review-select-trigger" aria-label={`${label}: ${selectedLabel}`}>
      {selectedLabel}
      <ChevronDownIcon size={14} aria-hidden="true" />
    </MenuTrigger>
    <MenuContent class="review-menu" align="start" sideOffset={8} collisionPadding={16}>
      <MenuRadioGroup name={label} bind:value>
        {#each items as item (item.value)}
          <MenuRadioItem value={item.value} closeOnSelect>
            <MenuItemIndicator keepMounted>
              <CheckIcon size={14} aria-hidden="true" />
            </MenuItemIndicator>
            {item.label}
          </MenuRadioItem>
        {/each}
      </MenuRadioGroup>
    </MenuContent>
  </Menu>
</Field>

<style>
  :global(.review-select) {
    display: grid;
    font-family: var(--font-ui);
    gap: 0.35rem;
  }

  :global(.review-select [data-slot="field-label"]) {
    color: var(--muted);
    font-size: 0.6rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  :global(.review-select-trigger) {
    display: flex;
    min-width: 7.5rem;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.25rem 0;
    border: 0;
    border-radius: 0;
    color: var(--fg);
    background: transparent;
    cursor: pointer;
    font-size: 0.72rem;
  }
</style>
