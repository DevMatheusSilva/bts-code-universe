import { describe, expect, it } from 'vitest';
import { computeStreak, pickNext } from './progress.service';

describe('computeStreak', () => {
  it('conta dias seguidos terminando hoje', () => {
    expect(computeStreak(new Set(['2026-12-12', '2026-12-13', '2026-12-14']), '2026-12-14')).toBe(3);
  });
  it('aceita sequência terminando ontem', () => {
    expect(computeStreak(new Set(['2026-12-12', '2026-12-13']), '2026-12-14')).toBe(2);
  });
  it('zera quando o último dia foi anteontem', () => {
    expect(computeStreak(new Set(['2026-12-12']), '2026-12-14')).toBe(0);
  });
  it('atravessa a virada de mês', () => {
    expect(computeStreak(new Set(['2026-11-30', '2026-12-01']), '2026-12-01')).toBe(2);
  });
});

describe('pickNext', () => {
  const list = [1, 2, 3, 4].map((n) => ({ id: `c${n}`, number: n }));
  const done = (...ids: number[]) => new Map(ids.map((n) => [`c${n}`, { status: 'completed' as const, attempts: 1, completedAt: new Date() }]));

  it('recomenda o primeiro não concluído', () => {
    expect(pickNext(list, done(1, 3))?.number).toBe(2);
  });
  it('depois de um desafio, segue em frente e volta ao início se preciso', () => {
    expect(pickNext(list, done(1), 2)?.number).toBe(3);
    expect(pickNext(list, done(3, 4), 4)?.number).toBe(1);
  });
  it('não recomenda nada quando tudo está concluído', () => {
    expect(pickNext(list, done(1, 2, 3, 4))).toBeNull();
  });
});
