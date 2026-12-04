// Hall of Fame: records worked out from finished games every time they're shown, so deleting
// or fixing a game updates every record by itself. Ties are shared.

import type { HistoryEntry, ResultRow } from './history.svelte';
import { rank } from './rank';

export type GameRow = { entry: HistoryEntry; row: ResultRow; won: boolean };

export type RecordDef = {
  id: string;
  label: string;
  emoji: string;
  best: 'high' | 'low';
  /** Shown after the value, e.g. " rounds". */
  unit?: string;
  /** Shown on the game's dashboard, not only in the full Hall of Fame. */
  highlight?: boolean;
  /** Values below this don't count (e.g. "most busts" needs at least 1). */
  min?: number;
} & (
  | { kind: 'player'; value: (g: GameRow) => number | null | undefined }
  | { kind: 'game'; value: (entry: HistoryEntry) => number | null | undefined } // credited to the winners
  | { kind: 'career'; value: (games: GameRow[]) => number } // per player, over all their games
);

export type Holder = { name: string; color: string; date?: number };
export type RecordResult = { def: RecordDef; value: number; holders: Holder[] };

const winnersOf = (e: HistoryEntry) => new Set(rank(e.results, e.lowWins).filter((r) => r.place === 1).map((r) => r.playerId));

export function computeRecords(defs: RecordDef[], entries: HistoryEntry[]): RecordResult[] {
  const sorted = [...entries].sort((a, b) => a.date - b.date);
  const rows: GameRow[] = sorted.flatMap((entry) => {
    const winners = winnersOf(entry);
    return entry.results.map((row) => ({ entry, row, won: winners.has(row.playerId) }));
  });
  const byPlayer = new Map<string, GameRow[]>();
  for (const g of rows) {
    const key = g.row.name.toLowerCase();
    byPlayer.set(key, [...(byPlayer.get(key) ?? []), g]);
  }

  const out: RecordResult[] = [];
  for (const def of defs) {
    const cands: { value: number; holder: Holder }[] = [];
    const add = (value: number | null | undefined, holder: Holder) => {
      if (value == null || Number.isNaN(value) || (def.min !== undefined && value < def.min)) return;
      cands.push({ value, holder });
    };
    if (def.kind === 'player') {
      for (const g of rows) add(def.value(g), { name: g.row.name, color: g.row.color, date: g.entry.date });
    } else if (def.kind === 'game') {
      for (const g of rows) if (g.won) add(def.value(g.entry), { name: g.row.name, color: g.row.color, date: g.entry.date });
    } else {
      for (const games of byPlayer.values()) {
        const last = games[games.length - 1].row;
        add(def.value(games), { name: last.name, color: last.color });
      }
    }
    if (!cands.length) continue;
    const value = def.best === 'high' ? Math.max(...cands.map((c) => c.value)) : Math.min(...cands.map((c) => c.value));
    const seen = new Set<string>();
    const holders = cands
      .filter((c) => c.value === value)
      .filter((c) => !seen.has(c.holder.name.toLowerCase()) && seen.add(c.holder.name.toLowerCase()));
    out.push({ def, value, holders: holders.map((c) => c.holder) });
  }
  return out;
}

/** Gap between the winner and the next player, or null with fewer than two players. */
function margin(e: HistoryEntry): number | null {
  const r = rank(e.results, e.lowWins);
  return r.length < 2 ? null : Math.abs(r[0].score - r[1].score);
}

function longestStreak(games: GameRow[]): number {
  let best = 0;
  let run = 0;
  for (const g of games) {
    run = g.won ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}

/** Records every game has. Low-scoring games highlight the lowest score instead of the highest. */
export function commonRecords(lowWins: boolean): RecordDef[] {
  return [
    { id: 'high', kind: 'player', label: 'Highest score', emoji: '🏔️', best: 'high', highlight: !lowWins, value: (g) => g.row.score },
    { id: 'low', kind: 'player', label: 'Lowest score', emoji: '🪨', best: 'low', highlight: lowWins, value: (g) => g.row.score },
    { id: 'wins', kind: 'career', label: 'Most wins', emoji: '🏆', best: 'high', highlight: true, min: 1, value: (gs) => gs.filter((g) => g.won).length },
    { id: 'streak', kind: 'career', label: 'Longest win streak', emoji: '🔥', best: 'high', min: 2, unit: ' in a row', value: longestStreak },
    { id: 'margin', kind: 'game', label: 'Biggest win', emoji: '💪', best: 'high', min: 1, unit: ' pts', value: margin },
    { id: 'closest', kind: 'game', label: 'Closest game', emoji: '😬', best: 'low', unit: ' pts', value: margin },
    { id: 'played', kind: 'career', label: 'Most games played', emoji: '🎲', best: 'high', min: 1, value: (gs) => gs.length },
  ];
}

export const stat = (key: string) => (g: GameRow) => g.row.stats?.[key];
