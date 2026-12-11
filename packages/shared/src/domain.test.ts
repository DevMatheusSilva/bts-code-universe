import { describe, expect, it } from 'vitest';
import { LEVELS, TOTAL_CHALLENGES } from './domain.js';

describe('contrato de níveis', () => {
  it('tem exatamente 100 desafios distribuídos 20/25/25/20/10', () => {
    expect(TOTAL_CHALLENGES).toBe(100);
    expect(LEVELS.map((l) => l.totalChallenges)).toEqual([20, 25, 25, 20, 10]);
  });

  it('tem ordem sequencial e slugs únicos', () => {
    expect(LEVELS.map((l) => l.order)).toEqual([1, 2, 3, 4, 5]);
    expect(new Set(LEVELS.map((l) => l.slug)).size).toBe(5);
  });
});
