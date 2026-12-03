<script lang="ts">
  // Docked number pad for the score sheets. Big keys for thumbs, no phone keyboard popping
  // up over the sheet, and Next walks straight through the boxes in order.
  import type { Snippet } from 'svelte';
  import { cellHasSum, cellValue } from '../lib/cell';

  let {
    label,
    sublabel = '',
    raw,
    onkey,
    onprev,
    onnext,
    onclose,
    nextLabel = 'Next',
    canPrev = true,
    extra,
  }: {
    label: string;
    sublabel?: string;
    raw: string;
    onkey: (key: string) => void;
    onprev: () => void;
    onnext: () => void;
    onclose: () => void;
    nextLabel?: string;
    canPrev?: boolean;
    extra?: Snippet;
  } = $props();

  const shown = $derived(raw === 'B' ? 'BUST' : raw === '' ? '—' : raw);
  const total = $derived(cellHasSum(raw) ? cellValue(raw) : null);
</script>

<div class="dock">
  <div class="top">
    <div class="who">
      <span class="label">{label}</span>
      {#if sublabel}<span class="sub">{sublabel}</span>{/if}
    </div>
    <div class="value" class:bust={raw === 'B'}>
      {shown}{#if total !== null}<span class="eq"> = {total}</span>{/if}
    </div>
    <button class="close" aria-label="Hide keypad" onclick={onclose}>⌄</button>
  </div>
  {#if extra}<div class="extra">{@render extra()}</div>{/if}
  <div class="keys">
    {#each ['7', '8', '9'] as k (k)}<button onclick={() => onkey(k)}>{k}</button>{/each}
    <button class="op" aria-label="Delete" onclick={() => onkey('back')}>⌫</button>
    {#each ['4', '5', '6'] as k (k)}<button onclick={() => onkey(k)}>{k}</button>{/each}
    <button class="op" aria-label="Add another number" onclick={() => onkey('+')}>+</button>
    {#each ['1', '2', '3'] as k (k)}<button onclick={() => onkey(k)}>{k}</button>{/each}
    <button class="op" aria-label="Clear box" onclick={() => onkey('clear')}>C</button>
    <button class="op" disabled={!canPrev} aria-label="Previous box" onclick={onprev}>◀</button>
    <button onclick={() => onkey('0')}>0</button>
    <button class="next" onclick={onnext}>{nextLabel} ▶</button>
  </div>
</div>

<style>
  .dock {
    flex: none;
    padding: 8px 10px calc(env(safe-area-inset-bottom) + 10px);
    background: var(--g-dock);
    color: var(--g-dock-ink, var(--g-ink));
    font-family: var(--g-font);
    box-shadow: 0 -6px 24px rgb(0 0 0 / 25%);
    user-select: none;
    -webkit-user-select: none;
  }
  .top {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    padding: 0 2px 6px;
  }
  .who {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    line-height: 1.15;
  }
  .label {
    font-weight: 700;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .sub {
    font-size: 13px;
    opacity: 0.75;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .value {
    font-family: var(--g-display);
    font-size: 28px;
    font-weight: 700;
    white-space: nowrap;
    max-width: 55%;
    overflow: hidden;
    text-overflow: ellipsis;
    text-align: right;
  }
  .value.bust {
    color: var(--g-bad, #e53935);
  }
  .eq {
    opacity: 0.7;
    font-size: 22px;
  }
  .close {
    width: 40px;
    height: 40px;
    font-size: 22px;
    border-radius: 50%;
    background: var(--g-key);
    color: var(--g-key-ink);
  }
  .extra {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    margin-bottom: 6px;
  }
  .keys {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 6px;
  }
  .keys button {
    height: clamp(42px, 6.5dvh, 56px);
    border-radius: 12px;
    background: var(--g-key);
    color: var(--g-key-ink);
    font-family: var(--g-display);
    font-size: 24px;
    font-weight: 700;
    box-shadow: 0 2px 0 rgb(0 0 0 / 22%);
  }
  .keys button:active {
    transform: translateY(1px);
    box-shadow: none;
    filter: brightness(0.92);
  }
  .keys .op {
    background: var(--g-key-op, var(--g-key));
    font-size: 20px;
  }
  .keys button:disabled {
    opacity: 0.35;
  }
  .keys .next {
    grid-column: span 2;
    background: var(--g-accent);
    color: var(--g-accent-ink);
    font-size: 20px;
  }
  :global(.extra > button) {
    flex: 1;
    min-width: 0;
    height: 40px;
    padding: 0 8px;
    border-radius: 10px;
    background: var(--g-key-op, var(--g-key));
    color: var(--g-key-ink);
    font-weight: 700;
    font-size: 15px;
    white-space: nowrap;
  }
</style>
