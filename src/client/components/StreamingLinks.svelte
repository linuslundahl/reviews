<script lang="ts">
  import { ExternalLinkIcon } from "@lucide/svelte";

  let { artist, title }: { artist: string; title: string } = $props();
  const searchQuery = $derived(encodeURIComponent(`${artist} ${title}`.trim()));
</script>

<div class="listen">
  <span class="listen-label">Find on</span>
  <a
    href={`https://open.spotify.com/search/${searchQuery}`}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={`Search for ${artist} ${title} on Spotify`}
  >
    Spotify <ExternalLinkIcon size={11} aria-hidden="true" />
  </a>
  <a
    href={`https://music.apple.com/search?term=${searchQuery}`}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={`Search for ${artist} ${title} on Apple Music`}
  >
    Apple Music <ExternalLinkIcon size={11} aria-hidden="true" />
  </a>
</div>

<style>
  .listen {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    margin-top: 1rem;
    padding-top: 0.75rem;
    border-top: 1px solid var(--line);
    font-size: 0.65rem;
    width: 100%;
  }

  .listen-label {
    color: var(--muted);
    font-size: 0.58rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .listen a {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    color: var(--fg);
    text-decoration: none;
  }

  .listen a:hover {
    text-decoration: underline;
    text-underline-offset: 0.2rem;
  }

  :global(.list) .listen {
    margin-top: 0;
    padding-top: 0;
    border-top: 0;
  }

  @media (max-width: 64rem) {
    :global(.list) .listen-label {
      display: none;
    }
  }

  @media (max-width: 44rem) {
    :global(.list) .listen {
      justify-content: flex-start;
    }
  }
</style>
