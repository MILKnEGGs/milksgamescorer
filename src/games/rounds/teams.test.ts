import { describe, expect, it } from 'vitest';
import { pairTeams } from './teams';

describe('teams', () => {
  it('pairs across the table', () => {
    const p = ['A', 'B', 'C', 'D'].map((n) => ({ id: n, name: n, color: '#000' }));
    expect(pairTeams(p).map((t) => t.name)).toEqual(['A & C', 'B & D']);
  });
});
