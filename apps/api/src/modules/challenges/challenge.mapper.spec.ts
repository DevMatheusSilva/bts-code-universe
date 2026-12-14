import { describe, expect, it } from 'vitest';
import { plainSummary, topicRef } from './challenge.mapper';

describe('challenge.mapper', () => {
  it('resume o primeiro parágrafo sem markdown', () => {
    expect(plainSummary('Você recebe **duas** listas: `a` e `b`.\n\nOutro parágrafo.')).toBe('Você recebe duas listas: a e b.');
  });
  it('corta resumos longos em palavra inteira', () => {
    const s = plainSummary('palavra '.repeat(60));
    expect(s.length).toBeLessThanOrEqual(181);
    expect(s.endsWith('…')).toBe(true);
    expect(s).not.toMatch(/palavr…$/);
  });
  it('traduz tópicos conhecidos', () => {
    expect(topicRef('hash-maps')).toEqual({ id: 'hash-maps', label: 'Hash Maps' });
    expect(topicRef('desconhecido')).toEqual({ id: 'desconhecido', label: 'desconhecido' });
  });
});
