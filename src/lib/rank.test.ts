import { describe, expect, it } from 'vitest';
import { leaders, rank } from './rank';

describe('rank', () => {
  it('shares places on ties', () => {
    const r = rank([{ score: 10 }, { score: 30 }, { score: 30 }, { score: 5 }]);
    expect(r.map((x) => [x.score, x.place])).toEqual([[30, 1], [30, 1], [10, 3], [5, 4]]);
  });
  it('supports low wins', () => {
    expect(rank([{ score: 40 }, { score: 12 }], true)[0].score).toBe(12);
    expect([...leaders([3, 9, 9], false)]).toEqual([1, 2]);
    expect([...leaders([3, 9, 3], true)]).toEqual([0, 2]);
  });
});
