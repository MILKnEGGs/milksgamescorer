<script lang="ts">
  import { gameById } from '../games/registry';
  import { deleteResult, history, resultText, statsFor, winnersOf } from '../lib/history.svelte';
  import { rank } from '../lib/rank';
  import { copyText, shortDate } from '../lib/share';
  import Page from './Page.svelte';

  let { onexit }: { onexit: () => void } = $props();

  let filter = $state('all');
  let confirmDelete = $state<string | null>(null);
  let copied = $state<string | null>(null);

  // One group per game, and per name for Card Game ("cardgame:euchre"), newest name wins.
  const played = $derived.by(() => {
    const groups = new Map<string, { id: string; name: string; emoji: string }>();
    for (const e of history.entries) {
      if (!groups.has(e.gameId))
        groups.set(e.gameId, { id: e.gameId, name: e.gameName, emoji: gameById(e.gameId.split(':')[0])?.emoji ?? '🎲' });
    }
    return [...groups.values()];
  });
  const entries = $derived(history.entries.filter((e) => filter === 'all' || e.gameId === filter));
  const statGames = $derived(filter === 'all' ? played : played.filter((g) => g.id === filter));

  async function copy(id: string) {
    const e = history.entries.find((x) => x.id === id);
    if (e && (await copyText(resultText(e)))) {
      copied = id;
      setTimeout(() => (copied = null), 1500);
    }
  }
</script>

<Page title="History & wins" {onexit}>
  {#if history.entries.length === 0}
    <p class="empty">No finished games yet. Use “Finish game” on a score sheet and it shows up here.</p>
  {:else}
    <div class="filters">
      <button class:on={filter === 'all'} onclick={() => (filter = 'all')}>All</button>
      {#each played as g (g.id)}
        <button class:on={filter === g.id} onclick={() => (filter = g.id)}>{g.emoji} {g.name}</button>
      {/each}
    </div>

    {#each statGames as g (g.id)}
      <section class="panel">
        <h2>{g.emoji} {g.name} wins</h2>
        <table class="stats">
          <thead><tr><th></th><th>Wins</th><th>Played</th><th>Best</th></tr></thead>
          <tbody>
            {#each statsFor(g.id) as s (s.name)}
              <tr>
                <td><span class="dot" style:background={s.color}></span>{s.name}</td>
                <td class="n">{s.wins}</td>
                <td class="n">{s.played}</td>
                <td class="n">{s.best}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </section>
    {/each}

    <h2 class="list-h">Games</h2>
    {#each entries as e (e.id)}
      {@const win = new Set(winnersOf(e).map((w) => w.playerId))}
      <article class="panel game">
        <div class="top">
          <b>{e.gameName}</b>
          <span class="date">{shortDate(e.date)}</span>
        </div>
        <div class="scores">
          {#each rank(e.results, e.lowWins) as r (r.playerId)}
            <span class="sc" class:win={win.has(r.playerId)}>
              <span class="dot" style:background={r.color}></span>{r.name} <b>{r.score}</b>{win.has(r.playerId) ? ' 🏆' : ''}
            </span>
          {/each}
        </div>
        {#if e.note}<div class="note">{e.note}</div>{/if}
        <div class="acts">
          <button onclick={() => copy(e.id)}>{copied === e.id ? '✓ Copied' : 'Copy'}</button>
          {#if confirmDelete === e.id}
            <button class="danger" onclick={() => deleteResult(e.id)}>Delete for good</button>
            <button onclick={() => (confirmDelete = null)}>Keep</button>
          {:else}
            <button onclick={() => (confirmDelete = e.id)}>Delete</button>
          {/if}
        </div>
      </article>
    {/each}
  {/if}
</Page>

<style>
  .filters {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    margin-bottom: 12px;
  }
  .filters button {
    padding: 7px 12px;
    border-radius: 999px;
    border: 1px solid var(--border);
    font-weight: 600;
  }
  .filters .on {
    background: var(--text);
    color: var(--bg);
  }
  h2 {
    margin: 0 0 8px;
    font-size: 17px;
  }
  .list-h {
    margin-top: 20px;
  }
  .stats {
    width: 100%;
    border-collapse: collapse;
  }
  .stats th {
    font-size: 12px;
    color: var(--muted);
    text-align: right;
    font-weight: 600;
  }
  .stats td {
    padding: 5px 0;
    border-top: 1px solid var(--border);
  }
  .n {
    text-align: right;
    font-variant-numeric: tabular-nums;
    width: 56px;
  }
  .dot {
    display: inline-block;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    margin-right: 6px;
  }
  .top {
    display: flex;
    justify-content: space-between;
  }
  .date,
  .note {
    color: var(--muted);
    font-size: 13px;
  }
  .scores {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 14px;
    margin: 6px 0;
  }
  .sc.win {
    color: #f5b301;
  }
  .acts {
    display: flex;
    gap: 6px;
    justify-content: flex-end;
  }
  .acts button {
    padding: 6px 12px;
    border-radius: 10px;
    background: var(--surface-2);
    font-size: 14px;
  }
  .acts .danger {
    background: #c62828;
    color: #fff;
  }
</style>
