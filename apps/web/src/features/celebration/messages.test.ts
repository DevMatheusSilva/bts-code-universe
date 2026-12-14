import { describe, expect, it } from 'vitest';
import { celebrationMessage, GENERAL_MESSAGES } from './messages';

describe('mensagens de comemoração', () => {
  it('prioriza o marco mais marcante', () => {
    expect(celebrationMessage([{ kind: 'first_challenge' }, { kind: 'first_medium' }])).toMatch(/médio/);
    expect(celebrationMessage([{ kind: 'level_completed', levelName: 'Debut Era' }, { kind: 'completed_5' }])).toContain('Debut Era');
  });

  it('sorteia uma mensagem geral quando não há marco', () => {
    expect(celebrationMessage([], () => 0)).toBe(GENERAL_MESSAGES[0]);
    expect(celebrationMessage([], () => 0.999)).toBe(GENERAL_MESSAGES[GENERAL_MESSAGES.length - 1]);
  });

  it('nunca atribui falas ao Jungkook ou ao BTS', () => {
    for (const m of GENERAL_MESSAGES) expect(m).not.toMatch(/(JK|Jungkook|BTS) (disse|diz|falou|está orgulhoso)/i);
  });
});
