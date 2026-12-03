<script lang="ts">
  import type { Snippet } from 'svelte';
  let { title, onexit, children }: { title: string; onexit: () => void; children: Snippet } = $props();
</script>

<main class="page">
  <header>
    <button class="back" aria-label="Back" onclick={onexit}>←</button>
    <h1>{title}</h1>
  </header>
  {@render children()}
</main>

<style>
  .page {
    max-width: 640px;
    margin: 0 auto;
    padding: calc(env(safe-area-inset-top) + 12px) 16px calc(env(safe-area-inset-bottom) + 32px);
  }
  header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
  }
  .back {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    font-size: 22px;
  }
  h1 {
    margin: 0;
    font-size: 26px;
  }
  :global(.page .panel) {
    padding: 12px 14px;
    border-radius: var(--radius);
    background: var(--surface);
    border: 1px solid var(--border);
    margin-bottom: 12px;
  }
  :global(.page .empty) {
    color: var(--muted);
  }
</style>
