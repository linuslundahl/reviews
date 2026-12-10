<script lang="ts">
  import { MonitorIcon, MoonIcon, SunIcon } from "@lucide/svelte";
  import { Button } from "@ui-sdk/svelte/button";
  import type { ThemeMode } from "../lib/state";
  import { transitionTheme } from "../lib/theme";

  let { theme = $bindable() }: { theme: ThemeMode } = $props();

  function selectTheme(event: MouseEvent, nextTheme: ThemeMode) {
    const origin = event.currentTarget;
    if (!(origin instanceof HTMLElement)) return;
    void transitionTheme(
      nextTheme,
      window.matchMedia("(prefers-color-scheme: dark)").matches,
      origin,
      () => (theme = nextTheme),
    );
  }
</script>

<div class="theme-toggle" role="group" aria-label="Color theme">
  <Button
    class={theme === "system" ? "active" : ""}
    aria-label="System theme"
    aria-pressed={theme === "system"}
    title="System theme"
    onclick={(event) => selectTheme(event, "system")}
  >
    <MonitorIcon size={14} aria-hidden="true" />
  </Button>
  <Button
    class={theme === "light" ? "active" : ""}
    aria-label="Light theme"
    aria-pressed={theme === "light"}
    title="Light theme"
    onclick={(event) => selectTheme(event, "light")}
  >
    <SunIcon size={14} aria-hidden="true" />
  </Button>
  <Button
    class={theme === "dark" ? "active" : ""}
    aria-label="Dark theme"
    aria-pressed={theme === "dark"}
    title="Dark theme"
    onclick={(event) => selectTheme(event, "dark")}
  >
    <MoonIcon size={14} aria-hidden="true" />
  </Button>
</div>

<style>
  .theme-toggle {
    display: flex;
    align-items: center;
    gap: 0;
    border: 1px solid var(--line);
    position: absolute;
    top: 1rem;
    right: 1rem;
    z-index: 1000;
  }

  .theme-toggle :global([data-slot="button"]) {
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

  .theme-toggle :global([data-slot="button"].active) {
    color: var(--bg);
    background: var(--fg);
  }
</style>
