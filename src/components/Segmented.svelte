<script lang="ts" generics="T extends string | number | boolean">
  let { value = $bindable(), options, label }: { value: T; options: { value: T; label: string }[]; label: string } = $props();
</script>

<div class="seg" role="radiogroup" aria-label={label}>
  {#each options as o (String(o.value))}
    <button role="radio" aria-checked={value === o.value} class:on={value === o.value} onclick={() => (value = o.value)}>{o.label}</button>
  {/each}
</div>

<style>
  .seg {
    display: inline-flex;
    flex: none;
    padding: 3px;
    border-radius: 12px;
    background: var(--g-bg);
    border: 2px solid var(--g-line);
  }
  button {
    padding: 7px 12px;
    border-radius: 9px;
    font-weight: 700;
    font-size: 15px;
    color: var(--g-muted);
  }
  .on {
    background: var(--g-accent);
    color: var(--g-accent-ink);
  }
</style>
