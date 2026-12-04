import { cellTerms, cellValue } from '../../lib/cell';

/** Per-column numbers from a round sheet, for the Hall of Fame. */
export function roundStats(rounds: string[][], columns: number): Record<string, number>[] {
  const filled = rounds.filter((row) => row.some((c) => c !== ''));
  return Array.from({ length: columns }, (_, p) => {
    const cells = filled.map((row) => row[p] ?? '').filter((c) => c !== '');
    const vals = cells.map((c) => cellValue(c) ?? 0);
    return {
      rounds: filled.length,
      maxRound: vals.length ? Math.max(...vals) : 0,
      minRound: vals.length ? Math.min(...vals) : 0,
      busts: cells.filter((c) => c === 'B').length,
      // Rounds where the Flip 7 +15 key was added to the card total.
      flip7s: cells.filter((c) => c !== 'B' && cellTerms(c).length > 1 && cellTerms(c).slice(1).includes(15)).length,
      zeroRounds: cells.filter((c) => c !== 'B' && cellValue(c) === 0).length,
    };
  });
}
