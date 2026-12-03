import { describe, expect, it } from 'vitest';
import { applyKey, cellValue } from './cell';

const type = (keys: string[], start = '') => keys.reduce(applyKey, start);

describe('cell', () => {
  it('sums terms', () => {
    expect(cellValue(type(['4', '+', '9', '+', '1', '2']))).toBe(25);
    expect(cellValue('')).toBeNull();
    expect(cellValue('0')).toBe(0);
    expect(cellValue('7+')).toBe(7);
  });
  it('edits sensibly', () => {
    expect(type(['0', '5'])).toBe('5');
    expect(type(['+', '+'])).toBe('');
    expect(type(['3', '+', '+'])).toBe('3+');
    expect(type(['3', '+', 'back', 'back'])).toBe('');
    expect(type(['1', '2', '3', '4', '5'])).toBe('1234');
  });
  it('handles bust and quick terms', () => {
    expect(cellValue(type(['B']))).toBe(0);
    expect(type(['B', '5'])).toBe('5');
    expect(type(['8', '+15'])).toBe('8+15');
    expect(type(['+20', '+30'])).toBe('20+30');
    expect(type(['9', '=14'])).toBe('14');
  });
});

describe('minus', () => {
  it('subtracts and goes negative', () => {
    expect(cellValue(type(['-', '4', '0']))).toBe(-40);
    expect(cellValue(type(['8', '0', '-', '3', '0']))).toBe(50);
    expect(type(['3', '-', '+'])).toBe('3+');
    expect(type(['-', '+'])).toBe('');
    expect(type(['9', '-', '0', '5'])).toBe('9-5');
    expect(cellValue('5-')).toBe(5);
  });
});
