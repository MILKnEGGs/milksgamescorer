// Finished games, kept on this device. One entry per session: finishing the same game again
// (after fixing a score) updates its entry instead of adding a second one.

import { persisted } from './persisted.svelte';
import { rank } from './rank';

import type { Player } from './players.svelte';

export type ResultRow = { playerId: string; name: string; color: string; score: number; stats?: Record<string, number> };
export type HistoryEntry = {
  id: string;
  gameId: string;
  gameName: string;
  date: number;
  lowWins: boolean;
  results: ResultRow[];
  /** Extra line for the shared text, e.g. "6 rounds". */
  note?: string;
  /** The finished sheet (players, data, options), for "Reopen to fix". */
  sheet?: { players: Player[]; data: unknown; options: unknown };
};

export const history = persisted('history', () => ({ entries: [] as HistoryEntry[] }));

export function saveResult(e: HistoryEntry) {
  const i = history.entries.findIndex((x) => x.id === e.id);
  if (i >= 0) history.entries[i] = e;
  else history.entries.unshift(e);
}

export function deleteResult(id: string) {
  history.entries = history.entries.filter((e) => e.id !== id);
}

export const winnersOf = (e: HistoryEntry) => rank(e.results, e.lowWins).filter((r) => r.place === 1);

export type PlayerStat = { name: string; color: string; played: number; wins: number; best: number };

/** Win counts per player for one game, matched by name so a re-added player still lines up. */
export function statsFor(gameId: string): PlayerStat[] {
  const map = new Map<string, PlayerStat>();
  for (const e of history.entries.filter((x) => x.gameId === gameId)) {
    const winners = new Set(winnersOf(e).map((w) => w.playerId));
    for (const r of e.results) {
      const key = r.name.toLowerCase();
      const s = map.get(key) ?? { name: r.name, color: r.color, played: 0, wins: 0, best: r.score };
      s.played++;
      if (winners.has(r.playerId)) s.wins++;
      s.best = e.lowWins ? Math.min(s.best, r.score) : Math.max(s.best, r.score);
      map.set(key, s);
    }
  }
  return [...map.values()].sort((a, b) => b.wins - a.wins || b.played - a.played);
}

export function resultText(e: HistoryEntry): string {
  const lines = [`${e.gameName} · ${new Date(e.date).toLocaleDateString()}`];
  for (const r of rank(e.results, e.lowWins)) {
    lines.push(`${r.place === 1 ? '🏆' : `${r.place}.`} ${r.name}: ${r.score}`);
  }
  if (e.note) lines.push(e.note);
  return lines.join('\n');
}
