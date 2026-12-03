// One score-sheet box as typed on the keypad: digits, optionally several terms joined by "+"
// or "-" ("4+9+12" for three animal cards, "80-30" for a Spades set), or "B" for a Flip 7 bust.
// Keeping the raw text means the box shows exactly what was typed and can be edited later.

const MAX_TERM_DIGITS = 4;
const isOp = (c: string) => c === '+' || c === '-';

export function cellTerms(raw: string): number[] {
  if (raw === 'B') return [0];
  return (raw.match(/[+-]?\d+/g) ?? []).map(Number);
}

/** The box's points, or null when it's empty. */
export function cellValue(raw: string): number | null {
  if (raw === '') return null;
  return cellTerms(raw).reduce((a, b) => a + b, 0);
}

export const cellHasSum = (raw: string) => raw !== 'B' && cellTerms(raw).length > 1;

/** The raw text for showing under a box: "4 + 9 − 2". */
export const cellSumText = (raw: string) =>
  raw.replace(/[+-]$/, '').replace(/(\d)\+/g, '$1 + ').replace(/(\d)-/g, '$1 − ');

/**
 * Apply one keypad key. Keys: "0"–"9", "+" / "-" (start another term), "back", "clear",
 * "B" (bust), "=N" (replace with N) and "+N" (add a term worth N).
 */
export function applyKey(raw: string, key: string): string {
  if (key === 'clear') return '';
  if (key === 'B') return raw === 'B' ? '' : 'B';
  if (key === 'back') return raw === 'B' ? '' : raw.slice(0, -1);
  if (key.startsWith('=')) return key.slice(1);
  if (raw === 'B') raw = '';
  if (key === '+' || key === '-') {
    if (raw === '' || raw === '-') return key === '-' ? '-' : '';
    if (isOp(raw[raw.length - 1])) return raw.slice(0, -1) + key;
    return raw + key;
  }
  if (key.startsWith('+')) {
    const n = key.slice(1);
    return raw === '' || isOp(raw[raw.length - 1]) ? raw + n : raw + '+' + n;
  }
  if (/^\d$/.test(key)) {
    const cut = Math.max(raw.lastIndexOf('+'), raw.lastIndexOf('-')) + 1;
    const last = raw.slice(cut);
    if (last === '0') return raw.slice(0, cut) + key; // no leading zeros
    if (last.length >= MAX_TERM_DIGITS) return raw;
    return raw + key;
  }
  return raw;
}
