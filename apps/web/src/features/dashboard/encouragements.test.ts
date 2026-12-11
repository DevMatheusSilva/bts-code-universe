import { describe, expect, it } from 'vitest';
import { ENCOURAGEMENTS, encouragementFor } from './encouragements';

describe('mensagens de incentivo', () => {
  it('é estável dentro do mesmo dia e varia entre dias', () => {
    const morning = new Date('2026-12-11T08:00:00Z');
    const evening = new Date('2026-12-11T20:00:00Z');
    const tomorrow = new Date('2026-12-12T08:00:00Z');
    expect(encouragementFor(morning)).toBe(encouragementFor(evening));
    expect(encouragementFor(tomorrow)).not.toBe(encouragementFor(morning));
    expect(ENCOURAGEMENTS).toContain(encouragementFor(morning));
  });
});
