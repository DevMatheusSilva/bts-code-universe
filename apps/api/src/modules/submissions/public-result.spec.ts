import type { EvaluationResult } from '@bts/challenges';
import { describe, expect, it } from 'vitest';
import { exceptionType, toPublicResult } from './public-result';

const cases = [
  { args: { nums: [1, 2] }, hidden: false },
  { args: { nums: [9, 9, 9] }, hidden: true },
  { args: { nums: [7] }, hidden: true },
];

const evaluation: EvaluationResult = {
  status: 'wrong_answer',
  passed: 1,
  total: 3,
  providerFailure: false,
  timeMs: 5,
  tests: [
    { index: 0, verdict: 'passed', actual: 3, expected: 3, stdout: 'debug' },
    { index: 1, verdict: 'wrong_answer', actual: 26, expected: 27, stdout: 'SEGREDO [9, 9, 9]' },
    { index: 2, verdict: 'runtime_error', expected: 7, message: 'Traceback...\nValueError: [7] vazou', stderr: '[7]' },
  ],
};

describe('toPublicResult', () => {
  const view = toPublicResult('submit', evaluation, cases);

  it('mostra tudo dos exemplos', () => {
    expect(view.tests[0]).toMatchObject({ hidden: false, args: { nums: [1, 2] }, expected: 3, actual: 3, stdout: 'debug' });
  });

  it('nunca expõe entrada, esperado, obtido, prints ou mensagem livre de testes ocultos', () => {
    const hidden = JSON.stringify(view.tests.slice(1));
    expect(hidden).not.toMatch(/9, 9|27|26|SEGREDO|vazou|\[7\]/);
    expect(view.tests[1]).toEqual({ index: 1, hidden: true, verdict: 'wrong_answer' });
    expect(view.tests[2]!.message).toContain('ValueError');
  });

  it('esconde mensagens livres de erros de carga no submit', () => {
    const crashed = toPublicResult('submit', {
      ...evaluation, status: 'runtime_error', passed: 0, tests: [],
      setupError: { message: 'Traceback\nException: {"tests": [[9, 9, 9]]}' },
    }, cases);
    expect(crashed.setupError?.message).not.toContain('9, 9');
    expect(crashed.setupError?.message).toContain('Exception');
  });

  it('mantém mensagens de sintaxe (independentes das entradas)', () => {
    const syntax = toPublicResult('submit', {
      ...evaluation, status: 'compilation_error', passed: 0, tests: [],
      setupError: { message: 'SyntaxError: invalid syntax', line: 3 },
    }, cases);
    expect(syntax.setupError).toEqual({ message: 'SyntaxError: invalid syntax', line: 3 });
  });

  it('extrai o tipo da exceção com segurança', () => {
    expect(exceptionType('Traceback\n  File "solution.py"\nKeyError: \'x\'')).toBe('KeyError');
    expect(exceptionType('RecursionError: maximum\n\nDica: a recursão foi fundo demais.')).toBe('RecursionError');
    expect(exceptionType('qualquer coisa com espaço')).toBeNull();
  });
});
