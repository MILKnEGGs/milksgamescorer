<script lang="ts">
  // Round-by-round score sheet shared by Flip 7, Tap 4 and Card Game: one column per player (or team), a row per
  // round, totals along the bottom and a banner once someone reaches the target. Each game
  // wraps this in its own colours (CSS variables) and passes its own keys, logo and rules.
  import type { Snippet } from 'svelte';
  import GameBar from '../../components/GameBar.svelte';
  import GameHome from '../../components/GameHome.svelte';
  import GameMenu from '../../components/GameMenu.svelte';
  import Keypad from '../../components/Keypad.svelte';
  import Modal from '../../components/Modal.svelte';
  import PlayerSetup from '../../components/PlayerSetup.svelte';
  import Results from '../../components/Results.svelte';
  import Segmented from '../../components/Segmented.svelte';
  import Stepper from '../../components/Stepper.svelte';
  import { applyKey, cellHasSum, cellSumText, cellValue } from '../../lib/cell';
  import { history, resultText, type HistoryEntry } from '../../lib/history.svelte';
  import type { RecordDef } from '../../lib/records';
  import type { Player } from '../../lib/players.svelte';
  import { leaders } from '../../lib/rank';
  import { copyText } from '../../lib/share';
  import { keepAwake } from '../../lib/wakeLock';
  import { pairTeams } from './teams';
  import { roundStats } from './stats';
  import { checkpoint, finishSession, gameStore, reopenSession, startSession, undo } from '../session.svelte';

  /** target 0 means play with no target. teams pairs seats 1 & 3, 2 & 4 (or 1 & 4 … with six). */
  export type RoundOpts = { target: number; teams: boolean };

  type Data = { rounds: string[][]; cursor: { r: number; p: number } | null };

  let {
    game,
    defaultTarget,
    min,
    max,
    keys,
    keyHint,
    onexit,
    logo,
    decor,
    rules,
    storeId,
    teamsOption = false,
    extraOptions,
    records,
    homeBar,
  }: {
    game: { id: string; name: string; lowWins: boolean };
    defaultTarget: number;
    min: number;
    max: number;
    /** Extra keypad keys, e.g. { label: 'BUST', key: 'B' } or { label: 'Tap In +20', key: '+20' }. */
    keys: { label: string; key: string }[];
    keyHint: string;
    onexit: () => void;
    logo: Snippet;
    decor?: Snippet;
    rules: Snippet;
    /** Where the sheet is saved, when the history id (game.id) varies, as in Card Game. */
    storeId?: string;
    /** Offer "Players / Teams" at setup. */
    teamsOption?: boolean;
    /** More setup options, shown above the target. */
    extraOptions?: Snippet;
    /** Hall of Fame records for this game's dashboard. */
    records: RecordDef[];
    /** Extra controls on the dashboard, e.g. Card Game's game-name chips. */
    homeBar?: Snippet;
  } = $props();

  // svelte-ignore state_referenced_locally
  const store = gameStore<Data, RoundOpts>(storeId ?? game.id, { target: defaultTarget, teams: false });

  const s = $derived(store.session);
  const target = $derived(store.options.target);
  const cur = $derived(s?.data.cursor ?? null);

  const filledRows = $derived(s ? s.data.rounds.filter((row) => row.some((c) => c !== '')).length : 0);
  const shownRows = $derived.by(() => {
    if (!s) return 0;
    let last = -1;
    s.data.rounds.forEach((row, i) => row.some((c) => c !== '') && (last = i));
    return Math.max(last, cur?.r ?? -1, 0) + 1;
  });
  const totals = $derived(
    s ? s.players.map((_, p) => s.data.rounds.reduce((t, row) => t + (cellValue(row[p] ?? '') ?? 0), 0)) : [],
  );
  /** Running total after each round, per player. */
  const running = $derived.by(() => {
    if (!s) return [] as number[][];
    const acc = s.players.map(() => 0);
    return s.data.rounds.map((row) => row.map((c, p) => (acc[p] += cellValue(c) ?? 0)));
  });
  const lead = $derived(filledRows ? leaders(totals, game.lowWins) : new Set<number>());
  const hit = (i: number) => target > 0 && totals[i] >= target;
  const reached = $derived(s ? s.players.filter((_, i) => hit(i)) : []);
  const teams = $derived(teamsOption && !!store.options.teams);
  const lastRow = $derived(s && shownRows ? s.data.rounds[shownRows - 1] : undefined);
  const roundDone = $derived(!!lastRow && lastRow.every((c) => c !== ''));

  // The game's dashboard comes first; "play" is setup or the sheet.
  let view = $state<'home' | 'play'>('home');
  const entries = $derived(history.entries.filter((e) => e.gameId === game.id));
  const live = $derived(
    s ? (s.finishedAt ? 'Finished · tap to see the sheet' : `${filledRows} round${filledRows === 1 ? '' : 's'} played · ${s.players.map((p) => p.name).join(', ')}`) : null,
  );
  let menu = $state(false);
  let showRules = $state(false);
  let results = $state<HistoryEntry | null>(null);
  let checkpointed = '';

  $effect(() => (s ? keepAwake() : undefined));

  const blankRow = (n: number) => Array.from({ length: n }, () => '');

  function begin(columns: Player[], seatIds: string[]) {
    startSession(store, columns, { rounds: [blankRow(columns.length)], cursor: { r: 0, p: 0 } }, seatIds);
    results = null;
  }
  function start(players: Player[]) {
    begin(teams ? pairTeams(players) : players, players.map((p) => p.id));
  }
  function setCursor(next: { r: number; p: number } | null) {
    if (!s) return;
    if (next) while (s.data.rounds.length <= next.r) s.data.rounds.push(blankRow(s.players.length));
    s.data.cursor = next;
    checkpointed = '';
    if (next) {
      requestAnimationFrame(() =>
        document.querySelector(`[data-cell="${next.r}-${next.p}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' }),
      );
    }
  }
  function key(k: string) {
    if (!s || !cur) return;
    const tag = `${cur.r}-${cur.p}`;
    if (checkpointed !== tag) {
      checkpoint(store);
      checkpointed = tag;
    }
    while (s.data.rounds.length <= cur.r) s.data.rounds.push(blankRow(s.players.length));
    s.data.rounds[cur.r][cur.p] = applyKey(s.data.rounds[cur.r][cur.p] ?? '', k);
  }
  function step(d: number) {
    if (!s || !cur) return;
    const n = s.players.length;
    const i = cur.r * n + cur.p + d;
    if (i < 0) return;
    setCursor({ r: Math.floor(i / n), p: i % n });
  }
  function doUndo() {
    undo(store);
    checkpointed = '';
  }
  function trimmed() {
    if (!s) return;
    // Drop empty rounds at the end so the saved sheet (and "N rounds") is tidy.
    while (s.data.rounds.length > 1 && s.data.rounds[s.data.rounds.length - 1].every((c) => c === '')) s.data.rounds.pop();
  }
  function finish() {
    menu = false;
    setCursor(null);
    trimmed();
    results = finishSession(
      store,
      game,
      totals,
      `${filledRows} round${filledRows === 1 ? '' : 's'}${target > 0 ? ` · target ${target}` : ''}`,
      roundStats(s?.data.rounds ?? [], s?.players.length ?? 0),
    );
  }
  async function copySoFar() {
    if (!s) return;
    await copyText(
      resultText({ id: '', gameId: game.id, gameName: `${game.name} (round ${filledRows})`, date: s.startedAt, lowWins: game.lowWins,
        results: s.players.map((p, i) => ({ playerId: p.id, name: p.name, color: p.color, score: totals[i] })) }),
    );
    menu = false;
  }
  function again() {
    if (s) begin(s.players, store.lastPlayers);
    menu = false;
  }
  function newPlayers() {
    store.session = null;
    menu = false;
    results = null;
  }
  function done() {
    store.session = null;
    results = null;
    view = 'home';
  }
  function reopen(e: HistoryEntry) {
    if (reopenSession(store, e)) {
      results = null;
      view = 'play';
    }
  }
  const toHome = () => {
    menu = false;
    view = 'home';
  };
  const show = (raw: string) => (raw === 'B' ? 'BUST' : (cellValue(raw) ?? ''));
  const best = $derived(game.lowWins ? 'lowest' : 'highest');
</script>

{#if view === 'home'}
  <GameHome
    title={game.name}
    {entries}
    {records}
    {live}
    {logo}
    {decor}
    bar={homeBar}
    {onexit}
    onresume={() => (view = 'play')}
    onnew={() => {
      store.session = null;
      results = null;
      view = 'play';
    }}
    onreopen={reopen}
  />
{:else if !s}
  <PlayerSetup
    title={game.name}
    min={teams ? Math.max(min, 4) : min}
    {max}
    initialIds={store.lastPlayers}
    onstart={start}
    onexit={toHome}
    {decor}
    problem={(n) => (teams && n % 2 ? 'Teams need an even number' : null)}
  >
    {#snippet options()}{@render opts()}{/snippet}
  </PlayerSetup>
{:else}
  <div class="screen">
    <GameBar title={game.name} onexit={toHome} onundo={doUndo} canUndo={store.undo.length > 0} onrules={() => (showRules = true)} onmenu={() => (menu = true)} {logo} />

    {#if reached.length}
      <div class="banner">
        <span>
          🎯 <b>{reached.map((p) => p.name).join(' & ')}</b> reached {target}!
          {roundDone ? `Game over: ${best} total wins.` : `Finish the round, then the ${best} total wins.`}
        </span>
        {#if roundDone}<button onclick={finish}>Finish</button>{/if}
      </div>
    {/if}

    <div class="scroll">
      <table class="sheet" style:--n={s.players.length}>
        <thead>
          <tr>
            <th class="rn">#</th>
            {#each s.players as p (p.id)}
              <th class="ph" style:--pc={p.color}><span>{p.name}</span></th>
            {/each}
          </tr>
        </thead>
        <tbody>
          {#each { length: shownRows } as _, r (r)}
            <tr>
              <th class="rn">{r + 1}</th>
              {#each s.players as p, i (p.id)}
                {@const raw = s.data.rounds[r]?.[i] ?? ''}
                <td>
                  <button
                    class="cell"
                    class:active={cur?.r === r && cur?.p === i}
                    class:bust={raw === 'B'}
                    data-cell="{r}-{i}"
                    aria-label="Round {r + 1}, {p.name}: {raw || 'empty'}"
                    onclick={() => setCursor({ r, p: i })}
                  >
                    <span class="v">{show(raw)}</span>
                    {#if cellHasSum(raw)}<span class="sum">{cellSumText(raw)}</span>
                    {:else if r > 0 && raw !== ''}<span class="run">{running[r][i]}</span>{/if}
                  </button>
                </td>
              {/each}
            </tr>
          {/each}
        </tbody>
        <tfoot>
          <tr>
            <th class="rn">Σ</th>
            {#each s.players as p, i (p.id)}
              <td class="total" class:lead={lead.has(i)} class:hit={hit(i)} style:--pc={p.color}>
                {#if lead.has(i)}<span class="crown" aria-label="Leading">👑</span>{/if}
                <span class="t">{totals[i]}</span>
                {#if hit(i)}<span class="flag">🎯</span>{/if}
              </td>
            {/each}
          </tr>
        </tfoot>
      </table>

      {#if !cur}
        <div class="after">
          <button class="big" onclick={() => setCursor({ r: filledRows && roundDone ? shownRows : Math.max(0, shownRows - 1), p: 0 })}>
            ✏️ {roundDone && filledRows ? `Round ${shownRows + 1}` : 'Enter scores'}
          </button>
          <button class="big primary" onclick={finish}>🏁 Finish game</button>
        </div>
      {/if}
    </div>

    {#if cur}
      <Keypad
        label="{s.players[cur.p].name} · Round {cur.r + 1}"
        sublabel="{keyHint} · total {totals[cur.p]}"
        raw={s.data.rounds[cur.r]?.[cur.p] ?? ''}
        onkey={key}
        onprev={() => step(-1)}
        onnext={() => step(1)}
        onclose={() => setCursor(null)}
        canPrev={cur.r + cur.p > 0}
        nextLabel={cur.p === s.players.length - 1 ? 'Next round' : 'Next'}
      >
        {#snippet extra()}
          {#each keys as k (k.key)}<button onclick={() => key(k.key)}>{k.label}</button>{/each}
        {/snippet}
      </Keypad>
    {/if}
  </div>

  {#if menu}
    <GameMenu onclose={() => (menu = false)} onfinish={finish} oncopy={copySoFar} onagain={again} onnewplayers={newPlayers}>
      {#snippet options()}{@render opts()}{/snippet}
    </GameMenu>
  {/if}
  {#if results}
    <Results entry={results} onclose={() => (results = null)} onagain={again} ondone={done} />
  {/if}
{/if}

{#if showRules}
  <Modal title="Scoring in {game.name}" onclose={() => (showRules = false)}>{@render rules()}</Modal>
{/if}

{#snippet opts()}
  {#if extraOptions}{@render extraOptions()}{/if}
  {#if teamsOption && !s}
    <div class="opt">
      <span>Play as<small>Teams pair seats 1 & 3, 2 & 4</small></span>
      <Segmented label="Players or teams" bind:value={store.options.teams} options={[{ value: false, label: 'Players' }, { value: true, label: 'Teams' }]} />
    </div>
  {/if}
  <div class="opt">
    <span>Target score<small>{target > 0 ? 'Game ends after the round someone reaches it' : 'No target: finish whenever you like'}</small></span>
    <Stepper label="Target score" bind:value={store.options.target} min={0} max={5000} step={store.options.target >= 100 ? 10 : 1} />
  </div>
{/snippet}

<style>
  .screen {
    height: 100dvh;
    display: flex;
    flex-direction: column;
  }
  .banner {
    flex: none;
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0 10px 6px;
    padding: 8px 8px 8px 12px;
    border-radius: 12px;
    background: var(--g-accent);
    color: var(--g-accent-ink);
    font-size: 15px;
    line-height: 1.25;
    animation: pop 0.35s ease-out;
  }
  .banner span {
    flex: 1;
  }
  .banner button {
    flex: none;
    padding: 9px 14px;
    border-radius: 10px;
    background: var(--g-accent-ink);
    color: var(--g-accent);
    font-weight: 800;
  }
  @keyframes pop {
    from {
      transform: scale(0.9);
      opacity: 0;
    }
  }
  .scroll {
    flex: 1;
    overflow: auto;
    padding: 0 10px 16px;
    overscroll-behavior: contain;
  }
  .sheet {
    width: 100%;
    min-width: calc(40px + var(--n) * 68px);
    max-width: calc(40px + var(--n) * 150px);
    margin: 0 auto;
    border-collapse: separate;
    border-spacing: 5px;
    table-layout: fixed;
    font-family: var(--g-font);
    color: var(--g-ink);
  }
  thead th {
    position: sticky;
    top: 0;
    z-index: 2;
    background: var(--g-bg);
  }
  .rn {
    position: sticky;
    left: 0;
    z-index: 1;
    width: 34px;
    background: var(--g-bg);
    color: var(--g-muted);
    font-family: var(--g-display);
    font-size: 16px;
  }
  thead .rn,
  tfoot .rn {
    z-index: 3;
  }
  .ph {
    padding: 6px 2px;
    border-bottom: 5px solid var(--pc);
    font-family: var(--g-display);
    font-size: 17px;
    font-weight: 700;
    max-width: 0;
  }
  .ph span {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  td {
    padding: 0;
  }
  .cell {
    position: relative;
    width: 100%;
    min-height: 50px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border-radius: var(--g-cell-radius, 10px);
    background: var(--g-cell);
    color: var(--g-cell-ink);
    border: 2px solid var(--g-cell-line);
  }
  .cell.active {
    outline: 4px solid var(--g-accent);
    outline-offset: 1px;
  }
  .cell.bust .v {
    color: var(--g-bad);
    font-size: 17px;
    letter-spacing: 0.04em;
  }
  .v {
    font-family: var(--g-display);
    font-size: 24px;
    font-weight: 700;
    line-height: 1;
  }
  .sum,
  .run {
    font-size: 11px;
    opacity: 0.6;
    max-width: 100%;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .run {
    position: absolute;
    right: 5px;
    bottom: 2px;
  }
  tfoot th,
  tfoot td {
    position: sticky;
    bottom: 0;
    background: var(--g-bg);
  }
  .total {
    padding: 8px 2px 4px;
    border-top: 4px solid var(--pc);
    text-align: center;
    white-space: nowrap;
  }
  .t {
    font-family: var(--g-display);
    font-size: 28px;
    font-weight: 700;
  }
  .total.hit .t {
    color: var(--g-hit);
  }
  .crown,
  .flag {
    font-size: 14px;
    vertical-align: super;
  }
  .after {
    display: flex;
    gap: 8px;
    max-width: 640px;
    margin: 12px auto 0;
  }
  .big {
    flex: 1;
    height: 52px;
    border-radius: 14px;
    font-family: var(--g-display);
    font-weight: 700;
    font-size: 18px;
    background: var(--g-panel);
    color: var(--g-ink);
    border: 2px solid var(--g-line);
  }
  .big.primary {
    background: var(--g-accent);
    color: var(--g-accent-ink);
    border-color: transparent;
  }
</style>
