<script lang="ts">
  // "Who's playing?" screen shared by every game, drawn in that game's colours.
  import type { Snippet } from 'svelte';
  import { addPlayer, PALETTE, playerById, players, type Player } from '../lib/players.svelte';

  let {
    title,
    min,
    max,
    initialIds,
    onstart,
    onexit,
    options,
    decor,
    problem,
  }: {
    title: string;
    min: number;
    max: number;
    initialIds: string[];
    onstart: (players: Player[]) => void;
    onexit: () => void;
    options?: Snippet;
    decor?: Snippet;
    /** Extra rule for the player count, e.g. teams need an even number. Returns the message to show. */
    problem?: (count: number) => string | null;
  } = $props();

  // svelte-ignore state_referenced_locally
  let seats = $state<string[]>(initialIds.filter((id) => playerById(id)).slice(0, max));
  let newName = $state('');

  const chosen = $derived(seats.map((id) => playerById(id)).filter((p): p is Player => !!p));
  const others = $derived(players.list.filter((p) => !seats.includes(p.id)));
  const full = $derived(seats.length >= max);
  const issue = $derived(chosen.length >= min ? (problem?.(chosen.length) ?? null) : null);
  const ready = $derived(chosen.length >= min && chosen.length <= max && !issue);

  function add(e?: Event) {
    e?.preventDefault();
    if (!newName.trim() || full) return;
    const p = addPlayer(newName);
    if (!seats.includes(p.id)) seats.push(p.id);
    newName = '';
  }
  function move(i: number, d: number) {
    const j = i + d;
    if (j < 0 || j >= seats.length) return;
    [seats[i], seats[j]] = [seats[j], seats[i]];
  }
  function cycleColor(p: Player) {
    p.color = PALETTE[(PALETTE.indexOf(p.color) + 1) % PALETTE.length];
  }
  function shuffle() {
    for (let i = seats.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [seats[i], seats[j]] = [seats[j], seats[i]];
    }
  }
</script>

<div class="setup">
  <header>
    <button class="back" aria-label="Back to games" onclick={onexit}>←</button>
    <h1>{title}</h1>
  </header>
  {#if decor}{@render decor()}{/if}

  <section>
    <div class="row-head">
      <h2>Who's playing? <span class="count">{chosen.length}/{max}</span></h2>
      {#if chosen.length > 1}<button class="link" onclick={shuffle}>🔀 Shuffle seats</button>{/if}
    </div>
    {#if chosen.length === 0}
      <p class="hint">Tap a saved player or add a new name. Seat order is the order you score in.</p>
    {/if}
    <ol class="seats">
      {#each chosen as p, i (p.id)}
        <li>
          <button class="dot" style:background={p.color} aria-label="Change {p.name}'s colour" onclick={() => cycleColor(p)}></button>
          <span class="name">{p.name}</span>
          <button class="mini" aria-label="Move up" disabled={i === 0} onclick={() => move(i, -1)}>▲</button>
          <button class="mini" aria-label="Move down" disabled={i === chosen.length - 1} onclick={() => move(i, 1)}>▼</button>
          <button class="mini" aria-label="Remove {p.name}" onclick={() => (seats = seats.filter((s) => s !== p.id))}>✕</button>
        </li>
      {/each}
    </ol>

    <form class="add" onsubmit={add}>
      <input bind:value={newName} placeholder={full ? `Max ${max} players` : 'Add a player'} maxlength="24" disabled={full} enterkeyhint="done" />
      <button type="submit" disabled={full || !newName.trim()}>Add</button>
    </form>

    {#if others.length}
      <div class="chips">
        {#each others as p (p.id)}
          <button class="chip" disabled={full} onclick={() => seats.push(p.id)}>
            <span class="cdot" style:background={p.color}></span>{p.name}
          </button>
        {/each}
      </div>
    {/if}
  </section>

  {#if options}
    <section>
      <h2>Options</h2>
      {@render options()}
    </section>
  {/if}

  <div class="go">
    <button class="start" disabled={!ready} onclick={() => onstart(chosen)}>
      {#if chosen.length < min}Add {min - chosen.length} more player{min - chosen.length === 1 ? '' : 's'}{:else if issue}{issue}{:else}Start scoring ▶{/if}
    </button>
  </div>
</div>

<style>
  .setup {
    min-height: 100dvh;
    max-width: 560px;
    margin: 0 auto;
    padding: calc(env(safe-area-inset-top) + 10px) 16px 110px;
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
    font-size: 34px;
    letter-spacing: 0.01em;
  }
  section {
    margin-top: 18px;
    padding: 14px;
    border-radius: 16px;
    background: var(--g-panel);
    border: 2px solid var(--g-line);
  }
  h2 {
    margin: 0 0 10px;
    font-family: var(--g-display);
    font-size: 19px;
  }
  .row-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
  }
  .count {
    opacity: 0.6;
    font-size: 15px;
  }
  .link {
    color: var(--g-muted);
    font-size: 14px;
    padding: 6px;
  }
  .hint {
    margin: 0 0 10px;
    color: var(--g-muted);
    font-size: 14px;
  }
  .seats {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 6px;
  }
  .seats li {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 6px 6px 8px;
    border-radius: 12px;
    background: var(--g-bg);
    counter-increment: seat;
  }
  .seats li::before {
    content: counter(seat);
    width: 18px;
    font-weight: 700;
    color: var(--g-muted);
    text-align: center;
  }
  .dot {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 3px solid rgb(255 255 255 / 70%);
    box-shadow: 0 0 0 1px rgb(0 0 0 / 25%);
  }
  .name {
    flex: 1;
    font-weight: 700;
    font-size: 17px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .mini {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    color: var(--g-muted);
  }
  .mini:disabled {
    opacity: 0.25;
  }
  .add {
    display: flex;
    gap: 8px;
    margin-top: 10px;
  }
  .add input {
    flex: 1;
    min-width: 0;
    padding: 10px 12px;
    border-radius: 12px;
    border: 2px solid var(--g-line);
    background: var(--g-bg);
  }
  .add button,
  .start {
    padding: 0 16px;
    border-radius: 12px;
    background: var(--g-accent);
    color: var(--g-accent-ink);
    font-weight: 700;
  }
  .add button:disabled {
    opacity: 0.4;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 12px;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 12px;
    border-radius: 999px;
    border: 2px solid var(--g-line);
    font-weight: 600;
  }
  .chip:disabled {
    opacity: 0.4;
  }
  .cdot {
    width: 12px;
    height: 12px;
    border-radius: 50%;
  }
  .go {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 12px 16px calc(env(safe-area-inset-bottom) + 12px);
    background: linear-gradient(transparent, var(--g-bg) 35%);
    display: flex;
    justify-content: center;
  }
  .start {
    width: min(528px, 100%);
    height: 56px;
    font-family: var(--g-display);
    font-size: 21px;
    box-shadow: 0 4px 14px rgb(0 0 0 / 25%);
  }
  .start:disabled {
    opacity: 0.5;
  }
  :global(.setup .opt) {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 0;
  }
  :global(.setup .opt + .opt) {
    border-top: 1px solid var(--g-line);
  }
  :global(.setup .opt small) {
    display: block;
    color: var(--g-muted);
    font-size: 13px;
  }
</style>
