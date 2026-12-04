<script lang="ts">
  // Harmonies score pad: one column per player, one row per way to score. Entry starts on the
  // first player's animal cards and "Next" walks down the pad (or across, by row).
  import '@fontsource/alegreya/latin-500.css';
  import '@fontsource/alegreya/latin-800.css';
  import GameBar from '../../components/GameBar.svelte';
  import GameHome from '../../components/GameHome.svelte';
  import GameMenu from '../../components/GameMenu.svelte';
  import Keypad from '../../components/Keypad.svelte';
  import Modal from '../../components/Modal.svelte';
  import PlayerSetup from '../../components/PlayerSetup.svelte';
  import Results from '../../components/Results.svelte';
  import Segmented from '../../components/Segmented.svelte';
  import { applyKey, cellHasSum, cellSumText, cellTerms, cellValue } from '../../lib/cell';
  import { history, resultText, type HistoryEntry } from '../../lib/history.svelte';
  import type { Player } from '../../lib/players.svelte';
  import { leaders } from '../../lib/rank';
  import { copyText } from '../../lib/share';
  import { keepAwake } from '../../lib/wakeLock';
  import { checkpoint, finishSession, gameStore, reopenSession, startSession, undo } from '../session.svelte';
  import Icon from './Icon.svelte';
  import { HARMONIES_RECORDS } from './records';
  import { GROUP_POINTS, riverPoints, STACK_POINTS, type CatId } from './scoring';

  let { onexit }: { onexit: () => void } = $props();

  const GAME = { id: 'harmonies', name: 'Harmonies', lowWins: false };
  type Opts = { river: 'A' | 'B'; spirits: boolean; order: 'player' | 'row' };
  type Data = { cells: Record<CatId, string>[]; cursor: { p: number; c: CatId } | null };

  const store = gameStore<Data, Opts>('harmonies', { river: 'A', spirits: false, order: 'player' });

  const ROWS: { id: CatId; name: string }[] = [
    { id: 'animals', name: 'Animal cards' },
    { id: 'trees', name: 'Trees' },
    { id: 'mountains', name: 'Mountains' },
    { id: 'fields', name: 'Fields' },
    { id: 'buildings', name: 'Buildings' },
    { id: 'water', name: 'Water' },
    { id: 'spirit', name: 'Spirit' },
  ];

  const s = $derived(store.session);
  const rows = $derived(ROWS.filter((r) => r.id !== 'spirit' || store.options.spirits));
  const totals = $derived(s ? s.data.cells.map((c) => rows.reduce((t, r) => t + (cellValue(c[r.id] ?? '') ?? 0), 0)) : []);
  const anyScore = $derived(!!s?.data.cells.some((c) => rows.some((r) => c[r.id])));
  const lead = $derived(anyScore ? leaders(totals) : new Set<number>());

  // The order "Next" walks through the boxes.
  const order = $derived.by(() => {
    if (!s) return [];
    const ps = s.players.map((_, p) => p);
    return store.options.order === 'player'
      ? ps.flatMap((p) => rows.map((r) => ({ p, c: r.id })))
      : rows.flatMap((r) => ps.map((p) => ({ p, c: r.id })));
  });
  const cur = $derived(s?.data.cursor ?? null);
  const curIndex = $derived(cur ? order.findIndex((o) => o.p === cur.p && o.c === cur.c) : -1);

  // The game's dashboard comes first; "play" is setup or the pad.
  let view = $state<'home' | 'play'>('home');
  const entries = $derived(history.entries.filter((e) => e.gameId === GAME.id));
  const live = $derived(
    s ? (s.finishedAt ? 'Finished · tap to see the pad' : `${s.players.map((p) => p.name).join(', ')}${anyScore ? ' · scoring' : ''}`) : null,
  );
  let menu = $state(false);
  let rules = $state(false);
  let results = $state<HistoryEntry | null>(null);
  let riverLen = $state(0);
  // One undo step per box visit, not per key.
  let checkpointed = '';

  $effect(() => (s ? keepAwake() : undefined));

  function emptyCells(n: number) {
    return Array.from({ length: n }, () => Object.fromEntries(ROWS.map((r) => [r.id, ''])) as Record<CatId, string>);
  }
  function start(players: Player[]) {
    startSession(store, players, { cells: emptyCells(players.length), cursor: { p: 0, c: 'animals' } });
    results = null;
  }
  function setCursor(next: { p: number; c: CatId } | null) {
    if (!s) return;
    s.data.cursor = next;
    checkpointed = '';
    riverLen = 0;
    if (next) {
      requestAnimationFrame(() =>
        document.querySelector(`[data-cell="${next.p}-${next.c}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' }),
      );
    }
  }
  function key(k: string) {
    if (!s || !cur) return;
    const tag = `${cur.p}-${cur.c}`;
    if (checkpointed !== tag) {
      checkpoint(store);
      checkpointed = tag;
    }
    s.data.cells[cur.p][cur.c] = applyKey(s.data.cells[cur.p][cur.c] ?? '', k);
  }
  function step(d: number) {
    const i = curIndex + d;
    setCursor(i >= 0 && i < order.length ? order[i] : null);
  }
  function setRiver(len: number) {
    riverLen = Math.max(0, len);
    key(`=${riverPoints(riverLen)}`);
  }
  function doUndo() {
    undo(store);
    checkpointed = '';
  }
  function finish() {
    menu = false;
    setCursor(null);
    const LANDSCAPES: CatId[] = ['trees', 'mountains', 'fields', 'buildings', 'water'];
    const stats = (s?.data.cells ?? []).map((c) => ({
      ...Object.fromEntries(rows.map((r) => [r.id, cellValue(c[r.id] ?? '') ?? 0])),
      animalCards: cellTerms(c.animals ?? '').filter((t) => t > 0).length,
      allScored: LANDSCAPES.every((id) => (cellValue(c[id] ?? '') ?? 0) > 0) ? 1 : 0,
    }));
    results = finishSession(store, GAME, totals, undefined, stats);
  }
  async function copySoFar() {
    if (!s) return;
    await copyText(
      resultText({ id: '', gameId: GAME.id, gameName: GAME.name + ' (in progress)', date: s.startedAt, lowWins: false,
        results: s.players.map((p, i) => ({ playerId: p.id, name: p.name, color: p.color, score: totals[i] })) }),
    );
    menu = false;
  }
  function again() {
    if (s) start(s.players);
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

  const hint: Record<CatId, string> = {
    animals: 'Top uncovered number on each card · + between cards',
    trees: 'Tap a height for each tree, or type the total',
    mountains: 'Only mountains next to another mountain score',
    fields: '5 points per group of 2+ field tokens',
    buildings: '5 per building with 3+ colours around it',
    water: '',
    spirit: "Your spirit card's points",
  };
  const waterHint = $derived(store.options.river === 'A' ? 'Side A · longest river only' : 'Side B · 5 points per island');
</script>

<div class="harm">
  {#if view === 'home'}
    <GameHome
      title="Harmonies"
      {entries}
      records={HARMONIES_RECORDS}
      {live}
      {onexit}
      {decor}
      onresume={() => (view = 'play')}
      onnew={() => {
        store.session = null;
        results = null;
        view = 'play';
      }}
      onreopen={reopen}
    >
      {#snippet logo()}<span class="logo">Harmonies</span>{/snippet}
    </GameHome>
  {:else if !s}
    <PlayerSetup title="Harmonies" min={1} max={4} initialIds={store.lastPlayers} onstart={start} onexit={toHome} {decor}>
      {#snippet options()}
        {@render opts()}
      {/snippet}
    </PlayerSetup>
  {:else}
    <div class="screen">
      <GameBar title="Harmonies" onexit={toHome} onundo={doUndo} canUndo={store.undo.length > 0} onrules={() => (rules = true)} onmenu={() => (menu = true)}>
        {#snippet logo()}<span class="logo">Harmonies</span>{/snippet}
      </GameBar>

      <div class="scroll">
        <div class="pad" style:--cols={s.players.length}>
          <div class="grid">
            <div class="corner"></div>
            {#each s.players as p, i (p.id)}
              <div class="ph" style:--pc={p.color}>
                <span class="pname">{p.name}</span>
                {#if s.finishedAt && lead.has(i)}<span class="tag">🏆</span>{/if}
              </div>
            {/each}

            {#each rows as r (r.id)}
              <div class="rh" title={r.name}>
                <Icon id={r.id} />
                <span class="rname">{r.id === 'water' ? `Water ${store.options.river}` : r.name}</span>
              </div>
              {#each s.players as p, i (p.id)}
                {@const raw = s.data.cells[i][r.id] ?? ''}
                <button
                  class="cell"
                  class:active={cur?.p === i && cur?.c === r.id}
                  data-cell="{i}-{r.id}"
                  aria-label="{p.name}, {r.name}: {raw || 'empty'}"
                  onclick={() => setCursor({ p: i, c: r.id })}
                >
                  <span class="v">{cellValue(raw) ?? ''}</span>
                  {#if cellHasSum(raw)}<span class="sum">{cellSumText(raw)}</span>{/if}
                </button>
              {/each}
            {/each}

            <div class="rh total-h">Total</div>
            {#each s.players as p, i (p.id)}
              <div class="total" class:lead={lead.has(i)} style:--pc={p.color}>
                {#if lead.has(i)}<span class="crown" aria-label="Leading">👑</span>{/if}{totals[i]}
              </div>
            {/each}
          </div>
        </div>

        {#if !cur}
          <div class="after">
            <button class="big" onclick={() => setCursor(order[0])}>✏️ Enter scores</button>
            <button class="big primary" onclick={finish}>🏁 Finish game</button>
          </div>
        {/if}
      </div>

      {#if cur}
        {@const p = s.players[cur.p]}
        <Keypad
          label="{p.name} · {ROWS.find((r) => r.id === cur.c)?.name}"
          sublabel={cur.c === 'water' ? waterHint : hint[cur.c]}
          raw={s.data.cells[cur.p][cur.c] ?? ''}
          onkey={key}
          onprev={() => step(-1)}
          onnext={() => step(1)}
          onclose={() => setCursor(null)}
          canPrev={curIndex > 0}
          nextLabel={curIndex === order.length - 1 ? 'Done' : 'Next'}
        >
          {#snippet extra()}
            {#if cur.c === 'trees' || cur.c === 'mountains'}
              {#each STACK_POINTS as pts, h (h)}
                <button onclick={() => key(`+${pts}`)}>{'▲'.repeat(h + 1)} +{pts}</button>
              {/each}
            {:else if cur.c === 'fields'}
              <button onclick={() => key(`+${GROUP_POINTS}`)}>+5 per field group</button>
            {:else if cur.c === 'buildings'}
              <button onclick={() => key(`+${GROUP_POINTS}`)}>+5 per building</button>
            {:else if cur.c === 'water' && store.options.river === 'B'}
              <button onclick={() => key(`+${GROUP_POINTS}`)}>+5 per island</button>
            {:else if cur.c === 'water'}
              <button onclick={() => setRiver(riverLen - 1)}>− River</button>
              <button class="info" disabled>Length {riverLen} → {riverPoints(riverLen)} pts</button>
              <button onclick={() => setRiver(riverLen + 1)}>+ River</button>
            {/if}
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

  {#if rules}
    <Modal title="Scoring in Harmonies" onclose={() => (rules = false)}>
      <dl class="rules">
        <dt><Icon id="animals" size={26} /> Animal cards</dt>
        <dd>Each card scores the highest number no longer covered by a cube, finished or not.</dd>
        <dt><Icon id="trees" size={26} /> Trees</dt>
        <dd>Green on top: height 1 = 1, height 2 = 3, height 3 = 7 points.</dd>
        <dt><Icon id="mountains" size={26} /> Mountains</dt>
        <dd>Grey stacks: height 1 = 1, 2 = 3, 3 = 7, but only if touching at least one other mountain.</dd>
        <dt><Icon id="fields" size={26} /> Fields</dt>
        <dd>5 points for each group of 2 or more connected field tokens.</dd>
        <dt><Icon id="buildings" size={26} /> Buildings</dt>
        <dd>5 points for each building surrounded by at least 3 different colours.</dd>
        <dt><Icon id="water" size={26} /> Water</dt>
        <dd>Side A: longest river only, 1→0, 2→2, 3→5, 4→8, 5→11, 6→15, then +4 per token. Side B: 5 points per island.</dd>
        <dt><Icon id="spirit" size={26} /> Spirits (variant)</dt>
        <dd>Add your spirit card's points.</dd>
      </dl>
      <p class="fine">Highest total wins. The app shows a tie as a shared win.</p>
    </Modal>
  {/if}
</div>

{#snippet decor()}
  <div class="tokens" aria-hidden="true">
    {#each ['trees', 'mountains', 'fields', 'buildings', 'water'] as const as id (id)}<Icon {id} size={40} />{/each}
  </div>
{/snippet}

{#snippet opts()}
  <div class="opt">
    <span>River board side<small>A: longest river · B: islands</small></span>
    <Segmented label="River side" bind:value={store.options.river} options={[{ value: 'A', label: 'A' }, { value: 'B', label: 'B' }]} />
  </div>
  <div class="opt">
    <span>Spirit cards<small>Nature's Spirits variant</small></span>
    <Segmented label="Spirit cards" bind:value={store.options.spirits} options={[{ value: false, label: 'Off' }, { value: true, label: 'On' }]} />
  </div>
  <div class="opt">
    <span>“Next” goes<small>Through one player's pad, or across a row</small></span>
    <Segmented label="Entry order" bind:value={store.options.order} options={[{ value: 'player', label: 'Down' }, { value: 'row', label: 'Across' }]} />
  </div>
{/snippet}

<style>
  .harm {
    --g-bg: #e6d6b4;
    --g-panel: #f8f1e1;
    --g-ink: #4a3a28;
    --g-muted: #8a7253;
    --g-line: #d2bd93;
    --g-accent: #5f8f3e;
    --g-accent-ink: #fff;
    --g-font: 'Alegreya', Georgia, serif;
    --g-display: 'Alegreya', Georgia, serif;
    --g-key: #fbf6ea;
    --g-key-ink: #4a3a28;
    --g-key-op: #eadbb8;
    --g-dock: #d8c49c;
    min-height: 100dvh;
    background:
      radial-gradient(circle at 20% 10%, rgb(255 255 255 / 35%), transparent 50%),
      var(--g-bg);
    color: var(--g-ink);
    font-family: var(--g-font);
  }
  .tokens {
    display: flex;
    justify-content: center;
    gap: 6px;
    margin-top: 6px;
  }
  .screen {
    height: 100dvh;
    display: flex;
    flex-direction: column;
  }
  .logo {
    font-weight: 800;
    font-style: italic;
    color: #3f6a2a;
    letter-spacing: 0.02em;
  }
  .scroll {
    flex: 1;
    overflow: auto;
    padding: 4px 10px 16px;
  }
  .pad {
    width: fit-content;
    min-width: 100%;
    max-width: 640px;
    margin: 0 auto;
    padding: 10px 8px 8px;
    border-radius: 14px;
    background: var(--g-panel);
    box-shadow:
      0 1px 0 #fff inset,
      0 6px 18px rgb(74 58 40 / 25%);
  }
  .grid {
    display: grid;
    grid-template-columns: minmax(64px, auto) repeat(var(--cols), minmax(62px, 1fr));
    gap: 5px;
  }
  .ph {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    padding: 2px 2px 4px;
    border-bottom: 4px solid var(--pc);
    font-weight: 800;
    min-width: 0;
  }
  .pname {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .rh {
    display: flex;
    align-items: center;
    gap: 6px;
    padding-right: 4px;
    font-weight: 500;
    font-size: 14px;
    line-height: 1.1;
  }
  .rname {
    max-width: 70px;
  }
  @media (max-width: 420px) {
    .rname {
      display: none;
    }
  }
  .cell {
    position: relative;
    min-height: 52px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
    border: 2px dashed var(--g-line);
    background: #fffdf7;
  }
  .cell.active {
    border: 3px solid var(--g-accent);
    background: #f1f7e9;
    box-shadow: 0 0 0 3px rgb(95 143 62 / 20%);
  }
  .v {
    font-size: 24px;
    font-weight: 800;
    line-height: 1;
  }
  .sum {
    font-size: 11px;
    color: var(--g-muted);
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    padding: 0 3px;
  }
  .total-h,
  .total {
    position: sticky;
    bottom: 0;
    background: var(--g-panel);
    padding-bottom: 8px;
  }
  .total-h {
    font-weight: 800;
    font-size: 17px;
    border-top: 2px solid var(--g-ink);
    padding-top: 6px;
  }
  .total {
    border-top: 2px solid var(--g-ink);
    padding-top: 6px;
    min-height: 52px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 2px;
    font-size: 28px;
    font-weight: 800;
  }
  .total.lead {
    color: #3f6a2a;
  }
  .crown {
    font-size: 16px;
  }
  .tag {
    font-size: 14px;
  }
  .after {
    display: flex;
    gap: 8px;
    max-width: 640px;
    margin: 14px auto 0;
  }
  .big {
    flex: 1;
    height: 52px;
    border-radius: 14px;
    font-weight: 800;
    font-size: 18px;
    background: var(--g-panel);
    border: 2px solid var(--g-line);
  }
  .big.primary {
    background: var(--g-accent);
    color: var(--g-accent-ink);
    border-color: transparent;
  }
  .info {
    flex: 1.6 !important;
    opacity: 1 !important;
    background: transparent !important;
  }
  .rules {
    margin: 0;
  }
  .rules dt {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 800;
    margin-top: 10px;
  }
  .rules dd {
    margin: 2px 0 0 34px;
    font-size: 15px;
  }
  .fine {
    color: var(--g-muted);
    font-size: 13px;
  }
</style>
