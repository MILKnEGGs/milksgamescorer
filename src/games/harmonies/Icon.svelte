<script lang="ts">
  // Little hex-token drawings for the score pad rows, in the colours of the game's tokens.
  import type { CatId } from './scoring';
  let { id, size = 34 }: { id: CatId; size?: number } = $props();
  const HEX = 'M16 1.5 29 9v15l-13 7.5L3 24V9z';
</script>

<svg viewBox="0 0 32 33" width={size} height={size} aria-hidden="true">
  {#if id === 'trees'}
    <path d={HEX} fill="#e9dcc0" stroke="#8b6a45" stroke-width="1.5" />
    <rect x="14" y="17" width="4" height="10" rx="1.5" fill="#8a5a35" />
    <circle cx="16" cy="13" r="8" fill="#5f9440" />
    <circle cx="13" cy="11" r="3" fill="#78ad55" />
  {:else if id === 'mountains'}
    <path d={HEX} fill="#e9dcc0" stroke="#8b6a45" stroke-width="1.5" />
    <path d="M5 25 13 10l5 8 3-4 6 11z" fill="#8f9297" />
    <path d="m13 10 2.5 4.5-2.5-1-2 1.5z" fill="#f3f1ec" />
  {:else if id === 'fields'}
    <path d={HEX} fill="#e7bd3a" stroke="#a27d16" stroke-width="1.5" />
    <path d="M9 24c2-5 2-9 1-13M14 25c1-6 1-10 0-15M19 25c0-6 1-10 2-14M24 23c-1-4 0-8 1-11" stroke="#a27d16" stroke-width="1.6" fill="none" stroke-linecap="round" />
  {:else if id === 'buildings'}
    <path d={HEX} fill="#e9dcc0" stroke="#8b6a45" stroke-width="1.5" />
    <rect x="9" y="15" width="14" height="11" fill="#b9472f" />
    <path d="M7 16 16 8l9 8z" fill="#7d2d1d" />
    <rect x="14" y="20" width="4" height="6" fill="#5a2015" />
  {:else if id === 'water'}
    <path d={HEX} fill="#4a8cc8" stroke="#2c5f8f" stroke-width="1.5" />
    <path d="M7 13c3-2 5 2 9 0s6-2 9 0M7 19c3-2 5 2 9 0s6-2 9 0" stroke="#d7ebfa" stroke-width="2" fill="none" stroke-linecap="round" />
  {:else if id === 'animals'}
    <rect x="5" y="2" width="22" height="29" rx="3" fill="#fbf6ea" stroke="#8b6a45" stroke-width="1.5" />
    <circle cx="11" cy="9" r="2.2" fill="#c2662d" />
    <circle cx="16" cy="7.5" r="2.2" fill="#c2662d" />
    <circle cx="21" cy="9" r="2.2" fill="#c2662d" />
    <path d="M16 12c-4 0-6 4-5 6 1 1.5 3 1 5 1s4 .5 5-1c1-2-1-6-5-6z" fill="#c2662d" />
    <rect x="9" y="23" width="14" height="4" rx="2" fill="#e2d2b0" />
  {:else}
    <rect x="5" y="2" width="22" height="29" rx="3" fill="#efe7f6" stroke="#7a5aa6" stroke-width="1.5" />
    <path d="m16 7 2.5 6 6 .5-4.5 4 1.5 6-5.5-3.3-5.5 3.3 1.5-6-4.5-4 6-.5z" fill="#8f6bbd" />
  {/if}
</svg>
