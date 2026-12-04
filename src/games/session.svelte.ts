// The game in progress for one module: its players, its sheet data and an undo stack, saved
// in localStorage so a phone going to sleep (or the app closing) never loses a game.

import { persisted, PREFIX, uid } from '../lib/persisted.svelte';
import type { Player } from '../lib/players.svelte';
import { saveResult, type HistoryEntry } from '../lib/history.svelte';

export type Session<D> = {
  id: string;
  players: Player[];
  startedAt: number;
  data: D;
  finishedAt?: number;
};

export type GameStore<D, O> = {
  session: Session<D> | null;
  options: O;
  /** Player ids from the last game, preselected next time. */
  lastPlayers: string[];
  undo: string[];
};

const UNDO_LIMIT = 40;

// One live store per game, so a game's wrapper and the shared sheet inside it see the same state.
const stores = new Map<string, unknown>();

export function gameStore<D, O extends object>(gameId: string, defaults: O): GameStore<D, O> {
  const cached = stores.get(gameId);
  if (cached) return cached as GameStore<D, O>;
  const store = persisted<GameStore<D, O>>(
    `game:${gameId}`,
    () => ({ session: null, options: { ...defaults }, lastPlayers: [], undo: [] }),
    (v) => ({ ...v, options: { ...defaults, ...v.options } }),
  );
  stores.set(gameId, store);
  return store;
}

export function hasSession(gameId: string): boolean {
  try {
    return !!JSON.parse(localStorage.getItem(`${PREFIX}game:${gameId}`) ?? '{}').session;
  } catch {
    return false;
  }
}

/** `players` are the sheet's columns; `seatIds` (the saved players picked) default to their ids. */
export function startSession<D, O>(store: GameStore<D, O>, players: Player[], data: D, seatIds?: string[]) {
  store.session = { id: uid(), players: players.map((p) => ({ ...p })), startedAt: Date.now(), data };
  store.lastPlayers = seatIds ?? players.map((p) => p.id);
  store.undo = [];
}

/** Load a finished game back onto the sheet. Finishing it again updates the same history entry. */
export function reopenSession<D, O>(store: GameStore<D, O>, entry: HistoryEntry): boolean {
  const sheet = entry.sheet;
  if (!sheet) return false;
  store.options = { ...store.options, ...(sheet.options as O) };
  store.session = { id: entry.id, players: sheet.players.map((p) => ({ ...p })), startedAt: entry.date, data: JSON.parse(JSON.stringify(sheet.data)) as D };
  store.undo = [];
  return true;
}

/** Remember the sheet as it is now, before a change. */
export function checkpoint<D, O>(store: GameStore<D, O>) {
  if (!store.session) return;
  store.undo.push(JSON.stringify(store.session.data));
  if (store.undo.length > UNDO_LIMIT) store.undo.splice(0, store.undo.length - UNDO_LIMIT);
}

export function undo<D, O>(store: GameStore<D, O>) {
  const snap = store.undo.pop();
  if (snap && store.session) store.session.data = JSON.parse(snap);
}

export function finishSession<D, O>(
  store: GameStore<D, O>,
  game: { id: string; name: string; lowWins: boolean },
  scores: number[],
  note?: string,
  /** Per-column numbers for the Hall of Fame, e.g. { trees: 14, animalCards: 3 }. */
  stats?: Record<string, number>[],
): HistoryEntry | null {
  const s = store.session;
  if (!s) return null;
  s.finishedAt ??= Date.now();
  const entry: HistoryEntry = {
    id: s.id,
    gameId: game.id,
    gameName: game.name,
    date: s.startedAt,
    lowWins: game.lowWins,
    note,
    results: s.players.map((p, i) => ({ playerId: p.id, name: p.name, color: p.color, score: scores[i] ?? 0, stats: stats?.[i] })),
    // The whole sheet, so the game can be reopened later to fix a mistake.
    sheet: { players: $state.snapshot(s.players), data: $state.snapshot(s.data), options: $state.snapshot(store.options) },
  };
  saveResult(entry);
  return entry;
}
