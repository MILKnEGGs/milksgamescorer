<script lang="ts">
  // Card Game: a generic round-by-round sheet for Euchre, Spades, Hearts and the rest. Pick a
  // preset or type any game's name; each name gets its own history and win counts.
  import '@fontsource/alegreya/latin-800.css';
  import Segmented from '../../components/Segmented.svelte';
  import RoundGame, { type RoundOpts } from '../rounds/RoundGame.svelte';
  import { cardRecords } from '../rounds/records';
  import { gameStore } from '../session.svelte';

  let { onexit }: { onexit: () => void } = $props();

  type Setup = { name: string; target: number; lowWins: boolean; teams: boolean };
  type Opts = RoundOpts & { name: string; lowWins: boolean; teams: boolean; saved: Setup[] };

  const PRESETS: Setup[] = [
    { name: 'Euchre', target: 10, lowWins: false, teams: true },
    { name: 'Spades', target: 500, lowWins: false, teams: true },
    { name: 'Hearts', target: 100, lowWins: true, teams: false },
    { name: 'Rummy 500', target: 500, lowWins: false, teams: false },
  ];

  const store = gameStore<unknown, Opts>('cardgame', { target: 0, name: '', lowWins: false, teams: false, saved: [] });
  const o = store.options;

  const name = $derived(o.name.trim() || 'Card Game');
  const slug = $derived(name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
  const game = $derived({ id: `cardgame:${slug}`, name, lowWins: o.lowWins });
  const isPreset = (n: string) => [...PRESETS, ...o.saved].find((p) => p.name.toLowerCase() === n.trim().toLowerCase());

  function apply(p: Setup) {
    o.name = p.name;
    o.target = p.target;
    o.lowWins = p.lowWins;
    o.teams = p.teams;
  }

  // Remember a new game's setup the first time it's played, so it shows up as a preset.
  let lastSession = store.session?.id;
  $effect(() => {
    const id = store.session?.id;
    if (!id || id === lastSession) return;
    lastSession = id;
    const n = o.name.trim();
    if (!n) return;
    const setup = { name: n, target: o.target, lowWins: o.lowWins, teams: o.teams };
    const i = o.saved.findIndex((p) => p.name.toLowerCase() === n.toLowerCase());
    if (i >= 0) o.saved[i] = setup;
    else if (!PRESETS.some((p) => p.name.toLowerCase() === n.toLowerCase())) o.saved.push(setup);
  });

  const SUITS = ['♠', '♥', '♣', '♦'];
</script>

{#snippet presets()}
  <div class="presets">
    {#each [...PRESETS, ...o.saved] as p (p.name)}
      <button class:on={o.name.trim().toLowerCase() === p.name.toLowerCase()} onclick={() => apply(p)}>{p.name}</button>
    {/each}
  </div>
{/snippet}

<div class="cards">
  <RoundGame
    storeId="cardgame"
    {game}
    defaultTarget={0}
    min={2}
    max={12}
    teamsOption
    keys={[{ label: '− Minus', key: '-' }]}
    keyHint="Round points, − to subtract"
    records={cardRecords(o.lowWins)}
    {onexit}
  >
    {#snippet logo()}
      <span class="logo"><span class="blk">♠</span> {name} <span class="red">♥</span></span>
    {/snippet}
    {#snippet decor()}
      <div class="fan" aria-hidden="true">
        {#each ['A', 'K', 'Q', 'J'] as r, i (r)}
          <div class="card" class:red={i % 2 === 1} style:--r="{(i - 1.5) * 10}deg">
            <span class="rk">{r}</span><span class="st">{SUITS[i]}</span>
          </div>
        {/each}
      </div>
    {/snippet}
    {#snippet homeBar()}
      <div class="homebar">
        <span>Records and games for:</span>
        {@render presets()}
      </div>
    {/snippet}
    {#snippet extraOptions()}
      {#if !store.session}{@render presets()}{/if}
      <div class="opt">
        <span>Game name<small>{isPreset(o.name) || !o.name.trim() ? 'Wins are counted per game name' : 'New game: saved as a preset when you start'}</small></span>
        <input class="name" bind:value={o.name} placeholder="e.g. Pashaw" maxlength="30" />
      </div>
      <div class="opt">
        <span>Winner<small>Most points, or fewest (like Hearts)</small></span>
        <Segmented label="Winner" bind:value={o.lowWins} options={[{ value: false, label: 'Highest' }, { value: true, label: 'Lowest' }]} />
      </div>
    {/snippet}
    {#snippet rules()}
      <ul class="rules">
        <li>Score each round however your game does, then type the points into each box.</li>
        <li>Use <b>+</b> to add several numbers and <b>− Minus</b> to subtract, or for a negative round like a Spades set: <i>−100</i>.</li>
        <li>Teams pair seats 1 &amp; 3 and 2 &amp; 4 (with six: 1 &amp; 4, 2 &amp; 5, 3 &amp; 6), one column per team.</li>
        <li>With a target, a banner shows when someone reaches it. Set the target to 0 to play with no target.</li>
        <li>Choose whether the <b>highest</b> or <b>lowest</b> total wins.</li>
      </ul>
      <p class="fine">Ties show as a shared win. Each game name keeps its own history and win counts.</p>
    {/snippet}
  </RoundGame>
</div>

<style>
  .cards {
    --g-bg: #155c34;
    --g-panel: #1b6b3d;
    --g-ink: #f6f2e7;
    --g-muted: #b9d8c2;
    --g-line: #2f8a56;
    --g-accent: #f2c14e;
    --g-accent-ink: #1a1a1a;
    --g-font: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
    --g-display: 'Alegreya', Georgia, serif;
    --g-cell: #fffdf8;
    --g-cell-ink: #1a1a1a;
    --g-cell-line: #d9d4c5;
    --g-cell-radius: 8px;
    --g-key: #fffdf8;
    --g-key-ink: #1a1a1a;
    --g-key-op: #f3e3b5;
    --g-dock: #0d3d22;
    --g-dock-ink: #f6f2e7;
    --g-bad: #c62828;
    --g-hit: #f2c14e;
    min-height: 100dvh;
    background:
      radial-gradient(ellipse at 50% 30%, #23874d 0%, transparent 70%),
      repeating-radial-gradient(circle at 30% 40%, rgb(255 255 255 / 1.5%) 0 2px, transparent 2px 5px),
      var(--g-bg);
    color: var(--g-ink);
  }
  .logo {
    font-weight: 800;
  }
  .blk {
    color: #fffdf8;
  }
  .red {
    color: #e53935;
  }
  .fan {
    display: flex;
    justify-content: center;
    height: 100px;
    margin: 12px 0 -2px;
  }
  .card {
    width: 58px;
    height: 82px;
    margin: 0 -9px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    background: #fffdf8;
    color: #1a1a1a;
    font-family: var(--g-display);
    font-weight: 800;
    line-height: 1;
    transform: rotate(var(--r)) translateY(calc(var(--r) * var(--r) / 40deg));
    box-shadow: 0 4px 10px rgb(0 0 0 / 35%);
  }
  .card.red {
    color: #c62828;
  }
  .rk {
    font-size: 30px;
  }
  .st {
    font-size: 24px;
  }
  .homebar {
    margin-top: 16px;
    font-size: 13px;
    color: var(--g-muted);
  }
  .homebar .presets {
    margin-top: 6px;
  }
  .presets {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding-bottom: 8px;
  }
  .presets button {
    padding: 7px 12px;
    border-radius: 999px;
    border: 2px solid var(--g-line);
    font-weight: 700;
  }
  .presets .on {
    background: var(--g-accent);
    color: var(--g-accent-ink);
    border-color: transparent;
  }
  .name {
    width: 150px;
    padding: 8px 10px;
    border-radius: 10px;
    border: 2px solid var(--g-line);
    background: var(--g-bg);
  }
  .rules {
    margin: 0;
    padding-left: 18px;
    display: grid;
    gap: 6px;
  }
  .fine {
    color: var(--g-muted);
    font-size: 13px;
  }
  /* Card faces: suit pips in the corner, red and black columns. */
  :global(.cards td .cell::before) {
    position: absolute;
    top: 2px;
    left: 5px;
    font-size: 12px;
    color: #1a1a1a;
    content: '♠';
  }
  :global(.cards td:nth-child(4n + 3) .cell::before) {
    content: '♥';
    color: #c62828;
  }
  :global(.cards td:nth-child(4n + 4) .cell::before) {
    content: '♣';
  }
  :global(.cards td:nth-child(4n + 5) .cell::before) {
    content: '♦';
    color: #c62828;
  }
  :global(.cards td:nth-child(4n + 3) .cell .v),
  :global(.cards td:nth-child(4n + 5) .cell .v) {
    color: #c62828;
  }
</style>
