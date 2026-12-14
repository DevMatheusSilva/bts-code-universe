/**
 * pnpm judge0:check [--record]
 *
 * Verifica o Judge0 CONFIGURADO (JUDGE0_BASE_URL) de verdade, pelo mesmo adaptador da API:
 *   1. responde (/about) e tem a linguagem configurada (/languages/:id);
 *   2. executa Python e devolve stdout;
 *   3. aplica limites: erro de execução, CPU, memória e rede desligada;
 *   4. roda o harness real com a solução de referência de cada desafio publicado (tudo aceito);
 *   5. o limite de tempo POR TESTE do harness (SIGPROF) funciona dentro do sandbox.
 *
 * --record grava as respostas cruas das sondagens simples em src/modules/execution/__recorded__/,
 * usadas pelos testes do mapeamento de status (judge0.recorded.spec.ts). Nada de testes ocultos é gravado.
 */
import { config as loadEnv } from 'dotenv';
loadEnv({ path: ['.env', '../../.env'], quiet: true });

import { buildPythonProgram, evaluate, type ExecutionOutcome } from '@bts/challenges';
import { readContentBundle } from '@bts/challenges/content';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { AppConfigService } from '../src/config/app-config.service';
import { limitsFor, type ExecutionLimits } from '../src/modules/execution/execution-provider';
import type { Judge0Submission } from '../src/modules/execution/judge0.mapper';
import { Judge0Provider } from '../src/modules/execution/judge0.provider';

const record = process.argv.includes('--record');
const env = {
  JUDGE0_BASE_URL: process.env.JUDGE0_BASE_URL?.trim() || undefined,
  JUDGE0_AUTH_TOKEN: process.env.JUDGE0_AUTH_TOKEN?.trim() || undefined,
  JUDGE0_AUTH_HEADER: process.env.JUDGE0_AUTH_HEADER?.trim() || 'X-Auth-Token',
  JUDGE0_PYTHON_LANGUAGE_ID: Number(process.env.JUDGE0_PYTHON_LANGUAGE_ID || 71),
};

let lastRaw: Judge0Submission | undefined;
const config = { get: (k: keyof typeof env) => env[k], isJudge0Configured: Boolean(env.JUDGE0_BASE_URL) } as unknown as AppConfigService;
const judge0 = new Judge0Provider(config, { healthCacheMs: 0, onResult: (raw) => (lastRaw = raw) });

const results: { name: string; ok: boolean; detail: string }[] = [];
const recorded: { probe: string; expectedKinds: ExecutionOutcome['kind'][]; memoryLimitKb: number; raw: Judge0Submission }[] = [];

function report(name: string, ok: boolean, detail: string) {
  results.push({ name, ok, detail });
  console.log(`${ok ? '✓' : '✗'} ${name.padEnd(44)} ${detail}`);
}

async function probe(name: string, source: string, expected: ExecutionOutcome['kind'][], limits: ExecutionLimits, check?: (o: ExecutionOutcome) => string | null) {
  lastRaw = undefined;
  const outcome = await judge0.execute({ language: 'python', source, stdin: '', limits });
  const problem = !expected.includes(outcome.kind)
    ? `esperado ${expected.join(' ou ')}, veio ${outcome.kind}${'message' in outcome ? ` (${outcome.message})` : ''}`
    : (check?.(outcome) ?? null);
  const time = 'timeMs' in outcome && outcome.timeMs !== undefined ? ` · ${outcome.timeMs} ms` : '';
  report(name, !problem, problem ?? `${outcome.kind}${time}`);
  if (record && lastRaw) recorded.push({ probe: name, expectedKinds: expected, memoryLimitKb: limits.memoryKb, raw: lastRaw });
  return outcome;
}

async function main() {
  console.log(`Judge0: ${env.JUDGE0_BASE_URL ?? '(não configurado)'} · linguagem ${env.JUDGE0_PYTHON_LANGUAGE_ID}\n`);
  if (!env.JUDGE0_BASE_URL) {
    console.error('Defina JUDGE0_BASE_URL no .env (ex.: http://localhost:2358). Veja docs/JUDGE0.md.');
    process.exit(1);
  }

  const health = await judge0.health();
  report('Judge0 responde e tem a linguagem', health.status === 'up', health.detail);
  if (health.status !== 'up') return finish();
  if (record && health.detail.includes('duplo-de-teste')) {
    console.error('Recusando --record: este é o duplo de teste, não um Judge0 real.');
    process.exit(1);
  }

  const small: ExecutionLimits = { cpuTimeSeconds: 2, wallTimeSeconds: 5, memoryKb: 128_000 };
  const hello = await probe('Executa Python e devolve stdout', 'import sys\nprint(sum([1, 2, 3]))\nprint(sys.version.split()[0])', ['finished'], small, (o) =>
    'stdout' in o && o.stdout.startsWith('6\n') ? null : 'stdout inesperado',
  );
  if (hello.kind === 'finished') console.log(`  Python no sandbox: ${hello.stdout.split('\n')[1]}`);
  await probe('Erro de execução (exit 3)', 'raise SystemExit(3)', ['crashed'], small);
  await probe('Limite de CPU (laço infinito)', 'while True:\n    pass', ['time_limit'], { cpuTimeSeconds: 1, wallTimeSeconds: 3, memoryKb: 128_000 });
  await probe('Limite de memória (alocar 400 MB)', 'x = bytearray(400 * 1024 * 1024)\nprint(len(x))', ['memory_limit', 'crashed'], small);
  await probe(
    'Rede desligada no sandbox',
    'import socket\nsocket.create_connection(("1.1.1.1", 53), timeout=2)\nprint("CONECTOU")',
    ['crashed'],
    small,
  );

  const bundle = readContentBundle();
  for (const ch of bundle.challenges) {
    const examples = ch.spec.examples.map((e) => ({ args: e.args, output: e.output }));
    const tests = [...examples, ...ch.hiddenTests];
    const program = buildPythonProgram(ch.reference, ch.spec.signature, tests.map((t) => t.args), ch.spec.timeLimitSeconds);
    const started = Date.now();
    const outcome = await judge0.execute({ language: 'python', source: program.source, stdin: program.stdin, limits: limitsFor(ch.spec.timeLimitSeconds) });
    const ev = evaluate(outcome, program.marker, tests.map((t) => t.output), ch.spec.signature.comparator);
    report(
      `Referência #${ch.spec.number} ${ch.spec.slug}`.slice(0, 44),
      ev.status === 'accepted',
      `${ev.status} ${ev.passed}/${ev.total} · ${Date.now() - started} ms de ponta a ponta${ev.setupError ? ` · ${ev.setupError.message.slice(0, 120)}` : ''}`,
    );
  }

  const first = bundle.challenges[0];
  if (first) {
    const fn = first.spec.signature.functionName;
    const params = first.spec.signature.params.map((p) => p.name).join(', ');
    const looping = `def ${fn}(${params}):\n    while True:\n        pass\n`;
    const program = buildPythonProgram(looping, first.spec.signature, [first.spec.examples[0]!.args], 1);
    const outcome = await judge0.execute({ language: 'python', source: program.source, stdin: program.stdin, limits: limitsFor(1) });
    const ev = evaluate(outcome, program.marker, [first.spec.examples[0]!.output], 'exact');
    report('Limite por teste do harness (SIGPROF)', ev.status === 'time_limit_exceeded', ev.status);
  }

  finish();
}

function finish() {
  if (record && recorded.length) {
    const version = results[0]?.detail.match(/Judge0 (\S+)/)?.[1] ?? 'desconhecida';
    const dir = join(__dirname, '../src/modules/execution/__recorded__');
    mkdirSync(dir, { recursive: true });
    const file = join(dir, `judge0-${version}.json`);
    writeFileSync(file, `${JSON.stringify({ recordedAt: new Date().toISOString(), judge0: version, responses: recorded }, null, 2)}\n`);
    console.log(`\nRespostas gravadas em ${file}`);
  }
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} verificações ok.`);
  if (failed.some((f) => /Judge0 \(|falhou ao rodar|control group/i.test(f.detail))) {
    console.log('Dica: "Internal Error" no Judge0 1.13 costuma ser cgroup v2 no host. Veja docs/JUDGE0.md.');
  }
  process.exit(failed.length ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
