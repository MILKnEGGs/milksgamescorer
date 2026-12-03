// Standard competition ranking ("1, 1, 3"): tied scores share a place and a win.

export type Ranked<T> = T & { place: number };

export function rank<T extends { score: number }>(rows: T[], lowWins = false): Ranked<T>[] {
  const sorted = [...rows].sort((a, b) => (lowWins ? a.score - b.score : b.score - a.score));
  return sorted.map((r) => ({ ...r, place: 1 + sorted.filter((o) => (lowWins ? o.score < r.score : o.score > r.score)).length }));
}

/** Index (in the original order) of everyone currently in first place. */
export function leaders(scores: number[], lowWins = false): Set<number> {
  if (scores.length === 0) return new Set();
  const best = lowWins ? Math.min(...scores) : Math.max(...scores);
  return new Set(scores.flatMap((s, i) => (s === best ? [i] : [])));
}
