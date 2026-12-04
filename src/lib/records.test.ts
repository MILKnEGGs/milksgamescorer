import { describe, expect, it } from 'vitest';
import type { HistoryEntry } from './history.svelte';
import { commonRecords, computeRecords, stat, type RecordDef } from './records';

const game = (id: string, date: number, scores: Record<string, number>, lowWins = false): HistoryEntry => ({
  id, gameId: 'g', gameName: 'G', date, lowWins,
  results: Object.entries(scores).map(([name, score]) => ({ playerId: name, name, color: '#000', score, stats: { trees: score / 10 } })),
});

describe('records', () => {
  const entries = [game('1', 1, { A: 50, B: 40 }), game('2', 2, { A: 60, B: 61 }), game('3', 3, { A: 70, B: 30 }), game('4', 4, { A: 80, B: 20 })];
  const byId = (id: string) => computeRecords(commonRecords(false), entries).find((r) => r.def.id === id)!;

  it('finds high, low, wins and streaks', () => {
    expect(byId('high')).toMatchObject({ value: 80, holders: [{ name: 'A' }] });
    expect(byId('low')).toMatchObject({ value: 20, holders: [{ name: 'B' }] });
    expect(byId('wins')).toMatchObject({ value: 3, holders: [{ name: 'A' }] });
    expect(byId('streak').value).toBe(2);
    expect(byId('margin')).toMatchObject({ value: 60, holders: [{ name: 'A' }] });
    expect(byId('closest')).toMatchObject({ value: 1, holders: [{ name: 'B' }] });
  });
  it('shares ties and reads stats', () => {
    const def: RecordDef = { id: 't', kind: 'player', label: 'Trees', emoji: '', best: 'high', value: stat('trees') };
    const r = computeRecords([def], [game('1', 1, { A: 50, B: 50 })])[0];
    expect(r.value).toBe(5);
    expect(r.holders.map((h) => h.name)).toEqual(['A', 'B']);
  });
});
