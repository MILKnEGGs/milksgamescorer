<script lang="ts">
  import Modal from './Modal.svelte';
  import { resultText, type HistoryEntry } from '../lib/history.svelte';
  import { rank } from '../lib/rank';
  import { copyText } from '../lib/share';

  let { entry, onclose, onagain, ondone }: { entry: HistoryEntry; onclose: () => void; onagain: () => void; ondone: () => void } =
    $props();

  const ranked = $derived(rank(entry.results, entry.lowWins));
  const winners = $derived(ranked.filter((r) => r.place === 1));
  let copied = $state(false);

  async function copy() {
    copied = await copyText(resultText(entry));
    setTimeout(() => (copied = false), 1800);
  }
</script>

<Modal title="Final scores" {onclose}>
  <div class="win">
    <div class="crown">🏆</div>
    <div class="names">
      {winners.map((w) => w.name).join(' & ')}
      {winners.length > 1 ? 'share the win!' : 'wins!'}
    </div>
    {#if entry.note}<div class="note">{entry.note}</div>{/if}
  </div>
  <ol>
    {#each ranked as r (r.playerId)}
      <li class:first={r.place === 1}>
        <span class="place">{r.place}</span>
        <span class="dot" style:background={r.color}></span>
        <span class="name">{r.name}</span>
        <span class="score">{r.score}</span>
      </li>
    {/each}
  </ol>
  <p class="saved">Saved to history. Fixing a score and finishing again updates it.</p>
  <div class="btns">
    <button onclick={copy}>{copied ? '✓ Copied' : '📋 Copy results'}</button>
    <button onclick={onagain}>🔄 Play again</button>
    <button class="primary" onclick={ondone}>Done</button>
  </div>
  <button class="back" onclick={onclose}>← Back to the sheet</button>
</Modal>

<style>
  .win {
    text-align: center;
    padding: 6px 0 14px;
  }
  .crown {
    font-size: 46px;
  }
  .names {
    font-family: var(--g-display);
    font-size: 24px;
    font-weight: 700;
  }
  .note {
    color: var(--g-muted);
    font-size: 14px;
  }
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 6px;
  }
  li {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 12px;
    border-radius: 12px;
    background: var(--g-bg);
  }
  li.first {
    outline: 3px solid var(--g-accent);
  }
  .place {
    width: 20px;
    font-weight: 700;
    color: var(--g-muted);
  }
  .dot {
    width: 14px;
    height: 14px;
    border-radius: 50%;
  }
  .name {
    flex: 1;
    font-weight: 700;
  }
  .score {
    font-family: var(--g-display);
    font-size: 22px;
    font-weight: 700;
  }
  .saved {
    color: var(--g-muted);
    font-size: 13px;
    text-align: center;
  }
  .btns {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 6px;
  }
  .btns button {
    padding: 12px 6px;
    border-radius: 12px;
    font-weight: 700;
    background: var(--g-bg);
    border: 2px solid var(--g-line);
  }
  .btns .primary {
    background: var(--g-accent);
    color: var(--g-accent-ink);
    border-color: transparent;
  }
  .back {
    display: block;
    margin: 12px auto 0;
    color: var(--g-muted);
    padding: 6px;
  }
</style>
