<script lang="ts">
  // Tap 4: penalty points for the cards left in your hand and piles each round. The game ends
  // after the round someone reaches the target (150); lowest total wins. Loud and slappy.
  import '@fontsource/bangers/latin-400.css';
  import RoundGame from '../rounds/RoundGame.svelte';
  import { TAP4_RECORDS } from '../rounds/records';

  let { onexit }: { onexit: () => void } = $props();
</script>

<div class="tap4">
  <RoundGame
    game={{ id: 'tap4', name: 'Tap 4', lowWins: true }}
    defaultTarget={150}
    min={2}
    max={6}
    keys={[
      { label: 'Tap In +20', key: '+20' },
      { label: 'Tap Out +30', key: '+30' },
    ]}
    keyHint="Cards left in hand + piles"
    records={TAP4_RECORDS}
    {onexit}
  >
    {#snippet logo()}<span class="logo">TAP <span class="four">4</span>!</span>{/snippet}
    {#snippet decor()}
      <div class="slap" aria-hidden="true">
        {#each [12, 12, 12, 12] as n, i (i)}<div class="card" style:--i={i}>{n}</div>{/each}
        <div class="hand">✋</div>
      </div>
    {/snippet}
    {#snippet rules()}
      <ul class="rules">
        <li>The round ends the moment someone plays their last card from hand and piles.</li>
        <li>Everyone else adds up what's left in their <b>hand and piles</b>, face-down cards too:</li>
        <li><b>Number cards</b> score their face value (1–12).</li>
        <li><b>Tap In</b> cards are <b>20</b> each, <b>Tap Out</b> cards <b>30</b> each.</li>
        <li>Tap Outs played in front of players are discarded and don't count.</li>
        <li>The game ends after the round where someone reaches <b>150</b>. <b>Lowest total wins.</b></li>
      </ul>
      <p class="fine">Type each card with + between them, or use the Tap In / Tap Out keys. Ties show as a shared win.</p>
    {/snippet}
  </RoundGame>
</div>

<style>
  .tap4 {
    --g-bg: #a50f25;
    --g-panel: #c3162f;
    --g-ink: #ffffff;
    --g-muted: #ffc9d0;
    --g-line: #e2475c;
    --g-accent: #ffd400;
    --g-accent-ink: #1a1a1a;
    --g-font: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
    --g-display: 'Bangers', Impact, sans-serif;
    --g-cell: #ffffff;
    --g-cell-ink: #1a1a1a;
    --g-cell-line: #1a1a1a;
    --g-cell-radius: 8px;
    --g-key: #ffffff;
    --g-key-ink: #1a1a1a;
    --g-key-op: #ffe680;
    --g-dock: #1a1a1a;
    --g-dock-ink: #ffffff;
    --g-bad: #c3162f;
    --g-hit: #ffd400;
    min-height: 100dvh;
    background:
      repeating-linear-gradient(135deg, rgb(255 255 255 / 4%) 0 14px, transparent 14px 28px),
      var(--g-bg);
    color: var(--g-ink);
  }
  .logo {
    font-size: 32px;
    letter-spacing: 0.06em;
    color: #fff;
    text-shadow:
      2px 2px 0 #1a1a1a,
      -1px -1px 0 #1a1a1a;
  }
  .four {
    color: var(--g-accent);
  }
  .slap {
    position: relative;
    height: 100px;
    margin: 12px auto 0;
    width: 200px;
  }
  .card {
    position: absolute;
    top: 10px;
    left: calc(30px + var(--i) * 30px);
    width: 54px;
    height: 78px;
    display: grid;
    place-items: center;
    border-radius: 8px;
    background: #fff;
    border: 3px solid #1a1a1a;
    color: #1a1a1a;
    font-family: var(--g-display);
    font-size: 30px;
    transform: rotate(calc((var(--i) - 1.5) * 6deg));
  }
  .hand {
    position: absolute;
    right: 0;
    top: -6px;
    font-size: 54px;
    transform: rotate(-20deg);
    filter: drop-shadow(2px 2px 0 #1a1a1a);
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
  :global(.tap4 .ph),
  :global(.tap4 .t),
  :global(.tap4 .big) {
    letter-spacing: 0.04em;
  }
  :global(.tap4 .cell) {
    box-shadow: 3px 3px 0 #1a1a1a;
  }
</style>
