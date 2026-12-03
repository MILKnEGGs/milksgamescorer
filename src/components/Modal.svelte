<script lang="ts">
  import type { Snippet } from 'svelte';

  let { title, onclose, children }: { title: string; onclose: () => void; children: Snippet } = $props();
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="backdrop" onclick={(e) => e.target === e.currentTarget && onclose()}>
  <div class="sheet" role="dialog" aria-modal="true" aria-label={title}>
    <header>
      <h2>{title}</h2>
      <button class="x" aria-label="Close" onclick={onclose}>✕</button>
    </header>
    {@render children()}
  </div>
</div>

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 60;
    display: grid;
    place-items: end center;
    padding: 12px;
    padding-bottom: calc(env(safe-area-inset-bottom) + 12px);
    background: rgb(0 0 0 / 55%);
  }
  @media (min-height: 640px) {
    .backdrop {
      place-items: center;
    }
  }
  .sheet {
    width: min(460px, 100%);
    max-height: calc(100dvh - 24px);
    overflow: auto;
    padding: 16px 18px 20px;
    border-radius: 18px;
    background: var(--g-panel);
    color: var(--g-ink);
    font-family: var(--g-font);
    box-shadow: 0 20px 60px rgb(0 0 0 / 40%);
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
  }
  h2 {
    margin: 0;
    font-family: var(--g-display);
    font-size: 22px;
  }
  .x {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    font-size: 18px;
    color: var(--g-muted);
  }
</style>
