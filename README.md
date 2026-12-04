# Milk's Game Scorer

Offline score sheets for board and card games, each drawn to look like its game. Everyone
is scored on one screen, from a phone or a small tablet.

- **Harmonies**: an end-of-game score pad (animal cards, trees, mountains, fields, buildings,
  water, optional spirits). Quick keys for tree and mountain heights, a river-length lookup,
  and island/field/building ×5.
- **Flip 7**: round totals to an adjustable target (200), with BUST and Flip 7 +15 keys. Highest wins.
- **Tap 4**: penalty points each round to an adjustable target (150), with Tap In +20 and Tap Out +30 keys. Lowest wins.
- **Card Game**: any game scored in rounds (Euchre, Spades, Hearts, Rummy 500 presets, or type a name).
  Players or partnership teams, any target or none, highest or lowest wins, and a minus key. Each name
  keeps its own history.

Shared features: a dashboard per game with a Hall of Fame and its past games (reopen to fix, or delete), saved players, a game in progress that survives closing the app, undo and
editing any box, a scoring cheat sheet, the screen kept awake, copyable results, and history
with win counts per player. All data stays in the browser's localStorage.

## Adding a game

Make a folder in `src/games/<id>/` with a full-screen Svelte component (prop `onexit`) and
list it in `src/games/registry.ts`. Round-by-round games can wrap `rounds/RoundGame.svelte`
and pass their own colours (`--g-*` CSS variables), keypad keys, logo and rules.

## Develop

```powershell
npm.cmd install
npm.cmd run dev
```

`npm.cmd run build` type-checks and builds to `dist`. Pushing to `main` deploys to GitHub Pages.
