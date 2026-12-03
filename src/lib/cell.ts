// One score-sheet box as typed on the keypad: digits, optionally several terms joined by "+"
// ("4+9+12" for three animal cards), or "B" for a Flip 7 bust. Keeping the raw text means the
// box shows exactly what was typed and can be edited later.

const MAX_TERM_DIGITS = 4;

export function cellTerms(raw: string): number[] {
  if (raw === 'B') return [0];
  return raw
    .split('+')
    .filter((t) => t !== '')
    .map(Number);
}

/** The box's points, or null when it's empty. */
export function cellValue(raw: string): number | null {
  if (raw === '') return null;
  return cellTerms(raw).reduce((a, b) => a + b, 0);
}

export const cellHasSum = (raw: string) => raw !== 'B' && cellTerms(raw).length > 1;

/**
 * Apply one keypad key. Keys: "0"–"9", "+" (start another term), "back", "clear",
 * "B" (bust), "=N" (replace with N) and "+N" (add a term worth N).
 */
export function applyKey(raw: string, key: string): string {
  if (key === 'clear') return '';
  if (key === 'B') return raw === 'B' ? '' : 'B';
  if (key === 'back') return raw === 'B' ? '' : raw.slice(0, -1);
  if (key.startsWith('=')) return key.slice(1);
  if (raw === 'B') raw = '';
  if (key === '+') return raw === '' || raw.endsWith('+') ? raw : raw + '+';
  if (key.startsWith('+')) {
    const n = key.slice(1);
    return raw === '' || raw.endsWith('+') ? raw + n : raw + '+' + n;
  }
  if (/^\d$/.test(key)) {
    const terms = raw.split('+');
    const last = terms[terms.length - 1];
    if (last === '0') terms[terms.length - 1] = key; // no leading zeros
    else if (last.length >= MAX_TERM_DIGITS) return raw;
    else terms[terms.length - 1] = last + key;
    return terms.join('+');
  }
  return raw;
}
