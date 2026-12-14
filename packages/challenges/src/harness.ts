import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Signature, TestArgs } from './schema.js';
import { parseType, type TypeNode } from './types.js';

/** runner.py fica em ../python a partir de src/ e de dist/. */
const RUNNER_PATH = fileURLToPath(new URL('../python/runner.py', import.meta.url));
let runnerSource: string | undefined;
function runner(): string {
  runnerSource ??= readFileSync(RUNNER_PATH, 'utf8');
  return runnerSource;
}

export interface HarnessConfig {
  function: string;
  params: TypeNode[];
  returns: TypeNode;
  timeLimit: number;
}

export function harnessConfig(signature: Signature, timeLimitSeconds: number): HarnessConfig {
  return {
    function: signature.functionName,
    params: signature.params.map((p) => parseType(p.type)),
    returns: parseType(signature.returnType),
    timeLimit: timeLimitSeconds,
  };
}

export interface PythonProgram {
  /** Código-fonte completo enviado ao sandbox. */
  source: string;
  /** JSON enviado pelo stdin: só os argumentos, nunca as saídas esperadas. */
  stdin: string;
  /** Prefixo único da linha de resultado desta execução. */
  marker: string;
}

/**
 * Monta o programa Python: constantes injetadas + runner. O código do aluno vai como
 * literal de string (json.dumps produz literais válidos em Python) e é compilado com
 * nome de arquivo "solution.py", então os números de linha batem com o editor.
 */
export function buildPythonProgram(
  userSource: string,
  signature: Signature,
  tests: TestArgs[],
  timeLimitSeconds: number,
): PythonProgram {
  const config = harnessConfig(signature, timeLimitSeconds);
  const marker = `@@BTS_RESULT_${randomBytes(8).toString('hex')}@@`;
  const header = [
    '# -*- coding: utf-8 -*-',
    `__BTS_SOURCE__ = ${JSON.stringify(userSource)}`,
    `__BTS_CONFIG__ = ${pyLiteral(config)}`,
    `__BTS_MARKER__ = ${JSON.stringify(marker)}`,
    '',
  ].join('\n');

  const ordered = tests.map((args) => signature.params.map((p) => (p.name in args ? args[p.name] : null)));
  return { source: header + runner(), stdin: JSON.stringify({ tests: ordered }), marker };
}

/** JSON → literal Python (true/false/null viram True/False/None). */
function pyLiteral(value: unknown): string {
  return `__import__("json").loads(${JSON.stringify(JSON.stringify(value))})`;
}

export type RawTestResult =
  | { status: 'ok'; value: unknown; timeMs: number; stdout?: string; stderr?: string }
  | { status: 'timeout'; timeMs: number; stdout?: string; stderr?: string }
  | { status: 'error' | 'bad_output'; message: string; timeMs: number; stdout?: string; stderr?: string }
  | { status: 'internal'; message: string };

export interface HarnessOutput {
  v: 1;
  setup: null | { kind: 'syntax' | 'module' | 'missing_function'; message: string; line?: number };
  results: RawTestResult[];
}

/**
 * Extrai o resultado estruturado do stdout. Se o processo foi cortado no meio dos testes, reconstrói o
 * resultado com os testes já concluídos (linhas de andamento). Retorna null se ele morreu antes dos testes.
 */
export function parseHarnessOutput(stdout: string, marker: string): HarnessOutput | null {
  const lines = stdout.split('\n');
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i]!;
    if (line.startsWith(`${marker}{`)) {
      try {
        const parsed = JSON.parse(line.slice(marker.length)) as HarnessOutput;
        if (parsed && parsed.v === 1 && Array.isArray(parsed.results)) return parsed;
      } catch {
        return null;
      }
    }
  }
  if (!lines.includes(`${marker}>`)) return null;
  const results: RawTestResult[] = [];
  for (const line of lines) {
    if (!line.startsWith(`${marker}+`)) continue;
    try {
      results.push(JSON.parse(line.slice(marker.length + 1)) as RawTestResult);
    } catch {
      break; // linha cortada no meio da escrita
    }
  }
  return { v: 1, setup: null, results };
}
