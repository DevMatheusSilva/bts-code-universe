import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { validateAll } from './validate-lib.js';

const baseSpec = {
  number: 1,
  slug: 'teste-de-fixture',
  title: 'Fixture do Validador',
  level: 'debut',
  difficulty: 'easy',
  primaryTopic: 'arrays',
  secondaryTopics: [],
  mechanic: 'fixture-sum',
  story: 'O RM precisa somar números para uma fixture de teste. '.repeat(3),
  statement: 'Retorne a soma de todos os números da lista recebida como entrada.',
  inputDescription: 'Uma lista de inteiros.',
  outputDescription: 'A soma dos inteiros.',
  constraints: ['0 ≤ n ≤ 100'],
  learningObjectives: ['Somar elementos de uma lista.'],
  examples: [
    { args: { nums: [1, 2] }, output: 3, explanation: 'Um mais dois é três.' },
    { args: { nums: [] }, output: 0, explanation: 'Lista vazia soma zero.' },
  ],
  hints: ['Use um laço para percorrer.', 'Acumule numa variável.', 'Ou use a função sum.'],
  signature: { functionName: 'total', params: [{ name: 'nums', type: 'list[int]' }], returnType: 'int' },
  solutionExplanation: 'Percorremos a lista acumulando a soma numa variável; cada elemento é visitado uma vez. '.repeat(2),
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
};
const hidden = [[5], [1, 1], [-3, 3], [10, 20, 30], [7]].map((nums) => ({ args: { nums }, output: nums.reduce((a, b) => a + b, 0) }));

let root: string;
function fixture(overrides: Record<string, unknown> = {}, files: Record<string, string> = {}) {
  root = mkdtempSync(join(tmpdir(), 'bts-content-'));
  const spec = { ...baseSpec, ...overrides };
  const dir = join(root, '01-debut', `${String(spec.number).padStart(3, '0')}-${spec.slug}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'challenge.ts'), `export default ${JSON.stringify(spec)};\n`);
  writeFileSync(join(dir, 'reference.py'), files.reference ?? 'def total(nums):\n    return sum(nums)\n');
  writeFileSync(join(dir, 'tests.json'), files.tests ?? JSON.stringify(hidden));
  if (files.brute) writeFileSync(join(dir, 'brute.py'), files.brute);
  return root;
}
afterEach(() => rmSync(root, { recursive: true, force: true }));

async function errorsFor(overrides: Record<string, unknown> = {}, files: Record<string, string> = {}) {
  const report = await validateAll({ root: fixture(overrides, files) });
  return [...report.globalErrors, ...report.challenges.flatMap((c) => c.errors)].join('\n');
}

describe('validador de conteúdo', () => {
  it('aceita um desafio correto', async () => {
    expect(await errorsFor({}, { brute: 'def total(nums):\n    t = 0\n    for x in nums:\n        t += x\n    return t\n' })).toBe('');
  });

  it('reprova referência errada', async () => {
    expect(await errorsFor({}, { reference: 'def total(nums):\n    return len(nums)\n' })).toMatch(/referência falhou/);
  });

  it('reprova força-bruta que discorda', async () => {
    expect(await errorsFor({}, { brute: 'def total(nums):\n    return 0\n' })).toMatch(/força-bruta discorda/);
  });

  it('reprova tópico ainda não introduzido no nível', async () => {
    expect(await errorsFor({ primaryTopic: 'dynamic-programming' })).toMatch(/só é introduzido/);
  });

  it('reprova narrativa sem integrantes do BTS', async () => {
    expect(await errorsFor({ story: 'Uma pessoa qualquer precisa somar números numa planilha muito grande hoje. '.repeat(2) })).toMatch(/não menciona/);
  });

  it('reprova argumentos com tipo errado e nomes divergentes', async () => {
    const tests = JSON.stringify([...hidden, { args: { nums: ['x'] }, output: 0 }, { args: { values: [1] }, output: 1 }]);
    const errors = await errorsFor({}, { tests });
    expect(errors).toMatch(/não é list\[int\]/);
    expect(errors).toMatch(/argumentos \{values\}/);
  });

  it('reprova número fora da faixa do nível', async () => {
    expect(await errorsFor({ number: 30 })).toMatch(/fora da faixa/);
  });

  it('reprova poucos testes ocultos e poucos exemplos', async () => {
    expect(await errorsFor({}, { tests: JSON.stringify(hidden.slice(0, 2)) })).toMatch(/mínimo 5/);
    expect(await errorsFor({ examples: baseSpec.examples.slice(0, 1) })).toMatch(/pelo menos 2 exemplos/);
  });

  it('reprova testes que o código inicial já passa', async () => {
    // Função que retorna None: se todos os esperados forem None, o código inicial "passa".
    const spec = { signature: { functionName: 'noop', params: [{ name: 'nums', type: 'list[int]' }], returnType: 'Optional[int]' },
      examples: baseSpec.examples.map((e) => ({ ...e, output: null })) };
    const tests = JSON.stringify(hidden.map((h) => ({ ...h, output: null })));
    expect(await errorsFor(spec, { reference: 'def noop(nums):\n    return None\n', tests })).toMatch(/código inicial passa/);
  });

  it('reprova referência lenta demais para o limite', async () => {
    const slow = 'import time\ndef total(nums):\n    s = sum(nums)\n    t = time.process_time()\n    while time.process_time() - t < 0.4:\n        pass\n    return s\n';
    expect(await errorsFor({ timeLimitSeconds: 1 }, { reference: slow })).toMatch(/exige ≤ 1\/4/);
  });
});
