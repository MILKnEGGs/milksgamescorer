<script lang="ts">
  import type { Snippet } from 'svelte';

  let {
    title,
    onexit,
    onundo,
    canUndo,
    onrules,
    onmenu,
    logo,
  }: {
    title: string;
    onexit: () => void;
    onundo: () => void;
    canUndo: boolean;
    onrules: () => void;
    onmenu: () => void;
    logo?: Snippet;
  } = $props();
</script>

<header class="bar">
  <button aria-label="Back to games" onclick={onexit}>←</button>
  <div class="title">{#if logo}{@render logo()}{:else}{title}{/if}</div>
  <button aria-label="Undo" disabled={!canUndo} onclick={onundo}>↶</button>
  <button aria-label="How scoring works" onclick={onrules}>?</button>
  <button aria-label="Game menu" onclick={onmenu}>⋯</button>
</header>

<style>
  .bar {
    flex: none;
    display: flex;
    align-items: center;
    gap: 2px;
    padding: calc(env(safe-area-inset-top) + 4px) 6px 4px;
    background: var(--g-bar, transparent);
    color: var(--g-bar-ink, var(--g-ink));
  }
  .title {
    flex: 1;
    min-width: 0;
    font-family: var(--g-display);
    font-size: 24px;
    font-weight: 700;
    white-space: nowrap;
    overflow: hidden;
  }
  button {
    width: 42px;
    height: 42px;
    border-radius: 50%;
    font-size: 21px;
    font-weight: 700;
  }
  button:disabled {
    opacity: 0.3;
  }
</style>
