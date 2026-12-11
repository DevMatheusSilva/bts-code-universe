import { describe, expect, it } from 'vitest';
import { validateAll } from './lib/validate-lib.js';

/** Executa a validação completa do banco real de desafios como parte de `pnpm test`. */
describe('banco de desafios', () => {
  it('todos os desafios publicados passam na validação', async () => {
    const report = await validateAll();
    const problems = [
      ...report.globalErrors,
      ...report.challenges.flatMap((c) => c.errors.map((e) => `${c.slug ?? c.dir}: ${e}`)),
    ];
    expect(problems).toEqual([]);
    expect(report.challenges.length).toBeGreaterThan(0);
  }, 600_000);
});
