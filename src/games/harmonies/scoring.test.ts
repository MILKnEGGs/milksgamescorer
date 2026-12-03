import { describe, expect, it } from 'vitest';
import { riverPoints, stackPoints } from './scoring';

describe('harmonies', () => {
  it('scores rivers', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8].map(riverPoints)).toEqual([0, 0, 2, 5, 8, 11, 15, 19, 23]);
  });
  it('scores stacks', () => {
    expect(stackPoints([2, 1, 1])).toBe(12);
  });
});
