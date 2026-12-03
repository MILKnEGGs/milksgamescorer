<script lang="ts">
  import { registerSW } from 'virtual:pwa-register';
  import { GAMES, gameById } from './games/registry';
  import { hasSession } from './games/session.svelte';
  import History from './pages/History.svelte';
  import Players from './pages/Players.svelte';

  let updateReady = $state(false);
  const updateSW = registerSW({
    onNeedRefresh: () => (updateReady = true),
    onRegisteredSW(_url, registration) {
      if (registration) setInterval(() => registration.update().catch(() => {}), 60 * 60 * 1000);
    },
  });

  // Routes: "#/" home, "#/g/<game id>", "#/history", "#/players".
  let hash = $state(location.hash);
  $effect(() => {
    const onHash = () => (hash = location.hash);
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  });
  const game = $derived(gameById(hash.match(/^#\/g\/([\w-]+)/)?.[1] ?? ''));
  const page = $derived(hash.startsWith('#/history') ? 'history' : hash.startsWith('#/players') ? 'players' : null);

  function exit() {
    if (history.length > 1 && history.state?.fromHome) history.back();
    else location.hash = '#/';
  }
  function go(path: string) {
    history.pushState({ fromHome: true }, '', path);
    hash = location.hash;
    scrollTo(0, 0);
  }
</script>

{#if game}
  {#key game.id}
    {#await game.load() then mod}
      <mod.default onexit={exit} />
    {/await}
  {/key}
{:else if page === 'history'}
  <History onexit={exit} />
{:else if page === 'players'}
  <Players onexit={exit} />
{:else}
  <main class="home">
    <header>
      <h1>Milk's Game Scorer</h1>
      <p class="sub">End-of-game score sheets. Everyone on one screen, works offline.</p>
    </header>

    <div class="games">
      {#each GAMES as g (g.id)}
        {@const live = hasSession(g.id)}
        <button class="game" style:--bg={g.bg} style:--ink={g.ink} onclick={() => go(`#/g/${g.id}`)}>
          <span class="emoji" aria-hidden="true">{g.emoji}</span>
          <span class="text">
            <span class="name">{g.name} {#if live}<span class="live">In progress</span>{/if}</span>
            <span class="blurb">{g.blurb}</span>
            <span class="pc">{g.players}</span>
          </span>
        </button>
      {/each}
    </div>

    <nav>
      <button onclick={() => go('#/history')}>📜 History & wins</button>
      <button onclick={() => go('#/players')}>👥 Players</button>
    </nav>

    <footer>
      <p>Tip: on iPhone, open this in Safari and use Share → Add to Home Screen.</p>
      <p class="ver">v{__APP_VERSION__} · Scores stay on this device. · <a href="https://milkneggs.github.io/pitch/milksgamescorer.html" target="_blank" rel="noopener">See what it does</a></p>
    </footer>
  </main>
{/if}

{#if updateReady}
  <div class="update">
    <span>A new version is ready.</span>
    <button onclick={() => updateSW(true)}>Update</button>
    <button class="ghost" onclick={() => (updateReady = false)}>Later</button>
  </div>
{/if}

<style>
  .home {
    max-width: 640px;
    margin: 0 auto;
    padding: calc(env(safe-area-inset-top) + 28px) 16px calc(env(safe-area-inset-bottom) + 24px);
  }
  h1 {
    margin: 0;
    font-size: 30px;
    letter-spacing: -0.02em;
  }
  .sub {
    margin: 4px 0 0;
    color: var(--muted);
  }
  .games {
    display: grid;
    gap: 12px;
    margin-top: 22px;
  }
  .game {
    display: flex;
    gap: 14px;
    align-items: center;
    text-align: left;
    padding: 16px;
    border-radius: var(--radius);
    background: var(--bg);
    color: var(--ink);
    box-shadow: 0 4px 14px rgb(0 0 0 / 35%);
  }
  .game:active {
    transform: scale(0.99);
  }
  .emoji {
    font-size: 38px;
    line-height: 1;
  }
  .text {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .name {
    font-weight: 800;
    font-size: 20px;
  }
  .live {
    margin-left: 6px;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 12px;
    vertical-align: middle;
    background: var(--ink);
    color: var(--bg);
  }
  .blurb {
    font-size: 14px;
    opacity: 0.85;
  }
  .pc {
    font-size: 12px;
    font-weight: 700;
    opacity: 0.7;
  }
  nav {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-top: 18px;
  }
  nav button {
    padding: 14px;
    border-radius: var(--radius);
    background: var(--surface);
    border: 1px solid var(--border);
    font-weight: 700;
  }
  footer {
    margin-top: 32px;
    color: var(--muted);
    font-size: 13px;
  }
  .ver {
    opacity: 0.6;
  }
  .update {
    position: fixed;
    left: 50%;
    bottom: calc(env(safe-area-inset-bottom) + 16px);
    transform: translateX(-50%);
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 10px 12px 10px 16px;
    border-radius: 999px;
    background: var(--text);
    color: var(--bg);
    z-index: 100;
    white-space: nowrap;
  }
  .update button {
    padding: 6px 12px;
    border-radius: 999px;
    background: var(--bg);
    color: var(--text);
    font-weight: 600;
  }
  .update .ghost {
    background: transparent;
    color: var(--bg);
  }
</style>
