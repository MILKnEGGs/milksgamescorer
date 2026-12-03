<script lang="ts">
  import type { Snippet } from 'svelte';
  import Modal from './Modal.svelte';

  let {
    onclose,
    onfinish,
    oncopy,
    onagain,
    onnewplayers,
    options,
  }: {
    onclose: () => void;
    onfinish: () => void;
    oncopy: () => void;
    onagain: () => void;
    onnewplayers: () => void;
    options?: Snippet;
  } = $props();

  let confirm = $state<'again' | 'players' | null>(null);
</script>

<Modal title="Game menu" {onclose}>
  {#if confirm}
    <p>Throw away this sheet? It won't be saved to history. Use “Finish game” first to keep the result.</p>
    <div class="row">
      <button class="act" onclick={() => (confirm = null)}>Keep it</button>
      <button class="act danger" onclick={confirm === 'again' ? onagain : onnewplayers}>Throw away</button>
    </div>
  {:else}
    <div class="list">
      <button class="act primary" onclick={onfinish}>🏁 Finish game</button>
      <button class="act" onclick={oncopy}>📋 Copy scores so far</button>
      <button class="act" onclick={() => (confirm = 'again')}>🔄 Restart with the same players</button>
      <button class="act" onclick={() => (confirm = 'players')}>👥 New game, change players</button>
    </div>
    {#if options}
      <h3>Options</h3>
      {@render options()}
    {/if}
  {/if}
</Modal>

<style>
  .list {
    display: grid;
    gap: 8px;
  }
  .row {
    display: flex;
    gap: 8px;
  }
  .act {
    flex: 1;
    padding: 13px 14px;
    border-radius: 12px;
    text-align: left;
    font-weight: 700;
    background: var(--g-bg);
    border: 2px solid var(--g-line);
  }
  .primary {
    background: var(--g-accent);
    color: var(--g-accent-ink);
    border-color: transparent;
  }
  .danger {
    background: #c62828;
    color: #fff;
    border-color: transparent;
  }
  h3 {
    margin: 18px 0 4px;
    font-family: var(--g-display);
  }
  :global(.sheet .opt) {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 0;
  }
  :global(.sheet .opt small) {
    display: block;
    color: var(--g-muted);
    font-size: 13px;
  }
</style>
