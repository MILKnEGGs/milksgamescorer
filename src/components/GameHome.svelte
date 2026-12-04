<script lang="ts">
  // A game's own dashboard, shown first when its module opens: resume or start a game,
  // Hall of Fame highlights (or every record), and this game's past games to copy, reopen or delete.
  import type { Snippet } from 'svelte';
  import { deleteResult, resultText, type HistoryEntry } from '../lib/history.svelte';
  import { rank } from '../lib/rank';
  import { computeRecords, type RecordDef } from '../lib/records';
  import { copyText, shortDate } from '../lib/share';

  let {
    title,
    entries,
    records,
    live,
    onresume,
    onnew,
    onreopen,
    onexit,
    logo,
    decor,
    bar,
  }: {
    title: string;
    entries: HistoryEntry[];
    records: RecordDef[];
    /** A short summary of the game in progress, or null when there isn't one. */
    live: string | null;
    onresume: () => void;
    onnew: () => void;
    onreopen: (e: HistoryEntry) => void;
    onexit: () => void;
    logo?: Snippet;
    decor?: Snippet;
    /** Extra controls above the Hall of Fame, e.g. Card Game's game-name chips. */
    bar?: Snippet;
  } = $props();

  const games = $derived([...entries].sort((a, b) => b.date - a.date));
  const fame = $derived(computeRecords(records, games));
  const highlights = $derived(fame.filter((r) => r.def.highlight).slice(0, 4));
  let showAll = $state(false);
  let shown = $state(8);
  let confirm = $state<{ kind: 'new' } | { kind: 'delete' | 'reopen'; id: string } | null>(null);
  let copied = $state<string | null>(null);

  async function copy(e: HistoryEntry) {
    if (await copyText(resultText(e))) {
      copied = e.id;
      setTimeout(() => (copied = null), 1500);
    }
  }
  function reopen(e: HistoryEntry) {
    if (live && !(confirm?.kind === 'reopen' && confirm.id === e.id)) confirm = { kind: 'reopen', id: e.id };
    else onreopen(e);
  }
  const fmt = (v: number, unit = '') => `${v}${unit}`;
</script>

<div class="home">
  <header>
    <button class="back" aria-label="Back to all games" onclick={onexit}>←</button>
    <h1>{#if logo}{@render logo()}{:else}{title}{/if}</h1>
  </header>
  {#if decor}{@render decor()}{/if}

  <div class="go">
    {#if live}
      <button class="primary" onclick={onresume}>▶ Resume game<small>{live}</small></button>
      {#if confirm?.kind === 'new'}
        <div class="confirm">
          <span>Throw away the game in progress? Use Finish first to keep it.</span>
          <button onclick={() => (confirm = null)}>Keep it</button>
          <button class="danger" onclick={onnew}>Throw away</button>
        </div>
      {:else}
        <button class="secondary" onclick={() => (confirm = { kind: 'new' })}>New game instead</button>
      {/if}
    {:else}
      <button class="primary" onclick={onnew}>New game ▶</button>
    {/if}
  </div>

  {#if bar}{@render bar()}{/if}

  <section>
    <div class="head">
      <h2>🏛️ Hall of Fame</h2>
      {#if fame.length > highlights.length}
        <button class="link" onclick={() => (showAll = !showAll)}>{showAll ? 'Highlights' : 'See all records'}</button>
      {/if}
    </div>
    {#if fame.length === 0}
      <p class="empty">Finish a game and the records start here.</p>
    {:else}
      <div class="fame" class:all={showAll}>
        {#each showAll ? fame : highlights as r (r.def.id)}
          <div class="rec">
            <div class="top">
              <span class="emoji">{r.def.emoji}</span>
              <span class="label">{r.def.label}</span>
            </div>
            <div class="val">{fmt(r.value, r.def.unit)}</div>
            <div class="who">
              {#each r.holders.slice(0, 3) as h (h.name)}
                <span class="h"><span class="dot" style:background={h.color}></span>{h.name}{#if h.date && r.holders.length === 1}<span class="date">&nbsp;· {shortDate(h.date)}</span>{/if}</span>
              {/each}
              {#if r.holders.length > 3}<span class="more">+{r.holders.length - 3} tied</span>{/if}
            </div>
          </div>
        {/each}
      </div>
    {/if}
  </section>

  <section>
    <div class="head"><h2>📜 Games <span class="count">{games.length}</span></h2></div>
    {#if games.length === 0}
      <p class="empty">No finished games yet.</p>
    {/if}
    {#each games.slice(0, shown) as e (e.id)}
      {@const ranked = rank(e.results, e.lowWins)}
      <article class="game">
        <div class="gtop">
          <span class="gdate">{shortDate(e.date)}</span>
          {#if e.note}<span class="note">{e.note}</span>{/if}
        </div>
        <div class="scores">
          {#each ranked as r (r.playerId)}
            <span class="sc" class:win={r.place === 1}>
              <span class="dot" style:background={r.color}></span>{r.name} <b>{r.score}</b>{r.place === 1 ? ' 🏆' : ''}
            </span>
          {/each}
        </div>
        {#if confirm && confirm.kind !== 'new' && confirm.id === e.id}
          <div class="confirm">
            {#if confirm.kind === 'delete'}
              <span>Delete this game for good? Records update straight away.</span>
              <button onclick={() => (confirm = null)}>Keep</button>
              <button class="danger" onclick={() => { deleteResult(e.id); confirm = null; }}>Delete</button>
            {:else}
              <span>This replaces the game in progress.</span>
              <button onclick={() => (confirm = null)}>Cancel</button>
              <button class="danger" onclick={() => onreopen(e)}>Reopen</button>
            {/if}
          </div>
        {:else}
          <div class="acts">
            <button onclick={() => copy(e)}>{copied === e.id ? '✓ Copied' : 'Copy'}</button>
            {#if e.sheet}<button onclick={() => reopen(e)}>✏️ Reopen to fix</button>{/if}
            <button onclick={() => (confirm = { kind: 'delete', id: e.id })}>🗑 Delete</button>
          </div>
        {/if}
      </article>
    {/each}
    {#if games.length > shown}
      <button class="link more-btn" onclick={() => (shown += 10)}>Show {Math.min(10, games.length - shown)} more</button>
    {/if}
  </section>
</div>

<style>
  .home {
    min-height: 100dvh;
    max-width: 560px;
    margin: 0 auto;
    padding: calc(env(safe-area-inset-top) + 10px) 16px calc(env(safe-area-inset-bottom) + 32px);
    color: var(--g-ink);
    font-family: var(--g-font);
  }
  header {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .back {
    width: 44px;
    height: 44px;
    font-size: 22px;
    border-radius: 50%;
  }
  h1 {
    margin: 0;
    font-family: var(--g-display);
    font-size: 32px;
  }
  .go {
    display: grid;
    gap: 8px;
    margin-top: 16px;
  }
  .primary {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 62px;
    border-radius: 16px;
    background: var(--g-accent);
    color: var(--g-accent-ink);
    font-family: var(--g-display);
    font-size: 22px;
    font-weight: 700;
    box-shadow: 0 4px 14px rgb(0 0 0 / 25%);
  }
  .primary small {
    font-family: var(--g-font);
    font-size: 13px;
    font-weight: 600;
    opacity: 0.8;
  }
  .secondary {
    padding: 10px;
    border-radius: 12px;
    border: 2px solid var(--g-line);
    font-weight: 700;
  }
  section {
    margin-top: 18px;
    padding: 14px;
    border-radius: 16px;
    background: var(--g-panel);
    border: 2px solid var(--g-line);
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 10px;
  }
  h2 {
    margin: 0;
    font-family: var(--g-display);
    font-size: 20px;
  }
  .count {
    opacity: 0.6;
    font-size: 15px;
  }
  .link {
    color: var(--g-muted);
    font-size: 14px;
    font-weight: 700;
    padding: 6px;
  }
  .empty {
    margin: 0;
    color: var(--g-muted);
  }
  .fame {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .rec {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 10px;
    border-radius: 12px;
    background: var(--g-bg);
    min-width: 0;
  }
  .top {
    display: flex;
    gap: 6px;
    align-items: flex-start;
    font-size: 13px;
    font-weight: 700;
    color: var(--g-muted);
    line-height: 1.2;
  }
  .val {
    font-family: var(--g-display);
    font-size: 28px;
    font-weight: 700;
    line-height: 1.1;
  }
  .who {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 8px;
    font-size: 14px;
    font-weight: 600;
  }
  .h {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
  }
  .date,
  .more {
    color: var(--g-muted);
    font-weight: 400;
    font-size: 12px;
  }
  .dot {
    display: inline-block;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    margin-right: 5px;
  }
  .game {
    padding: 10px 0;
    border-top: 1px solid var(--g-line);
  }
  .game:first-of-type {
    border-top: 0;
    padding-top: 0;
  }
  .gtop {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    font-size: 13px;
    color: var(--g-muted);
  }
  .gdate {
    font-weight: 700;
  }
  .scores {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 14px;
    margin: 4px 0 6px;
  }
  .sc.win {
    color: var(--g-win, var(--g-ink));
    font-weight: 700;
  }
  .acts,
  .confirm {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    justify-content: flex-end;
    align-items: center;
  }
  .confirm span {
    flex: 1 1 100%;
    font-size: 14px;
  }
  .acts button,
  .confirm button {
    padding: 7px 12px;
    border-radius: 10px;
    background: var(--g-bg);
    font-size: 14px;
    font-weight: 700;
  }
  .go .confirm button {
    padding: 10px 14px;
  }
  .confirm .danger {
    background: #c62828;
    color: #fff;
  }
  .more-btn {
    display: block;
    margin: 6px auto 0;
  }
</style>
