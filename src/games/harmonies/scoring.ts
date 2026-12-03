// Harmonies scoring, for the helper calculators. The sheet itself just adds up the boxes.

export type CatId = 'animals' | 'trees' | 'mountains' | 'fields' | 'buildings' | 'water' | 'spirit';

/** Trees and mountains: 1, 3 or 7 points for a stack of height 1, 2 or 3. */
export const STACK_POINTS = [1, 3, 7] as const;
export const GROUP_POINTS = 5;

/** Side A: points for the single longest river, by its length in water tokens. */
export function riverPoints(length: number): number {
  const table = [0, 0, 2, 5, 8, 11, 15];
  if (length <= 6) return table[Math.max(0, length)];
  return 15 + (length - 6) * 4;
}

export const stackPoints = (counts: number[]) => counts.reduce((sum, n, i) => sum + n * STACK_POINTS[i], 0);
