import { describe, expect, it } from 'vitest';
import { roundStats } from './stats';

describe('roundStats', () => {
  it('counts busts, flip 7s and zero rounds', () => {
    const s = roundStats([['45', 'B'], ['8+15', '0'], ['-10', '20'], ['', '']], 2);
    expect(s[0]).toMatchObject({ rounds: 3, maxRound: 45, minRound: -10, flip7s: 1, busts: 0 });
    expect(s[1]).toMatchObject({ busts: 1, zeroRounds: 1, maxRound: 20 });
  });
});
