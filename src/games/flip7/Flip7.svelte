<script lang="ts">
  // Flip 7: write down each round's score, first to the target (200) ends the game, highest wins.
  // Drawn like the cards: cream faces with big multicoloured numbers on a deep navy table.
  import '@fontsource/fredoka/latin-500.css';
  import '@fontsource/fredoka/latin-700.css';
  import RoundGame from '../rounds/RoundGame.svelte';
  import { FLIP7_RECORDS } from '../rounds/records';

  let { onexit }: { onexit: () => void } = $props();
  const LOGO = ['F', 'L', 'I', 'P', ' ', '7'];
  const HUES = ['#ff5a5f', '#ff9f1c', '#ffd23f', '#2ec4b6', '#fff', '#3a86ff'];
  const CARD_HUES = ['#e2363c', '#ff9f1c', '#17a398', '#1f7ae0', '#8e44ad'];
</script>

<div class="flip7">
  <RoundGame
    game={{ id: 'flip7', name: 'Flip 7', lowWins: false }}
    defaultTarget={200}
    min={2}
    max={18}
    keys={[
      { label: '💥 BUST', key: 'B' },
      { label: '7️⃣ Flip 7 +15', key: '+15' },
    ]}
    keyHint="Round score, BUST = 0"
    records={FLIP7_RECORDS}
    {onexit}
  >
    {#snippet logo()}
      <span class="logo">{#each LOGO as ch, i (i)}<span style:color={HUES[i]}>{ch}</span>{/each}</span>
    {/snippet}
    {#snippet decor()}
      <div class="fan" aria-hidden="true">
        {#each [3, 7, 12, 0, 9] as n, i (i)}
          <div class="card" style:--r="{(i - 2) * 9}deg" style:--c={CARD_HUES[i]}>{n}</div>
        {/each}
      </div>
    {/snippet}
    {#snippet rules()}
      <ul class="rules">
        <li><b>Number cards</b> (0–12): add them up.</li>
        <li><b>×2</b> doubles your number cards only, before the + modifiers.</li>
        <li><b>+2 to +10</b> modifiers are added on top.</li>
        <li><b>Flip 7</b>: seven different numbers ends the round and scores <b>+15</b> bonus.</li>
        <li><b>Bust</b>: a duplicate number scores <b>0</b> for the round (Second Chance can save you).</li>
        <li>The game ends after the round where someone reaches <b>200</b>. <b>Highest total wins.</b></li>
      </ul>
      <p class="fine">Use + on the keypad to add as you go: <i>9 + 12 + 4 + 15</i>. Ties show as a shared win.</p>
    {/snippet}
  </RoundGame>
</div>

<style>
  .flip7 {
    --g-bg: #10284a;
    --g-panel: #1a3a66;
    --g-ink: #fff8e7;
    --g-muted: #a8bad6;
    --g-line: #2c5288;
    --g-accent: #ffd23f;
    --g-accent-ink: #10284a;
    --g-font: 'Fredoka', system-ui, sans-serif;
    --g-display: 'Fredoka', system-ui, sans-serif;
    --g-cell: #fff8e7;
    --g-cell-ink: #10284a;
    --g-cell-line: #e8dcbc;
    --g-cell-radius: 12px;
    --g-key: #fff8e7;
    --g-key-ink: #10284a;
    --g-key-op: #ffe7a0;
    --g-dock: #0a1b34;
    --g-dock-ink: #fff8e7;
    --g-bad: #e53935;
    --g-hit: #ffd23f;
    min-height: 100dvh;
    background:
      radial-gradient(ellipse at 50% -10%, #23508e, transparent 60%),
      var(--g-bg);
    color: var(--g-ink);
  }
  .logo {
    font-weight: 700;
    font-size: 28px;
    letter-spacing: 0.04em;
    -webkit-text-stroke: 1px rgb(0 0 0 / 25%);
    text-shadow: 0 2px 0 rgb(0 0 0 / 35%);
  }
  .fan {
    display: flex;
    justify-content: center;
    height: 92px;
    margin: 10px 0 -4px;
  }
  .card {
    width: 56px;
    height: 80px;
    margin: 0 -8px;
    display: grid;
    place-items: center;
    border-radius: 9px;
    background: #fff8e7;
    border: 3px solid var(--c);
    color: var(--c);
    font-family: var(--g-display);
    font-weight: 700;
    font-size: 34px;
    -webkit-text-stroke: 1px rgb(0 0 0 / 30%);
    transform: rotate(var(--r)) translateY(calc(var(--r) * var(--r) / 30deg));
    box-shadow: 0 4px 10px rgb(0 0 0 / 35%);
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
  :global(.flip7 .cell .v) {
    color: #e2363c;
  }
  :global(.flip7 td:nth-child(3n + 3) .cell .v) {
    color: #1f7ae0;
  }
  :global(.flip7 td:nth-child(3n + 4) .cell .v) {
    color: #17a398;
  }
</style>
