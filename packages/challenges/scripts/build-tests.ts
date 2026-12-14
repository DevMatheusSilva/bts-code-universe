/**
 * pnpm build-tests [--only <trecho-da-pasta>]
 *
 * Para cada desafio com generator.py:
 *  1. gera entradas com semente fixa (= número do desafio) e confere que o gerador é determinístico;
 *  2. calcula as saídas com a solução de referência, pelo harness real;
 *  3. exige que a solução força-bruta concorde (casos marcados skip_brute são os grandes);
 *  4. grava tests.json (versionado; é a fonte de verdade dos testes ocultos).
 */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listChallengeDirs, loadChallenge, type LoadedChallenge } from '../src/content/index.js';
import { runSolution } from './lib/validate-lib.js';

/** Python local que roda os geradores (conteúdo confiável). Os tests.json versionados foram gerados com o 3.8. */
const PYTHON_BIN = process.env.PYTHON_BIN ?? 'python3.8';

interface GenCase { args: Record<string, unknown>; note?: string; skip_brute?: boolean }

const DRIVER = fileURLToPath(new URL('./lib/generator_driver.py', import.meta.url));
const onlyIdx = process.argv.indexOf('--only');
const only = onlyIdx >= 0 ? process.argv[onlyIdx + 1] : undefined;

async function build(dir: string): Promise<void> {
  // tests.json pode ainda não existir: carrega com um arquivo vazio temporário se necessário.
  let ch: LoadedChallenge;
  try {
    ch = await loadChallenge(dir);
  } catch (e) {
    if (!String((e as Error).message).includes('tests.json')) throw e;
    writeFileSync(join(dir, 'tests.json'), '[]\n');
    ch = await loadChallenge(dir);
  }
  if (!ch.generator) {
    console.log(`- ${ch.spec.slug}: sem generator.py (tests.json escrito à mão)`);
    return;
  }

  // Roda o gerador duas vezes com sementes de hash diferentes: iterar sobre set/dict de strings sem ordenar
  // mudaria os testes a cada build. (-s e não -I, porque -I ignoraria PYTHONHASHSEED.)
  const runGenerator = (hashSeed: string) =>
    execFileSync(PYTHON_BIN, ['-s', DRIVER, join(dir, 'generator.py'), String(ch.spec.number)], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      env: { ...process.env, PYTHONHASHSEED: hashSeed },
    });
  const raw = runGenerator('1');
  if (runGenerator('2') !== raw) {
    throw new Error(`${ch.spec.slug}: generator.py não é determinístico (ordem de set/dict de strings?). Use sorted(...).`);
  }
  const cases = JSON.parse(raw) as GenCase[];

  const ref = await runSolution(ch, ch.reference, cases.map((c) => ({ args: c.args, output: null })));
  if (ref.setupError) throw new Error(`${ch.spec.slug}: referência não roda — ${ref.setupError.message}`);
  const outputs = ref.tests.map((t, i) => {
    if (t.verdict !== 'passed' && t.verdict !== 'wrong_answer') {
      throw new Error(`${ch.spec.slug}: referência falhou no caso ${i + 1} (${t.verdict}) ${t.message ?? ''}`);
    }
    return t.actual ?? null;
  });

  if (ch.brute) {
    const subset = cases.map((c, i) => ({ c, i })).filter(({ c }) => !c.skip_brute);
    const brute = await runSolution(ch, ch.brute, subset.map(({ c, i }) => ({ args: c.args, output: outputs[i] })));
    if (brute.status !== 'accepted') {
      const f = brute.tests.find((t) => t.verdict !== 'passed')!;
      const caseIdx = subset[f.index]!.i;
      throw new Error(
        `${ch.spec.slug}: força-bruta discorda da referência no caso ${caseIdx + 1} ` +
          `(${f.verdict}): brute=${JSON.stringify(f.actual)} ref=${JSON.stringify(f.expected)} args=${JSON.stringify(cases[caseIdx]!.args).slice(0, 300)}`,
      );
    }
  }

  const tests = cases.map((c, i) => ({ args: c.args, output: outputs[i], ...(c.note ? { note: c.note } : {}), ...(c.skip_brute ? { large: true } : {}) }));
  writeFileSync(join(dir, 'tests.json'), JSON.stringify(tests) + '\n');
  const crossChecked = ch.brute ? cases.filter((c) => !c.skip_brute).length : 0;
  console.log(`✓ ${ch.spec.slug}: ${tests.length} testes ocultos (${crossChecked} conferidos com força-bruta)`);
}

let failed = false;
for (const dir of listChallengeDirs()) {
  if (only && !dir.includes(only)) continue;
  try {
    await build(dir);
  } catch (e) {
    failed = true;
    console.error(`✗ ${(e as Error).message}`);
  }
}
process.exit(failed ? 1 : 0);
