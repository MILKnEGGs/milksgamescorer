<script lang="ts">
  import { addPlayer, PALETTE, players, removePlayer } from '../lib/players.svelte';
  import Page from './Page.svelte';

  let { onexit }: { onexit: () => void } = $props();
  let name = $state('');
  let confirm = $state<string | null>(null);

  function add(e: Event) {
    e.preventDefault();
    if (name.trim()) addPlayer(name);
    name = '';
  }
</script>

<Page title="Players" {onexit}>
  <p class="empty">Saved players show up in every game. Past results keep the name they had at the time.</p>
  <form class="add panel" onsubmit={add}>
    <input bind:value={name} placeholder="New player name" maxlength="24" />
    <button type="submit" disabled={!name.trim()}>Add</button>
  </form>

  {#each players.list as p (p.id)}
    <div class="panel row">
      <input class="nm" bind:value={p.name} maxlength="24" aria-label="Name" />
      <div class="colors">
        {#each PALETTE as c (c)}
          <button class="sw" class:on={p.color === c} style:background={c} aria-label="Colour {c}" onclick={() => (p.color = c)}></button>
        {/each}
      </div>
      {#if confirm === p.id}
        <div class="del">
          <button class="danger" onclick={() => removePlayer(p.id)}>Remove {p.name}</button>
          <button onclick={() => (confirm = null)}>Keep</button>
        </div>
      {:else}
        <button class="rm" onclick={() => (confirm = p.id)}>Remove</button>
      {/if}
    </div>
  {:else}
    <p class="empty">No players yet. You can also add them when you start a game.</p>
  {/each}
</Page>

<style>
  .add {
    display: flex;
    gap: 8px;
  }
  input {
    flex: 1;
    min-width: 0;
    padding: 10px 12px;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--bg);
  }
  .add button {
    padding: 0 16px;
    border-radius: 10px;
    background: #f5b301;
    color: #15171d;
    font-weight: 700;
  }
  .add button:disabled {
    opacity: 0.4;
  }
  .row {
    display: grid;
    gap: 8px;
  }
  .nm {
    font-weight: 700;
  }
  .colors {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .sw {
    width: 30px;
    height: 30px;
    border-radius: 50%;
  }
  .sw.on {
    outline: 3px solid var(--text);
    outline-offset: 2px;
  }
  .rm,
  .del button {
    justify-self: end;
    padding: 6px 12px;
    border-radius: 10px;
    background: var(--surface-2);
    font-size: 14px;
  }
  .del {
    display: flex;
    gap: 6px;
    justify-content: flex-end;
  }
  .del .danger {
    background: #c62828;
    color: #fff;
  }
</style>
