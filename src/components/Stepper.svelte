<script lang="ts">
  let { value = $bindable(), min = 0, max = 999, step = 1, label }: { value: number; min?: number; max?: number; step?: number; label: string } = $props();
  const set = (v: number) => (value = Math.max(min, Math.min(max, v)));
</script>

<div class="step" role="group" aria-label={label}>
  <button aria-label="Less" disabled={value <= min} onclick={() => set(value - step)}>−</button>
  <span class="v">{value}</span>
  <button aria-label="More" disabled={value >= max} onclick={() => set(value + step)}>+</button>
</div>

<style>
  .step {
    display: inline-flex;
    align-items: center;
    flex: none;
    border-radius: 12px;
    background: var(--g-bg);
    border: 2px solid var(--g-line);
  }
  button {
    width: 40px;
    height: 38px;
    font-size: 22px;
    font-weight: 700;
  }
  button:disabled {
    opacity: 0.3;
  }
  .v {
    min-width: 44px;
    text-align: center;
    font-family: var(--g-display);
    font-weight: 700;
    font-size: 19px;
  }
</style>
